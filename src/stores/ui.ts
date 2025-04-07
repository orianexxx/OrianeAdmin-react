import { create, StateCreator } from 'zustand';
import { createJSONStorage, devtools, persist } from 'zustand/middleware';

interface UIState {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

const envName = (import.meta.env.VITE_ENV as string) || 'production';
const name = 'oriane.ui';

const storeCreator: StateCreator<UIState> = (set) => ({
  sidebarOpen: false,
  setSidebarOpen: (open: boolean) => set({ sidebarOpen: open }),
});

const storeWithPersistence = persist(storeCreator, {
  name,
  storage: createJSONStorage(() => localStorage),
  partialize: (state) => ({ 
    sidebarOpen: state.sidebarOpen,
  }),
});

export const useUIStore = create<UIState>(
  (envName === 'production' ? storeWithPersistence : devtools(storeWithPersistence, { name })) as (set: unknown) => UIState,
);
