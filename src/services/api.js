import axios from 'axios';
import { readJSON, removeItem } from '../utils/storage';

export const UNAUTHORIZED_EVENT = 'crafter:unauthorized';

// Create an Axios instance with base URL
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'https://component-crafter-ai-server.onrender.com/api',
});

// Add a request interceptor to automatically attach the JWT token
api.interceptors.request.use((config) => {
  const user = readJSON('user');
  if (user && user.token) {
    config.headers.Authorization = `Bearer ${user.token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// An expired or rejected token must not leave a stale session behind: drop it
// and let the app react instead of failing every subsequent request silently.
api.interceptors.response.use((response) => response, (error) => {
  if (error.response?.status === 401) {
    removeItem('user');
    window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
  }
  return Promise.reject(error);
});

export default api;
