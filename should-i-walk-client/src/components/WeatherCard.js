import React from 'react';
import { Box, Typography, Paper } from '@mui/material';

const weatherIcons = {
  '01d': '☀️', '01n': '🌙',
  '02d': '⛅', '02n': '☁️',
  '03d': '☁️', '03n': '☁️',
  '04d': '☁️', '04n': '☁️',
  '09d': '🌧️', '09n': '🌧️',
  '10d': '🌦️', '10n': '🌧️',
  '11d': '⛈️', '11n': '⛈️',
  '13d': '❄️', '13n': '❄️',
  '50d': '🌫️', '50n': '🌫️',
};

export default function WeatherCard({ weather }) {
  if (!weather) return null;

  const icon = weatherIcons[weather.icon] || '🌡️';

  return (
    <Paper elevation={2} sx={{ borderRadius: 3, overflow: 'hidden' }}>
      <Box sx={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white', p: 3, textAlign: 'center'
      }}>
        <Typography variant="h2" sx={{ lineHeight: 1.2 }}>
          {icon}
        </Typography>
        <Typography variant="h3" sx={{ fontWeight: 700 }}>
          {weather.temperature}°C
        </Typography>
        <Typography variant="body1" sx={{ opacity: 0.9, textTransform: 'capitalize' }}>
          {weather.condition}
        </Typography>
        <Typography variant="body2" sx={{ opacity: 0.7 }}>
          Feels like {weather.feelsLike}°C
        </Typography>
      </Box>
      <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', p: 2 }}>
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>Wind</Typography>
          <Typography variant="body1" sx={{ fontWeight: 600 }}>{weather.windSpeed} km/h</Typography>
        </Box>
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>Humidity</Typography>
          <Typography variant="body1" sx={{ fontWeight: 600 }}>{weather.humidity}%</Typography>
        </Box>
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>Rain</Typography>
          <Typography variant="body1" sx={{ fontWeight: 600 }}>{weather.rainProbability}%</Typography>
        </Box>
      </Box>
    </Paper>
  );
}
