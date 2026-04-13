const express = require('express');
const axios = require('axios');

const router = express.Router();
const OPENWEATHER_API_KEY = process.env.OPENWEATHER_API_KEY;
const OPENWEATHER_API = 'https://api.openweathermap.org/data/2.5';

// Get weather by coordinates
router.get('/current', async (req, res) => {
  try {
    const { lat, lon } = req.query;

    if (!lat || !lon) {
      return res.status(400).json({ message: 'Latitud y longitud requeridas' });
    }

    const response = await axios.get(`${OPENWEATHER_API}/weather`, {
      params: {
        lat,
        lon,
        appid: OPENWEATHER_API_KEY,
        units: 'metric',
        lang: 'es'
      }
    });

    res.json({
      temperature: response.data.main.temp,
      humidity: response.data.main.humidity,
      description: response.data.weather[0].description,
      icon: response.data.weather[0].icon,
      city: response.data.name,
      feelsLike: response.data.main.feels_like,
      tempMin: response.data.main.temp_min,
      tempMax: response.data.main.temp_max,
      windSpeed: response.data.wind.speed
    });
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener clima', error: error.message });
  }
});

// Get forecast
router.get('/forecast', async (req, res) => {
  try {
    const { lat, lon } = req.query;

    if (!lat || !lon) {
      return res.status(400).json({ message: 'Latitud y longitud requeridas' });
    }

    const response = await axios.get(`${OPENWEATHER_API}/forecast`, {
      params: {
        lat,
        lon,
        appid: OPENWEATHER_API_KEY,
        units: 'metric',
        lang: 'es'
      }
    });

    const forecast = response.data.list.slice(0, 8).map(item => ({
      temperature: item.main.temp,
      description: item.weather[0].description,
      icon: item.weather[0].icon,
      time: item.dt_txt
    }));

    res.json(forecast);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener pronóstico', error: error.message });
  }
});

module.exports = router;
