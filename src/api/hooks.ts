import { useMutation, useQuery, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { setCurrency } from '@/lib/currency';
import { api } from './client';
import type { EbayResult, AdminUser, CollectionResponse, Collector, Copy, CopyUpdate, Item, ItemDetail, NewCopy, Post, PublicCopy, PublicProfile, Recognition, Settings, User } from './types';
import { useAuth } from '@/store/auth';

/** Qué servicios tiene configurados el servidor (sin datos privados). Se usa para mostrar avisos legales que aplican. */
export const useServerInfo = () => useQuery({ queryKey: ['health'], queryFn: () => api<{ ebayListings?: boolean; bricklink: boolean; market?: { configured: boolean } }>('/health'), staleTime: 3600_000 });
export const useMe = () => { const token = useAuth((s) => s.token); return useQuery({ queryKey: ['me'], queryFn: () => api<User>('/me'), enabled: !!token }); };
export const EXPLORE_PAGE_SIZE = 12;
export const useSearch = (q: string, type: string, interpret: boolean, page: number, phrase: string) => useQuery({
  queryKey: ['search', q, type, interpret, page, phrase], enabled: q.trim().length > 0,
  queryFn: ({ signal }) => api<{ items: Item[]; hasMore?: boolean; continuation?: string }>(
    `/catalog/search?q=${encodeURIComponent(q.trim())}&limit=${EXPLORE_PAGE_SIZE}&offset=${page * EXPLORE_PAGE_SIZE}${interpret ? '&interpret=1' : ''}${phrase ? '&phrase=' + encodeURIComponent(phrase) : ''}${type !== 'all' ? '&type=' + type : ''}`, { signal }),
});
export const useFeatured = (type: string, page: number, enabled: boolean) => useQuery({
  queryKey: ['featured', type, page], enabled, staleTime: 600_000,
  queryFn: ({ signal }) => api<{ popular: (Item & { owners: number })[]; latest: Item[]; items: Item[]; hasMore?: boolean }>(
    `/catalog/featured?limit=${EXPLORE_PAGE_SIZE}&offset=${page * EXPLORE_PAGE_SIZE}${type !== 'all' ? '&type=' + type : ''}`, { signal }),
});
export const useItem = (id: string | undefined) => useQuery({ queryKey: ['item', id], enabled: !!id, queryFn: () => api<ItemDetail>(`/catalog/${encodeURIComponent(id!)}`),
  // Mientras el servidor calcula la estimación de mercado (10–30 s), vuelve a consultar cada 10 s (máx. ~2 min).
  refetchInterval: (q) => (q.state.data?.market?.stale && q.state.dataUpdateCount < 12 ? 10_000 : false) });
/** Anuncios de eBay: solo al abrir su pantalla; no se cachean entre visitas (gcTime 0) ni se reintentan solos. */
export const useEbay = (id: string | undefined, condition: 'nuevo' | 'usado') => useQuery({ queryKey: ['ebay', id, condition], enabled: !!id, gcTime: 0, staleTime: Infinity, retry: false,
  queryFn: () => api<EbayResult>(`/catalog/${encodeURIComponent(id!)}/ebay?condition=${condition}`) });
/** Pide al servidor que actualice la estimación de mercado de un artículo (en segundo plano). */
export const requestEstimate = (id: string) => api<{ status: string }>(`/catalog/${encodeURIComponent(id)}/estimate`, { method: 'POST' }).catch(() => null);
export const useCollection = () => { const token = useAuth((s) => s.token); return useQuery({ queryKey: ['collection'], enabled: !!token, queryFn: () => api<CollectionResponse>('/collection'),
  // Mientras haya precios actualizándose en el servidor, vuelve a pedir la colección cada minuto (no gasta llamadas a BrickLink).
  refetchInterval: (q) => (q.state.data?.summary.pending ? 60_000 : false) }); };
export const useCollectors = () => useQuery({ queryKey: ['collectors'], queryFn: () => api<{ items: Collector[] }>('/community/collectors') });
export const useCollector = (u: string | undefined) => useQuery({ queryKey: ['collector', u], enabled: !!u, queryFn: () => api<{ profile: PublicProfile; items: PublicCopy[] }>(`/community/collectors/${encodeURIComponent(u!)}`) });
export const usePosts = () => useQuery({ queryKey: ['posts'], queryFn: () => api<{ items: Post[] }>('/community/posts') });

export function useAddCopy() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (b: NewCopy) => api<Copy>('/collection', { method: 'POST', json: b }), onSuccess: () => { qc.invalidateQueries({ queryKey: ['collection'] }); qc.invalidateQueries({ queryKey: ['collectors'] }); } });
}
export function useUpdateCopy(cid: string) {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (b: CopyUpdate) => api<Copy>(`/collection/${cid}`, { method: 'PATCH', json: b }), onSuccess: () => qc.invalidateQueries({ queryKey: ['collection'] }) });
}
export function useDeleteCopy() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (cid: string) => api<void>(`/collection/${cid}`, { method: 'DELETE' }), onSuccess: () => qc.invalidateQueries({ queryKey: ['collection'] }) });
}
export function useUpdateSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (b: Partial<Omit<Settings, 'notifications' | 'privacy'>> & { notifications?: Partial<Settings['notifications']>; privacy?: Partial<Settings['privacy']> }) => api<Settings>('/me/settings', { method: 'PATCH', json: b }),
    onMutate: async (b) => { // optimista: el tema cambia al instante
      await qc.cancelQueries({ queryKey: ['me'] });
      const prev = qc.getQueryData<User>(['me']);
      if (prev) qc.setQueryData<User>(['me'], { ...prev, settings: { ...prev.settings, ...b, notifications: { ...prev.settings.notifications, ...b.notifications }, privacy: { ...prev.settings.privacy, ...b.privacy } } });
      return { prev };
    },
    onError: (_e, _b, ctx) => ctx?.prev && qc.setQueryData(['me'], ctx.prev),
    onSettled: (_d, _e, b) => {
      // Cambiar de moneda: todos los importes vienen convertidos del servidor, así que se vuelve a pedir todo.
      if (b.currency) { setCurrency(b.currency); qc.invalidateQueries(); return; }
      qc.invalidateQueries({ queryKey: ['me'] }); qc.invalidateQueries({ queryKey: ['collectors'] }); qc.invalidateQueries({ queryKey: ['posts'] });
    },
  });
}
export function useUpdateProfile() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (b: Partial<Pick<User, 'name' | 'username' | 'bio' | 'avatarColor'>>) => api<User>('/me', { method: 'PATCH', json: b }), onSuccess: (u) => { qc.setQueryData(['me'], u); qc.invalidateQueries({ queryKey: ['collectors'] }); } });
}
export function usePublish() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (b: { copyId: string; note: string; showState: boolean; showValue: boolean }) => api<{ id: string }>('/community/posts', { method: 'POST', json: b }), onSuccess: () => { qc.invalidateQueries({ queryKey: ['posts'] }); qc.invalidateQueries({ queryKey: ['collectors'] }); } });
}
/** Identifica una foto. Se manda como JPEG en base64 (JSON): funciona igual en iOS, Android y web sin módulos nativos extra. */
export async function recognizePhoto(base64Jpeg: string, kind: 'set' | 'fig', setId?: string): Promise<Recognition> {
  const image = base64Jpeg.startsWith('data:') ? base64Jpeg : `data:image/jpeg;base64,${base64Jpeg}`;
  return api<Recognition>(`/recognize?type=${kind}${kind === 'fig' && setId ? '&setId=' + encodeURIComponent(setId) : ''}`, { method: 'POST', json: { image } });
}

// ---------- Administración ----------
export const useAdminUsers = (q: string, enabled: boolean) => useQuery({ queryKey: ['admin-users', q], enabled, placeholderData: keepPreviousData,
  queryFn: () => api<{ items: AdminUser[]; totals: { total: number; active: number; disabled: number } }>(`/admin/users?q=${encodeURIComponent(q)}`) });
export function useAdminAction() {
  const qc = useQueryClient();
  const done = () => { qc.invalidateQueries({ queryKey: ['admin-users'] }); qc.invalidateQueries({ queryKey: ['collectors'] }); qc.invalidateQueries({ queryKey: ['posts'] }); };
  return {
    create: useMutation({ mutationFn: (b: { email: string; name: string; username: string }) => api<AdminUser>('/admin/users', { method: 'POST', json: b }), onSuccess: done }),
    update: useMutation({ mutationFn: ({ id, ...b }: { id: string; status?: 'active' | 'disabled'; role?: 'user' | 'admin' }) => api<AdminUser>(`/admin/users/${id}`, { method: 'PATCH', json: b }), onSuccess: done }),
    remove: useMutation({ mutationFn: (id: string) => api<void>(`/admin/users/${id}`, { method: 'DELETE' }), onSuccess: done }),
  };
}
