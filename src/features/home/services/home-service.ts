import { api } from '@/services/api-client';
import type { Page, Product } from '@/types/api';
export type InventorySummary = {
  uniqueProducts: number; totalUnits: number; totalSets: number; totalMinifigures: number;
  totalInvested: number; estimatedCurrentValue: number; estimatedProfitLoss: number;
  productsWithoutValuation: number; retiredProducts: number; currency: string; currencyConversionStatus: string;
  typeDistribution: { label: string; count: number }[];
  conditionDistribution: { label: string; count: number }[];
  themeDistribution: { label: string; count: number }[];
};
export type CommunityCollector = {
  id: string;
  displayName: string;
  avatarUrl?: string | null;
  uniqueProducts: number;
  totalUnits: number;
  rank: number;
};
export type PublicCollection = {
  owner: Omit<CommunityCollector, 'rank'>;
  items: { product: Product; quantity: number; addedAt: string }[];
  meta: Page<unknown>['meta'];
};
export const homeService = {
  summary: () => api<InventorySummary>('/home/summary'),
  community: ({ page = 1, pageSize = 12, q }: { page?: number; pageSize?: number; q?: string } = {}) => {
    const query = q?.trim() ? `&q=${encodeURIComponent(q.trim())}` : '';
    return api<Page<CommunityCollector>>(`/home/community?page=${page}&pageSize=${pageSize}${query}`);
  },
  publicCollection: (userId: string) => api<PublicCollection>(`/home/community/${userId}?pageSize=50`),
};
