import React from 'react';
import { View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCollection, useDeleteCopy, useItem } from '@/api/hooks';
import { useTheme } from '@/theme/theme';
import { Btn, CheckRow, ErrorBox, IconBtn, KV, Loading, Photo, Price, Screen, SplitLabel, T, displayName, lbl, typeLabel } from '@/components/ui';
import { useT } from '@/lib/i18n';

export default function CopyScreen() {
  const { cid } = useLocalSearchParams<{ cid: string }>();
  const router = useRouter(); const { c } = useTheme(); const { t } = useT();
  const col = useCollection(); const del = useDeleteCopy();
  const cp = col.data?.items.find((x) => x.cid === cid);
  const detail = useItem(cp?.catalogId);
  if (col.isLoading) return <Screen tabs={false}><Loading /></Screen>;
  if (!cp) return <Screen tabs={false}><IconBtn name="back" label={t('common.back')} onPress={() => router.back()} /><ErrorBox message={t('copy.notFound')} /></Screen>;
  const it = cp.item; const red = (s: string) => <T color={c.error} style={{ fontWeight: '500', textAlign: 'right' }}>{s}</T>;
  const siblings = col.data!.items.filter((x) => x.catalogId === cp.catalogId);
  const rows: [string, React.ReactNode][] = [[t('fil.condition'), lbl(cp.condition)]];
  if (cp.type === 'set') {
    rows.push([t('copy.built'), lbl(cp.presentation!)], [t('fil.integrity'), cp.integrity === 'incompleto' ? red(lbl('incompleto')) : lbl(cp.integrity!)]);
    if (cp.integrity === 'incompleto') rows.push([t('copy.missing'), red(cp.missing || t('copy.notNoted'))]);
    rows.push([t('common.minifigs'), <T v="code">{cp.minifigsHave?.length ?? 0}/{it.minifigCount}</T>], [t('copy.box'), cp.hasBox ? t('common.yes') : t('common.no')], [t('copy.manual'), cp.hasManual ? t('common.yes') : t('common.no')]);
  }
  if (cp.type === 'fig') { rows.push([t('fil.integrity'), cp.integrity === 'incompleto' ? red(lbl('fig.incompleto')) : cp.integrity === 'completo' ? lbl('fig.completo') : lbl('sin revisar')], [t('copy.cameWith'), cp.fromSetId ? cp.fromSetId.replace(/-1$/, '') : t('copy.loose')]); if (cp.details) rows.push([t('copy.details'), cp.details]); }
  if (cp.type === 'part') rows.push([t('copy.quantity'), <T v="code">{cp.quantity}</T>]);
  if (cp.note) rows.push([t('copy.note'), cp.note]);
  rows.push([t('copy.paid'), cp.paid ? <Price value={cp.paid} /> : '—'], [cp.valuation.estimated ? t('copy.valEst') : t('copy.val'), cp.valuation.amount == null && cp.valuation.status === 'actualizando' ? t('common.calculating') : <Price value={cp.valuation.amount} />], [t('copy.added'), <T v="code">{cp.addedAt.slice(0, 10)}</T>]);
  return (
    <Screen tabs={false}>
      <IconBtn name="back" label={t('common.back')} onPress={() => router.back()} style={{ marginLeft: -8 }} />
      <View style={{ marginHorizontal: -16, marginTop: 4 }}><Photo item={it} rounded={0} code={it.code} full /></View>
      <View style={{ marginTop: 16, gap: 4 }}>
        <T v="label">{typeLabel(cp.type)} · {it.theme}{siblings.length > 1 ? t('copy.nth', { i: siblings.indexOf(cp) + 1, n: siblings.length }) : ''}</T>
        <T v="title" accessibilityRole="header">{displayName(it)}</T>
      </View>
      <SplitLabel icon="privacy" label={t('copy.mine')} />
      <View style={{ backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, borderRadius: 16, paddingHorizontal: 14, paddingBottom: 12 }}>
        <KV rows={rows} />{cp.valuation.estimated ? <T v="caption" style={{ marginTop: 10 }}>{t(cp.valuation.source === 'comunidad' ? 'price.communityNotice' : 'price.estimateNotice')}</T> : null}<T v="caption" style={{ marginTop: 10 }}>{t('copy.onlyYou')}</T>
      </View>
      {cp.type === 'set' && detail.data?.minifigs.length ? <>
        <SplitLabel icon="fig" label={t('copy.minifigs', { a: cp.minifigsHave?.length ?? 0, b: it.minifigCount })} />
        {detail.data.minifigs.map((f) => <CheckRow key={f.id} item={f} title={displayName(f)} sub={f.code} on={!!cp.minifigsHave?.includes(f.id)} readOnly onPress={() => router.push({ pathname: '/item/[id]', params: { id: f.id } })} />)}
      </> : null}
      {cp.type === 'fig' && detail.data?.accessories.length ? <>
        <SplitLabel icon="tag" label={t('copy.accessories', { a: cp.accessoriesHave?.length ?? 0, b: detail.data.accessories.length })} />
        {detail.data.accessories.map((a) => <CheckRow key={a} item={null} title={a} sub={t('copy.accessory')} on={!!cp.accessoriesHave?.includes(a)} readOnly />)}
      </> : null}
      <View style={{ gap: 8, marginTop: 20 }}>
        {cp.type !== 'part' ? <Btn label={t('common.shareCommunity')} icon="share" variant="secondary" onPress={() => router.push({ pathname: '/publicar', params: { cid: cp.cid } })} /> : null}
        <Btn label={t('copy.viewCatalog')} variant="secondary" onPress={() => router.push({ pathname: '/item/[id]', params: { id: it.id } })} />
        <Btn label={t('copy.remove')} icon="trash" variant="ghost" loading={del.isPending} onPress={() => del.mutate(cp.cid, { onSuccess: () => router.back() })} />
      </View>
    </Screen>
  );
}
