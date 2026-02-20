require('dotenv').config();

const express = require('express');
const cron = require('node-cron');
const { getProcessedWeather, refreshWeather } = require('./src/weather');
const { sendWeatherEmail } = require('./src/email');

const app = express();
const port = parseInt(process.env.PORT) || 8080;

app.set('json spaces', 2);

// Fetch weather data on startup
getProcessedWeather()
  .then(() => console.log('Weather data loaded'))
  .catch((err) => console.error('Failed to load weather data:', err));

// --- Routes ---

app.get('/weather', async (req, res) => {
  try {
    const data = await getProcessedWeather();
    res.json({
      time: data.times,
      temperature: data.temps,
      wind: data.wind,
      windDirection: data.windDirection,
      rain: data.rain,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch weather data' });
  }
});

app.get('/send', async (req, res) => {
  try {
    await refreshWeather();
    await sendWeatherEmail();
    res.send('Email sent successfully');
  } catch (error) {
    console.error('Error sending email:', error);
    res.status(500).send('Error sending email');
  }
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// --- Cron Scheduling ---

async function scheduledSend() {
  try {
    console.log(`[${new Date().toISOString()}] Cron triggered: refreshing weather and sending email`);
    await refreshWeather();
    await sendWeatherEmail();
  } catch (error) {
    console.error('Scheduled email failed:', error);
  }
}

// Weekdays at 06:30 Stockholm time
cron.schedule('30 6 * * 1-5', scheduledSend, { timezone: 'Europe/Stockholm' });
// Weekends at 08:00 Stockholm time
cron.schedule('0 8 * * 0,6', scheduledSend, { timezone: 'Europe/Stockholm' });

console.log('Cron scheduled: weekdays 06:30, weekends 08:00 (Europe/Stockholm)');

// --- Server ---

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
