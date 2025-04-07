import { create, StateCreator } from 'zustand';
import { createJSONStorage, devtools, persist } from 'zustand/middleware';

interface User {
  id: string;
  email: string;
}

interface AuthState {
  token: string | null;
  user: User | null;
  setToken: (token: string) => void;
  setUser: (user: User) => void;
  clearSession: () => void;
}

const envName = (import.meta.env.VITE_ENV as string) || 'production';
const name = 'oriane.auth';

const storeCreator: StateCreator<AuthState> = (set) => ({
  token: null,
  user: null,
  setToken: (token: string) => set({ token }),
  setUser: (user: User) => set({ user }),
  clearSession: () =>
    set({
      token: null,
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
