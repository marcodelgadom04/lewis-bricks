import { useQuery } from '@tanstack/react-query';
import { newsService } from '@/features/news/services/news-service';
import { offersService } from '@/features/offers/services/offers-service';
import { trendsService } from '@/features/trends/services/trends-service';
import { upcomingService } from '@/features/upcoming/services/upcoming-service';
import { homeService } from '../services/home-service';

export function useHome() {
  return {
    summary: useQuery({ queryKey: ['home', 'summary'], queryFn: homeService.summary }),
    offers: useQuery({ queryKey: ['home', 'offers'], queryFn: () => offersService.featured() }),
    trending: useQuery({ queryKey: ['home', 'trending'], queryFn: () => trendsService.list() }),
    upcoming: useQuery({ queryKey: ['home', 'upcoming'], queryFn: () => upcomingService.list() }),
    news: useQuery({ queryKey: ['home', 'news'], queryFn: () => newsService.list() }),
  };
}
