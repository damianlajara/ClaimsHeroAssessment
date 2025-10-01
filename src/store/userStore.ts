import api from '@/service/client';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
  id: string;
  username: string;
  session: string;
  isNew: boolean;
}

interface UserState {
  user: User | null;
  setUser: (user: User) => void;
  clearUser: () => void;
  logout: () => void;
}

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      user: null,
      setUser: (user) => {
        set({ user });
        api.setSession(user.session);
      },
      clearUser: () => set({ user: null }),
      logout: () => {
        set({ user: null });
        api.setSession('');
        localStorage.removeItem('session');
      },
    }),
    {
      name: 'user-storage',
    },
  ),
);
