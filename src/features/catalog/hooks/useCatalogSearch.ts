import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import type { ProductType } from '@/types/api';
import { searchCatalog, type CatalogSearchFilters } from '../services/catalog-service';

export function useDebouncedValue<T>(value: T, delay = 350) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => { const timer = setTimeout(() => setDebounced(value), delay); return () => clearTimeout(timer); }, [value, delay]);
  return debounced;
}

export function useCatalogSearch(query: string, type?: ProductType) {
  const debounced = useDebouncedValue(query.trim());
  return useQuery({
    queryKey: ['catalog', 'search', debounced, type],
    queryFn: ({ signal }) => searchCatalog(debounced, { type }, 1, signal),
    enabled: debounced.length > 0,
  });
}

export function useInfiniteCatalogSearch(query: string, filters: CatalogSearchFilters = {}) {
  const debounced = useDebouncedValue(query.trim());
  return useInfiniteQuery({
    queryKey: ['catalog', 'search', 'infinite', debounced, filters],
    queryFn: ({ pageParam, signal }) => searchCatalog(debounced, filters, pageParam, signal),
    initialPageParam: 1,
    enabled: debounced.length > 0,
    getNextPageParam: (lastPage) => {
      const meta = lastPage.meta;
      if (!meta || meta.page * meta.pageSize >= meta.total) return undefined;
      return meta.page + 1;
    },
  });
}
