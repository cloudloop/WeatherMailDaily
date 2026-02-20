const nodemailer = require('nodemailer');
const fs = require('fs');
const path = require('path');
const { getCurrentDate, getClothingRecommendation } = require('./utils');
const { getProcessedWeather } = require('./weather');
const { createChartUrl } = require('./chart');

function loadTemplate(data) {
  const templatePath = path.join(__dirname, '..', 'public', 'emailTemplate.html');
  let template = fs.readFileSync(templatePath, 'utf8');

  for (const [key, value] of Object.entries(data)) {
    template = template.replace(new RegExp(`{{${key}}}`, 'g'), value);
  }

  return template;
}

async function sendWeatherEmail() {
  const weather = await getProcessedWeather();
  const chartUrl = await createChartUrl();

  const tempMin = Math.min(...weather.temps);
  const tempMax = Math.max(...weather.temps);
  const windSpeedMin = Math.min(...weather.wind);
  const windSpeedMax = Math.max(...weather.wind);
  const totalRainfall = weather.rain.reduce((sum, r) => sum + r, 0).toFixed(1);
  const todaysDate = getCurrentDate();
  const cityName = process.env.WEATHER_CITY || 'Stockholm';
  const clothingRecommendation = getClothingRecommendation(weather.temps, weather.rain, weather.wind);

  const html = loadTemplate({
    cityName,
    todaysDate,
    tempMin,
    tempMax,
    windSpeedMin,
    windSpeedMax,
    totalRainfall,
    chartUrl,
    clothingRecommendation,
  });

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_PASS,
    },
  });

  const mailOptions = {
    from: process.env.GMAIL_USER,
    to: process.env.EMAIL_TO || process.env.GMAIL_USER,
    cc: process.env.EMAIL_CC || '',
    subject: `${cityName} Weather Briefing - ${todaysDate}`,
    html,
  };

  const info = await transporter.sendMail(mailOptions);
  console.log('Email sent: ' + info.response);
  return info;
}

module.exports = { sendWeatherEmail };
