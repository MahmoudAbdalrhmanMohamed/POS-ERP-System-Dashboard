// src/services/api.js
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_APP_API_URL_NEW,
});

// Request interceptor to check online status
api.interceptors.request.use(
  (config) => {
    if (!navigator.onLine) {
      throw new axios.Cancel("Offline: Request canceled");
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

export default api;
