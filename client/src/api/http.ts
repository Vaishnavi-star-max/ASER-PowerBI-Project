import axios from 'axios';
import { getToken } from '../lib/storage';
import { clearStoredUser, clearToken } from '../lib/storage';

const baseURL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000';

export const http = axios.create({
  baseURL: baseURL.replace(/\/$/, ''),
});

http.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

http.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err?.response?.status as number | undefined;
    if (status === 401) {
      clearToken();
      clearStoredUser();
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(err);
  }
);
