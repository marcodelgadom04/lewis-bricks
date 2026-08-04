import {
  type QueryClient,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import { inventoryService } from '../services/inventory-service';

/**
 * Keeps every collection view coherent after a unit or its valuation changes.
 * `refetchType: 'all'` also covers a view the user opens immediately after a
 * mutation, before that view's query has mounted.
 */
export async function refreshCollectionQueries(
  client: QueryClient,
  productId?: string,
) {
  const refreshes: Promise<unknown>[] = [
    client.invalidateQueries({
      queryKey: ['inventory'],
      refetchType: 'all',
    }),
  ];

  if (productId) {
    refreshes.push(
      client.invalidateQueries({
        queryKey: ['product', productId],
        refetchType: 'all',
      }),
      client.invalidateQueries({
        queryKey: ['valuation', productId],
        refetchType: 'all',
      }),
    );
  }

  await Promise.all(refreshes);
}

export function useInventory(params = '') {
  return useQuery({
    queryKey: ['inventory', params],
    queryFn: () => inventoryService.list(params),
  });
}

export function useInventoryGroups(params = '') {
  return useQuery({
    queryKey: ['inventory', 'groups', params],
    queryFn: () => inventoryService.groups(params),
  });
}

export function useInventorySummary() {
  return useQuery({
    queryKey: ['inventory', 'summary'],
    queryFn: inventoryService.summary,
  });
}

export function useInventoryActions() {
  const client = useQueryClient();
  const refresh = () => refreshCollectionQueries(client);

  return {
    duplicate: useMutation({
      mutationFn: inventoryService.duplicate,
      onSuccess: refresh,
    }),
    remove: useMutation({
      mutationFn: inventoryService.remove,
      onSuccess: refresh,
    }),
  };
}
