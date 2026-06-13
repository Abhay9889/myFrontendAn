import { create } from 'zustand';
import api from '../engine/api.js';

const useAuthStore = create((set) => ({
  user: JSON.parse(localStorage.getItem('codeflow_user') || 'null'),
  token: localStorage.getItem('codeflow_token') || null,
  isAuthenticated: !!localStorage.getItem('codeflow_token'),
  isLoading: false,
  error: null,

  login: async (username, password) => {
    set({ isLoading: true, error: null });
    try {
      const data = await api.post('/api/auth/login', { username, password });
      localStorage.setItem('codeflow_token', data.token);
      localStorage.setItem('codeflow_user', JSON.stringify(data.user));
      set({ user: data.user, token: data.token, isAuthenticated: true, isLoading: false });
      return true;
    } catch (err) {
      // Fallback: if backend is unreachable, try local dummy auth
      if (err.message === 'Failed to fetch' || err.message?.includes('NetworkError') || err.message?.includes('fetch')) {
        return useAuthStore.getState()._localLogin(username, password);
      }
      set({ error: err.message, isLoading: false });
      return false;
    }
  },

  register: async (username, email, password) => {
    set({ isLoading: true, error: null });
    try {
      const data = await api.post('/api/auth/register', { username, email, password });
      localStorage.setItem('codeflow_token', data.token);
      localStorage.setItem('codeflow_user', JSON.stringify(data.user));
      set({ user: data.user, token: data.token, isAuthenticated: true, isLoading: false });
      return true;
    } catch (err) {
      // Fallback: if backend is unreachable, try local dummy auth
      if (err.message === 'Failed to fetch' || err.message?.includes('NetworkError') || err.message?.includes('fetch')) {
        return useAuthStore.getState()._localRegister(username, email, password);
      }
      set({ error: err.message, isLoading: false });
      return false;
    }
  },

  // Local fallback auth (when backend is unavailable)
  _localLogin: (username, password) => {
    const stored = JSON.parse(localStorage.getItem('codeflow_users') || '[]');
    const user = stored.find((u) => u.username === username);
    if (!user) {
      set({ error: 'Invalid username or password (offline mode)', isLoading: false });
      return false;
    }
    if (user.password !== password) {
      set({ error: 'Invalid username or password (offline mode)', isLoading: false });
      return false;
    }
    const token = 'local-' + btoa(username + ':' + Date.now());
    const userData = { id: user.id, username: user.username, email: user.email };
    localStorage.setItem('codeflow_token', token);
    localStorage.setItem('codeflow_user', JSON.stringify(userData));
    set({ user: userData, token, isAuthenticated: true, isLoading: false });
    return true;
  },

  _localRegister: (username, email, password) => {
    if (!username || username.length < 2) {
      set({ error: 'Username must be at least 2 characters', isLoading: false });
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

    const stored = JSON.parse(localStorage.getItem('codeflow_users') || '[]');
    if (stored.find((u) => u.username === username)) {
      set({ error: 'Username already taken (offline mode)', isLoading: false });
      return false;
    }
    if (stored.find((u) => u.email === email)) {
      set({ error: 'Email already registered (offline mode)', isLoading: false });
      return false;
    }

    const newUser = {
      id: Date.now(),
      username,
      email,
      password, // stored locally only for offline demo
    };
    stored.push(newUser);
    localStorage.setItem('codeflow_users', JSON.stringify(stored));

    const token = 'local-' + btoa(username + ':' + Date.now());
    const userData = { id: newUser.id, username, email };
    localStorage.setItem('codeflow_token', token);
    localStorage.setItem('codeflow_user', JSON.stringify(userData));
    set({ user: userData, token, isAuthenticated: true, isLoading: false });
    return true;
  },

  googleLogin: async (idToken) => {
    set({ isLoading: true, error: null });
    try {
      const data = await api.post('/api/auth/google', { idToken });
      localStorage.setItem('codeflow_token', data.token);
      localStorage.setItem('codeflow_user', JSON.stringify(data.user));
      set({ user: data.user, token: data.token, isAuthenticated: true, isLoading: false });
      return true;
    } catch (err) {
      set({ error: err.message || 'Google sign-in failed', isLoading: false });
      return false;
    }
  },

  logout: () => {
    localStorage.removeItem('codeflow_token');
    localStorage.removeItem('codeflow_user');
    set({ user: null, token: null, isAuthenticated: false, error: null });
  },

  clearError: () => set({ error: null }),
}));

export default useAuthStore;
