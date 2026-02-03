import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor for token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      const refreshToken = localStorage.getItem('refresh_token');
      if (refreshToken) {
        try {
          const { data } = await axios.post(`${API_BASE_URL}/auth/refresh`, {
            refresh_token: refreshToken,
          });
          
          localStorage.setItem('access_token', data.access_token);
          localStorage.setItem('refresh_token', data.refresh_token);
          
          originalRequest.headers.Authorization = `Bearer ${data.access_token}`;
          return api(originalRequest);
        } catch (refreshError) {
          localStorage.removeItem('access_token');
          localStorage.removeItem('refresh_token');
          window.location.href = '/login';
        }
      }
    }
    
    return Promise.reject(error);
  }
);

// Public API
export const publicApi = {
  // Get active subscription plans
  getPlans: async () => {
    const { data } = await api.get('/public/plans');
    return data;
  },
  
  // Upload payment proof
  uploadPaymentProof: async (planId, method, amount, file) => {
    const formData = new FormData();
    formData.append('plan_id', planId);
    formData.append('method', method);
    formData.append('amount', amount);
    formData.append('file', file);
    const { data } = await api.post('/public/payment-proof', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  // Submit text for AI content check
  submitCheck: async (text, file = null) => {
    const formData = new FormData();
    if (text) formData.append('text', text);
    if (file) formData.append('file', file);
    
    const { data } = await api.post('/public/check', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  
  // Get check result
  getCheckResult: async (checkId) => {
    const { data } = await api.get(`/public/check/${checkId}`);
    return data;
  },

  // Humanize AI-detected text
  humanizeText: async (checkId) => {
    const { data } = await api.post(`/public/humanize/${checkId}`);
    return data;
  },
};

// Auth API  
export const authApi = {
  register: async (email, password, name) => {
    const { data } = await api.post('/auth/register', { email, password, name });
    return data;
  },
  
  login: async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('access_token', data.access_token);
    localStorage.setItem('refresh_token', data.refresh_token);
    return data;
  },
  
  logout: () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
  },
};

// Premium API
export const premiumApi = {
  getProfile: async () => {
    const { data } = await api.get('/premium/me');
    return data;
  },
  
  submitCheck: async (text, file = null) => {
    const formData = new FormData();
    if (text) formData.append('text', text);
    if (file) formData.append('file', file);
    
    const { data } = await api.post('/premium/check', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  
  getHistory: async (page = 1, pageSize = 20) => {
    const { data } = await api.get('/premium/history', {
      params: { page, page_size: pageSize },
    });
    return data;
  },
  deleteHistory: async () => {
    await api.delete('/premium/history');
  },
  
  deleteCheck: async (checkId) => {
    await api.delete(`/premium/check/${checkId}`);
  },
  
  getCheckResult: async (checkId) => {
    const { data } = await api.get(`/premium/check/${checkId}`);
    return data;
  },

  // Humanize AI-detected text
  humanizeText: async (checkId) => {
    const { data } = await api.post(`/premium/humanize/${checkId}`);
    return data;
  },
};

// Admin API
export const adminApi = {
  // Dashboard stats
  getStats: async () => {
    const { data } = await api.get('/admin/stats');
    return data;
  },
  
  getRecentActivity: async (limit = 5) => {
    const { data } = await api.get('/admin/activity', { params: { limit } });
    return data;
  },
  
  // Corpus management
  listCorpus: async (page = 1, pageSize = 50, isActive = null) => {
    const params = { page, page_size: pageSize };
    if (isActive !== null) params.is_active = isActive;
    const { data } = await api.get('/admin/corpus', { params });
    return data;
  },
  
  uploadCorpus: async (file, title = null, sourceType = 'internal') => {
    const formData = new FormData();
    formData.append('file', file);
    if (title) formData.append('title', title);
    formData.append('source_type', sourceType);
    const { data } = await api.post('/admin/corpus', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  
  updateCorpus: async (docId, updates) => {
    const { data } = await api.patch(`/admin/corpus/${docId}`, updates);
    return data;
  },
  
  deleteCorpus: async (docId) => {
    const { data } = await api.delete(`/admin/corpus/${docId}`);
    return data;
  },
  
  // Config management
  getConfig: async () => {
    const { data } = await api.get('/admin/config');
    return data;
  },
  
  updateConfig: async (config) => {
    const { data } = await api.put('/admin/config', config);
    return data;
  },
  
  // Plans management
  listPlans: async () => {
    const { data } = await api.get('/admin/plans');
    return data;
  },
  
  createPlan: async (plan) => {
    const { data } = await api.post('/admin/plans', plan);
    return data;
  },
  
  updatePlan: async (planId, plan) => {
    const { data } = await api.put(`/admin/plans/${planId}`, plan);
    return data;
  },
  
  deletePlan: async (planId) => {
    const { data } = await api.delete(`/admin/plans/${planId}`);
    return data;
  },
  
  // User management
  listUsers: async () => {
    const { data } = await api.get('/admin/users');
    return data;
  },
  
  createUser: async (userData) => {
    const { data } = await api.post('/admin/users', userData);
    return data;
  },
  
  updateUser: async (userId, updates) => {
    const { data } = await api.patch(`/admin/users/${userId}`, updates);
    return data;
  },
  
  deleteUser: async (userId) => {
    const { data } = await api.delete(`/admin/users/${userId}`);
    return data;
  },
  
  assignUserPlan: async (userId, planId) => {
    const { data } = await api.post(`/admin/users/${userId}/plan`, { plan_id: planId });
    return data;
  },
  
  // Payments management
  listPayments: async () => {
    const { data } = await api.get('/admin/payments');
    return data;
  },
  
  reviewPayment: async (paymentId, status, note = null) => {
    const { data } = await api.post(`/admin/payments/${paymentId}/review`, { status, note });
    return data;
  },
};

export default api;
