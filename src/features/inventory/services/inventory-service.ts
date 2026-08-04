import { api } from '@/services/api-client';
import type { Page } from '@/types/api';
import type { InventoryCondition, InventoryGroup, InventorySummary, InventoryUnit } from '../types/inventory';

export type InventoryUnitInput = {
  condition: InventoryCondition;
  isSealed: boolean;
  hasBox: boolean;
  boxCondition: string;
  hasManual: boolean;
  isComplete: boolean;
  missingPiecesNotes?: string;
  purchasePrice?: number;
  purchaseCurrency?: string;
  purchaseDate?: string;
  purchaseStore?: string;
  purchaseUrl?: string;
  storageLocation?: string;
  customName?: string;
  notes?: string;
  customImageUrls?: string[];
  valuationAdjustment?: number;
  manualValue?: number;
  manualValueCurrency?: string;
};
export const inventoryService = {
  list: (params = '') => api<Page<InventoryUnit>>(`/inventory${params ? `?${params}` : ''}`),
  groups: (params = '') => api<Page<InventoryGroup>>(`/inventory/groups${params ? `?${params}` : ''}`),
  summary: () => api<InventorySummary>('/inventory/summary'),
  group: (productId: string) => api<{ product: InventoryUnit['product']; units: InventoryUnit[] }>(`/inventory/products/${productId}`),
  detail: (id: string) => api<InventoryUnit>(`/inventory/units/${id}`),
  add: (body: { productId: string; quantity: number; sameData: boolean; unit: InventoryUnitInput; units?: InventoryUnitInput[] }) => api<InventoryUnit[]>('/inventory', { method: 'POST', body: JSON.stringify(body) }),
  refreshValuation: (productId: string) => api<{ refreshed: number }>(`/products/${productId}/valuation/refresh`, { method: 'POST' }),
  update: (id: string, body: InventoryUnitInput) => api<InventoryUnit>(`/inventory/units/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  duplicate: (id: string) => api<InventoryUnit[]>(`/inventory/units/${id}/duplicate`, { method: 'POST' }),
  remove: (id: string) => api<{ message: string }>(`/inventory/units/${id}`, { method: 'DELETE' }),
};
