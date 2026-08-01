import axios from 'axios';

const getApiBase = () => {
  if (process.env.REACT_APP_API_URL) return process.env.REACT_APP_API_URL;
  const host = window.location.hostname || 'localhost';
  return `http://${host}:5136`;
};

const api = axios.create({
  baseURL: getApiBase(),
  headers: { 'Content-Type': 'application/json' }
});

export const weatherApi = {
  getWeather: (lat, lng) => api.get(`/api/weather/${lat}/${lng}`),
  geocode: (query) => api.get('/api/weather/geocode', { params: { q: query } }),
  reverseGeocode: (lat, lng) => api.get('/api/weather/reverse-geocode', { params: { lat, lng } }),
};

export const locationApi = {
  getAll: () => api.get('/api/locations'),
  getById: (id) => api.get(`/api/locations/${id}`),
  create: (data) => api.post('/api/locations', data),
  update: (id, data) => api.put(`/api/locations/${id}`, data),
  delete: (id) => api.delete(`/api/locations/${id}`),
  toggleFavorite: (id) => api.post(`/api/locations/${id}/favorite`),
};

export default api;
