const express = require('express');
const cors = require('cors');
const axios = require('axios');
const cheerio = require('cheerio');
const path = require('path');

const app = express();
const PORT = 3002; // Different port from crash dashboard

app.use(cors());
app.use(express.static(path.join(__dirname, '..')));

// Config
const FRED_API_KEY = 'a215ba40ab244cf996d9cd59d2d68888';
const FRED_BASE = 'https://api.stlouisfed.org/fred/series/observations';

// Cache
const cache = {
    data: null,
    timestamp: 0,
    TTL: 10 * 60 * 1000 // 10 minutes
};

const headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
};

/**
 * Fetch FRED data
 */
async function fetchFRED(seriesId, limit = 1) {
    try {
        const response = await axios.get(FRED_BASE, {
            params: {
                series_id: seriesId,
                api_key: FRED_API_KEY,
                file_type: 'json',
                sort_order: 'desc',
                limit
            }
        });
        return response.data.observations;
    } catch (error) {
        console.error(`FRED ${seriesId} error:`, error.message);
        return null;
    }
}

/**
 * Scrape CAPE from multpl.com
 */
async function scrapeCAPE() {
    try {
        const response = await axios.get('https://www.multpl.com/shiller-pe', { headers });
        const $ = cheerio.load(response.data);
        const bodyText = $('body').text();
        const match = bodyText.match(/Current\s+Shiller\s+PE\s+Ratio[:\s]+(\d+\.?\d*)/i);
        return match ? parseFloat(match[1]) : null;
    } catch (error) {
        console.error('CAPE scrape error:', error.message);
        return null;
    }
}

/**
 * Scrape market breadth from Barchart
 */
async function scrapeMarketBreadth() {
    try {
        const response = await axios.get('https://www.barchart.com/stocks/quotes/$MMTH', { headers });
        const $ = cheerio.load(response.data);
        const bodyText = $('body').text();
        const matches = bodyText.match(/\b(\d{2}\.\d{2})\b/g);
        if (matches) {
            for (const m of matches) {
                const num = parseFloat(m);
                if (num >= 10 && num <= 100) return num;
            }
        }
        return null;
    } catch (error) {
        console.error('Breadth scrape error:', error.message);
        return null;
    }
}

/**
 * Fetch Bitcoin data
 */
async function fetchBitcoin() {
    try {
        const response = await axios.get(
            'https://api.coingecko.com/api/v3/coins/bitcoin?localization=false&tickers=false&community_data=false&developer_data=false',
            { headers }
        );
        const data = response.data;
        const currentPrice = data.market_data.current_price.usd;
        const ath = data.market_data.ath.usd;
        return ((ath - currentPrice) / ath) * 100;
    } catch (error) {
        console.error('Bitcoin fetch error:', error.message);
        return null;
    }
}

/**
 * Calculate S&P 500 vs 200-day MA
 */
async function calculateSP500vsMA() {
    try {
        const observations = await fetchFRED('SP500', 250);
        if (!observations || observations.length < 200) return null;

        const values = observations
            .map(o => parseFloat(o.value))
            .filter(v => !isNaN(v));

        if (values.length < 200) return null;

        const current = values[0];
        const ma200 = values.slice(0, 200).reduce((a, b) => a + b, 0) / 200;
        return ((current - ma200) / ma200) * 100;
    } catch (error) {
        console.error('SP500 MA error:', error.message);
        return null;
    }
}

/**
 * Fetch all weather data
 */
async function fetchAllWeatherData() {
    // Check cache
    if (cache.data && (Date.now() - cache.timestamp < cache.TTL)) {
        return cache.data;
    }

    console.log('Fetching fresh market weather data...');

    // Fetch all in parallel
    const [vixObs, yieldObs, cape, breadth, bitcoin, sp500MA] = await Promise.all([
        fetchFRED('VIXCLS'),
        fetchFRED('T10Y2Y'),
        scrapeCAPE(),
        scrapeMarketBreadth(),
        fetchBitcoin(),
        calculateSP500vsMA()
    ]);

    // Parse values with fallbacks
    const data = {
        vix: vixObs?.[0]?.value ? parseFloat(vixObs[0].value) : 18,
        yieldCurve: yieldObs?.[0]?.value ? parseFloat(yieldObs[0].value) * 100 : 0,
        cape: cape || 33,
        marketBreadth: breadth || 55,
        btcDrawdown: bitcoin || 30,
        sp500MA: sp500MA || 0,
        putCallRatio: 0.85, // Still manual
        timestamp: new Date().toISOString()
    };

    // Update cache
    cache.data = data;
    cache.timestamp = Date.now();

    console.log('Weather data:', data);
    return data;
}

// Routes
app.get('/api/weather', async (req, res) => {
    try {
        const data = await fetchAllWeatherData();
        res.json(data);
    } catch (error) {
        console.error('Weather API error:', error);
        res.status(500).json({ error: 'Failed to fetch weather data' });
    }
});

app.get('/health', (req, res) => {
    res.json({ status: 'ok', uptime: process.uptime() });
});

app.listen(PORT, () => {
    console.log(`

    ⛅ Market Weather Server
    ========================
    Running on http://localhost:${PORT}

    Open your browser to see the forecast!

    `);
});
