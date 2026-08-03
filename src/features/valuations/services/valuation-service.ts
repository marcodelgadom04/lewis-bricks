import { api } from '@/services/api-client';
import type { Valuation } from '@/types/api';
export type ValuationResult = { productId: string; values: Valuation[]; source: string | null; retrievedAt: string | null; isStale: boolean; disclaimer: string };
export type PricePoint = { id: string; condition: 'NEW' | 'USED'; value: string; currency: string; source: string; retrievedAt: string };
export const valuationService = { current: (id: string) => api<ValuationResult>(`/products/${id}/valuation`), history: (id: string) => api<{ items: PricePoint[]; change7d: number | null; change30d: number | null; change1y: number | null; high: number | null; low: number | null; lastUpdatedAt: string | null }>(`/products/${id}/valuation/history`), lifecycle: (id: string) => api<{ lifecycleStatus: string; retirementDate?: string; lifecycleEstimated: boolean; source: string; updatedAt: string }>(`/products/${id}/lifecycle`) };
