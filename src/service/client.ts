import axios, { InternalAxiosRequestConfig } from 'axios';
import { handleMockResponse } from '../mocks';
import { ApiResponse } from '../types/api';

/**
 * NOTE:
 * Since we were unable to fix the CORS issue, I installed faker and tried to setup up some mocks based on the product spec to unblock development
 * Obviously it is not perfect, since it's not truly reactive as it would be with real data (especially in the chat), but at least this enables
 * us to see the components and how they would've worked with data. Will also allow us to debug futher on other machines to figure out the root cause.
 * If you want to use the real API, simply set `USE_MOCKS` to false, which will avoid setting `__isMock` to true, which is the attribute we listen to
 * to manipulate the promises to reject/resolve the mock data for now.
 */

const USE_MOCKS = true;

interface MockAxiosRequestConfig<T = any> extends InternalAxiosRequestConfig {
  mockResponse?: ApiResponse<T>;
}

const apiClient = axios.create({
  baseURL: 'https://ch-interviews-chat-app.preview.claimshero.io/api/',
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config: MockAxiosRequestConfig) => {
    const token = 'ch-interview:damian';
    const session = localStorage.getItem('session') || '';

    if (token) {
      config.headers.Authorization = token;
      config.headers['CH-Session'] = session;
    }

    console.debug(
      'API Request:',
      config.method?.toUpperCase(),
      config.url,
      config.data,
    );

    if (USE_MOCKS) {
      const mockResponse = handleMockResponse(config);
      if (mockResponse !== null) {
        console.debug('[DEBUG] using mock data for:', config.url);
        return Promise.reject({
          __isMock: true,
          data: mockResponse,
          config,
        });
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

apiClient.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error) => {
    if (error.__isMock) {
      return Promise.resolve(error.data);
    }
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  },
);

const api = {
  get: <T>(
    endpoint: string,
    params?: Record<string, any>,
  ): Promise<ApiResponse<T>> => {
    return apiClient.get(endpoint, { params });
  },

  post: <T>(
    endpoint: string,
    data?: Record<string, any>,
  ): Promise<ApiResponse<T>> => {
    return apiClient.post(endpoint, data);
  },

  setSession: (session: string) => {
    if (session) {
      localStorage.setItem('session', session);
    } else {
      localStorage.removeItem('session');
    }
  },
};

export default api;
