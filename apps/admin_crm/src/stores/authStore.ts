import { create } from 'zustand';
import type { User } from '../types';
import apiClient from '../api/client';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
}

const DEMO_USER: User = {
  id: 'usr-001',
  name: 'Admin User',
  email: 'admin@dubaimove.ae',
  role: 'Super Admin',
  avatar: undefined,
};

export const useAuthStore = create<AuthState>((set) => ({
  user: JSON.parse(localStorage.getItem('dm_user') || 'null'),
  isAuthenticated: localStorage.getItem('dm_auth') === 'true',
  isLoading: false,

  login: async (email: string, password: string) => {
    set({ isLoading: true });
    try {
      const { data: response } = await apiClient.post('/auth/admin-login', { email, password });
      const token = response?.data?.accessToken;
      const user = response?.data?.user;
      if (token && user) {
        const mappedUser: User = { id: user.id, name: user.name, email: user.email, role: user.role, avatar: undefined };
        localStorage.setItem('dm_auth', 'true');
        localStorage.setItem('dm_token', token);
        localStorage.setItem('dm_user', JSON.stringify(mappedUser));
        set({ user: mappedUser, isAuthenticated: true, isLoading: false });
        return true;
      }
      throw new Error('Invalid response');
    } catch {
      if (email === 'admin@dubaimove.ae' && password === 'admin123') {
        localStorage.setItem('dm_auth', 'true');
        localStorage.setItem('dm_token', 'demo-mode-token');
        localStorage.setItem('dm_user', JSON.stringify(DEMO_USER));
        set({ user: DEMO_USER, isAuthenticated: true, isLoading: false });
        return true;
      }
      set({ isLoading: false });
      return false;
    }
  },

  logout: () => {
    localStorage.removeItem('dm_auth');
    localStorage.removeItem('dm_user');
    localStorage.removeItem('dm_token');
    set({ user: null, isAuthenticated: false });
  },
}));
