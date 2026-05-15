import { create } from 'axios';
import * as SecureStore from 'expo-secure-store';
import { BASE_URL, SITE_ID } from '../../constants/Endpoints';

const api = create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'X-Site-Id': String(SITE_ID),
  },
  timeout: 30000,
});

api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync('auth_token');
  const url = String(config.url ?? '').toLowerCase();
  const isLoginRequest =
    url.includes('/api/account/login') ||
    url.includes('/api/account/clientlogin') ||
    url.includes('/api/account/mobileapplogin');

  if (token && !config.headers.Authorization && !isLoginRequest) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  // Always send siteId in every request body for POST calls
  const isFormData =
    typeof FormData !== 'undefined' && config.data instanceof FormData;

  if (config.method === 'post' && config.data && !isFormData) {
    const body = typeof config.data === 'string' ? JSON.parse(config.data) : config.data;
    config.data = JSON.stringify({ ...body, siteId: SITE_ID });
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    // Only auto-logout on 401 from auth endpoints, not data endpoints
    const url: string = error.config?.url || '';
    const isAuthEndpoint = url.includes('/Api/Account/');
    if (error.response?.status === 401 && isAuthEndpoint) {
      await SecureStore.deleteItemAsync('auth_token');
      await SecureStore.deleteItemAsync('user_data');
    }
    return Promise.reject(error);
  }
);

export default api;
