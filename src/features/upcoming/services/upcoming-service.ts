import { api } from '@/services/api-client';
import type { Page, Product } from '@/types/api';

export const upcomingService = {
  list: (page = 1, pageSize = 8) =>
    api<Page<Product>>(`/home/upcoming?page=${page}&pageSize=${pageSize}`),
};
