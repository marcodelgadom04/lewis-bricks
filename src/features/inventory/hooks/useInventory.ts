import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { inventoryService } from '../services/inventory-service';
export function useInventory(params = '') { return useQuery({ queryKey: ['inventory', params], queryFn: () => inventoryService.list(params) }); }
export function useInventoryGroups(params = '') { return useQuery({ queryKey: ['inventory', 'groups', params], queryFn: () => inventoryService.groups(params) }); }
export function useInventorySummary() { return useQuery({ queryKey: ['inventory', 'summary'], queryFn: inventoryService.summary }); }
export function useInventoryActions() { const client = useQueryClient(); const refresh = () => client.invalidateQueries({ queryKey: ['inventory'] }); return { duplicate: useMutation({ mutationFn: inventoryService.duplicate, onSuccess: refresh }), remove: useMutation({ mutationFn: inventoryService.remove, onSuccess: refresh }) }; }
