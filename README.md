# Market Weather

**A beautiful, intuitive way to understand market risk - presented as weather you already understand.**

Instead of confusing charts and numbers, Market Weather translates financial indicators into weather conditions:

- **Sunny** = Low risk, smooth sailing
- **Partly Cloudy** = Minor concerns
- **Cloudy** = Elevated uncertainty
- **Rainy** = Caution advised
- **Stormy** = High risk warning
- **Hurricane** = Extreme conditions

## Features

- **Live animated weather** - Sun, clouds, rain, lightning based on real market data
- **Temperature reading** - Intuitive 20-85 scale representing market health
- **5-day forecast** - Projected conditions based on current trends
- **Weather alerts** - Warnings when conditions deteriorate
- **"What to Pack" advice** - Actionable guidance in plain English
- **Atmospheric details** - The real indicators, for those who want to dig deeper

## The Translation

| Weather Metric | Financial Indicator |
|----------------|---------------------|
| Wind Speed | VIX (Volatility) |
| Barometric Pressure | CAPE (Valuations) |
| Humidity | Fear Level |
| Temperature | Overall Market Health |

## Quick Start

```bash
cd server
npm install
npm start
```

Then open http://localhost:3002

## Data Sources

- **FRED API** - VIX, Yield Curve, S&P 500
- **CoinGecko** - Bitcoin drawdown
- **multpl.com** - Shiller CAPE ratio
- **Barchart** - Market breadth

## Why Weather?

Everyone understands weather. You don't need a finance degree to know that "stormy with a chance of hurricane" means stay inside. Market Weather makes sophisticated risk analysis accessible to everyone.

## License

MIT
