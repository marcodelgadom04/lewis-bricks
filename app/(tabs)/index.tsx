import React, { useMemo, useRef, useState } from 'react';
import { Keyboard, Pressable, RefreshControl, ScrollView, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCollection, useMe, useUpdateSettings } from '@/api/hooks';
import { activeFilters, useCol } from '@/store/ui';
import { useTheme } from '@/theme/theme';
import type { Copy } from '@/api/types';
import { useT } from '@/lib/i18n';
import { registeredDate } from '@/lib/copyDisplay';
import { Btn, CheckRow, Chip, Empty, ErrorBox, GridTile, Icon, InventoryRow, Loading, SearchField, Segmented, T, ThemeFolder, ViewToggle, BottomSheet, KV, FadeSwap, animateLayout, copySub, displayName, mxn, tap } from '@/components/ui';

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const matches = (cp: Copy, s: string) => {
  const text = norm([displayName(cp.item), cp.item.name, cp.item.code, cp.item.theme, cp.item.searchAliases, cp.item.traits].filter(Boolean).join(' ')).replace(/-/g, '');
  return s.replace(/-/g, '').split(/\s+/).filter(word => !['de','la','del','of','the'].includes(word)).every(word => text.includes(word));
};

/**
 * Mi colección. El buscador y los filtros rápidos quedan fijos arriba (fuera del scroll):
 * al escribir se ocultan los totales y los resultados aparecen justo debajo, sin quedar bajo el teclado.
 */
