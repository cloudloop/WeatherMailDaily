function getCurrentDate() {
  const today = new Date();
  const day = String(today.getDate()).padStart(2, '0');
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const year = today.getFullYear();
  return `${day}/${month}/${year}`;
}

function convertWindDirection(windFromDirection) {
  if (windFromDirection < 180) {
    return windFromDirection + 180;
  }
  return windFromDirection - 180;
}

function getClothingRecommendation(temps, rain, wind) {
  const avgTemp = temps.reduce((sum, t) => sum + t, 0) / temps.length;
  const totalRain = rain.reduce((sum, r) => sum + r, 0);
  const maxWind = Math.max(...wind);

  const parts = [];

  if (avgTemp < 0) {
    parts.push('Winter jacket, hat, and gloves');
  } else if (avgTemp < 10) {
    parts.push('Warm jacket and layers');
  } else if (avgTemp < 18) {
    parts.push('Light jacket or sweater');
  } else {
    parts.push('Light clothing');
  }

  if (totalRain > 5) {
    parts.push('umbrella and waterproof shoes');
  } else if (totalRain > 1) {
    parts.push('umbrella just in case');
  }

  if (maxWind > 10) {
    parts.push('windbreaker recommended');
  }

  return parts.join(', ');
}

module.exports = { getCurrentDate, convertWindDirection, getClothingRecommendation };
