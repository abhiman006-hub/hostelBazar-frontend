import axios from 'axios';
import { normalizeApiError } from '../utils/errorHandler';

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:4000/api/v1'
).replace(/\/$/, '');

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 20000,
  headers: {
    Accept: 'application/json',
  },
});

const unauthorizedListeners = new Set();

export const onUnauthorized = (callback) => {
  unauthorizedListeners.add(callback);
  return () => unauthorizedListeners.delete(callback);
};

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const normalized = normalizeApiError(error);
    const requestUrl = error?.config?.url || '';

    const isAuthProbeOrAction =
      requestUrl.includes('/auth/me') ||
      requestUrl.includes('/auth/login') ||
      requestUrl.includes('/auth/register') ||
      requestUrl.includes('/auth/logout');

    if (normalized.status === 401 && !isAuthProbeOrAction) {
      for (const listener of unauthorizedListeners) {
        listener(normalized);
      }
    }

    return Promise.reject(normalized);
  }
);

export default api;
