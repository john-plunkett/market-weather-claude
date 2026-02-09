/**
 * Market Weather - Main Application
 */

// API base URL
const API_BASE = '/api';

/**
 * Fetch market data from backend
 */
async function fetchMarketData() {
    try {
        const response = await fetch(`${API_BASE}/weather`);
        if (!response.ok) throw new Error('Failed to fetch weather data');
        return await response.json();
    } catch (error) {
        console.error('Error fetching market data:', error);
        // Return fallback data
        return {
            vix: 18,
            cape: 32,
            yieldCurve: 25,
            sp500MA: 3,
            marketBreadth: 58,
            putCallRatio: 0.8,
            btcDrawdown: 30
        };
    }
}

/**
 * Update the weather display
 */
async function updateWeather() {
    const data = await fetchMarketData();

    // Calculate weather metrics
    const temperature = MarketWeather.calculateTemperature(data);
    const condition = MarketWeather.getConditionFromTemp(temperature);
    const fear = MarketWeather.calculateFear(data);

    // Apply weather theme and animations
    WeatherAnimations.applyWeatherTheme(condition.name);

    // Update temperature
    const tempElement = document.getElementById('temperature');
    WeatherAnimations.animateTemperature(tempElement, temperature);

    // Update weather icon
    document.getElementById('weatherIcon').innerHTML = MarketWeather.getWeatherIcon(condition.icon);

    // Update description
    document.getElementById('weatherDescription').textContent = condition.name;
    document.getElementById('feelsLike').textContent = condition.description;

    // Update stats
    const wind = MarketWeather.indicators.vix.transform(data.vix);
    const pressure = MarketWeather.indicators.cape.transform(data.cape);
    const humidity = MarketWeather.indicators.fear.transform(fear);

    document.getElementById('windSpeed').textContent = `${wind} mph`;
    document.getElementById('pressure').textContent = `${pressure} hPa`;
    document.getElementById('humidity').textContent = `${humidity}%`;

    // Update alerts
    updateAlerts(data, condition);

    // Update forecast
    updateForecast(temperature, condition);

    // Update advice
    document.getElementById('adviceIcon').innerHTML = condition.adviceIcon;
    document.getElementById('adviceText').textContent = condition.advice;

    // Update details
    updateDetails(data, wind, pressure, humidity);

    // Update timestamp
    document.getElementById('lastUpdated').textContent = new Date().toLocaleString();
}

/**
 * Update weather alerts
 */
function updateAlerts(data, condition) {
    const alerts = MarketWeather.getAlerts(data, condition);
    const alertContainer = document.getElementById('weatherAlert');

    if (alerts.length > 0) {
        const alert = alerts[0]; // Show first alert
        alertContainer.style.display = 'flex';
        alertContainer.className = `weather-alert ${alert.type}`;
        document.getElementById('alertText').textContent = alert.text;
    } else {
        alertContainer.style.display = 'none';
    }
}

/**
 * Update 5-day forecast
 */
function updateForecast(temperature, condition) {
    const forecast = MarketWeather.generateForecast(temperature, condition);
    const grid = document.getElementById('forecastGrid');

    grid.innerHTML = forecast.map(day => `
        <div class="forecast-day">
            <div class="forecast-day__name">${day.day}</div>
            <div class="forecast-day__icon">${MarketWeather.getWeatherEmoji(day.icon)}</div>
            <div class="forecast-day__temp">${day.temp}&deg;</div>
            <div class="forecast-day__desc">${day.condition}</div>
        </div>
    `).join('');
}

/**
 * Update atmospheric details
 */
function updateDetails(data, wind, pressure, humidity) {
    const grid = document.getElementById('detailsGrid');

    const details = [
        {
            label: 'VIX Index',
            value: data.vix.toFixed(1),
            sublabel: MarketWeather.indicators.vix.getDescription(wind)
        },
        {
            label: 'CAPE Ratio',
            value: `${data.cape.toFixed(1)}x`,
            sublabel: MarketWeather.indicators.cape.getDescription(pressure)
        },
        {
            label: 'Yield Curve',
            value: `${data.yieldCurve > 0 ? '+' : ''}${data.yieldCurve.toFixed(0)} bps`,
            sublabel: data.yieldCurve < 0 ? 'Inverted' : 'Normal'
        },
        {
            label: 'S&P vs 200 MA',
            value: `${data.sp500MA > 0 ? '+' : ''}${data.sp500MA.toFixed(1)}%`,
            sublabel: data.sp500MA > 0 ? 'Above trend' : 'Below trend'
        },
        {
            label: 'Market Breadth',
            value: `${data.marketBreadth.toFixed(0)}%`,
            sublabel: data.marketBreadth > 50 ? 'Broad participation' : 'Narrow leadership'
        },
        {
            label: 'Bitcoin Drawdown',
            value: `-${data.btcDrawdown.toFixed(0)}%`,
            sublabel: data.btcDrawdown > 50 ? 'Crypto winter' : 'Risk-on sentiment'
        }
    ];

    grid.innerHTML = details.map(d => `
        <div class="detail-card">
            <div class="detail-card__label">${d.label}</div>
            <div class="detail-card__value">${d.value}</div>
            <div class="detail-card__sublabel">${d.sublabel}</div>
        </div>
    `).join('');
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    updateWeather();

    // Refresh every 5 minutes
    setInterval(updateWeather, 5 * 60 * 1000);
});
