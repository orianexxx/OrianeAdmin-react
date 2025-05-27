import { create, StateCreator } from 'zustand';
import { createJSONStorage, devtools, persist } from 'zustand/middleware';

interface User {
  id: string;
  email: string;
}

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  user: User | null;
  setAccessToken: (accessToken: string) => void;
  setRefreshToken: (refreshToken: string) => void;
  setUser: (user: User) => void;
  clearSession: () => void;
}

const envName = (import.meta.env.VITE_ENV as string) || 'production';
const name = 'oriane.auth';

const storeCreator: StateCreator<AuthState> = (set) => ({
  accessToken: null,
  refreshToken: null,
  user: null,
  setAccessToken: (accessToken: string) => set({ accessToken }),
  setRefreshToken: (refreshToken: string) => set({ refreshToken }),
  setUser: (user: User) => set({ user }),
  clearSession: () =>
    set({
      accessToken: null,
      refreshToken: null,
      user: null,
    }),
});

const storeWithPersistence = persist(storeCreator, {
  name,
  storage: createJSONStorage(() => localStorage),
});

export const useAuthStore = create<AuthState>(
  (envName === 'production' ? storeWithPersistence : devtools(storeWithPersistence, { name })) as (set: unknown) => AuthState,
);
