import { create } from 'zustand';
import type { ItemType, Condition, Presentation, Integrity } from '@/api/types';

export type Sort = 'recent' | 'name' | 'value' | 'code' | 'year';
export type ColState = {
  view: 'grid' | 'list'; mode: 'all' | 'themes'; theme: string | null; type: 'all' | ItemType; search: string;
  condition: 'all' | Condition; presentation: 'all' | Presentation; integrity: 'all' | Integrity; sort: Sort;
  set: (p: Partial<ColState>) => void; clear: () => void;
};
export const useCol = create<ColState>((set) => ({
  view: 'grid', mode: 'all', theme: null, type: 'all', search: '', condition: 'all', presentation: 'all', integrity: 'all', sort: 'recent',
  set: (p) => set(p),
  clear: () => set({ type: 'all', search: '', condition: 'all', presentation: 'all', integrity: 'all' }),
}));
export const activeFilters = (s: ColState) => (['condition', 'presentation', 'integrity'] as const).filter((k) => s[k] !== 'all').length;

/** Resultado de la cámara que se pasa a la pantalla de confirmación. */
export const useScan = create<{ candidates: import('@/api/types').Recognition['items']; set: (c: import('@/api/types').Recognition['items']) => void }>((set) => ({ candidates: [], set: (candidates) => set({ candidates }) }));