export default function Coleccion() {
  const { c } = useTheme(); const router = useRouter(); const ins = useSafeAreaInsets(); const { t, lang } = useT();
  const q = useCollection(); const me = useMe(); const upd = useUpdateSettings();
  const f = useCol();
  const all = q.data?.items ?? [];
  const soldAll = q.data?.sold ?? [];
  const pub = me.data?.settings.privacy.showInCommunity ?? false;
  const [focused, setFocused] = useState(false);
  const input = useRef<React.ComponentRef<typeof TextInput>>(null);
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const searching = focused || !!f.search;

  const list = useMemo(() => {
    const s = norm(f.search.trim());
    if (f.sold) return soldAll.filter((cp) => matches(cp, s) && (f.type === 'all' || cp.type === f.type));
    const out = all.filter((it) => matches(it, s) && (f.type === 'all' || it.type === f.type)
      && (f.condition === 'all' || it.condition === f.condition) && (f.presentation === 'all' || it.presentation === f.presentation) && (f.integrity === 'all' || it.integrity === f.integrity)
      && (!f.theme || it.item.theme === f.theme));
    const by: Record<string, (a: Copy, b: Copy) => number> = {
      recent: (a, b) => b.addedAt.localeCompare(a.addedAt), name: (a, b) => displayName(a.item).localeCompare(displayName(b.item), 'es'),
      value: (a, b) => (b.valuation.amount ?? 0) - (a.valuation.amount ?? 0), code: (a, b) => a.item.code.localeCompare(b.item.code, 'es', { numeric: true }), year: (a, b) => (b.item.year ?? 0) - (a.item.year ?? 0) };
    return out.sort(by[f.sort]);
  }, [all, soldAll, f, lang]);
  // Minifiguras dentro de tus sets: se muestran con Minifiguras o al buscar (no tienen estado propio, heredan la condición del set).
  const setFigs = useMemo(() => {
    if (f.sold || (f.type !== 'fig' && !f.search.trim()) || f.type === 'set' || f.type === 'part' || f.presentation !== 'all' || f.integrity !== 'all') return [];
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
  const themesView = !searching && !f.sold && f.mode === 'themes';
  const setType = (type: typeof f.type) => { f.set({ type, sold: false, ...(type !== 'all' ? { mode: 'all', theme: null } : {}) }); scroll.current?.scrollTo({ y: 0, animated: false }); };
  const cancelSearch = () => { animateLayout(); f.reset({ search: '' }); input.current?.blur(); Keyboard.dismiss(); setFocused(false); };

  const chips = (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" style={{ marginHorizontal: -16, flexGrow: 0 }} contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }} accessibilityLabel={t('col.filterType')}>
      <Chip label={t('col.chipAll', { n: all.length })} selected={!f.sold && f.type === 'all'} onPress={() => setType('all')} />
      <Chip icon="set" label={t('col.chipSets', { n: s?.sets ?? 0 })} selected={!f.sold && f.type === 'set'} onPress={() => setType(f.type === 'set' && !f.sold ? 'all' : 'set')} />
      <Chip icon="fig" label={t('col.chipFigs', { n: s?.minifigs ?? 0 })} selected={!f.sold && f.type === 'fig'} onPress={() => setType(f.type === 'fig' && !f.sold ? 'all' : 'fig')} />
      <Chip icon="part" label={t('col.chipParts', { n: s?.parts ?? 0 })} selected={!f.sold && f.type === 'part'} onPress={() => setType(f.type === 'part' && !f.sold ? 'all' : 'part')} />
      <Chip icon="tag" label={t('col.chipSold', { n: soldAll.length })} selected={f.sold} onPress={() => { f.set({ sold: !f.sold, type: 'all', mode: 'all', theme: null }); scroll.current?.scrollTo({ y: 0, animated: false }); }} />
    </ScrollView>
  );

  const [sheet, setSheet] = useState(false);
  const diff = s?.priced && s.paid?.count && s.paid.count === s.paid.of && s.paid.total > 0 ? s.total - s.paid.total : null;
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      {/* Encabezado fijo: título, buscador y filtros rápidos. */}
      <View style={{ paddingTop: ins.top + 8, paddingHorizontal: 16, paddingBottom: 10, gap: 10, backgroundColor: c.bg, borderBottomWidth: searching ? 1 : 0, borderBottomColor: c.border, zIndex: 2 }}>
        {!searching ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 6 }}>
            <T v="display" accessibilityRole="header">{t('col.title')}</T>
            <Pressable accessibilityRole="button" accessibilityLabel={pub ? t('col.a11yPublic') : t('col.a11yPrivate')} onPress={() => { tap(); upd.mutate({ privacy: { showInCommunity: !pub } }); }}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44, paddingHorizontal: 12, borderRadius: 22, borderWidth: 1, borderColor: pub ? c.accent : c.border, backgroundColor: c.surface }}>
              <Icon name={pub ? 'globe' : 'privacy'} size={20} color={pub ? c.accent : c.text} /><T v="caption" color={pub ? c.accent : c.text} style={{ fontWeight: '600' }}>{pub ? t('col.public') : t('col.private')}</T>
            </Pressable>
          </View>
        ) : null}
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
          <SearchField compact inputRef={input} value={f.search} onChange={(search) => f.set({ search })} placeholder={t('col.search')}
            onFocus={() => { animateLayout(); setFocused(true); scroll.current?.scrollTo({ y: 0, animated: false }); }} onBlur={() => setFocused(false)} />
          {searching ? (
            <Pressable accessibilityRole="button" accessibilityLabel={t('col.searchCancel')} onPress={cancelSearch} style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 4 }}>
              <T v="callout" style={{ fontWeight: '600' }}>{t('col.searchCancel')}</T>
            </Pressable>
          ) : <>
            <View>
              <Pressable accessibilityRole="button" accessibilityLabel={`${t('col.filterSort')}${nf ? t('col.activeFilters', { n: nf }) : ''}`} onPress={() => router.push('/filtros')}
                style={{ width: 44, height: 44, borderRadius: 12, borderWidth: 1, borderColor: nf ? c.selBg : c.border, backgroundColor: nf ? c.selBg : c.surface, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="filters" size={20} color={nf ? c.selFg : c.text} />
              </Pressable>
              {nf ? <View style={{ position: 'absolute', top: -5, right: -5, minWidth: 16, height: 16, borderRadius: 8, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 }}><T v="code" color={c.onAccent} style={{ fontSize: 10 }}>{nf}</T></View> : null}
            </View>
            <ViewToggle value={f.view} onChange={(view) => f.set({ view })} />
          </>}
        </View>
        {all.length || soldAll.length ? chips : null}
      </View>

      <ScrollView ref={scroll} style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 4, paddingBottom: 110 + ins.bottom }}
        contentInsetAdjustmentBehavior="never" automaticallyAdjustContentInsets={false} automaticallyAdjustKeyboardInsets keyboardDismissMode="on-drag" keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl refreshing={q.isRefetching} onRefresh={() => { q.refetch(); }} />}>
        {!searching && !f.sold ? <>
          {/* Encabezado: solo lo que vale hoy. Al tocarlo, una hoja con el detalle (lo que pagaste, precio de tienda, diferencia). */}
          <Pressable accessibilityRole="button" accessibilityLabel={`${t('col.worthToday')} ${t('col.isEstimate')}: ${s?.priced ? mxn(s.total) : t('copy.noResale')}`} accessibilityHint={t('col.detailHint')}
            onPress={() => { tap(); setSheet(true); }} style={({ pressed }) => ({ marginTop: 6, marginBottom: 14, gap: 4, opacity: pressed ? 0.7 : 1 })}>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}><T v="label">{t('col.worthToday')}</T><T v="caption">{t('col.isEstimate')}</T></View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <T v="priceLg" lines={1}>{s?.priced ? mxn(s.total) : t('copy.noResale')}</T>{s?.priced ? <T v="currency" style={{ alignSelf: 'flex-end', marginBottom: 4 }}>{s.currency}</T> : null}
              <View style={{ marginLeft: 'auto' }}><Icon name="chev" size={24} color={c.text2} /></View>
            </View>
            {s?.priced != null && all.length ? <T v="caption">{t('col.withEstimate', { n: s.priced, total: all.length })}</T> : null}
          </Pressable>
          {all.length && f.type === 'all' ? <Segmented label={t('col.howView')} value={f.mode} onChange={(mode) => f.set({ mode, theme: null })} options={[['all', t('common.all')], ['themes', t('col.themes')]]} /> : null}
        </> : null}

        <FadeSwap swapKey={`${f.mode}|${f.theme}|${f.sold}`}>
        {q.isLoading ? <Loading /> : q.error ? <ErrorBox message={(q.error as Error).message} onRetry={() => q.refetch()} /> : !all.length && !soldAll.length ? (
          <Empty icon="collection" title={t('col.empty')} body={t('col.emptyBody')} action={<Btn label={t('col.goExplore')} icon="search" onPress={() => router.navigate('/explorar')} />} />
        ) : f.sold && !soldAll.length ? (
          <Empty icon="tag" title={t('col.soldEmpty')} body={t('col.soldEmptyBody')} />
        ) : themesView && !f.theme ? (
          <>
            <T v="caption" style={{ marginTop: 14, marginBottom: 12 }}>{t('col.themesCount', { n: folders.length })}</T>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
              {folders.map(([th, items]) => <View key={th} style={{ width: '47.5%', marginBottom: 6 }}><ThemeFolder theme={th} items={items} total={items.reduce((a, i) => a + (i.valuation.amount ?? 0), 0)} onPress={() => f.set({ theme: th })} /></View>)}
            </View>
          </>
        ) : (
          <>
            {themesView ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12, marginBottom: 4 }}>
                <Pressable accessibilityRole="button" accessibilityLabel={t('col.backThemes')} onPress={() => f.set({ theme: null })} style={{ flexDirection: 'row', alignItems: 'center', minHeight: 44, paddingHorizontal: 10, borderRadius: 12, borderWidth: 1, borderColor: c.border, backgroundColor: c.surface }}><Icon name="back" size={20} /><T v="callout" style={{ fontWeight: '600' }}>{t('col.themes')}</T></Pressable>
                <T v="headline" style={{ flexShrink: 1 }}>{f.theme}</T>
              </View>
            ) : null}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8, marginBottom: 8, minHeight: 32 }}>
              <T v="caption">{f.sold ? `${t('col.soldTitle')} · ${shown}` : `${shown} ${filtered ? (shown === 1 ? t('common.result1') : t('common.resultN')) : shown === 1 ? t('col.copy1') : t('col.copyN')} · ${t(`sort.${f.sort}`)}`}</T>
              {filtered && !f.sold ? <Pressable accessibilityRole="button" accessibilityLabel={t('common.clear')} onPress={f.clear} style={{ minHeight: 44, justifyContent: 'center' }}><T v="caption" color={c.text} style={{ textDecorationLine: 'underline', fontWeight: '600' }}>{t('common.clear')}</T></Pressable> : null}
            </View>
            <FadeSwap swapKey={`${f.view}|${f.type}|${f.theme}|${f.sort}|${f.condition}|${f.presentation}|${f.integrity}|${f.sold}`}>
            {!shown ? <Empty icon="filters" title={t('col.noMatch')} body={t('col.noMatchBody')} action={<Btn label={t('common.clear')} variant="secondary" onPress={f.clear} />} />
              : f.sold ? list.map((cp) => <CheckRow key={cp.cid} item={cp.item} title={displayName(cp.item)} readOnly on right={<Icon name="chev" size={20} color={c.text2} />}
                  sub={`${t('col.soldSub', { date: registeredDate(cp.sold!.at) })}${cp.sold?.price != null ? ` · ${mxn(cp.sold.price)}` : ''}`} onPress={() => open(cp.cid)} />)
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
      </ScrollView>
      <BottomSheet open={sheet} onClose={() => setSheet(false)} title={t('col.sheetTitle')}>
        <View style={{ gap: 2 }}>
          <T v="caption">{t('col.worthToday')}</T>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}><T v="priceLg">{s?.priced ? mxn(s.total) : t('copy.noResale')}</T>{s?.priced ? <T v="currency">{s.currency}</T> : null}</View>
        </View>
        <View style={{ borderRadius: 14, borderWidth: 1, borderColor: c.border, paddingHorizontal: 14 }}>
          <KV bare rows={[
            [t('col.paidValue'), <View style={{ alignItems: 'flex-end' }}><T v="price">{s?.paid?.count ? mxn(s.paid.total) : '—'}</T>{s?.paid?.count ? <T v="caption">{t('col.ofItems', { n: s.paid.count, of: s.paid.of })}</T> : null}</View>],
            [t('col.retailValue'), <View style={{ alignItems: 'flex-end' }}><T v="price">{s?.retail?.count ? mxn(s.retail.total) : '—'}</T>{s?.retail?.count ? <T v="caption">{t('col.ofSets', { n: s.retail.count, of: s.retail.of })}</T> : null}</View>],
            ...(diff != null ? [[t('col.diffPaid'), <T v="price" color={diff >= 0 ? c.success : c.error}>{`${diff >= 0 ? '+' : '−'}${mxn(Math.abs(diff))} (${diff >= 0 ? '+' : '−'}${Math.abs(Math.round((diff / s!.paid!.total) * 100))} %)`}</T>] as [string, React.ReactNode]] : []),
          ]} />
        </View>
        <T v="caption">{s?.pending ? t('col.valuationPending', { n: s.pending }) : t('col.sheetNote')}</T>
      </BottomSheet>
    </View>
  );
}
