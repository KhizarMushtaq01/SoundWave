import { create } from 'zustand';
import api from '../utils/api';

const useAuthStore = create((set, get) => ({
  user: JSON.parse(localStorage.getItem('sw_user') || 'null'),
  token: localStorage.getItem('sw_token') || null,
  loading: false,
  error: null,

  login: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const { data } = await api.post('/auth/login', { email, password });
      localStorage.setItem('sw_token', data.token);
      localStorage.setItem('sw_user', JSON.stringify(data.user));
      set({ user: data.user, token: data.token, loading: false });
      return data;
    } catch (err) {
      const msg = err.response?.data?.error || 'Login failed';
      set({ error: msg, loading: false });
      throw new Error(msg);
    }
  },

  register: async (formData) => {
    set({ loading: true, error: null });
    try {
      const { data } = await api.post('/auth/register', formData);
      localStorage.setItem('sw_token', data.token);
      localStorage.setItem('sw_user', JSON.stringify(data.user));
      set({ user: data.user, token: data.token, loading: false });
      return data;
    } catch (err) {
      const msg = err.response?.data?.error || 'Registration failed';
      set({ error: msg, loading: false });
      throw new Error(msg);
    }
  },

  logout: () => {
    localStorage.removeItem('sw_token');
    localStorage.removeItem('sw_user');
    set({ user: null, token: null });
  },

  refreshUser: async () => {
    try {
      const { data } = await api.get('/auth/me');
      localStorage.setItem('sw_user', JSON.stringify(data.user));
      set({ user: data.user });
    } catch (_) {}
  },

  updateUser: (updates) => {
    const user = { ...get().user, ...updates };
    localStorage.setItem('sw_user', JSON.stringify(user));
    set({ user });
  },

  isAdmin: () => get().user?.role === 'admin',
  isArtist: () => ['artist', 'admin'].includes(get().user?.role),
  isPremium: () => get().user?.isPremium,
}));

export default useAuthStore;
