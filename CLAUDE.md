# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm install       # Install dependencies
npm start         # Start server on port 8080 (also activates cron schedules)
```

No test suite or linter is configured.

## Architecture

Daily weather email service: fetches 18-hour forecasts from api.met.no, generates a QuickChart.io temperature/rain chart, and sends an HTML email with clothing recommendations via Gmail SMTP.

### Module structure

- **`app.js`** — Express server (routes + cron scheduling). Thin orchestration layer only.
- **`src/weather.js`** — Fetches from api.met.no and parses timeseries into `{ times, temps, wind, windDirection, rain }`. Uses in-memory cache; call `refreshWeather()` to re-fetch.
- **`src/chart.js`** — Builds a QuickChart.io URL with temperature-colored line (chroma-js blue→red scale) and rain bars. Calls weather module directly (no HTTP self-calls).
- **`src/email.js`** — Loads `public/emailTemplate.html`, substitutes `{{placeholder}}` values, sends via nodemailer. Recipients come from env vars.
- **`src/utils.js`** — `getCurrentDate()`, `convertWindDirection()`, `getClothingRecommendation()`.
- **`public/emailTemplate.html`** — Email HTML template with `{{placeholders}}` for data injection.

### Data flow

`weather.js` fetches → `chart.js` + `email.js` call `getProcessedWeather()` for cached data → `email.js` renders template and sends. The `/send` route and cron jobs both call `refreshWeather()` then `sendWeatherEmail()`.

### Cron schedule

Built-in via node-cron (no external scheduler needed):
- Weekdays 06:30 Europe/Stockholm
- Weekends 08:00 Europe/Stockholm

## API Endpoints

- `GET /weather` — Aggregated weather JSON
- `GET /send` — Manually trigger email send
- `GET /health` — Health check

## Environment Variables

See `.env.example` for all variables. Key ones:
- `GMAIL_USER` / `GMAIL_PASS` — Gmail app-specific password
- `EMAIL_TO` / `EMAIL_CC` — Recipient addresses
- `WEATHER_LAT` / `WEATHER_LON` / `WEATHER_CITY` — Location (defaults to Stockholm)

## Deployment

Dockerfile provided for container deployment (any platform). Also supports GCP App Engine via `app.yaml`.

```bash
docker build -t weathermail . && docker run --env-file .env -p 8080:8080 weathermail
```
