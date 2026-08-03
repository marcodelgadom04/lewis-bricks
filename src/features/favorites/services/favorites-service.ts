import { api } from '@/services/api-client';
import type { Page, Product } from '@/types/api';
import type { ProductOffer } from '@/features/offers/services/offers-service';
import type { NewsArticle } from '@/features/news/services/news-service';
export type FavoriteType = 'PRODUCT' | 'OFFER' | 'NEWS';
export type Favorite = { id: string; type: FavoriteType; product?: Product; offer?: ProductOffer; newsArticle?: NewsArticle; createdAt: string };
export const favoritesService = {
  list: (page = 1, pageSize = 20, type?: FavoriteType) => {
    const query = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
    if (type) query.set('type', type);
    return api<Page<Favorite>>(`/favorites?${query.toString()}`);
  },
  remove: (id: string) => api(`/favorites/${id}`, { method: 'DELETE' }),
};
