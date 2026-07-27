import { create } from 'zustand';
import api, { checkBackendHealth } from '../engine/api.js';

const readStoredJson = (key, fallback) => {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

const useAuthStore = create((set, get) => ({
  user: readStoredJson('codeflow_user', null),
  token: localStorage.getItem('codeflow_token') || null,
  isAuthenticated: !!localStorage.getItem('codeflow_token'),
  isLoading: false,
  error: null,
  backendOnline: null, // null = unknown, true/false = checked

  // Check backend connectivity
  checkBackend: async () => {
    const online = await checkBackendHealth();
    set({ backendOnline: online });
    return online;
  },

  googleLogin: async (credential) => {
    set({ isLoading: true, error: null });
    try {
      const data = await api.post('/api/auth/google', { credential });
      const userData = {
        id: data.id,
        name: data.name || data.username,
        email: data.email,
        branch: data.branch,
        collegeName: data.collegeName,
        role: data.role,
      };
      localStorage.setItem('codeflow_token', data.token);
      localStorage.setItem('codeflow_user', JSON.stringify(userData));
      set({ user: userData, token: data.token, isAuthenticated: true, isLoading: false });
      return true;
    } catch (err) {
      // Fallback: decode JWT and create local session
      if (err.message === 'Failed to fetch' || err.message?.includes('NetworkError') || err.message?.includes('fetch')) {
        try {
          const payload = JSON.parse(atob(credential.split('.')[1]));
          const userData = {
            id: Date.now(),
            name: payload.name || payload.email?.split('@')[0] || 'GoogleUser',
            email: payload.email || 'user@gmail.com',
          };
          const token = 'google-' + btoa(userData.name + ':' + Date.now());
          localStorage.setItem('codeflow_token', token);
          localStorage.setItem('codeflow_user', JSON.stringify(userData));
          set({ user: userData, token, isAuthenticated: true, isLoading: false, backendOnline: false });
          return true;
        } catch {
          set({ error: 'Google Sign-In failed (offline mode)', isLoading: false });
          return false;
        }
      }
      set({ error: err.message, isLoading: false });
      return false;
    }
  },

  /**
   * Login with email + password
   * Backend: POST /api/login { email, password }
   * Returns: { message, token, id, name, email, branch, collegeName, role }
   */
  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const data = await api.post('/api/login', { email, password });
      const userData = {
        id: data.id,
        name: data.name,
        email: data.email,
        branch: data.branch,
        collegeName: data.collegeName,
        role: data.role,
      };
      localStorage.setItem('codeflow_token', data.token);
      localStorage.setItem('codeflow_user', JSON.stringify(userData));
      set({ user: userData, token: data.token, isAuthenticated: true, isLoading: false, backendOnline: true });
      return true;
    } catch (err) {
      // Fallback: if backend is unreachable, try local dummy auth
      if (err.message === 'Failed to fetch' || err.message?.includes('NetworkError') || err.message?.includes('fetch')) {
        set({ backendOnline: false });
        return get()._localLogin(email, password);
      }
      set({ error: err.message, isLoading: false });
      return false;
    }
  },

  /**
   * Register with name, email, password + optional branch, collegeName
   * Backend: POST /api/register { name, email, password, branch, collegeName }
   * Returns: { id, name, email, branch, collegeName, role, token }
   */
  register: async (name, email, password, branch = '', collegeName = '') => {
    set({ isLoading: true, error: null });
    try {
      const data = await api.post('/api/register', { name, email, password, branch, collegeName });
      const userData = {
        id: data.id,
        name: data.name,
        email: data.email,
        branch: data.branch,
        collegeName: data.collegeName,
        role: data.role,
      };
      localStorage.setItem('codeflow_token', data.token);
      localStorage.setItem('codeflow_user', JSON.stringify(userData));
      set({ user: userData, token: data.token, isAuthenticated: true, isLoading: false, backendOnline: true });
      return true;
    } catch (err) {
      // Fallback: if backend is unreachable, try local dummy auth
      if (err.message === 'Failed to fetch' || err.message?.includes('NetworkError') || err.message?.includes('fetch')) {
        set({ backendOnline: false });
        return get()._localRegister(name, email, password);
      }
      set({ error: err.message, isLoading: false });
      return false;
    }
  },

  // Fetch current user profile from backend
  fetchProfile: async () => {
    const state = get();
    if (!state.token || state.token.startsWith('local-') || state.token.startsWith('google-')) return;
    try {
      const data = await api.get(`/api/user/email/${state.user?.email}`);
      const userData = {
        id: data.id,
        name: data.name,
        email: data.email,
        branch: data.branch,
        collegeName: data.collegeName,
        role: data.role,
      };
      localStorage.setItem('codeflow_user', JSON.stringify(userData));
      set({ user: userData });
    } catch {
      // Silently fail — user data from login is still valid
    }
  },

  // Update user profile
  updateProfile: async (updates) => {
    const state = get();
    set({ isLoading: true, error: null });
    try {
      const data = await api.put(`/api/update/${state.user.id}`, {
        name: updates.name || state.user.name,
        email: updates.email || state.user.email,
        password: updates.password || '',
        branch: updates.branch || state.user.branch || '',
        collegeName: updates.collegeName || state.user.collegeName || '',
      });
      const userData = {
        id: data.id,
        name: data.name,
        email: data.email,
        branch: data.branch,
        collegeName: data.collegeName,
        role: data.role || state.user.role,
      };
      localStorage.setItem('codeflow_user', JSON.stringify(userData));
      set({ user: userData, isLoading: false });
      return true;
    } catch (err) {
      set({ error: err.message, isLoading: false });
      return false;
    }
  },

  // Local fallback auth (when backend is unavailable)
  _localLogin: (email, password) => {
    const stored = readStoredJson('codeflow_users', []);
    const user = stored.find((u) => u.email === email);
    if (!user) {
      set({ error: 'Invalid email or password (offline mode)', isLoading: false });
      return false;
    }
    if (user.password !== password) {
      set({ error: 'Invalid email or password (offline mode)', isLoading: false });
      return false;
    }
    const token = 'local-' + btoa(email + ':' + Date.now());
    const userData = { id: user.id, name: user.name, email: user.email };
    localStorage.setItem('codeflow_token', token);
    localStorage.setItem('codeflow_user', JSON.stringify(userData));
    set({ user: userData, token, isAuthenticated: true, isLoading: false });
    return true;
  },

  _localRegister: (name, email, password) => {
    if (!name || name.length < 2) {
      set({ error: 'Name must be at least 2 characters', isLoading: false });
      return false;
    }
    if (!email || !email.includes('@')) {
      set({ error: 'Valid email is required', isLoading: false });
      return false;
    }
    if (!password || password.length < 6) {
      set({ error: 'Password must be at least 6 characters', isLoading: false });
      return false;
    }

    const stored = readStoredJson('codeflow_users', []);
    if (stored.find((u) => u.email === email)) {
      set({ error: 'Email already registered (offline mode)', isLoading: false });
      return false;
    }

    const newUser = {
      id: Date.now(),
      name,
      email,
      password, // stored locally only for offline demo
    };
    stored.push(newUser);
    localStorage.setItem('codeflow_users', JSON.stringify(stored));

    const token = 'local-' + btoa(email + ':' + Date.now());
    const userData = { id: newUser.id, name, email };
    localStorage.setItem('codeflow_token', token);
    localStorage.setItem('codeflow_user', JSON.stringify(userData));
    set({ user: userData, token, isAuthenticated: true, isLoading: false });
    return true;
  },

  logout: () => {
    localStorage.removeItem('codeflow_token');
    localStorage.removeItem('codeflow_user');
    set({ user: null, token: null, isAuthenticated: false, error: null, backendOnline: null });
  },

  clearError: () => set({ error: null }),
}));

export default useAuthStore;
