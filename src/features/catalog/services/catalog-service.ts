import { api } from '@/services/api-client';
import type { Page, Product, ProductType } from '@/types/api';

export type CatalogSearchFilters = {
  type?: ProductType;
  theme?: string;
  releaseYear?: number;
  lifecycleStatus?: 'AVAILABLE' | 'RETIRED';
  sortBy?: 'itemNumber' | 'name' | 'releaseYear' | 'updatedAt';
  order?: 'asc' | 'desc';
};

export function searchCatalog(query: string, filters: CatalogSearchFilters = {}, page = 1, signal?: AbortSignal) {
  const params = new URLSearchParams({ q: query, page: String(page), pageSize: '20' });
  if (filters.type) params.set('type', filters.type);
  if (filters.theme?.trim()) params.set('theme', filters.theme.trim());
  if (filters.releaseYear) params.set('releaseYear', String(filters.releaseYear));
  if (filters.lifecycleStatus) params.set('lifecycleStatus', filters.lifecycleStatus);
  if (filters.sortBy) params.set('sortBy', filters.sortBy);
  if (filters.order) params.set('order', filters.order);
  return api<Page<Product>>(`/catalog/search?${params}`, {}, true, signal);
}

export function getProduct(id: string) { return api<Product>(`/catalog/products/${id}`); }

export type CatalogPhotoIdentification = {
  query: string;
  type?: ProductType;
  confidence: "HIGH" | "MEDIUM" | "LOW";
  note?: string;
};

export function identifyCatalogPhoto(uri: string) {
  const form = new FormData();
  form.append(
    "file",
    { uri, name: "catalog-capture.jpg", type: "image/jpeg" } as never,
  );
  return api<CatalogPhotoIdentification>("/catalog/identify-image", {
    method: "POST",
    body: form,
  });
}
