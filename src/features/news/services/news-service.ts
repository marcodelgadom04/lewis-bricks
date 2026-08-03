import { api } from '@/services/api-client';
import type { Page } from '@/types/api';

export type NewsArticle = {
  id: string;
  title: string;
  summary: string;
  imageUrl?: string;
  articleUrl: string;
  publishedAt: string;
  category?: string;
  source: { name: string; baseUrl: string; isVerified: boolean };
};

export const newsService = {
  list: (page = 1, pageSize = 8) =>
    api<Page<NewsArticle>>(`/home/news?page=${page}&pageSize=${pageSize}`),
};
