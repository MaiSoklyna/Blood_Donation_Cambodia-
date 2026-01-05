/**
 * API Client - Axios instance with interceptors
 * FIXED: Matches backend routes exactly
 */
import axios from 'axios';

// Create axios instance - NO /api suffix (backend doesn't use it)
const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - add auth token
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('app_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle errors
API.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('app_token');
      localStorage.removeItem('user');
      if (window.location.pathname !== '/login' && window.location.pathname !== '/') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// ============ AUTH ============
export const authApi = {
  login: (firebaseToken) => API.post('/auth/login', { firebaseToken }),
};

// ============ PROFILE ============
export const profileApi = {
  get: () => API.get('/profile'),
  
  update: (data) => API.post('/profile', data),
};

// ============ EVENTS ============
export const eventsApi = {
  getAll: () => API.get('/events'),
  getById: (id) => API.get(`/events/${id}`),
  create: (data) => API.post('/events', data),
  update: (id, data) => API.put(`/events/${id}`, data),
  delete: (id) => API.delete(`/events/${id}`),
  register: (id) => API.post(`/events/${id}/register`),
  
};

// ============ HOSPITALS ============
export const hospitalsApi = {
  getAll: () => API.get('/hospitals'),
  getById: (id) => API.get(`/hospitals/${id}`),
  create: (data) => API.post('/hospitals', data),
  update: (id, data) => API.put(`/hospitals/${id}`, data),
  delete: (id) => API.delete(`/hospitals/${id}`),
};

// ============ DONATIONS ============
export const donationsApi = {
  getMine: () => API.get('/donations/me'),
  getAll: () => API.get('/donations'),
  updateStatus: (id, data) => API.put(`/donations/${id}/status`, data),
};

// ============ BENEFITS ============
export const benefitsApi = {
  getMine: () => API.get('/benefits/me'),
};

// ============ BLOOD MARKET ============
// FIXED: Route is /blood-market (matches backend)
export const bloodMarketApi = {
  getAll: (params) => API.get('/blood-market', { params }),
  create: (data) => API.post('/blood-market', data),
  close: (id) => API.post(`/blood-market/${id}/close`),
  delete: (id) => API.delete(`/blood-market/${id}`),
};

// ============ TIPS ============
export const tipsApi = {
  getAll: () => API.get('/tips'),
  create: (data) => API.post('/tips', data),
  update: (id, data) => API.put(`/tips/${id}`, data),
  delete: (id) => API.delete(`/tips/${id}`),
};

// ============ TESTIMONIALS ============
// FIXED: Admin approve route is /testimonials/admin/:id/approve
export const testimonialsApi = {
  getAll: () => API.get('/testimonials'),
  create: (data) => API.post('/testimonials', data),
  approve: (id) => API.put(`/testimonials/admin/${id}/approve`),
  delete: (id) => API.delete(`/testimonials/${id}`),
};

// ============ NEWSLETTER ============
export const newsletterApi = {
  subscribe: (email) => API.post('/newsletter/subscribe', { email }),
  unsubscribe: (email) => API.post('/newsletter/unsubscribe', { email }),
  getAll: () => API.get('/newsletter'),
};

// ============ USERS (Admin) ============
export const usersApi = {
  getAll: () => API.get('/users'),
  updateRole: (id, role) => API.put(`/users/${id}/role`, { role }),
  delete: (id) => API.delete(`/users/${id}`),
};

export default API;