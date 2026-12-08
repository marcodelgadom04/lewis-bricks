// Las tres cifras de la ficha (dirección Archivo) y el historial mensual del estimado propio.
// Regla: en 5 segundos se distingue cuánto pagaste (blanco), cuánto estimamos (verde salvia, con fecha) y el
// precio de lanzamiento (gris). Lo que piden los vendedores de eBay vive en su propia pantalla, nunca aquí.
import React from 'react';
import { Image, Linking, Pressable, ScrollView, View } from 'react-native';
import Svg, { Line, Polyline } from 'react-native-svg';
import type { EbayListing, ItemDetail, OwnEstimate } from '@/api/types';
import { useEbay } from '@/api/hooks';
import { useTheme } from '@/theme/theme';
import { locale, useT } from '@/lib/i18n';
import { Btn, Icon, T, mxn, retailText } from './ui';
import { radius } from '@/theme/tokens';

const CUR_SYMBOL: Record<string, string> = { MXN: '$', USD: 'US$' };
const money = (v: number, cur: string) => `${CUR_SYMBOL[cur] ?? cur + ' '}${Math.round(v).toLocaleString(locale())}`;
export const todayLabel = () => new Date().toLocaleDateString(locale(), { day: 'numeric', month: 'short', year: 'numeric' });

export function ValueSummary({ it, cond, paid, paidCurrency, onEbay }: { it: ItemDetail; cond: 'nuevo' | 'usado'; paid: number | null; paidCurrency: string; onEbay?: () => void }) {
  const { c } = useTheme(); const { t } = useT();
  const est: OwnEstimate | null | undefined = it.estimate?.[cond];
  const own = est && est.basis !== 'lanzamiento' ? est : null;
  const row = (label: string, sub: string, value: string, opts: { bg?: string; fg?: string; big?: boolean; muted?: boolean; top?: boolean } = {}) => (
    <View accessible accessibilityLabel={`${label}: ${value}. ${sub}`} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingHorizontal: 16, paddingVertical: opts.big ? 14 : 12, backgroundColor: opts.bg, borderTopWidth: opts.top ? 1 : 0, borderTopColor: c.border }}>
      <View style={{ flex: 1, gap: 1 }}>
        <T v="callout" color={opts.fg ?? c.text} style={{ fontWeight: opts.muted ? '500' : '600' }}>{label}</T>
        <T v="caption" color={opts.fg ? opts.fg : c.text2}>{sub}</T>
      </View>
      {/* Sin cifra ("Sin datos", "—"): texto normal, para que nunca parezca un precio. */}
      {/\d/.test(value)
        ? <T v="price" lines={1} color={opts.muted ? c.text2 : opts.fg ?? c.text} style={{ fontSize: opts.big ? 20 : 16 }}>{value}</T>
        : <T v="callout" color={opts.fg ?? c.text2} style={{ fontWeight: '600' }}>{value}</T>}
    </View>
  );
  const condWord = t(cond === 'nuevo' ? 'price.condNew' : 'price.condUsed').toLowerCase();
  return (
    <View style={{ borderRadius: 20, borderWidth: 1, borderColor: c.border, backgroundColor: c.surface, overflow: 'hidden' }}>
      {row(t('val.paid'), paid != null ? t('val.paidSub') : t('val.paidNone'), paid != null ? money(paid, paidCurrency) : '—', { big: true })}
      {row(t('val.est'),
        own ? t('val.estSub', { cond: condWord, date: todayLabel() }) : it.retail ? t('val.estLaunchOnly') : t('val.estNone'),
        own ? mxn(own.avg) : t('val.noData'),
        { bg: c.est, fg: c.onEst, big: true })}
      {row(t('val.launch'), it.retail ? retailText(it.retail) : t('val.launchNone'), it.retail?.converted != null ? `≈ ${mxn(it.retail.converted)}` : '—', { muted: true, top: true })}
      {onEbay ? <View style={{ borderTopWidth: 1, borderTopColor: c.border }}><Btn variant="ghost" label={t('val.ebay')} onPress={onEbay} accessibilityLabel={t('val.ebayA11y')} /></View> : null}
    </View>
  );
}

/** Línea simple del historial mensual propio (solo si hay 2 meses o más). */
export function EstimateHistory({ points, label }: { points: { month: string; avg: number | null }[]; label: string }) {
  const { c } = useTheme(); const { t } = useT();
  const pts = points.filter((p) => p.avg != null) as { month: string; avg: number }[];
  if (pts.length < 2) return null;
  const W = 320, H = 84;
  const vals = pts.map((p) => p.avg); const lo = Math.min(...vals), hi = Math.max(...vals); const span = hi - lo || 1;
  const xy = pts.map((p, i) => `${(i / (pts.length - 1)) * W},${(H - 6 - ((p.avg - lo) / span) * (H - 16)).toFixed(1)}`).join(' ');
  const month = (m: string) => new Date(`${m}-15T12:00:00Z`).toLocaleDateString(locale(), { month: 'short' });
  return (
    <View accessible accessibilityLabel={t('val.historyA11y', { label, from: mxn(pts[0].avg), to: mxn(pts.at(-1)!.avg) })} style={{ borderRadius: radius.card, borderWidth: 1, borderColor: c.border, backgroundColor: c.surface, padding: 12, gap: 6 }}>
      <T v="caption">{label}</T>
      <Svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
        <Line x1="0" y1={H - 2} x2={W} y2={H - 2} stroke={c.border} strokeWidth={1} />
        <Polyline points={xy} fill="none" stroke={c.estLine} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
      </Svg>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>{pts.map((p) => <T key={p.month} v="caption" style={{ fontSize: 11 }}>{month(p.month)}</T>)}</View>
    </View>
  );
}

