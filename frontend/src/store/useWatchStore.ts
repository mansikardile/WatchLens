import { create } from 'zustand';
import type { WatchSummary, TimeWindow } from '../types/watch';

interface WatchStore {
  compareList: WatchSummary[];       // Max 3 watches for compare
  addToCompare: (w: WatchSummary) => void;
  removeFromCompare: (id: string) => void;
  clearCompare: () => void;

  searchQuery: string;
  setSearchQuery: (q: string) => void;

  trendingWindow: TimeWindow;
  setTrendingWindow: (w: TimeWindow) => void;

  theme: 'light' | 'dark';
  toggleTheme: () => void;
}

export const useWatchStore = create<WatchStore>((set) => ({
  compareList: [],
  addToCompare: (w) => set((s) => ({
    compareList: s.compareList.length < 3 && !s.compareList.some(cw => cw.id === w.id) 
      ? [...s.compareList, w] 
      : s.compareList
  })),
  removeFromCompare: (id) => set((s) => ({
    compareList: s.compareList.filter(w => w.id !== id)
  })),
  clearCompare: () => set({ compareList: [] }),

  searchQuery: '',
  setSearchQuery: (q) => set({ searchQuery: q }),

  trendingWindow: '6m',
  setTrendingWindow: (w) => set({ trendingWindow: w }),

  theme: 'dark',
  toggleTheme: () => set((state) => {
    const newTheme = state.theme === 'light' ? 'dark' : 'light';
    if (newTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    return { theme: newTheme };
  })
}));
