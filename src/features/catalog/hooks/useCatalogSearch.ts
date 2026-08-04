import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import type { ProductType } from '@/types/api';
import { searchCatalog, type CatalogSearchFilters } from '../services/catalog-service';

export function useCatalogSearch(query: string, type?: ProductType) {
  const normalizedQuery = query.trim();
  return useQuery({
    queryKey: ['catalog', 'search', normalizedQuery, type],
    queryFn: ({ signal }) => searchCatalog(normalizedQuery, { type }, 1, signal),
    enabled: normalizedQuery.length > 0,
  });
}

export function useInfiniteCatalogSearch(query: string, filters: CatalogSearchFilters = {}) {
  const normalizedQuery = query.trim();
  return useInfiniteQuery({
    queryKey: ['catalog', 'search', 'infinite', normalizedQuery, filters],
    queryFn: ({ pageParam, signal }) => searchCatalog(normalizedQuery, filters, pageParam, signal),
    initialPageParam: 1,
    enabled: normalizedQuery.length > 0,
    getNextPageParam: (lastPage) => {
      const meta = lastPage.meta;
      if (!meta || meta.page * meta.pageSize >= meta.total) return undefined;
      return meta.page + 1;
    },
  });
}
