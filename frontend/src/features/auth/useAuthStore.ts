import { create } from 'zustand';

interface AuthState {
  token: string | null;
  username: string | null;
  setAuth: (token: string, username: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: localStorage.getItem('access_token'),
  username: localStorage.getItem('username'),
  setAuth: (token, username) => {
    localStorage.setItem('access_token', token);
    localStorage.setItem('username', username);
    set({ token, username });
  },
  logout: () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('username');
    set({ token: null, username: null });
  },
}));
