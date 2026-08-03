import * as SecureStore from 'expo-secure-store';
import { create } from 'zustand';

import type { ProductType } from '@/types/api';

const RECENT_SEARCHES_KEY = 'bricks.recent-searches';

type State = {
  query: string;
  type?: ProductType;
  recent: string[];
  recentHydrated: boolean;
  setQuery: (query: string) => void;
  setType: (type?: ProductType) => void;
  hydrateRecent: () => Promise<void>;
  addRecent: (query: string) => Promise<void>;
  clearRecent: () => Promise<void>;
};

export const useSearchStore = create<State>((set, get) => ({
  query: '',
  type: undefined,
  recent: [],
  recentHydrated: false,
  setQuery: (query) => set({ query }),
  setType: (type) => set({ type }),
  hydrateRecent: async () => {
    if (get().recentHydrated) return;
    try {
      const raw = await SecureStore.getItemAsync(RECENT_SEARCHES_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      set({ recent: Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string').slice(0, 8) : [], recentHydrated: true });
    } catch {
      set({ recent: [], recentHydrated: true });
    }
  },
  addRecent: async (value) => {
    const normalized = value.trim();
    if (!normalized) return;
    const next = [normalized, ...get().recent.filter((item) => item.toLocaleLowerCase() !== normalized.toLocaleLowerCase())].slice(0, 8);
    set({ recent: next });
    await SecureStore.setItemAsync(RECENT_SEARCHES_KEY, JSON.stringify(next));
  },
  clearRecent: async () => {
    set({ recent: [] });
    await SecureStore.deleteItemAsync(RECENT_SEARCHES_KEY);
  },
}));
