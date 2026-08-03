import { api } from '@/services/api-client';
import type { Page } from '@/types/api';

export type NotificationItem = { id: string; type: string; title: string; body: string; status: 'UNREAD' | 'READ' | 'ARCHIVED'; readAt?: string; createdAt: string; data?: Record<string, unknown> };
export const notificationsService = {
  list: (page = 1, pageSize = 20) => api<Page<NotificationItem>>(`/notifications?page=${page}&pageSize=${pageSize}`),
  read: (id: string) => api<{ count: number }>(`/notifications/${id}/read`, { method: 'PATCH' }),
  archive: (id: string) => api<{ count: number }>(`/notifications/${id}`, { method: 'DELETE' }),
};
