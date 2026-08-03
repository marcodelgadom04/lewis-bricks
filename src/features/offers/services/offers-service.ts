import { api } from '@/services/api-client';
import type { Page, Product } from '@/types/api';

export type Offer = { id: string; marketplace: string; product: Product; itemPrice: string; shippingPrice?: string; totalPrice?: string; currency: string; externalUrl: string; condition?: string; lastCheckedAt: string; priceCompleteness: string; isBestComparable?: boolean };
export type ProductOffer = { id: string; marketplace: string; title: string; seller?: string; condition?: string; itemPrice: string; shippingPrice?: string; totalPrice?: string; currency: string; externalUrl: string; availability: string; isExactMatch: boolean; matchConfidence: number; priceCompleteness: string; lastCheckedAt: string; isBestComparable: boolean };
export type SearchLink = { marketplace: string; externalUrl: string; domain: string; hasPrice: false };
export const offersService = {
  list: (id: string) => api<{ items: ProductOffer[]; providersUnavailable: string[]; externalSearchLinks: SearchLink[]; lastUpdatedAt: string | null }>(`/products/${id}/offers`),
  featured: (page = 1, pageSize = 8) => api<Page<Offer>>(`/home/offers?page=${page}&pageSize=${pageSize}`),
};
