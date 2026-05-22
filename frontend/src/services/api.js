import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = JSON.parse(localStorage.getItem('auth-storage'))?.state?.token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Add response interceptor for better error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.code === 'ERR_NETWORK') {
      console.error('❌ Backend server is not running on http://localhost:5000');
      console.error('Please start the backend: cd backend && npm run dev');
    } else if (error.response?.status === 401) {
      console.error('❌ Authentication failed. Please login again.');
      // Clear auth and redirect to login
      localStorage.removeItem('auth-storage');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  getMe: () => api.get('/auth/me'),
};

export const productsAPI = {
  getAll: () => api.get('/products'),
  getById: (id) => api.get(`/products/${id}`),
  create: (data) => api.post('/products', data),
};

export const tablesAPI = {
  getAll: () => api.get('/tables'),
  getById: (id) => api.get(`/tables/${id}`),
  create: (data) => api.post('/tables', data),
  update: (id, data) => api.patch(`/tables/${id}`, data),
};

export const ordersAPI = {
  getAll: () => api.get('/orders'),
  getById: (id) => api.get(`/orders/${id}`),
  create: (data) => api.post('/orders', data),
  update: (id, data) => api.patch(`/orders/${id}`, data),
  updateItemStatus: (orderId, itemId, status) => 
    api.patch(`/orders/${orderId}/items/${itemId}`, { status }),
};

export const reportsAPI = {
  getSales: (params) => api.get('/reports/sales', { params }),
  getKitchen: () => api.get('/reports/kitchen'),
};

export const emailAPI = {
  sendReceipt: (data) => api.post('/email/send-receipt', data),
};

export const sessionsAPI = {
  getAll: () => api.get('/sessions'),
  getCurrent: () => api.get('/sessions/current'),
  open: (data) => api.post('/sessions/open', data),
  close: (id) => api.patch(`/sessions/${id}/close`),
};

export default api;
