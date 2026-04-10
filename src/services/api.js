import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || '/api';

// Create axios instance — credentials sent so httpOnly JWT cookie is included
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

const proxyClient = axios.create({
  withCredentials: true,
});

// Redirect to auth on expired/invalid session
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear any stale local state and reload to trigger session check
      localStorage.removeItem('username');
      window.dispatchEvent(new Event('session-expired'));
    }
    return Promise.reject(error);
  }
);

// Auth endpoints
export const authAPI = {
  signup: (username, email, password) =>
    apiClient.post('/auth/signup', { username, email, password }),

  login: (username, password) =>
    apiClient.post('/auth/login', { username, password }),

  logout: () => apiClient.post('/auth/logout'),

  me: () => apiClient.get('/auth/me'),

  forgotPassword: (email) =>
    apiClient.post('/auth/forgot-password', { email }),

  resetPassword: (token, newPassword) =>
    apiClient.post('/auth/reset-password', { token, newPassword }),
};

// Media endpoints
export const mediaAPI = {
  getAll: () => apiClient.get('/media'),

  getById: (id) => apiClient.get(`/media/${id}`),

  analyze: (id) => apiClient.get(`/media/${id}/analyze`),

  compare: (id, otherId) => apiClient.get(`/media/${id}/analyze/compare/${otherId}`),

  downloadPianoMidi: (id, otherId) =>
    apiClient.get(`/media/${id}/analyze/compare/${otherId}/piano-midi`, {
      responseType: 'blob',
    }),

  findMatches: (id) => apiClient.get(`/media/${id}/analyze/matches`),

  analyzeUpload: (file, timestamp) => {
    const formData = new FormData();
    formData.append('file', file);
    return proxyClient.post('/proxy/audio-check', formData, {
      params: { timestamp },
    });
  },

  compareUploads: (fileA, fileB) => {
    const formData = new FormData();
    formData.append('fileA', fileA);
    formData.append('fileB', fileB);
    return proxyClient.post('/proxy/audio-compare', formData);
  },

  create: (media, file) => {
    if (file) {
      const formData = new FormData();
      formData.append(
        'metadata',
        new Blob([JSON.stringify(media)], { type: 'application/json' })
      );
      formData.append('file', file);
      // Do NOT set Content-Type — browser sets it automatically with correct multipart boundary
      return apiClient.post('/media', formData);
    }

    return apiClient.post('/media', media);
  },

  update: (id, media, file) => {
    if (file) {
      const formData = new FormData();
      formData.append(
        'metadata',
        new Blob([JSON.stringify(media)], { type: 'application/json' })
      );
      formData.append('file', file);
      // Do NOT set Content-Type — browser sets it automatically with correct multipart boundary
      return apiClient.put(`/media/${id}`, formData);
    }

    return apiClient.put(`/media/${id}`, media);
  },

  delete: (id) => apiClient.delete(`/media/${id}`),
};

export default apiClient;