/**
 * Anuncios activos de eBay dentro de la ficha: miniaturas con foto, precio anunciado (moneda original) y envío a
 * México. Se consulta al abrir la ficha y no se guarda. Va en su propia tarjeta ámbar, separada de las tres cifras:
 * nunca entra en la estimación, la gráfica ni el total. Tocar una miniatura abre el anuncio en el navegador.
 */
export function EbayStrip({ id, cond }: { id: string; cond: 'nuevo' | 'usado' }) {
  const { c } = useTheme(); const { t } = useT();
  const q = useEbay(id, cond);
  const time = q.data ? new Date(q.data.fetchedAt).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' }) : null;
  const open = (u: string) => { try { const x = new URL(u); if (x.protocol === 'https:' && /(^|\.)ebay\.[a-z.]+$/i.test(x.hostname)) Linking.openURL(u); } catch { /* enlace inválido: no se abre */ } };
  const ship = (l: EbayListing) => l.shipping === 'ok' ? { color: c.success, icon: 'check' as const, text: t('eb.shipOkShort') } : l.shipping === 'no' ? { color: c.error, icon: 'close' as const, text: t('eb.shipNoShort') } : { color: c.warn, icon: 'alert' as const, text: t('eb.shipUnkShort') };
  const W = 152;
  return (
    <View style={{ borderRadius: 20, borderWidth: 1, borderColor: c.border, backgroundColor: c.surface, paddingVertical: 14, gap: 10 }}>
      <View style={{ paddingHorizontal: 16, gap: 2 }}>
        <T v="label" color={c.ext}>{t('eb.eyebrow')}</T>
        <T v="callout" style={{ fontWeight: '600' }}>{t('eb.stripTitle', { cond: t(cond === 'nuevo' ? 'price.condNew' : 'price.condUsed').toLowerCase() })}</T>
        <T v="caption">{t('eb.stripLead')}</T>
      </View>
      {q.isFetching && !q.data ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingHorizontal: 16 }} accessibilityLabel={t('eb.loading')}>
          {[0, 1, 2].map((i) => <View key={i} style={{ width: W, height: 212, borderRadius: radius.card, backgroundColor: c.surface2 }} />)}
        </ScrollView>
      ) : q.error ? (
        <View style={{ paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <T v="caption" style={{ flex: 1 }}>{t('eb.downShort')}</T>
          <Pressable accessibilityRole="button" accessibilityLabel={t('common.retry')} onPress={() => q.refetch()} style={{ minHeight: 44, justifyContent: 'center' }}><T v="caption" color={c.text} style={{ fontWeight: '600', textDecorationLine: 'underline' }}>{t('common.retry')}</T></Pressable>
        </View>
      ) : q.data && !q.data.items.length ? (
        <T v="caption" style={{ paddingHorizontal: 16 }}>{t('eb.emptyShort')}</T>
      ) : q.data ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingHorizontal: 16 }}>
          {q.data.items.map((l) => { const s = ship(l); return (
            <Pressable key={l.id} accessibilityRole="link" accessibilityLabel={t('eb.cardA11y', { title: l.title, price: ebayPrice(l.price, l.currency), ship: s.text })} onPress={() => open(l.url)}
              style={({ pressed }) => ({ width: W, borderRadius: radius.card, borderWidth: 1, borderColor: c.border, backgroundColor: c.bg, overflow: 'hidden', opacity: pressed ? 0.8 : 1 })}>
              <View style={{ height: 112, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' }}>
                {l.image ? <Image source={{ uri: l.image }} style={{ width: '100%', height: '100%' }} resizeMode="contain" accessibilityIgnoresInvertColors /> : <Icon name="set" color={c.text2} />}
              </View>
              <View style={{ padding: 10, gap: 4 }}>
                <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 4, flexWrap: 'wrap' }}>
                  <T v="price" lines={1} style={{ fontSize: 16 }}>{ebayPrice(l.price, l.currency)}</T>
                  <T v="currency">{l.currency}</T>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}><Icon name={s.icon} size={20} color={s.color} /><T v="caption" color={s.color} lines={1} style={{ fontWeight: '600', flexShrink: 1, fontSize: 12 }}>{s.text}</T></View>
                <T v="caption" lines={2} style={{ fontSize: 12 }}>{l.title}</T>
              </View>
            </Pressable>
          ); })}
        </ScrollView>
      ) : null}
      {q.data ? <View style={{ paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <T v="caption" style={{ flex: 1, fontSize: 12 }}>{t('eb.fetchedAt', { time: time ?? '' })}</T>
        <Pressable accessibilityRole="button" accessibilityLabel={t('eb.refresh')} disabled={q.isFetching} onPress={() => q.refetch()} style={{ minHeight: 44, justifyContent: 'center' }}><T v="caption" color={c.text} style={{ fontWeight: '600', textDecorationLine: 'underline' }}>{q.isFetching ? t('eb.loading') : t('eb.refresh')}</T></Pressable>
      </View> : null}
    </View>
  );
}
const EB_SYM: Record<string, string> = { USD: 'US$', GBP: '£', EUR: '€', CAD: 'CA$', AUD: 'AU$', MXN: '$' };
const ebayPrice = (v: string, cur: string) => `${EB_SYM[cur] ?? cur + ' '}${Number(v).toLocaleString(locale(), { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
