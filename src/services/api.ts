import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { store } from '@/store';
import { logout, setTokens } from '@/store/slices/authSlice';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const state = store.getState();
    const token = state.auth.accessToken;
    
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };
    
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      const state = store.getState();
      const refreshToken = state.auth.refreshToken;
      
      if (refreshToken) {
        try {
          const response = await axios.post(`${API_BASE_URL}/auth/refresh-token`, {
            refreshToken,
          });
          
          const { accessToken, refreshToken: newRefreshToken } = response.data.data;
          
          store.dispatch(setTokens({ accessToken, refreshToken: newRefreshToken }));
          
          if (originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          }
          
          return api(originalRequest);
        } catch (refreshError) {
          store.dispatch(logout());
          return Promise.reject(refreshError);
        }
      }
    }
    
    return Promise.reject(error);
  }
);

// Auth API
export const authApi = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  
  register: (name: string, email: string, password: string) =>
    api.post('/auth/register', { name, email, password }),
  
  logout: (refreshToken: string) =>
    api.post('/auth/logout', { refreshToken }),
  
  getMe: () => api.get('/auth/me'),
  
  refreshToken: (refreshToken: string) =>
    api.post('/auth/refresh-token', { refreshToken }),
};

// Products API
export const productsApi = {
  getPublicProducts: (params: Record<string, string | number | null | undefined>) =>
    api.get('/products/public', { params }),
  
  getProductBySlug: (slug: string) =>
    api.get(`/products/public/${slug}`),
  
  getMyProducts: (params: Record<string, string | number | null | undefined>) =>
    api.get('/products', { params }),
  
  getProductByUuid: (uuid: string) =>
    api.get(`/products/${uuid}`),
  
  createProduct: (formData: FormData) =>
    api.post('/products', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  
  updateProduct: (uuid: string, formData: FormData) =>
    api.put(`/products/${uuid}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  
  deleteProduct: (uuid: string) =>
    api.delete(`/products/${uuid}`),
};

// Categories API
export const categoriesApi = {
  getPublicCategories: () =>
    api.get('/categories/public'),
  
  getAllCategories: () =>
    api.get('/categories'),
  
  getCategoryById: (id: number) =>
    api.get(`/categories/${id}`),
  
  createCategory: (data: { name: string; description?: string }) =>
    api.post('/categories', data),
  
  updateCategory: (id: number, data: { name?: string; description?: string; is_active?: boolean }) =>
    api.put(`/categories/${id}`, data),
  
  deleteCategory: (id: number) =>
    api.delete(`/categories/${id}`),
};

// Users API (Super Admin)
export const usersApi = {
  getAllUsers: (params: { page: number; limit: number }) =>
    api.get('/users', { params }),
  
  getAdmins: (params: { page: number; limit: number }) =>
    api.get('/users/admins', { params }),
  
  getCustomers: (params: { page: number; limit: number }) =>
    api.get('/users/customers', { params }),
  
  getUserByUuid: (uuid: string) =>
    api.get(`/users/${uuid}`),
  
  updateUser: (uuid: string, data: { name?: string; is_active?: boolean }) =>
    api.put(`/users/${uuid}`, data),
  
  promoteToAdmin: (uuid: string) =>
    api.patch(`/users/${uuid}/promote`),
  
  demoteToCustomer: (uuid: string) =>
    api.patch(`/users/${uuid}/demote`),
  
  deleteUser: (uuid: string) =>
    api.delete(`/users/${uuid}`),
};

// Dashboard API
export const dashboardApi = {
  getStats: () => api.get('/dashboard/stats'),
};

export default api;
