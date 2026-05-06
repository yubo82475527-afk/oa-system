import { create } from 'zustand';
import type { User } from '@/types';
import { authApi, clearToken } from '@/api/auth';

interface UserStore {
  user: User | null;
  loading: boolean;
  login: (user: User) => void;
  logout: () => void;
  fetchUser: () => Promise<void>;
}

export const useUserStore = create<UserStore>((set) => ({
  user: null,
  loading: true,
  login: (user) => set({ user, loading: false }),
  logout: () => {
    clearToken();
    set({ user: null, loading: false });
  },
  fetchUser: async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      set({ loading: false });
      return;
    }
    try {
      const user = await authApi.getMe();
      set({ user, loading: false });
    } catch {
      clearToken();
      set({ user: null, loading: false });
    }
  },
}));
