import { FigureSets } from '@/components/FigureSets';
import React, { useEffect, useRef } from 'react';
import { Linking, ScrollView, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCollection, useCollector, useItem, requestEstimate } from '@/api/hooks';
import { useTheme } from '@/theme/theme';
import { Avatar, Btn, Icon, LinkRow, ErrorBox, GridTile, IconBtn, InventoryRow, KV, Loading, Photo, PriceReference, Screen, SplitLabel, T, Tags, copyTags, displayName, isTranslatedName, typeLabel } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { EbayStrip } from '@/components/Value';

export default function ItemScreen() {
  const { id, u } = useLocalSearchParams<{ id: string; u?: string }>();
  const router = useRouter(); const { c } = useTheme(); const { t, locale } = useT();
  const q = useItem(id); const col = useCollection(); const owner = useCollector(u);
  // Si la estimación de mercado falta o venció, se pide una vez al abrir; useItem vuelve a consultar mientras se calcula.
  const asked = useRef<string | null>(null);
  useEffect(() => { if (id && q.data?.market?.stale && asked.current !== id) { asked.current = id; requestEstimate(id); } }, [id, q.data?.market?.stale]);
  if (q.isLoading) return <Screen tabs={false}><Loading /></Screen>;
  if (q.error || !q.data) return <Screen tabs={false}><IconBtn name="back" label={t('common.back')} onPress={() => router.back()} /><ErrorBox message={(q.error as Error)?.message ?? t('common.notFound')} onRetry={() => q.refetch()} /></Screen>;
  const it = q.data;
  const mine = col.data?.items.filter((x) => x.catalogId === it.id) ?? [];
  const theirs = owner.data?.items.find((x) => x.item.id === it.id);
  // Minifigura que ya tienes dentro de uno de tus sets (no es un ejemplar suelto).
  const inMySets = col.data?.setFigs?.filter((sf) => sf.item.id === it.id) ?? [];
  return (
    <Screen tabs={false}>
      <IconBtn name="back" label={t('common.back')} onPress={() => router.back()} style={{ marginLeft: -8 }} />
      <View style={{ marginHorizontal: -16, marginTop: 4 }}><Photo item={it} rounded={0} code={it.code} full /></View>
      <View style={{ marginTop: 16, gap: 4 }}>
        <T v="label">{typeLabel(it.type)} · {it.theme || t('common.noTheme')}{it.year ? ` · ${it.year}` : ''}</T>
        <T v="title" accessibilityRole="header">{displayName(it)}</T>
        {it.traits ? <T v="caption">{it.traits}</T> : null}
        {isTranslatedName(it) ? <T v="caption">{it.name}</T> : null}
      </View>
      {it.type === 'fig' && <FigureSets sets={it.sets} />}
      {it.type === 'fig' ? <>
        <SplitLabel icon="tag" label={t('fig.priceTitle')} />
        <PriceReference it={it} mine={mine[0]?.condition as 'nuevo' | 'usado' | undefined} />
        <View style={{ marginTop: 12 }}><EbayStrip id={it.id} cond={(mine[0]?.condition === 'usado' ? 'usado' : 'nuevo')} /></View>
        {it.bricklinkId ? <Btn variant="ghost" label={t('fig.priceGuide')} onPress={() => Linking.openURL('https://www.bricklink.com/v2/catalog/catalogitem.page?M=' + encodeURIComponent(it.bricklinkId!) + '#T=P')} /> : null}
      </> : null}
      {theirs && owner.data ? (
        <View style={{ flexDirection: 'row', gap: 10, backgroundColor: c.surface2, borderRadius: 12, padding: 12, marginTop: 14 }}>
          <Avatar name={owner.data.profile.name} color={owner.data.profile.avatarColor} />
          <View style={{ flex: 1, gap: 4 }}><T style={{ fontWeight: '600' }}>{t('item.inCollectionOf', { name: owner.data.profile.name })}</T>
            {theirs.condition ? <Tags tags={copyTags({ type: it.type, condition: theirs.condition, presentation: theirs.presentation ?? undefined, integrity: theirs.integrity ?? undefined })} /> : null}
            <T v="caption">{t('item.hidden')}</T></View>
        </View>
      ) : null}
      <Btn label={mine.length ? t('common.addAnother') : t('common.addToCollection')} icon="plus" style={{ marginTop: 16 }} onPress={() => router.push({ pathname: '/registrar/[id]', params: { id: it.id } })} />
      {inMySets.length ? <><SplitLabel icon="set" label={t('item.inYourSets', { n: inMySets.length })} />{inMySets.map((sf) => <LinkRow key={sf.key} item={col.data?.items.find((x) => x.cid === sf.fromSet.cid)?.item} title={sf.fromSet.name} sub={sf.fromSet.code} onPress={() => router.push({ pathname: '/copy/[cid]', params: { cid: sf.fromSet.cid } })} />)}</> : null}
      {mine.length ? <><SplitLabel label={t('item.yourCopies', { n: mine.length })} />{mine.map((cp) => <InventoryRow key={cp.cid} cp={cp} onPress={() => router.push({ pathname: '/copy/[cid]', params: { cid: cp.cid } })} />)}</> : null}
      {it.type === 'set' && it.minifigs.length ? <>
        <SplitLabel icon="fig" label={t('item.setFigs', { n: it.minifigCount })} />
        <Btn label={t('cam.scanSetFig')} style={{ marginBottom: 16, flexShrink: 0 }} icon="camera" variant="secondary" onPress={() => router.push({ pathname: '/camara', params: { setId: it.id } })} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }} style={{ marginHorizontal: -16 }}>
          <View style={{ width: 6 }} />
          {it.minifigs.map((f) => <View key={f.id} style={{ width: 120 }}><GridTile item={f} hideCode title={displayName(f)} sub={f.quantity > 1 ? `× ${f.quantity}` : f.code} owned={!!col.data?.items.some((x) => x.catalogId === f.id)} onPress={() => router.push({ pathname: '/item/[id]', params: { id: f.id } })} /></View>)}
          <View style={{ width: 6 }} />
        </ScrollView>
      </> : null}
      {it.type === 'fig' ? <>
        {it.accessories.length ? <><SplitLabel icon="tag" label={t('item.accessories', { n: it.accessories.length })} /><Accessories list={it.accessories} /></> : null}
      </> : null}
      <SplitLabel icon={it.type} label={t('item.catalogModel')} />
      <KV rows={[
        [t('sort.code'), <T v="code">{it.code}</T>], [t('item.theme'), it.theme || '—'], [t('sort.year'), it.year ? String(it.year) : '—'],
        ...(it.type !== 'part' ? [[t('item.pieces'), (it.pieces ?? 0).toLocaleString(locale)] as [string, string]] : [[t('item.color'), it.color ?? '—'] as [string, string]]),
        ...(it.type === 'set' ? [[t('common.minifigs'), String(it.minifigCount)] as [string, string]] : []),
      ]} />
      {it.type !== 'fig' ? <><SplitLabel icon="tag" label={t('item.refValue')} /><PriceReference it={it} mine={mine[0]?.condition as 'nuevo' | 'usado' | undefined} />{it.type === 'set' ? <View style={{ marginTop: 12 }}><EbayStrip id={it.id} cond={(mine[0]?.condition === 'usado' ? 'usado' : 'nuevo')} /></View> : null}</> : null}
    </Screen>
  );
}
/** Accesorios de la minifigura como etiquetas (antes era una lista con viñetas). */
function Accessories({ list }: { list: string[] }) {
  const { c } = useTheme();
  return <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
    {list.map((a) => <View key={a} style={{ maxWidth: '100%', flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12, borderWidth: 1, borderColor: c.border, backgroundColor: c.surface }}>
      <Icon name="part" size={20} color={c.text2} /><T v="callout" style={{ flexShrink: 1 }}>{a}</T>
    </View>)}
  </View>;
}
