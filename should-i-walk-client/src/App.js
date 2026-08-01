import React, { useState, useEffect, useCallback } from 'react';
import {
  Box, Tabs, Tab, Typography, Paper, Snackbar, Alert,
  CircularProgress, Dialog, DialogTitle, DialogContent,
  DialogActions, Button
} from '@mui/material';
import { MyLocation } from '@mui/icons-material';
import { weatherApi } from './services/api';
import WalkabilityScore from './components/WalkabilityScore';
import WeatherCard from './components/WeatherCard';
import SearchBar from './components/SearchBar';
import MapView from './components/MapView';
import SavedLocations from './components/SavedLocations';
import './App.css';

function App() {
  const [tab, setTab] = useState(0);
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [position, setPosition] = useState(null);
  const [locationName, setLocationName] = useState('');
  const [snackbar, setSnackbar] = useState({ open: false, msg: '', severity: 'info' });
  const [locDialogOpen, setLocDialogOpen] = useState(false);

  const fetchWeather = useCallback(async (lat, lng, name) => {
    setLoading(true);
    try {
      const { data } = await weatherApi.getWeather(lat, lng);
      setWeatherData(data);
      setPosition({ lat, lng });
      if (name) setLocationName(name);
      else {
        try {
          const { data: geo } = await weatherApi.reverseGeocode(lat, lng);
          if (geo) setLocationName(geo.name);
        } catch {}
      }
    } catch {
      setSnackbar({ open: true, msg: 'Failed to fetch weather', severity: 'error' });
    } finally {
      setLoading(false);
    }
  }, []);

  const requestLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setSnackbar({ open: true, msg: 'Geolocation not supported', severity: 'warning' });
      return;
    }
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => fetchWeather(pos.coords.latitude, pos.coords.longitude),
      () => {
        setSnackbar({ open: true, msg: 'Location access denied', severity: 'warning' });
        setLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }, [fetchWeather]);

  useEffect(() => {
    const timer = setTimeout(() => setLocDialogOpen(true), 500);
    return () => clearTimeout(timer);
  }, []);

  // iOS Safari fix: set root height to the actual visible viewport
  useEffect(() => {
    const root = document.getElementById('root');
    const applyHeight = () => {
      if (!root) return;
      const h = window.visualViewport ? window.visualViewport.height : window.innerHeight;
      root.style.height = `${h}px`;
    };
    applyHeight();
    window.addEventListener('resize', applyHeight);
    window.addEventListener('orientationchange', applyHeight);
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', applyHeight);
      window.visualViewport.addEventListener('scroll', applyHeight);
    }
    return () => {
      window.removeEventListener('resize', applyHeight);
      window.removeEventListener('orientationchange', applyHeight);
      if (window.visualViewport) {
        window.visualViewport.removeEventListener('resize', applyHeight);
        window.visualViewport.removeEventListener('scroll', applyHeight);
      }
    };
  }, []);

  const handleAllowLocation = () => {
    setLocDialogOpen(false);
    requestLocation();
  };

  const handleSearchSelect = (result) => {
    fetchWeather(result.latitude, result.longitude, result.name);
    setTab(0);
  };

  const handleSavedSelect = (loc) => {
    fetchWeather(loc.latitude, loc.longitude, loc.name);
    setTab(0);
  };

  const handleMarkerClick = () => {
    if (position) fetchWeather(position.lat, position.lng, locationName);
  };

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        bgcolor: '#f5f5f5',
      }}
    >
      {/* Header with Tabs */}
      <Paper elevation={1} sx={{ borderRadius: 0, zIndex: 10 }}>
        <Box className="safe-top" sx={{ px: 2, pt: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography variant="h6" sx={{ fontWeight: 700, flex: 1, fontSize: '1.25rem' }}>
            ShouldIWalk
          </Typography>
          <Button
            size="small"
            onClick={handleAllowLocation}
            sx={{ textTransform: 'none', minWidth: 'auto', px: 1.5 }}
          >
            <MyLocation fontSize="small" sx={{ mr: 0.5 }} />
            My Location
          </Button>
        </Box>
        <Tabs
          value={tab}
          onChange={(_, v) => setTab(v)}
          variant="fullWidth"
          sx={{
            '& .MuiTab-root': { minHeight: 48, py: 1, textTransform: 'none', fontSize: '0.95rem', fontWeight: 600 }
          }}
        >
          <Tab label="Weather" />
          <Tab label="Map" />
          <Tab label="Saved" />
        </Tabs>
      </Paper>

      {/* Content */}
      <Box
        sx={{
          flex: 1,
          overflow: 'auto',
          px: 1.5,
          py: 2,
          paddingBottom: 'calc(env(safe-area-inset-bottom) + 28px)',
          WebkitOverflowScrolling: 'touch',
        }}
      >
        {tab === 0 && (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            <SearchBar onSelect={handleSearchSelect} />

            {locationName && (
              <Typography variant="body2" sx={{ color: 'text.secondary', textAlign: 'center', pt: 0.5 }}>
                {locationName}
              </Typography>
            )}

            {loading && !weatherData && (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
                <CircularProgress />
              </Box>
            )}

            {weatherData && (
              <>
                <WalkabilityScore
                  score={weatherData.score}
                  description={weatherData.description}
                  color={weatherData.color}
                  factors={weatherData.factors}
                />
                <WeatherCard weather={weatherData.weather} />
              </>
            )}

            {!loading && !weatherData && (
              <Paper sx={{ p: 4, textAlign: 'center', borderRadius: 3, mt: 2 }}>
                <Typography variant="body1" sx={{ color: 'text.secondary' }}>
                  Tap "My Location" or search a place to get started
                </Typography>
              </Paper>
            )}
          </Box>
        )}

        {tab === 1 && (
          <Box sx={{ height: '100%', minHeight: 320 }}>
            <MapView position={position} onMarkerClick={handleMarkerClick} />
          </Box>
        )}

        {tab === 2 && (
          <SavedLocations onSelect={handleSavedSelect} />
        )}
      </Box>

      {/* Location Permission Dialog */}
      <Dialog open={locDialogOpen} onClose={() => setLocDialogOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle sx={{ pb: 1 }}>Allow location access?</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            ShouldIWalk uses your current location to show local weather and your walkability score.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setLocDialogOpen(false)}>Not now</Button>
          <Button variant="contained" onClick={handleAllowLocation}>Allow</Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        sx={{ pb: 4 }}
      >
        <Alert severity={snackbar.severity} onClose={() => setSnackbar({ ...snackbar, open: false })}>
          {snackbar.msg}
        </Alert>
      </Snackbar>
    </Box>
  );
}

export default App;
