import { FigureSets } from '@/components/FigureSets';
import { EbayStrip, EstimateHistory, ValueSummary } from '@/components/Value';
import { purchaseAmount, registeredDate } from '@/lib/copyDisplay';
import { getCurrency } from '@/lib/currency';
import React from 'react';
import { View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCollection, useDeleteCopy, useUpdateCopy, useItem } from '@/api/hooks';
import { useTheme } from '@/theme/theme';
import { Btn, Field, monthLabel, CheckRow, ErrorBox, Icon, confirmAction, IconBtn, KV, Loading, Photo, Price, PriceReference, Screen, SplitLabel, T, displayName, lbl, mxn, typeLabel, MoneyField } from '@/components/ui';
import { useT } from '@/lib/i18n';

export default function CopyScreen() {
  const { cid } = useLocalSearchParams<{ cid: string }>();
  const router = useRouter(); const { c } = useTheme(); const { t } = useT();
  const col = useCollection(); const del = useDeleteCopy();
  // También lo vendido: se puede consultar, regresar a la colección o eliminar.
  const cp = col.data?.items.find((x) => x.cid === cid) ?? col.data?.sold?.find((x) => x.cid === cid);
  const update = useUpdateCopy(cid);
  const [draft, setDraft] = React.useState<string | null>(null);
  const amount = purchaseAmount(draft ?? '');
  const detail = useItem(cp?.catalogId);
  if (col.isLoading) return <Screen tabs={false}><Loading /></Screen>;
  if (!cp) return <Screen tabs={false}><IconBtn name="back" label={t('common.back')} onPress={() => router.back()} /><ErrorBox message={t('copy.notFound')} /></Screen>;
  const it = cp.item; const red = (s: string) => <T color={c.error} style={{ fontWeight: '500', textAlign: 'right' }}>{s}</T>;
  const siblings = cp.sold ? [cp] : col.data!.items.filter((x) => x.catalogId === cp.catalogId);
  const edit = () => router.push({ pathname: '/registrar/[id]', params: { id: it.id, cid: cp.cid } });
  const opened = () => confirmAction(t('copy.openedQ'), t('copy.openedBody'), t('copy.openedYes'), () => update.mutate({ presentation: 'armado', condition: 'usado' }));
  const remove = () => confirmAction(t('copy.removeQ'), t('copy.removeBody'), t('copy.removeYes'), () => del.mutate(cp.cid, { onSuccess: () => router.back() }), { destructive: true });
  const rows: [string, React.ReactNode][] = [[t('fil.condition'), lbl(cp.condition)]];
  if (cp.type === 'set') {
    rows.push([t('copy.built'), lbl(cp.presentation!)], [t('fil.integrity'), cp.integrity === 'incompleto' ? red(lbl('incompleto')) : lbl(cp.integrity!)]);
    if (cp.integrity === 'incompleto') rows.push([t('copy.missing'), red(cp.missing || t('copy.notNoted'))]);
    rows.push([t('common.minifigs'), <T v="code">{cp.minifigsHave?.length ?? 0}/{it.minifigCount}</T>], [t('copy.box'), cp.hasBox ? t('common.yes') : t('common.no')], [t('copy.manual'), cp.hasManual ? t('common.yes') : t('common.no')]);
  }
  if (cp.type === 'fig') { rows.push([t('fil.integrity'), cp.integrity === 'incompleto' ? red(lbl('fig.incompleto')) : cp.integrity === 'completo' ? lbl('fig.completo') : lbl('sin revisar')], [t('copy.cameWith'), cp.fromSetId ? cp.fromSetId.replace(/-1$/, '') : t('copy.loose')]); if (cp.details) rows.push([t('copy.details'), cp.details]); }
  if (cp.type === 'part') rows.push([t('copy.quantity'), <T v="code">{cp.quantity}</T>]);
  if (cp.note) rows.push([t('copy.note'), cp.note]);
  rows.push([t('copy.paid'), cp.paid != null ? <Money amount={cp.paid} currency={cp.paidCurrency ?? getCurrency()} /> : t('copy.paidMissing')], [t('copy.bought'), <T style={{ fontWeight: '500', textTransform: 'capitalize' }}>{monthLabel(cp.purchasedAt)}</T>], [t('copy.added'), <T v="code">{registeredDate(cp.addedAt)}</T>]);
  return (
    <Screen tabs={false}>
      <IconBtn name="back" label={t('common.back')} onPress={() => router.back()} style={{ marginLeft: -8 }} />
      <View style={{ marginHorizontal: -16, marginTop: 4 }}><Photo item={it} rounded={0} code={it.code} full /></View>
      <View style={{ marginTop: 16, gap: 4 }}>
        <T v="label">{typeLabel(cp.type)} · {it.theme}{siblings.length > 1 ? t('copy.nth', { i: siblings.indexOf(cp) + 1, n: siblings.length }) : ''}</T>
        <T v="title" accessibilityRole="header">{displayName(it)}</T>
        {it.type === 'fig' && <FigureSets sets={detail.data?.sets} />}
      </View>
      {/* Las tres cifras: cuánto pagaste, cuánto estimamos y el lanzamiento. eBay va en su propia pantalla. */}
      {cp.type !== 'part' && detail.data ? <View style={{ marginTop: 16 }}>
        <ValueSummary it={detail.data} cond={cp.condition as 'nuevo' | 'usado'} paid={cp.paid ?? null} paidCurrency={cp.paidCurrency ?? getCurrency()} />
      </View> : null}
      {/* Anuncios de eBay en miniatura, en su propia tarjeta (no se mezclan con las tres cifras). */}
      {cp.type !== 'part' && !cp.sold ? <View style={{ marginTop: 12 }}><EbayStrip id={it.id} cond={cp.condition as 'nuevo' | 'usado'} /></View> : null}
      {cp.sold ? (
        <View accessibilityRole="summary" style={{ marginTop: 16, padding: 14, gap: 4, borderRadius: 16, borderWidth: 1, borderColor: c.border, backgroundColor: c.surface2 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><Icon name="tag" size={20} /><T v="callout" style={{ fontWeight: '600', flexShrink: 1 }}>{t('copy.soldOn', { date: registeredDate(cp.sold.at) })}</T></View>
          <T v="caption">{cp.sold.price != null ? `${t('copy.soldFor')} ${mxn(cp.sold.price)}` : t('copy.soldNoPrice')}</T>
          <T v="caption">{t('copy.soldInfo')}</T>
        </View>
      ) : null}
      <SplitLabel icon="privacy" label={t('copy.mine')} />
      <View style={{ backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, borderRadius: 16, paddingHorizontal: 14, paddingTop: 2, paddingBottom: 12 }}>
        <KV rows={rows} bare />
        {draft == null ? <Btn variant="ghost" label={t('copy.editPaid')} onPress={() => setDraft(cp.paid != null && (!cp.paidCurrency || cp.paidCurrency === getCurrency()) ? String(cp.paid) : '')} /> : <>
          <MoneyField label={t('copy.paidLabel')} value={draft} onChange={setDraft} currency={getCurrency()} />
          {amount === undefined ? <ErrorBox message={t('copy.invalidPaid')} /> : null}
          {update.error ? <ErrorBox message={update.error.message} /> : null}
          <Btn label={t('edit.save')} loading={update.isPending} disabled={amount === undefined} onPress={() => amount !== undefined && update.mutate({ paid: amount }, { onSuccess: () => setDraft(null) })} />
          <Btn variant="ghost" label={t('common.cancel')} onPress={() => setDraft(null)} />
        </>}
        {cp.valuation.estimated && cp.type === 'part' ? <T v="caption" style={{ marginTop: 10 }}>{t(cp.valuation.source === 'comunidad' ? 'price.communityNotice' : 'price.estimateNotice')}</T> : null}<T v="caption" style={{ marginTop: 10 }}>{t('copy.onlyYou')}</T>
      </View>
      {cp.type !== 'part' && detail.data ? <>
        {/* Valor de referencia de nuevo y usado; se marca el que corresponde a tu ejemplar (la valuación de arriba usa ese). */}
        <SplitLabel icon="tag" label={t('item.refValue')} />
        <PriceReference it={detail.data} mine={cp.condition} />
        {detail.data.estimate ? <View style={{ marginTop: 12 }}><EstimateHistory points={detail.data.estimate.history[cp.condition as 'nuevo' | 'usado']} label={t('val.historyLabel', { cond: t(cp.condition === 'nuevo' ? 'price.condNew' : 'price.condUsed') })} /></View> : null}
      </> : null}
      <SplitLabel icon="pencil" label={t('copy.update')} />
      {update.error ? <ErrorBox message={(update.error as Error).message} /> : null}
      <View style={{ gap: 8 }}>
        {cp.sold ? <Btn label={t('copy.restore')} icon="collection" loading={update.isPending} onPress={() => update.mutate({ sold: null })} /> : <>
          {cp.type === 'set' && cp.presentation === 'sellado' ? <Btn label={t('copy.opened')} icon="box" loading={update.isPending} onPress={opened} /> : null}
          <Btn label={t('copy.edit')} icon="pencil" variant={cp.type === 'set' && cp.presentation === 'sellado' ? 'secondary' : 'primary'} onPress={edit} />
          <Btn label={t('copy.sell')} icon="tag" variant="secondary" onPress={() => router.push({ pathname: '/vender/[cid]', params: { cid: cp.cid } })} />
        </>}
      </View>
      {cp.type === 'set' && detail.data?.minifigs.length ? <>
        <SplitLabel icon="fig" label={t('copy.minifigs', { a: cp.minifigsHave?.length ?? 0, b: it.minifigCount })} />
        <Btn label={t('cam.scanSetFig')} style={{ marginBottom: 16, flexShrink: 0 }} icon="camera" variant="secondary" onPress={() => router.push({ pathname: '/camara', params: { setId: it.id } })} />
        {detail.data.minifigs.map((f) => <CheckRow key={f.id} item={f} title={displayName(f)} sub={f.code} on={!!cp.minifigsHave?.includes(f.id)} readOnly onPress={() => router.push({ pathname: '/item/[id]', params: { id: f.id } })} />)}
      </> : null}
      {cp.type === 'fig' && detail.data?.accessories.length ? <>
        <SplitLabel icon="tag" label={t('copy.accessories', { a: cp.accessoriesHave?.length ?? 0, b: detail.data.accessories.length })} />
        {detail.data.accessories.map((a) => <CheckRow key={a} item={null} title={a} sub={t('copy.accessory')} on={!!cp.accessoriesHave?.includes(a)} readOnly />)}
      </> : null}
      <View style={{ gap: 8, marginTop: 20 }}>
        {cp.type !== 'part' && !cp.sold ? <Btn label={t('common.shareCommunity')} icon="share" variant="secondary" onPress={() => router.push({ pathname: '/publicar', params: { cid: cp.cid } })} /> : null}
        <Btn label={t('copy.viewCatalog')} variant="secondary" onPress={() => router.push({ pathname: '/item/[id]', params: { id: it.id } })} />
        <Btn label={t('copy.remove')} icon="trash" variant="ghost" loading={del.isPending} onPress={remove} />
      </View>
    </Screen>
  );
}

/** Importe en una sola línea: "$2,400 MXN". */
function Money({ amount, currency }: { amount: number; currency: string }) {
  return <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 5 }}>
    <T v="price" lines={1}>{`${currency === 'USD' ? 'US$' : '$'}${amount.toLocaleString(undefined, { maximumFractionDigits: 2 })}`}</T>
    <T v="currency">{currency}</T>
  </View>;
}
