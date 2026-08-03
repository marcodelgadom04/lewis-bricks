import { api } from '@/services/api-client';
import type { Page, Product } from '@/types/api';

export const trendsService = {
  list: (page = 1, pageSize = 8) =>
    api<Page<Product> & { source: string }>(
      `/home/trending?page=${page}&pageSize=${pageSize}`,
    ),
};
