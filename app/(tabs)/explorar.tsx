import React, { useMemo, useState } from 'react';
import { useDebounced } from '@/lib/useDebounced';
import { ScrollView, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCollection, useFeatured, useSearch } from '@/api/hooks';
import { Btn, CatalogTile, Chip, Empty, ErrorBox, FadeSwap, Loading, Screen, SearchField, T, animateLayout } from '@/components/ui';
import { useT, type TKey } from '@/lib/i18n';

const TYPES: [string, TKey, any][] = [['all', 'common.all', undefined], ['set', 'common.sets', 'set'], ['fig', 'common.minifigs', 'fig'], ['part', 'common.parts', 'part']];

export default function Explorar() {
  const router = useRouter(); const { t } = useT();
  const [q, setQ] = useState(''); const [type, setType] = useState('all');
  const { scanQuery } = useLocalSearchParams<{ scanQuery?: string }>();
  React.useEffect(() => {
    if (scanQuery) { setQ(scanQuery); setType('all'); }
  }, [scanQuery]);
  const dq = useDebounced(q, 250);
  const [submitted, setSubmitted] = useState('');
  const search = useSearch(dq, type, !!submitted && submitted === dq && dq === q);
  const featured = useFeatured(type);
  const col = useCollection();
  const owned = useMemo(() => { const m = new Map<string, number>(); col.data?.items.forEach((i) => m.set(i.catalogId, (m.get(i.catalogId) ?? 0) + 1)); col.data?.setFigs?.forEach(({ item }) => m.set(item.id, (m.get(item.id) ?? 0) + 1)); return m; }, [col.data]);
  const open = (id: string) => router.push({ pathname: '/item/[id]', params: { id } });
  const add = (id: string) => router.push({ pathname: '/registrar/[id]', params: { id } });
  const items = search.data?.items ?? [];
  return (
    <Screen>
      <T v="display" style={{ marginTop: 10, marginBottom: 14 }} accessibilityRole="header">{t('tabs.explore')}</T>
      <SearchField value={q} onChange={text => { setSubmitted(''); setQ(text); }} onSubmit={() => setSubmitted(q)} placeholder={t('ex.placeholder')} onCamera={() => router.push('/camara')} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 14, marginHorizontal: -16 }} contentContainerStyle={{ gap: 8, paddingHorizontal: 16 }}>
        {TYPES.map(([v, l, ic]) => <Chip key={v} label={t(l)} icon={ic} selected={type === v} onPress={() => { if (v === type) return; animateLayout(); setType(v); }} />)}
      </ScrollView>
      <FadeSwap swapKey={`${type}|${dq.trim() ? 'q' : 'f'}`}>
      {!dq.trim() ? (
        <>
          {featured.isLoading ? <Loading /> : featured.error ? <ErrorBox message={(featured.error as Error).message} onRetry={() => featured.refetch()} /> : <>
            {/* Populares solo cuando 3+ personas distintas tienen lo mismo; si no, solo novedades del catálogo. */}
            {featured.data?.popular?.length ? <>
              <T v="headline" style={{ marginTop: 22 }}>{t('ex.popular')}</T>
              <T v="caption" style={{ marginTop: 2, marginBottom: 12 }}>{t('ex.popularHint')}</T>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
                {featured.data.popular.map((it) => <View key={it.id} style={{ width: '47.5%', marginBottom: 6 }}><CatalogTile item={it} owned={owned.get(it.id) ?? 0} onOpen={() => open(it.id)} onAdd={() => add(it.id)} /></View>)}
              </View>
            </> : null}
            <T v="headline" style={{ marginTop: 22 }}>{t('ex.new')}</T>
            <T v="caption" style={{ marginTop: 2, marginBottom: 12 }}>{t('ex.hint')}</T>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
              {(featured.data?.latest ?? featured.data?.items ?? []).slice(0, 12).map((it) => <View key={it.id} style={{ width: '47.5%', marginBottom: 6 }}><CatalogTile item={it} owned={owned.get(it.id) ?? 0} onOpen={() => open(it.id)} onAdd={() => add(it.id)} /></View>)}
            </View>
          </>}
        </>
      ) : search.isLoading ? <Loading /> : search.error ? <ErrorBox message={(search.error as Error).message} onRetry={() => search.refetch()} /> : !items.length ? (
        <><Empty icon="search" title={t('ex.noResults', { q: dq })} body={t('ex.noResultsBody')} />{submitted !== q && <Btn label={t('ex.smartSearch')} variant="secondary" onPress={() => setSubmitted(q)} />}</>
      ) : (
        <>
          <T v="label" style={{ marginTop: 22, marginBottom: 10 }} accessibilityLiveRegion="polite">{items.length} {items.length === 1 ? t('common.result1') : t('common.resultN')}</T>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
            {items.map((it) => <View key={it.id} style={{ width: '47.5%', marginBottom: 6 }}><CatalogTile item={it} owned={owned.get(it.id) ?? 0} onOpen={() => open(it.id)} onAdd={() => add(it.id)} /></View>)}
          </View>
        </>
      )}
      </FadeSwap>
    </Screen>
  );
}
