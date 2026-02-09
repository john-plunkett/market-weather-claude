/**
 * Market Weather Engine
 * Translates financial indicators into weather conditions
 */

const MarketWeather = {
    // Weather condition thresholds and mappings
    conditions: {
        sunny: {
            name: 'Sunny',
            description: 'Clear skies ahead',
            icon: 'sunny',
            tempRange: [72, 85],
            advice: 'Perfect conditions for growth. Sunglasses recommended - the future looks bright!',
            adviceIcon: '&#128526;' // Sunglasses
        },
        partlyCloudy: {
            name: 'Partly Cloudy',
            description: 'Some clouds, but mostly fine',
            icon: 'partly-cloudy',
            tempRange: [65, 72],
            advice: 'Generally pleasant conditions. A light jacket might be wise, but no immediate concerns.',
            adviceIcon: '&#129509;' // Light jacket
        },
        cloudy: {
            name: 'Cloudy',
            description: 'Overcast conditions',
            icon: 'cloudy',
            tempRange: [55, 65],
            advice: 'Clouds gathering on the horizon. Consider packing an umbrella just in case.',
            adviceIcon: '&#9729;' // Cloud
        },
        rainy: {
            name: 'Rainy',
            description: 'Showers expected',
            icon: 'rainy',
            tempRange: [45, 55],
            advice: 'Rain is falling. Bring your umbrella and raincoat. Consider staying close to shelter.',
            adviceIcon: '&#9730;' // Umbrella
        },
        stormy: {
            name: 'Stormy',
            description: 'Severe weather warning',
            icon: 'stormy',
            tempRange: [35, 45],
            advice: 'Storm conditions! Stay indoors if possible. Secure loose items and review your emergency supplies.',
            adviceIcon: '&#127786;' // Storm
        },
        hurricane: {
            name: 'Hurricane',
            description: 'Extreme conditions',
            icon: 'hurricane',
            tempRange: [20, 35],
            advice: 'HURRICANE WARNING! Seek shelter immediately. This is not a drill. Protect your assets.',
            adviceIcon: '&#127744;' // Cyclone
        }
    },

    // Convert market indicators to weather metrics
    indicators: {
        // VIX -> Wind Speed (volatility = windiness)
        vix: {
            metric: 'wind',
            unit: 'mph',
            label: 'Wind Speed',
            realLabel: 'Volatility (VIX)',
            transform: (vix) => {
                // VIX 10-80 -> Wind 5-100 mph
                const wind = Math.round(5 + (vix - 10) * (95 / 70));
                return Math.max(5, Math.min(100, wind));
            },
            getDescription: (wind) => {
                if (wind < 15) return 'Calm breeze';
                if (wind < 30) return 'Moderate wind';
                if (wind < 50) return 'Strong gusts';
                if (wind < 75) return 'Gale force';
                return 'Hurricane winds';
            }
        },
        // CAPE -> Barometric Pressure (high valuations = low pressure = storms)
        cape: {
            metric: 'pressure',
            unit: 'hPa',
            label: 'Pressure',
            realLabel: 'Valuations (CAPE)',
            transform: (cape) => {
                // CAPE 10-45 -> Pressure 1030-970 (inverted - high CAPE = low pressure)
                const pressure = Math.round(1030 - (cape - 10) * (60 / 35));
                return Math.max(960, Math.min(1040, pressure));
            },
            getDescription: (pressure) => {
                if (pressure > 1020) return 'High pressure - stable';
                if (pressure > 1000) return 'Normal pressure';
                if (pressure > 985) return 'Low pressure - unsettled';
                return 'Very low - storm system';
            }
        },
        // Fear (inverse of put/call, yield curve) -> Humidity
        fear: {
            metric: 'humidity',
            unit: '%',
            label: 'Humidity',
            realLabel: 'Fear Level',
            transform: (fear) => {
                // Fear 0-100 -> Humidity 20-95%
                return Math.round(20 + fear * 0.75);
            },
            getDescription: (humidity) => {
                if (humidity < 35) return 'Dry and comfortable';
                if (humidity < 55) return 'Moderate humidity';
                if (humidity < 75) return 'Humid and sticky';
                return 'Oppressively humid';
            }
        }
    },

    /**
     * Calculate overall market "temperature" from indicators
     * Higher temp = better conditions, lower = worse
     */
    calculateTemperature(data) {
        let score = 50; // Start neutral

        // VIX impact (-20 to +20)
        if (data.vix <= 15) score += 20;
        else if (data.vix <= 20) score += 10;
        else if (data.vix <= 25) score += 0;
        else if (data.vix <= 35) score -= 15;
        else score -= 25;

        // CAPE impact (-15 to +15)
        if (data.cape <= 20) score += 15;
        else if (data.cape <= 28) score += 5;
        else if (data.cape <= 35) score -= 5;
        else score -= 15;

        // Yield curve impact (-15 to +15)
        if (data.yieldCurve >= 100) score += 15;
        else if (data.yieldCurve >= 50) score += 10;
        else if (data.yieldCurve >= 0) score += 0;
        else if (data.yieldCurve >= -50) score -= 10;
        else score -= 20;

        // S&P vs MA impact (-10 to +10)
        if (data.sp500MA >= 5) score += 10;
        else if (data.sp500MA >= 0) score += 5;
        else if (data.sp500MA >= -5) score -= 5;
        else score -= 15;

        // Market breadth impact (-10 to +10)
        if (data.marketBreadth >= 70) score += 10;
        else if (data.marketBreadth >= 50) score += 5;
        else if (data.marketBreadth >= 30) score -= 5;
        else score -= 15;

        // Convert score (0-100) to temperature (20-85)
        const temp = Math.round(20 + (score / 100) * 65);
        return Math.max(20, Math.min(85, temp));
    },

    /**
     * Determine weather condition from temperature
     */
    getConditionFromTemp(temp) {
        if (temp >= 72) return this.conditions.sunny;
        if (temp >= 65) return this.conditions.partlyCloudy;
        if (temp >= 55) return this.conditions.cloudy;
        if (temp >= 45) return this.conditions.rainy;
        if (temp >= 35) return this.conditions.stormy;
        return this.conditions.hurricane;
    },

    /**
     * Calculate fear level from indicators
     */
    calculateFear(data) {
        let fear = 0;

        // VIX contribution (0-40)
        if (data.vix >= 35) fear += 40;
        else if (data.vix >= 25) fear += 25;
        else if (data.vix >= 20) fear += 15;
        else fear += 5;

        // Yield curve contribution (0-30)
        if (data.yieldCurve <= -50) fear += 30;
        else if (data.yieldCurve <= 0) fear += 20;
        else if (data.yieldCurve <= 50) fear += 10;
        else fear += 0;

        // S&P below MA contribution (0-30)
        if (data.sp500MA <= -10) fear += 30;
        else if (data.sp500MA <= -5) fear += 20;
        else if (data.sp500MA <= 0) fear += 10;
        else fear += 0;

        return Math.min(100, fear);
    },

    /**
     * Generate weather alerts based on conditions
     */
    getAlerts(data, condition) {
        const alerts = [];

        // VIX spike alert
        if (data.vix >= 30) {
            alerts.push({
                type: 'danger',
                text: `High Wind Warning: Volatility at ${data.vix.toFixed(1)} - expect turbulence!`
            });
        } else if (data.vix >= 25) {
            alerts.push({
                type: 'warning',
                text: `Wind Advisory: Volatility elevated at ${data.vix.toFixed(1)}`
            });
        }

        // Yield curve inversion
        if (data.yieldCurve <= -25) {
            alerts.push({
                type: 'warning',
                text: 'Pressure System Alert: Yield curve deeply inverted - storm may be forming'
            });
        }

        // Extreme valuations
        if (data.cape >= 38) {
            alerts.push({
                type: 'warning',
                text: `Barometric Warning: Valuations at ${data.cape.toFixed(1)}x - historically high pressure`
            });
        }

        return alerts;
    },

    /**
     * Generate 5-day forecast based on current conditions + trends
     */
    generateForecast(currentTemp, currentCondition) {
        const days = ['Today', 'Tue', 'Wed', 'Thu', 'Fri'];
        const forecast = [];

        let temp = currentTemp;

        for (let i = 0; i < 5; i++) {
            // Add some variance for future days (mean reversion tendency)
            if (i > 0) {
                const meanTemp = 65;
                const variance = (Math.random() - 0.5) * 10;
                temp = temp + (meanTemp - temp) * 0.1 + variance;
                temp = Math.max(25, Math.min(82, temp));
            }

            const condition = this.getConditionFromTemp(Math.round(temp));

            forecast.push({
                day: days[i],
                temp: Math.round(temp),
                condition: condition.name,
                icon: condition.icon
            });
        }

        return forecast;
    },

    /**
     * Get weather icon SVG
     */
    getWeatherIcon(iconName) {
        const icons = {
            sunny: `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="50" cy="50" r="20" fill="#FFD93D"/>
                <g stroke="#FFD93D" stroke-width="4" stroke-linecap="round">
                    <line x1="50" y1="10" x2="50" y2="22"/>
                    <line x1="50" y1="78" x2="50" y2="90"/>
                    <line x1="10" y1="50" x2="22" y2="50"/>
                    <line x1="78" y1="50" x2="90" y2="50"/>
                    <line x1="22" y1="22" x2="30" y2="30"/>
                    <line x1="70" y1="70" x2="78" y2="78"/>
                    <line x1="22" y1="78" x2="30" y2="70"/>
                    <line x1="70" y1="30" x2="78" y2="22"/>
                </g>
            </svg>`,
            'partly-cloudy': `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="65" cy="35" r="15" fill="#FFD93D"/>
                <g stroke="#FFD93D" stroke-width="3" stroke-linecap="round">
                    <line x1="65" y1="8" x2="65" y2="15"/>
                    <line x1="88" y1="35" x2="95" y2="35"/>
                    <line x1="82" y1="18" x2="87" y2="13"/>
                    <line x1="82" y1="52" x2="87" y2="57"/>
                </g>
                <ellipse cx="45" cy="65" rx="30" ry="18" fill="white"/>
                <circle cx="30" cy="55" r="15" fill="white"/>
                <circle cx="55" cy="52" r="18" fill="white"/>
            </svg>`,
            cloudy: `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                <ellipse cx="50" cy="60" rx="35" ry="20" fill="#E8E8E8"/>
                <circle cx="30" cy="48" r="18" fill="#E8E8E8"/>
                <circle cx="60" cy="45" r="22" fill="#E8E8E8"/>
                <circle cx="45" cy="38" r="15" fill="#F5F5F5"/>
            </svg>`,
            rainy: `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                <ellipse cx="50" cy="40" rx="32" ry="18" fill="#78909C"/>
                <circle cx="30" cy="30" r="16" fill="#78909C"/>
                <circle cx="58" cy="28" r="18" fill="#78909C"/>
                <g stroke="#64B5F6" stroke-width="3" stroke-linecap="round">
                    <line x1="30" y1="60" x2="25" y2="75"/>
                    <line x1="45" y1="62" x2="40" y2="80"/>
                    <line x1="60" y1="60" x2="55" y2="78"/>
                    <line x1="75" y1="58" x2="70" y2="72"/>
                </g>
            </svg>`,
            stormy: `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                <ellipse cx="50" cy="35" rx="35" ry="20" fill="#455A64"/>
                <circle cx="28" cy="25" r="18" fill="#455A64"/>
                <circle cx="62" cy="22" r="20" fill="#37474F"/>
                <polygon points="50,45 40,65 48,65 42,85 62,58 52,58 58,45" fill="#FFD93D"/>
                <g stroke="#90CAF9" stroke-width="2" stroke-linecap="round" opacity="0.8">
                    <line x1="25" y1="55" x2="20" y2="70"/>
                    <line x1="75" y1="52" x2="70" y2="68"/>
                </g>
            </svg>`,
            hurricane: `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="50" cy="50" r="40" fill="none" stroke="#263238" stroke-width="8"/>
                <circle cx="50" cy="50" r="28" fill="none" stroke="#37474F" stroke-width="6"/>
                <circle cx="50" cy="50" r="15" fill="none" stroke="#455A64" stroke-width="5"/>
                <circle cx="50" cy="50" r="5" fill="#546E7A"/>
                <path d="M50 10 Q70 30 50 50 Q30 70 50 90" stroke="#1A237E" stroke-width="3" fill="none" opacity="0.5"/>
                <path d="M10 50 Q30 30 50 50 Q70 70 90 50" stroke="#1A237E" stroke-width="3" fill="none" opacity="0.5"/>
            </svg>`
        };

        return icons[iconName] || icons.cloudy;
    },

    /**
     * Get emoji icon for forecast
     */
    getWeatherEmoji(iconName) {
        const emojis = {
            sunny: '&#9728;&#65039;',
            'partly-cloudy': '&#9925;',
            cloudy: '&#9729;&#65039;',
            rainy: '&#127783;&#65039;',
            stormy: '&#9928;&#65039;',
            hurricane: '&#127744;'
        };
        return emojis[iconName] || '&#9729;&#65039;';
    }
};

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = MarketWeather;
}
