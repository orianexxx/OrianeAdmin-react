import { create, StateCreator } from 'zustand';
import { createJSONStorage, devtools, persist } from 'zustand/middleware';

interface UIState {
  navbar: {
    isOpen: boolean;
    setIsOpen: (isOpen: boolean) => void;
  };
}

const envName = (import.meta.env.VITE_ENV as string) || 'production';
const name = 'oriane.ui';

const storeCreator: StateCreator<UIState> = (set) => ({
  navbar: {
    isOpen: false,
    setIsOpen: (isOpen: boolean) => set((state) => ({ navbar: { ...state.navbar, isOpen } })),
  },
});

const storeWithPersistence = persist(storeCreator, {
  name,
  storage: createJSONStorage(() => localStorage),
});

export const useUIStore = create<UIState>(
  (envName === 'production' ? storeWithPersistence : devtools(storeWithPersistence, { name })) as (set: unknown) => UIState,
);
