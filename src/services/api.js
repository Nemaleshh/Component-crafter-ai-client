import axios from 'axios';
import { clearStoredUser, getStoredUser } from './authStorage';

// Create an Axios instance with base URL
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'https://component-crafter-ai-server.onrender.com/api',
});

// Add a request interceptor to automatically attach the JWT token
api.interceptors.request.use((config) => {
  const user = getStoredUser();
  if (user && user.token) {
    config.headers.Authorization = `Bearer ${user.token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

api.interceptors.response.use((response) => response, (error) => {
  if (error.response?.status === 401) {
    clearStoredUser();
    if (typeof window !== 'undefined' && window.location.pathname !== '/login') {
      window.location.assign('/login');
    }
  }
  return Promise.reject(error);
});

export default api;
