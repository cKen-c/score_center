import axios from 'axios';

const API_URL = '/api';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Intercepteur pour ajouter le token JWT
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Intercepteur pour gérer les erreurs 401
// Le logout effectif (setUser(null)) est géré via window event dans AuthContext
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.dispatchEvent(new Event('auth:logout'));
    }
    return Promise.reject(error);
  }
);

export default api;

// ──── Auth ────
export const authApi = {
  login: (username, password) => api.post('/login', { username, password }),
  register: (data) => api.post('/register', data),
  me: () => api.get('/me'),
  updateProfile: (data) => api.put('/profile', data),
  deleteAccount: () => api.delete('/profile'),
};

// ──── Football API (proxy via backend) ────
export const footballApi = {
  getCompetitions: () => api.get('/football/competitions'),
  getCompetition: (code) => api.get(`/football/competitions/${code}`),
  getStandings: (code, params) => api.get(`/football/competitions/${code}/standings`, { params }),
  getMatches: (code, params) => api.get(`/football/competitions/${code}/matches`, { params }),
  getTodayMatches: (params) => api.get('/football/matches', { params }),
  getMatch: (id) => api.get(`/football/matches/${id}`),
  getTeams: (code, params) => api.get(`/football/competitions/${code}/teams`, { params }),
  getTeam: (id) => api.get(`/football/teams/${id}`),
  getTeamMatches: (id, params) => api.get(`/football/teams/${id}/matches`, { params }),
  getScorers: (code, params) => api.get(`/football/competitions/${code}/scorers`, { params }),
  getPerson: (id) => api.get(`/football/persons/${id}`),
  getHead2Head: (id, params) => api.get(`/football/matches/${id}/head2head`, { params }),
};

// ──── Comments ────
export const commentsApi = {
  getByMatch: (matchId) => api.get(`/comments/match/${matchId}`),
  create: (data) => api.post('/comments', data),
  update: (id, data) => api.put(`/comments/${id}`, data),
  delete: (id) => api.delete(`/comments/${id}`),
  toggleLike: (id) => api.post(`/comments/${id}/like`),
};

// ──── Favorites ────
export const favoritesApi = {
  list: () => api.get('/favorites'),
  ids: () => api.get('/favorites/ids'),
  toggle: (data) => api.post('/favorites/toggle', data),
};

// ──── Contact ────
export const contactApi = {
  send: (data) => api.post('/contact', data),
};

// ──── Admin ────
export const adminApi = {
  dashboard: () => api.get('/admin/dashboard'),
  // Sports
  getSports: () => api.get('/admin/sports'),
  createSport: (data) => api.post('/admin/sports', data),
  updateSport: (id, data) => api.put(`/admin/sports/${id}`, data),
  deleteSport: (id) => api.delete(`/admin/sports/${id}`),
  // Leagues
  getLeagues: () => api.get('/admin/leagues'),
  createLeague: (data) => api.post('/admin/leagues', data),
  updateLeague: (id, data) => api.put(`/admin/leagues/${id}`, data),
  deleteLeague: (id) => api.delete(`/admin/leagues/${id}`),
  // Matches
  getMatches: () => api.get('/admin/matches'),
  updateMatch: (id, data) => api.put(`/admin/matches/${id}`, data),
  deleteMatch: (id) => api.delete(`/admin/matches/${id}`),
  // Users
  getUsers: () => api.get('/admin/users'),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  // Comments
  getComments: () => api.get('/admin/comments'),
  deleteComment: (id) => api.delete(`/admin/comments/${id}`),
  // Sync
  sync: (data) => api.post('/admin/sync', data),
};
