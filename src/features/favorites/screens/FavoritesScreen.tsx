import { FlashList } from '@shopify/flash-list';
import { router } from 'expo-router';
import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppScreen } from '@/components/ui/AppScreen';
import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/StateView';
import { ProductCard } from '@/features/catalog/components/ProductCard';
import { confirmExternalLink } from '@/utils/external-link';
import { spacing } from '@/theme/tokens';
import { useAppTheme } from '@/theme/use-app-theme';
import { favoritesService, type FavoriteType } from '../services/favorites-service';
export function FavoritesScreen() {
  const t = useAppTheme();
  const [type, setType] = React.useState<FavoriteType>();
  const client = useQueryClient();
  const query = useInfiniteQuery({
    queryKey: ['favorites', type],
    queryFn: ({ pageParam }) => favoritesService.list(pageParam, 20, type),
    initialPageParam: 1,
    getNextPageParam: (last) => {
      const meta = last.meta;
      return meta && meta.page * meta.pageSize < meta.total ? meta.page + 1 : undefined;
    },
  });
  const items = query.data?.pages.flatMap((page) => page.items) ?? [];
  const remove = useMutation({ mutationFn: favoritesService.remove, onSuccess: () => client.invalidateQueries({ queryKey: ['favorites'] }) });
  return <AppScreen scroll={false} contentStyle={styles.root}><AppText variant="title">Favoritos</AppText><View style={styles.filters}>{([undefined, 'PRODUCT', 'OFFER', 'NEWS'] as const).map((v) => <Pressable key={v ?? 'ALL'} onPress={() => setType(v)} style={[styles.chip, { backgroundColor: type === v ? t.colors.primary : t.colors.surface, borderColor: t.colors.line }]}><AppText variant="caption" style={{ color: type === v ? t.colors.onPrimary : t.colors.text }}>{v === 'PRODUCT' ? 'Productos' : v === 'OFFER' ? 'Ofertas' : v === 'NEWS' ? 'Noticias' : 'Todo'}</AppText></Pressable>)}</View>{query.isLoading ? <LoadingState /> : query.isError ? <ErrorState onRetry={() => void query.refetch()} /> : !items.length ? <EmptyState title="Sin favoritos" message="Guarda sets, minifiguras, ofertas o noticias para encontrarlos aqui." action="Explorar catálogo" onAction={() => router.push('/catalog')} /> : <FlashList data={items} keyExtractor={(x) => x.id} renderItem={({ item }) => <View style={styles.item}>{item.product ? <ProductCard product={item.product} compact /> : <Pressable onPress={() => item.offer ? confirmExternalLink(item.offer.externalUrl, item.offer.marketplace) : item.newsArticle ? confirmExternalLink(item.newsArticle.articleUrl, item.newsArticle.source.name, true) : undefined}><Card><AppText variant="caption" style={{ color: t.colors.primary }}>{item.type}</AppText><AppText variant="label">{item.offer?.title ?? item.newsArticle?.title ?? 'Elemento no disponible'}</AppText></Card></Pressable>}<Pressable onPress={() => remove.mutate(item.id)}><AppText variant="caption" style={{ color: t.colors.danger, textAlign: 'right', padding: 8 }}>Quitar</AppText></Pressable></View>} contentContainerStyle={{ paddingBottom: 120 }} onEndReached={() => { if (query.hasNextPage && !query.isFetchingNextPage) void query.fetchNextPage(); }} onEndReachedThreshold={0.45} ListFooterComponent={query.isFetchingNextPage ? <LoadingState label="Cargando más..." /> : null} />}</AppScreen>;
}
const styles = StyleSheet.create({ root: { paddingTop: spacing.md, gap: spacing.md }, filters: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }, chip: { borderRadius: 999, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 8 }, item: { marginBottom: spacing.sm } });
