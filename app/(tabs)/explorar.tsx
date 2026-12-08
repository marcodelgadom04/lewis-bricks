import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useInfiniteQuery } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { api } from '@/api/client';
import { useCollection } from '@/api/hooks';
import type { Item } from '@/api/types';
import { useDebounced } from '@/lib/useDebounced';
import { Btn, CatalogTile, Chip, Empty, ErrorBox, Loading, Screen, SearchField, T, animateLayout } from '@/components/ui';
import { useT, type TKey } from '@/lib/i18n';
import { useTheme } from '@/theme/theme';

const TYPES: [string, TKey, any][] = [['all', 'common.all', undefined], ['set', 'common.sets', 'set'], ['fig', 'common.minifigs', 'fig'], ['part', 'common.parts', 'part']];
type Page = { items?: Item[]; latest?: Item[]; categories?: { name: string; items: Item[] }[]; hasMore?: boolean; continuation?: string };
type Cursor = { offset: number; phrase?: string };

export default function Explorar() {
  const router = useRouter(); const { t } = useT(); const { c } = useTheme();
  const [q, setQ] = useState(''); const [type, setType] = useState('all');
  const [mode, setMode] = useState<'all' | 'categories'>('all');
  const [theme, setTheme] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState('');
  const { scanQuery } = useLocalSearchParams<{ scanQuery?: string }>();
  React.useEffect(() => { if (scanQuery) { setQ(scanQuery); setType('all'); setTheme(null); setSubmitted(''); } }, [scanQuery]);
  const dq = useDebounced(q, 250);
  const searching = !!dq.trim();
  const interpret = !!submitted && submitted === dq && dq === q;
  const categories = !searching && mode === 'categories' && !theme;
  const limit = categories ? 6 : 12;
  const query = useInfiniteQuery({
    queryKey: ['explore-v2', dq, type, mode, theme, interpret],
    initialPageParam: { offset: 0 } as Cursor,
    queryFn: ({ pageParam, signal }) => {
      const params = new URLSearchParams({ limit: String(limit), offset: String(pageParam.offset) });
      if (type !== 'all') params.set('type', type);
      if (searching) {
        params.set('q', dq.trim());
        if (interpret) params.set('interpret', '1');
        if (pageParam.phrase) params.set('phrase', pageParam.phrase);
      } else if (theme) params.set('theme', theme);
      const endpoint = searching ? '/catalog/search' : mode === 'categories' ? '/catalog/categories' : '/catalog/featured';
      return api<Page>(endpoint + '?' + params.toString(), { signal });
    },
    getNextPageParam: (last, pages) => last.hasMore ? { offset: pages.length * limit, phrase: last.continuation } : undefined,
  });
  const col = useCollection();
  const owned = useMemo(() => { const m = new Map<string, number>(); col.data?.items.forEach(i => m.set(i.catalogId, (m.get(i.catalogId) ?? 0) + 1)); col.data?.setFigs?.forEach(({ item }) => m.set(item.id, (m.get(item.id) ?? 0) + 1)); return m; }, [col.data]);
  const pages = query.data?.pages ?? [];
  const items = pages.flatMap(p => p.latest ?? p.items ?? []);
  const groups = pages.flatMap(p => p.categories ?? []);
  const open = (id: string) => router.push({ pathname: '/item/[id]', params: { id } });
  const add = (id: string) => router.push({ pathname: '/registrar/[id]', params: { id } });
  const tile = (item: Item, width: number | string) => <View key={item.id} style={{ width: width as any, marginBottom: 6 }}><CatalogTile item={item} owned={owned.get(item.id) ?? 0} onOpen={() => open(item.id)} onAdd={() => add(item.id)} /></View>;
  return <Screen>
    <T v="display" style={{ marginTop: 10, marginBottom: 14 }} accessibilityRole="header">{t('tabs.explore')}</T>
    <SearchField value={q} onChange={text => { setQ(text); setSubmitted(''); setTheme(null); }} onSubmit={() => setSubmitted(q)} placeholder={t('ex.placeholder')} onCamera={() => router.push('/camara')} />
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 14, marginHorizontal: -16 }} contentContainerStyle={{ gap: 8, paddingHorizontal: 16 }}>
      {TYPES.map(([v, l, icon]) => <Chip key={v} label={t(l)} icon={icon} selected={type === v} onPress={() => { animateLayout(); setType(v); setTheme(null); }} />)}
    </ScrollView>
    {!searching && <View style={{ flexDirection: 'row', gap: 8, marginTop: 16 }}>
      <Chip label={t('ex.viewAll')} selected={mode === 'all'} onPress={() => { setMode('all'); setTheme(null); }} />
      <Chip label={t('ex.categories')} selected={mode === 'categories'} onPress={() => { setMode('categories'); setTheme(null); }} />
    </View>}
    {theme && !searching && <Pressable accessibilityRole="button" onPress={() => setTheme(null)} style={{ marginTop: 18, minHeight: 44, justifyContent: 'center' }}><T color={c.text}>{'‹  ' + t('ex.categories')}</T></Pressable>}
    {query.isLoading ? <Loading /> : query.isError && !pages.length ? <ErrorBox message={(query.error as Error).message} onRetry={() => query.refetch()} /> : <>
      {categories ? groups.map(group => <View key={group.name} style={{ marginTop: 22 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <T v="headline">{group.name}</T>
          <Pressable accessibilityRole="button" accessibilityLabel={t('ex.seeCategory', { name: group.name })} onPress={() => setTheme(group.name)} style={{ paddingHorizontal: 12, minHeight: 44, justifyContent: 'center', borderRadius: 22, borderWidth: 1, borderColor: c.border }}><T v="caption" color={c.text}>{t('ex.seeAll')} ›</T></Pressable>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>{group.items.map(item => tile(item, 165))}</ScrollView>
      </View>) : <>
        <T v="headline" style={{ marginTop: 22, marginBottom: 12 }}>{searching ? t('ex.results') : theme ?? t('ex.new')}</T>
        {!items.length ? <Empty icon="search" title={searching ? t('ex.noResults', { q: dq }) : t('ex.emptyCatalog')} body={searching ? t('ex.noResultsBody') : undefined} /> : <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>{items.map(item => tile(item, '47.5%'))}</View>}
        {searching && !items.length && submitted !== q && <Btn label={t('ex.smartSearch')} variant="secondary" onPress={() => setSubmitted(q)} />}
      </>}
      {query.isFetchNextPageError && <ErrorBox message={(query.error as Error).message} onRetry={() => query.fetchNextPage()} />}
      {query.hasNextPage && !query.isFetchNextPageError && <View style={{ alignItems: 'center', marginTop: 22 }}>
        <Pressable accessibilityRole="button" accessibilityLabel={t('ex.discoverMore')} disabled={query.isFetchingNextPage} onPress={() => query.fetchNextPage()} style={{ minHeight: 44, paddingHorizontal: 20, borderRadius: 24, borderWidth: 1, borderColor: c.text, justifyContent: 'center', opacity: query.isFetchingNextPage ? 0.6 : 1 }}>
          <T v="caption" color={c.text}>{query.isFetchingNextPage ? t('ex.loadingMore') : t('ex.discoverMore') + '  ↓'}</T>
        </Pressable>
      </View>}
    </>}
  </Screen>;
}
