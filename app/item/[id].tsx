import React from 'react';
import { ScrollView, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCollection, useCollector, useItem } from '@/api/hooks';
import { useTheme } from '@/theme/theme';
import { Avatar, Btn, ErrorBox, GridTile, IconBtn, InventoryRow, KV, Loading, Photo, Price, Screen, SplitLabel, T, Tags, copyTags, displayName, retailText, TYPE_L } from '@/components/ui';

export default function ItemScreen() {
  const { id, u } = useLocalSearchParams<{ id: string; u?: string }>();
  const router = useRouter(); const { c } = useTheme();
  const q = useItem(id); const col = useCollection(); const owner = useCollector(u);
  if (q.isLoading) return <Screen tabs={false}><Loading /></Screen>;
  if (q.error || !q.data) return <Screen tabs={false}><IconBtn name="back" label="Volver" onPress={() => router.back()} /><ErrorBox message={(q.error as Error)?.message ?? 'No encontrado'} onRetry={() => q.refetch()} /></Screen>;
  const it = q.data;
  const mine = col.data?.items.filter((x) => x.catalogId === it.id) ?? [];
  const theirs = owner.data?.items.find((x) => x.item.id === it.id);
  const ref = it.prices.usado ?? it.prices.nuevo;
  return (
    <Screen tabs={false}>
      <IconBtn name="back" label="Volver" onPress={() => router.back()} style={{ marginLeft: -8 }} />
      <View style={{ marginHorizontal: -16, marginTop: 4 }}><Photo item={it} rounded={0} code={it.code} full /></View>
      <View style={{ marginTop: 16, gap: 4 }}>
        <T v="label">{TYPE_L[it.type]} · {it.theme || 'Sin tema'}{it.year ? ` · ${it.year}` : ''}</T>
        <T v="title" accessibilityRole="header">{displayName(it)}</T>
        {it.nameEs ? <T v="caption">{it.name}</T> : null}
      </View>
      {theirs && owner.data ? (
        <View style={{ flexDirection: 'row', gap: 10, backgroundColor: c.surface2, borderRadius: 12, padding: 12, marginTop: 14 }}>
          <Avatar name={owner.data.profile.name} color={owner.data.profile.avatarColor} />
          <View style={{ flex: 1, gap: 4 }}><T style={{ fontWeight: '600' }}>En la colección de {owner.data.profile.name}</T>
            {theirs.condition ? <Tags tags={copyTags({ type: it.type, condition: theirs.condition, presentation: theirs.presentation ?? undefined, integrity: theirs.integrity ?? undefined })} /> : null}
            <T v="caption">Valuación y notas privadas ocultas.</T></View>
        </View>
      ) : null}
      <Btn label={mine.length ? 'Añadir otro ejemplar' : 'Añadir a mi colección'} icon="plus" style={{ marginTop: 16 }} onPress={() => router.push({ pathname: '/registrar/[id]', params: { id: it.id } })} />
      {mine.length ? <><SplitLabel label={`Tus ejemplares (${mine.length})`} />{mine.map((cp) => <InventoryRow key={cp.cid} cp={cp} onPress={() => router.push({ pathname: '/copy/[cid]', params: { cid: cp.cid } })} />)}</> : null}
      {it.type === 'set' && it.minifigs.length ? <>
        <SplitLabel icon="fig" label={`Minifiguras del set · ${it.minifigCount}`} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }} style={{ marginHorizontal: -16 }}>
          <View style={{ width: 6 }} />
          {it.minifigs.map((f) => <View key={f.id} style={{ width: 120 }}><GridTile item={f} hideCode title={f.name} sub={f.quantity > 1 ? `× ${f.quantity}` : f.code} owned={!!col.data?.items.some((x) => x.catalogId === f.id)} onPress={() => router.push({ pathname: '/item/[id]', params: { id: f.id } })} /></View>)}
          <View style={{ width: 6 }} />
        </ScrollView>
      </> : null}
      {it.type === 'fig' ? <>
        {it.sets.length ? <><SplitLabel icon="set" label="Pertenece a" /><View style={{ gap: 8 }}>{it.sets.slice(0, 8).map((s) => <InventoryLink key={s.id} label={displayName(s)} code={s.code} onPress={() => router.push({ pathname: '/item/[id]', params: { id: s.id } })} />)}</View></> : null}
        {it.accessories.length ? <><SplitLabel icon="tag" label={`Accesorios · ${it.accessories.length}`} />{it.accessories.map((a) => <T key={a} style={{ paddingVertical: 6 }}>• {a}</T>)}</> : null}
      </> : null}
      <SplitLabel icon={it.type} label="Modelo del catálogo" />
      <KV rows={[
        ['Código', <T v="code">{it.code}</T>], ['Tema', it.theme || '—'], ['Año', it.year ? String(it.year) : '—'],
        ...(it.type !== 'part' ? [['Piezas', (it.pieces ?? 0).toLocaleString('es-MX')] as [string, string]] : [['Color', it.color ?? '—'] as [string, string]]),
        ...(it.type === 'set' ? [['Minifiguras', String(it.minifigCount)] as [string, string]] : []),
        ['Ref. nuevo', <Price value={it.prices.nuevo?.avg} />], ['Ref. usado', <Price value={it.prices.usado?.avg} />],
        ...(it.retail ? [['Lanzamiento', <T v="price">{retailText(it.retail)}</T>] as [string, React.ReactNode]] : []),
      ]} />
      <T v="caption" style={{ marginTop: 8 }}>{ref ? 'Precio promedio de ventas en BrickLink (últimos 6 meses).' : 'Sin precio de BrickLink por ahora.'} Catálogo: Rebrickable.{it.retail ? ' Precio de lanzamiento: Brickset.' : ''}</T>
    </Screen>
  );
}
function InventoryLink({ label, code, onPress }: { label: string; code: string; onPress: () => void }) {
  const { c } = useTheme();
  return <Btn label={`${code} · ${label}`} variant="secondary" onPress={onPress} style={{ justifyContent: 'flex-start' }} />;
}
