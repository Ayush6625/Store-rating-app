import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 || err.response?.status === 403) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// Auth
export const login = (data) => api.post('/auth/login', data);
export const register = (data) => api.post('/auth/register', data);
export const updatePassword = (data) => api.put('/auth/password', data);

// Admin
export const getDashboardStats = () => api.get('/admin/dashboard');
export const getAdminUsers = (params) => api.get('/admin/users', { params });
export const getAdminUserById = (id) => api.get(`/admin/users/${id}`);
export const createAdminUser = (data) => api.post('/admin/users', data);
export const getAdminStores = (params) => api.get('/admin/stores', { params });
export const createAdminStore = (data) => api.post('/admin/stores', data);

// User / Stores
export const getStores = (params) => api.get('/stores', { params });
export const submitRating = (storeId, data) => api.post(`/stores/${storeId}/rate`, data);

// Store Owner
export const getOwnerDashboard = (params) => api.get('/stores/owner/dashboard', { params });

export default api;
