import { api } from '@/services/api-client';
export type InventorySummary = {
  uniqueProducts: number; totalUnits: number; totalSets: number; totalMinifigures: number;
  totalInvested: number; estimatedCurrentValue: number; estimatedProfitLoss: number;
  productsWithoutValuation: number; currency: string; currencyConversionStatus: string;
  typeDistribution: { label: string; count: number }[];
  conditionDistribution: { label: string; count: number }[];
  themeDistribution: { label: string; count: number }[];
};
export const homeService = {
  summary: () => api<InventorySummary>('/home/summary'),
};
