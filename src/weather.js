const axios = require('axios');
const { convertWindDirection } = require('./utils');

const WEATHER_LAT = process.env.WEATHER_LAT || '59.3293';
const WEATHER_LON = process.env.WEATHER_LON || '18.0686';

let cachedWeather = null;

async function fetchWeatherData(lat = WEATHER_LAT, lon = WEATHER_LON) {
  const response = await axios.get(
    `https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${lat}&lon=${lon}`,
    {
      headers: {
        'User-Agent': 'Axel Ingo/WeatherMailDaily (https://github.com/cloudloop/WeatherMailDaily)',
      },
    }
  );
  return response.data;
}

function parseWeatherData(rawData) {
  const timeseries = rawData.properties.timeseries;
  const times = [];
  const temps = [];
  const wind = [];
  const windDirection = [];
  const rain = [];

  for (let i = 0; i < timeseries.length && i < 18; i++) {
    const point = timeseries[i];
    const details = point.data.instant.details;

    times.push(point.time);
    temps.push(details.air_temperature);
    wind.push(details.wind_speed);
    windDirection.push(convertWindDirection(Math.round(details.wind_from_direction)));

    const precipitation = point.data.next_1_hours?.details?.precipitation_amount ?? 0;
    rain.push(precipitation);
  }

  return { times, temps, wind, windDirection, rain };
}

async function getProcessedWeather() {
  if (cachedWeather) return cachedWeather;

  const rawData = await fetchWeatherData();
  cachedWeather = parseWeatherData(rawData);
  return cachedWeather;
}

async function refreshWeather() {
  cachedWeather = null;
  return getProcessedWeather();
}

module.exports = { fetchWeatherData, getProcessedWeather, refreshWeather };
