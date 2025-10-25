import axios from 'axios';

// Базовый URL для API
const API_BASE_URL = 'http://localhost:8000/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    console.log('Отправка запроса:', config.method?.toUpperCase(), config.url);
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    console.error('Ошибка в запросе:', error);
    return Promise.reject(error);
  }
);

// Интерцептор для логирования ответов
api.interceptors.response.use(
  (response) => {
    console.log('Получен ответ:', response.status, response.config.url);
    return response;
  },
  (error) => {
    console.error('Ошибка ответа:', error.response?.status, error.config?.url);
    console.error('Детали ошибки:', error.response?.data);
    if (error.response?.status === 401) {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);
// API для проектов
export const projectAPI = {
  getAll: (params?: any) => api.get('/projects', { params }),
  getById: (id: string) => api.get(`/projects/${id}`),
  create: (data: any) => api.post('/projects', data),
  update: (id: string, data: any) => api.put(`/projects/${id}`, data),
  delete: (id: string) => api.delete(`/projects/${id}`),
  getReferenceData: () => api.get('/projects/ref/data'),
};

// API для отчетов
export const reportAPI = {
  generate: (data: any) => api.post('/reports', data),
  getDashboard: () => api.get('/reports/dashboard'),
};

// API для аутентификации
export const authAPI = {
  login: (credentials: any) => api.post('/auth/login', credentials),
  register: (data: any) => api.post('/auth/register', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data: any) => api.put('/auth/profile', data),
  verify2FA: (code: string) => api.post('/auth/2fa', { code }),
};
// API для экспорта
export const exportAPI = {
  exportReport: (data: any) => api.post('/reports/export/excel', data, { 
    responseType: 'blob' 
  }),
  exportDashboard: () => api.get('/reports/export/dashboard', { 
    responseType: 'blob' 
  }),
};