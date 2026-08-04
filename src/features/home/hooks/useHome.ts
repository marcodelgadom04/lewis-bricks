import { useQuery } from '@tanstack/react-query';
import { exploreCatalog } from '@/features/catalog/services/catalog-service';
import { homeService } from '../services/home-service';

export function useHome() {
  return {
    catalogSets: useQuery({
      queryKey: ['catalog', 'explore', 'SET'],
      queryFn: ({ signal }) => exploreCatalog('SET', 1, signal),
    }),
    catalogMinifigures: useQuery({
      queryKey: ['catalog', 'explore', 'MINIFIGURE'],
      queryFn: ({ signal }) => exploreCatalog('MINIFIGURE', 1, signal),
    }),
    community: useQuery({
      queryKey: ['home', 'community'],
      queryFn: () => homeService.community(),
    }),
  };
}
