import { FlashList } from '@shopify/flash-list';
import { useInfiniteQuery } from '@tanstack/react-query';
import { View, StyleSheet } from 'react-native';

import { AppHeader } from '@/components/ui/AppHeader';
import { AppScreen } from '@/components/ui/AppScreen';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/StateView';
import { ProductCard } from '@/features/catalog/components/ProductCard';
import { spacing } from '@/theme/tokens';
import type { Page, Product } from '@/types/api';
import { NewsCard } from '../components/NewsCard';
import { OfferCard } from '../components/OfferCard';
import { type NewsArticle, newsService } from '@/features/news/services/news-service';
import { type Offer, offersService } from '@/features/offers/services/offers-service';
import { trendsService } from '@/features/trends/services/trends-service';
import { upcomingService } from '@/features/upcoming/services/upcoming-service';

export type DiscoverSection = 'offers' | 'trending' | 'upcoming' | 'news';
type DiscoverItem = Offer | Product | NewsArticle;

const sectionCopy: Record<DiscoverSection, { title: string; empty: string }> = {
  offers: {
    title: 'Ofertas verificadas',
    empty: 'No hay ofertas exactas y comparables disponibles por ahora.',
  },
  trending: {
    title: 'Productos en tendencia',
    empty: 'Todavia no hay suficiente actividad para calcular tendencias.',
  },
  upcoming: {
    title: 'Proximos lanzamientos',
    empty: 'No hay lanzamientos confirmados en las fuentes activas.',
  },
  news: {
    title: 'Noticias recientes',
    empty: 'No hay noticias de fuentes verificadas disponibles.',
  },
};

export function isDiscoverSection(value?: string): value is DiscoverSection {
  return value === 'offers' || value === 'trending' || value === 'upcoming' || value === 'news';
}

async function fetchSection(section: DiscoverSection, page: number): Promise<Page<DiscoverItem>> {
  if (section === 'offers') return offersService.featured(page, 20);
  if (section === 'trending') return trendsService.list(page, 20);
  if (section === 'upcoming') return upcomingService.list(page, 20);
  return newsService.list(page, 20);
}

export function DiscoverScreen({ section }: { section: DiscoverSection }) {
  const copy = sectionCopy[section];
  const query = useInfiniteQuery({
    queryKey: ['discover', section],
    queryFn: ({ pageParam }) => fetchSection(section, pageParam),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const meta = lastPage.meta;
      if (!meta || meta.page * meta.pageSize >= meta.total) return undefined;
      return meta.page + 1;
    },
  });
  const items = query.data?.pages.flatMap((page) => page.items) ?? [];

  return (
    <AppScreen scroll={false} contentStyle={styles.root}>
      <AppHeader title={copy.title} />
      {query.isLoading ? (
        <LoadingState label="Consultando fuentes..." />
      ) : query.isError ? (
        <ErrorState onRetry={() => void query.refetch()} />
      ) : items.length === 0 ? (
        <EmptyState title="Sin resultados" message={copy.empty} />
      ) : (
        <FlashList
          data={items}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.item}>{renderItem(section, item)}</View>
          )}
          contentContainerStyle={styles.list}
          onEndReached={() => {
            if (query.hasNextPage && !query.isFetchingNextPage) void query.fetchNextPage();
          }}
          onEndReachedThreshold={0.45}
          ListFooterComponent={query.isFetchingNextPage ? <LoadingState label="Cargando mas..." /> : null}
          showsVerticalScrollIndicator={false}
        />
      )}
    </AppScreen>
  );
}

function renderItem(section: DiscoverSection, item: DiscoverItem) {
  if (section === 'offers') return <OfferCard offer={item as Offer} fullWidth />;
  if (section === 'news') return <NewsCard article={item as NewsArticle} fullWidth />;
  return <ProductCard product={item as Product} compact />;
}

const styles = StyleSheet.create({
  root: { paddingBottom: 0 },
  list: { paddingBottom: spacing.xl },
  item: { marginBottom: spacing.sm },
});
