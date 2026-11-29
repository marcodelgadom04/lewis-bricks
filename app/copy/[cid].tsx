import React from 'react';
import { View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCollection, useDeleteCopy, useItem } from '@/api/hooks';
import { useTheme } from '@/theme/theme';
import { Btn, CheckRow, ErrorBox, IconBtn, KV, Loading, Photo, Price, Screen, SplitLabel, T, TYPE_L, displayName, LBL, ESTIMATE_NOTICE } from '@/components/ui';

export default function CopyScreen() {
  const { cid } = useLocalSearchParams<{ cid: string }>();
  const router = useRouter(); const { c } = useTheme();
  const col = useCollection(); const del = useDeleteCopy();
  const cp = col.data?.items.find((x) => x.cid === cid);
  const detail = useItem(cp?.catalogId);
  if (col.isLoading) return <Screen tabs={false}><Loading /></Screen>;
  if (!cp) return <Screen tabs={false}><IconBtn name="back" label="Volver" onPress={() => router.back()} /><ErrorBox message="Ejemplar no encontrado" /></Screen>;
  const it = cp.item; const red = (s: string) => <T color={c.error} style={{ fontWeight: '500', textAlign: 'right' }}>{s}</T>;
  const siblings = col.data!.items.filter((x) => x.catalogId === cp.catalogId);
  const rows: [string, React.ReactNode][] = [['Condición', LBL[cp.condition]]];
  if (cp.type === 'set') {
    rows.push(['¿Armado?', LBL[cp.presentation!]], ['Integridad', cp.integrity === 'incompleto' ? red('Incompleto') : LBL[cp.integrity!]]);
    if (cp.integrity === 'incompleto') rows.push(['Faltan', red(cp.missing || 'Sin anotar')]);
    rows.push(['Minifiguras', <T v="code">{cp.minifigsHave?.length ?? 0}/{it.minifigCount}</T>], ['Caja', cp.hasBox ? 'Sí' : 'No'], ['Instructivo', cp.hasManual ? 'Sí' : 'No']);
  }
  if (cp.type === 'fig') { rows.push(['Integridad', cp.integrity === 'incompleto' ? red('Incompleta') : cp.integrity === 'completo' ? 'Completa' : 'Sin revisar'], ['Venía con', cp.fromSetId ? cp.fromSetId.replace(/-1$/, '') : 'Suelta']); if (cp.details) rows.push(['Detalles', cp.details]); }
  if (cp.type === 'part') rows.push(['Cantidad', <T v="code">{cp.quantity}</T>]);
  if (cp.note) rows.push(['Nota', cp.note]);
  rows.push(['Pagado', cp.paid ? <Price value={cp.paid} /> : '—'], [cp.valuation.estimated ? 'Valuación estimada' : 'Valuación', cp.valuation.amount == null && cp.valuation.status === 'actualizando' ? 'Calculando…' : <Price value={cp.valuation.amount} />], ['Registrado', <T v="code">{cp.addedAt.slice(0, 10)}</T>]);
  return (
    <Screen tabs={false}>
      <IconBtn name="back" label="Volver" onPress={() => router.back()} style={{ marginLeft: -8 }} />
      <View style={{ marginHorizontal: -16, marginTop: 4 }}><Photo item={it} rounded={0} code={it.code} full /></View>
      <View style={{ marginTop: 16, gap: 4 }}>
        <T v="label">{TYPE_L[cp.type]} · {it.theme}{siblings.length > 1 ? ` · Ejemplar ${siblings.indexOf(cp) + 1}/${siblings.length}` : ''}</T>
        <T v="title" accessibilityRole="header">{displayName(it)}</T>
      </View>
      <SplitLabel icon="privacy" label="Mi ejemplar · privado" />
      <View style={{ backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, borderRadius: 16, paddingHorizontal: 14, paddingBottom: 12 }}>
        <KV rows={rows} />{cp.valuation.estimated ? <T v="caption" style={{ marginTop: 10 }}>{ESTIMATE_NOTICE}</T> : null}<T v="caption" style={{ marginTop: 10 }}>Solo tú ves esta sección.</T>
      </View>
      {cp.type === 'set' && detail.data?.minifigs.length ? <>
        <SplitLabel icon="fig" label={`Minifiguras · ${cp.minifigsHave?.length ?? 0}/${it.minifigCount}`} />
        {detail.data.minifigs.map((f) => <CheckRow key={f.id} item={f} title={f.name} sub={f.code} on={!!cp.minifigsHave?.includes(f.id)} readOnly onPress={() => router.push({ pathname: '/item/[id]', params: { id: f.id } })} />)}
      </> : null}
      {cp.type === 'fig' && detail.data?.accessories.length ? <>
        <SplitLabel icon="tag" label={`Accesorios · ${cp.accessoriesHave?.length ?? 0}/${detail.data.accessories.length}`} />
        {detail.data.accessories.map((a) => <CheckRow key={a} item={null} title={a} sub="Accesorio" on={!!cp.accessoriesHave?.includes(a)} readOnly />)}
      </> : null}
      <View style={{ gap: 8, marginTop: 20 }}>
        {cp.type !== 'part' ? <Btn label="Compartir en Comunidad" icon="share" variant="secondary" onPress={() => router.push({ pathname: '/publicar', params: { cid: cp.cid } })} /> : null}
        <Btn label="Ver ficha del catálogo" variant="secondary" onPress={() => router.push({ pathname: '/item/[id]', params: { id: it.id } })} />
        <Btn label="Eliminar de mi colección" icon="trash" variant="ghost" loading={del.isPending} onPress={() => del.mutate(cp.cid, { onSuccess: () => router.back() })} />
      </View>
    </Screen>
  );
}
