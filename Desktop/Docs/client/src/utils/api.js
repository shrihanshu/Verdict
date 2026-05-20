import axios from 'axios';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5001/api',
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    console.log('API Request:', config.method?.toUpperCase(), config.url, config.data);
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    console.error('API Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => {
    console.log('API Response:', response.data);
    return response.data;
  },
  (error) => {
    console.error('API Error:', error);
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error.response?.data || error.message);
  }
);

// Auth API
export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (username, email, password) => api.post('/auth/register', { username, email, password }),
  logout: () => api.post('/auth/logout'),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (updates) => api.put('/auth/profile', updates),
  changePassword: (currentPassword, newPassword) => api.put('/auth/change-password', { currentPassword, newPassword }),
  searchUsers: (query) => api.get(`/auth/search?q=${encodeURIComponent(query)}`),
};

// Documents API
export const documentsAPI = {
  // Document CRUD
  createDocument: (data) => api.post('/documents', data),
  getDocuments: (params = {}) => api.get('/documents', { params }),
  getDocument: (documentId) => api.get(`/documents/${documentId}`),
  updateDocument: (documentId, data) => api.put(`/documents/${documentId}`, data),
  deleteDocument: (documentId) => api.delete(`/documents/${documentId}`),
  
  // Collaboration
  addCollaborator: (documentId, userId, permission) => 
    api.post(`/documents/${documentId}/collaborators`, { userId, permission }),
  removeCollaborator: (documentId, userId) => 
    api.delete(`/documents/${documentId}/collaborators/${userId}`),
  
  // Version management
  getVersions: (documentId) => api.get(`/documents/${documentId}/versions`),
  rollbackToVersion: (documentId, version) => 
    api.post(`/documents/${documentId}/rollback/${version}`),
  
  // Search
  searchPublicDocuments: (query, params = {}) => 
    api.get('/documents/search/public', { params: { q: query, ...params } }),
};

// Health check
export const healthAPI = {
  check: () => api.get('/health'),
};

export default api; 