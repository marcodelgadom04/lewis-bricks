import React, { useMemo } from 'react';
import { Pressable, RefreshControl, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useCollection, useMe, useUpdateSettings } from '@/api/hooks';
import { activeFilters, useCol } from '@/store/ui';
import { useTheme } from '@/theme/theme';
import type { Copy } from '@/api/types';
import { useT } from '@/lib/i18n';
import { Btn, CheckRow, Empty, ErrorBox, GridTile, Icon, InventoryRow, Loading, Screen, SearchField, Segmented, T, ThemeFolder, TypeTile, ValueStat, ViewToggle, FadeSwap, copySub, displayName, mxn, tap } from '@/components/ui';

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export default function Coleccion() {
  const { c } = useTheme(); const router = useRouter(); const { t, lang } = useT();
  const q = useCollection(); const me = useMe(); const upd = useUpdateSettings();
  const f = useCol();
  const all = q.data?.items ?? [];
  const pub = me.data?.settings.privacy.showInCommunity ?? false;

  const list = useMemo(() => {
    const s = norm(f.search.trim());
    const out = all.filter((it) => (!s || norm(`${displayName(it.item)} ${it.item.name} ${it.item.code} ${it.item.theme}`).includes(s)) && (f.type === 'all' || it.type === f.type)
      && (f.condition === 'all' || it.condition === f.condition) && (f.presentation === 'all' || it.presentation === f.presentation) && (f.integrity === 'all' || it.integrity === f.integrity)
      && (!f.theme || it.item.theme === f.theme));
    const by: Record<string, (a: Copy, b: Copy) => number> = {
      recent: (a, b) => b.addedAt.localeCompare(a.addedAt), name: (a, b) => displayName(a.item).localeCompare(displayName(b.item), 'es'),
      value: (a, b) => (b.valuation.amount ?? 0) - (a.valuation.amount ?? 0), code: (a, b) => a.item.code.localeCompare(b.item.code, 'es', { numeric: true }), year: (a, b) => (b.item.year ?? 0) - (a.item.year ?? 0) };
    return out.sort(by[f.sort]);
  }, [all, f, lang]);
  // Minifiguras dentro de tus sets: se muestran en el filtro Minifiguras (no tienen estado propio, heredan la condición del set).
  const setFigs = useMemo(() => {
    if (f.type !== 'fig' || f.presentation !== 'all' || f.integrity !== 'all') return [];
    const s = norm(f.search.trim());
    return (q.data?.setFigs ?? []).filter((sf) => (!s || norm(`${displayName(sf.item)} ${sf.item.name} ${sf.item.code} ${sf.fromSet.code} ${sf.fromSet.name}`).includes(s))
      && (f.condition === 'all' || sf.condition === f.condition) && (!f.theme || sf.item.theme === f.theme));
  }, [q.data, f, lang]);
  const folders = useMemo(() => {
    const m = new Map<string, Copy[]>(); all.forEach((it) => { const th = it.item.theme || t('common.noTheme'); m.set(th, [...(m.get(th) ?? []), it]); });
    return [...m.entries()].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0], 'es'));
  }, [all, lang]);

  const open = (cid: string) => router.push({ pathname: '/copy/[cid]', params: { cid } });
  const openItem = (id: string) => router.push({ pathname: '/item/[id]', params: { id } });
  const shown = list.length + setFigs.length;
  const nf = activeFilters(f);
  const filtered = nf > 0 || !!f.search || f.type !== 'all';
  const s = q.data?.summary;

  return (
    <Screen refresh={<RefreshControl refreshing={q.isRefetching} onRefresh={() => { q.refetch(); }} />}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 6 }}>
        <T v="display" accessibilityRole="header">{t('col.title')}</T>
        <Pressable accessibilityRole="button" accessibilityLabel={pub ? t('col.a11yPublic') : t('col.a11yPrivate')} onPress={() => { tap(); upd.mutate({ privacy: { showInCommunity: !pub } }); }}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44, paddingHorizontal: 12, borderRadius: 22, borderWidth: 1, borderColor: pub ? c.accent : c.border, backgroundColor: c.surface }}>
          <Icon name={pub ? 'globe' : 'privacy'} size={20} color={pub ? c.accent : c.text} /><T v="caption" color={pub ? c.accent : c.text} style={{ fontWeight: '600' }}>{pub ? t('col.public') : t('col.private')}</T>
        </Pressable>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6, flexWrap: 'wrap', marginTop: 6, marginBottom: 14 }}>
        <T v="price" style={{ fontSize: 20 }}>{mxn(s?.total ?? 0)}</T><T v="currency">{s?.currency ?? 'MXN'}</T><T v="caption">{s?.pending ? t('col.valuationPending', { n: s.pending }) : t('col.valuationOnlyYou')}</T>
      </View>
      {s?.estimated ? <T v="caption" style={{ marginTop: -8, marginBottom: 14 }}>{t('col.estimated')}</T> : null}
      {s && (s.sets > 0 || all.length > 0) ? (
        <View style={{ flexDirection: 'row', gap: 8, marginTop: -4, marginBottom: 14 }}>
          <ValueStat label={t('col.retailValue')} amount={s.retail?.count ? s.retail.total : null} sub={s.retail?.count ? t('col.ofSets', { n: s.retail.count, of: s.retail.of }) : t('col.noData')} />
          <ValueStat label={t('col.paidValue')} amount={s.paid?.count ? s.paid.total : null} sub={s.paid?.count ? t('col.ofItems', { n: s.paid.count, of: s.paid.of }) : t('col.noData')} />
        </View>
      ) : null}
      <Segmented label={t('col.howView')} value={f.mode} onChange={(mode) => f.set({ mode, theme: null })} options={[['all', t('common.all')], ['themes', t('col.themes')]]} />

      <FadeSwap swapKey={`${f.mode}|${f.theme}`}>
      {q.isLoading ? <Loading /> : q.error ? <ErrorBox message={(q.error as Error).message} onRetry={() => q.refetch()} /> : !all.length ? (
        <Empty icon="collection" title={t('col.empty')} body={t('col.emptyBody')} action={<Btn label={t('col.goExplore')} icon="search" onPress={() => router.navigate('/')} />} />
      ) : f.mode === 'themes' && !f.theme ? (
        <>
          <T v="caption" style={{ marginTop: 14, marginBottom: 12 }}>{t('col.themesCount', { n: folders.length })}</T>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
            {folders.map(([th, items]) => <View key={th} style={{ width: '47.5%', marginBottom: 6 }}><ThemeFolder theme={th} items={items} total={items.reduce((a, i) => a + (i.valuation.amount ?? 0), 0)} onPress={() => f.set({ theme: th })} /></View>)}
          </View>
        </>
      ) : (
        <>
          {f.mode === 'themes' ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12, marginBottom: 10 }}>
              <Pressable accessibilityRole="button" accessibilityLabel={t('col.backThemes')} onPress={() => f.set({ theme: null })} style={{ flexDirection: 'row', alignItems: 'center', minHeight: 44, paddingHorizontal: 10, borderRadius: 12, borderWidth: 1, borderColor: c.border, backgroundColor: c.surface }}><Icon name="back" size={20} /><T v="callout" style={{ fontWeight: '600' }}>{t('col.themes')}</T></Pressable>
              <T v="headline">{f.theme}</T>
            </View>
          ) : (
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 14, marginBottom: 10 }} accessibilityLabel={t('col.filterType')}>
              <TypeTile icon="set" count={s?.sets ?? 0} label={t('common.sets')} on={f.type === 'set'} onPress={() => f.set({ type: f.type === 'set' ? 'all' : 'set' })} />
              <TypeTile icon="fig" count={s?.minifigs ?? 0} label={t('common.minifigs')} on={f.type === 'fig'} onPress={() => f.set({ type: f.type === 'fig' ? 'all' : 'fig' })} />
              <TypeTile icon="part" count={s?.parts ?? 0} label={t('common.parts')} on={f.type === 'part'} onPress={() => f.set({ type: f.type === 'part' ? 'all' : 'part' })} />
            </View>
          )}
          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
            <SearchField compact value={f.search} onChange={(search) => f.set({ search })} placeholder={t('col.search')} />
            <View>
              <Pressable accessibilityRole="button" accessibilityLabel={`${t('col.filterSort')}${nf ? t('col.activeFilters', { n: nf }) : ''}`} onPress={() => router.push('/filtros')}
                style={{ width: 44, height: 44, borderRadius: 12, borderWidth: 1, borderColor: nf ? c.selBg : c.border, backgroundColor: nf ? c.selBg : c.surface, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="filters" size={20} color={nf ? c.selFg : c.text} />
              </Pressable>
              {nf ? <View style={{ position: 'absolute', top: -5, right: -5, minWidth: 16, height: 16, borderRadius: 8, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 }}><T v="code" color={c.onAccent} style={{ fontSize: 10 }}>{nf}</T></View> : null}
            </View>
            <ViewToggle value={f.view} onChange={(view) => f.set({ view })} />
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4, marginBottom: 8, minHeight: 32 }}>
            <T v="caption">{shown} {filtered ? (shown === 1 ? t('common.result1') : t('common.resultN')) : shown === 1 ? t('col.copy1') : t('col.copyN')} · {t(`sort.${f.sort}`)}</T>
            {filtered ? <Pressable accessibilityRole="button" accessibilityLabel={t('common.clear')} onPress={f.clear} style={{ minHeight: 44, justifyContent: 'center' }}><T v="caption" color={c.text} style={{ textDecorationLine: 'underline', fontWeight: '600' }}>{t('common.clear')}</T></Pressable> : null}
          </View>
          <FadeSwap swapKey={`${f.view}|${f.type}|${f.theme}|${f.sort}|${f.condition}|${f.presentation}|${f.integrity}`}>
          {!shown ? <Empty icon="filters" title={t('col.noMatch')} body={t('col.noMatchBody')} action={<Btn label={t('common.clear')} variant="secondary" onPress={f.clear} />} />
            : <>
            {f.view === 'grid' ? (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
                {list.map((cp) => <View key={cp.cid} style={{ width: '47.5%' }}><GridTile item={cp.item} title={displayName(cp.item)} sub={copySub(cp)} warn={cp.integrity === 'incompleto'} badge={cp.type === 'part' ? `× ${cp.quantity}` : undefined} onPress={() => open(cp.cid)} /></View>)}
              </View>
            ) : list.map((cp) => <InventoryRow key={cp.cid} cp={cp} onPress={() => open(cp.cid)} />)}
            {setFigs.length ? <>
              <T v="label" style={{ marginTop: list.length ? 22 : 4, marginBottom: 10 }}>{t('col.inSets', { n: setFigs.length })}</T>
              {f.view === 'grid' ? (
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
                  {setFigs.map((sf) => <View key={sf.key} style={{ width: '47.5%' }}><GridTile item={sf.item} hideCode title={displayName(sf.item)} sub={t('col.fromSet', { code: sf.fromSet.code })} a11y={t('col.fromSetA11y', { name: displayName(sf.item), code: sf.fromSet.code, setName: sf.fromSet.name })} onPress={() => openItem(sf.item.id)} /></View>)}
                </View>
              ) : setFigs.map((sf) => <CheckRow key={sf.key} item={sf.item} title={displayName(sf.item)} sub={`${t('col.fromSet', { code: sf.fromSet.code })} · ${sf.fromSet.name}`} on readOnly onPress={() => openItem(sf.item.id)} />)}
            </> : null}
            </>}
          </FadeSwap>
        </>
      )}
      </FadeSwap>
    </Screen>
  );
}
