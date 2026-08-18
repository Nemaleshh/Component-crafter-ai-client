import axios from 'axios';
import { getStoredUser } from '../utils/storage';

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

export default api;
