import { create } from 'zustand';

interface ImageCache {
  cache: Record<string, string>;
  addToCache: (src: string, localUrl: string) => void;
  getFromCache: (src: string) => string | undefined;
}

const useImageCache = create<ImageCache>((set, get) => ({
  cache: {},
  addToCache: (src, localUrl) => set((state) => ({ cache: { ...state.cache, [src]: localUrl } })),
  getFromCache: (src) => get().cache[src],
}));

export default useImageCache;
