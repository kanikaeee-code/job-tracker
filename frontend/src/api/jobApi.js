
import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 20000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach authentication token.
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Handle expired sessions.
API.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url || '';

    const isPublicAuthRequest =
      requestUrl.includes('/auth/login') ||
      requestUrl.includes('/auth/signup');

    if (status === 401 && !isPublicAuthRequest) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');

      window.dispatchEvent(
        new Event('jobtrack:unauthorized')
      );
    }

    return Promise.reject(error);
  }
);

// Authentication APIs
export const signup = (userData) =>
  API.post('/auth/signup', userData);

export const login = (userData) =>
  API.post('/auth/login', userData);

export const getCurrentUser = () =>
  API.get('/auth/me');

// Job APIs
// Supports search, filters, sorting and pagination.
export const getJobs = (params = {}) =>
  API.get('/jobs', { params });

export const getJob = (id) =>
  API.get(`/jobs/${id}`);

export const createJob = (jobData) =>
  API.post('/jobs', jobData);

export const updateJob = (id, jobData) =>
  API.put(`/jobs/${id}`, jobData);

export const deleteJob = (id) =>
  API.delete(`/jobs/${id}`);

export const getStats = () =>
  API.get('/jobs/stats');

// Transaction APIs
export const getTransactions = () =>
  API.get('/transactions');

export default API;
