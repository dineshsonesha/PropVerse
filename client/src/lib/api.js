import axios from 'axios';
import { authStorage } from './authStorage';

const API = import.meta.env.VITE_API_URL;

if (!API) {
  throw new Error('Missing VITE_API_URL. Configure it in client/.env or Vercel environment variables.');
}

const api = axios.create({
  baseURL: API,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

api.interceptors.request.use(
  (config) => {
    const token = authStorage.getToken();
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const refreshToken = authStorage.getRefreshToken();
        if (refreshToken) {
          const res = await axios.post(`${API}/auth/refresh`, { refreshToken });
          const { accessToken } = res.data;
          authStorage.setToken(accessToken);
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          return api(originalRequest);
        }
      } catch {
        authStorage.clearAll();
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
