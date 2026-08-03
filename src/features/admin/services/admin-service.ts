import { api } from '@/services/api-client';
import type { Page } from '@/types/api';

export type AdminUser = {
  id: string;
  email: string;
  displayName?: string;
  firstName?: string;
  lastName?: string;
  role: 'USER' | 'ADMIN';
  status: 'ACTIVE' | 'SUSPENDED' | 'DELETED';
  emailVerified: boolean;
  lastLoginAt?: string | null;
  createdAt: string;
  identities: { provider: 'GOOGLE' | 'APPLE' | 'PASSWORD' }[];
  hasPassword: boolean;
};

export const adminService = {
  users: (query?: string) => api<Page<AdminUser>>(`/admin/users${query?.trim() ? `?query=${encodeURIComponent(query.trim())}` : ''}`),
  updateAccess: (id: string, data: Partial<Pick<AdminUser, 'role' | 'status'>>) =>
    api<AdminUser>(`/admin/users/${id}/access`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
};
