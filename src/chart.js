const chroma = require('chroma-js');
const { getCurrentDate } = require('./utils');
const { getProcessedWeather } = require('./weather');

function hexToRgba(hex, alpha = 0.2) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

async function createChartUrl() {
  const { times, temps, rain } = await getProcessedWeather();

  const labels = times.join(',');
  const data1 = temps.join(',');
  const data2 = rain.join(',');

  const average = temps.reduce((sum, t) => sum + t, 0) / temps.length;
  const colorScaleValue = (average + 20) / 55;
  const scale = chroma.scale(['blue', 'red']);
  const borderColor = scale(colorScaleValue).hex();
  const backgroundColor = hexToRgba(borderColor);
  const chartTitle = `Todays Weather ${getCurrentDate()}`;

  const chartUrl = `https://quickchart.io/chart/render/zm-283d72a0-e994-4d58-9b25-5a4b4233ace0?title=${encodeURIComponent(chartTitle)}&labels=${encodeURIComponent(labels)}&data1=${data1}&data2=${data2}&borderColor1=${encodeURIComponent(borderColor)}&backgroundColor1=${encodeURIComponent(backgroundColor)}`;

  return chartUrl;
}

module.exports = { createChartUrl };
