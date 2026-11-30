import { create } from 'zustand';
import { animateLayout } from '@/components/ui';
import type { ItemType, Condition, Presentation, Integrity } from '@/api/types';

export type Sort = 'recent' | 'name' | 'value' | 'code' | 'year';
export type ColState = {
  view: 'grid' | 'list'; mode: 'all' | 'themes'; theme: string | null; type: 'all' | ItemType; search: string;
  condition: 'all' | Condition; presentation: 'all' | Presentation; integrity: 'all' | Integrity; sort: Sort;
  /** Ver lo vendido (historial) en lugar de la colección. */
  sold: boolean;
  set: (p: Partial<ColState>) => void; reset: (p: Partial<ColState>) => void; clear: () => void;
};
export const useCol = create<ColState>((set) => ({
  view: 'grid', mode: 'all', theme: null, type: 'all', sold: false, search: '', condition: 'all', presentation: 'all', integrity: 'all', sort: 'recent',
  // Cambios de filtro/vista animan el reacomodo de tarjetas; escribir en la búsqueda no.
  set: (p) => { if (!('search' in p)) animateLayout(); set(p); },
  /** Cambia filtros sin animar (para usar justo antes de navegar o cerrar hojas). */
  reset: (p) => set(p),
  clear: () => { animateLayout(); set({ type: 'all', sold: false, search: '', condition: 'all', presentation: 'all', integrity: 'all' }); },
}));
export const activeFilters = (s: ColState) => (['condition', 'presentation', 'integrity'] as const).filter((k) => s[k] !== 'all').length;

/** Resultado de la cámara que se pasa a la pantalla de confirmación. */
export const useScan = create<{ candidates: import('@/api/types').Recognition['items']; set: (c: import('@/api/types').Recognition['items']) => void }>((set) => ({ candidates: [], set: (candidates) => set({ candidates }) }));
