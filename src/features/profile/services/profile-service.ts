import { api } from '@/services/api-client';
import type { User } from '@/types/api';

export type Profile = User & {
  lastLoginAt?: string;
  updatedAt?: string;
  _count?: { inventoryUnits: number };
};

export type ActiveSession = {
  id: string;
  deviceName?: string;
  platform?: string;
  createdAt: string;
  lastUsedAt: string;
  expiresAt: string;
};

export const profileService = {
  get: () => api<Profile>('/profile'),
  update: (body: Partial<Pick<User, 'firstName' | 'lastName' | 'displayName' | 'preferredCurrency' | 'preferredLanguage' | 'preferredValuationSources' | 'notificationsEnabled' | 'isCollectionPublic' | 'theme'>>) =>
    api<User>('/profile', { method: 'PATCH', body: JSON.stringify(body) }),
  removeAccount: () => api<{ message: string }>('/profile', { method: 'DELETE' }),
  sessions: () => api<ActiveSession[]>('/auth/sessions'),
  revokeSession: (id: string) => api<{ message: string }>(`/auth/sessions/${id}`, { method: 'DELETE' }),
  logout: () => api<{ message: string }>('/auth/logout', { method: 'POST' }),
};
