// Anuncios activos en eBay: pantalla aparte e identificada como eBay. No se mezcla con la estimación, la gráfica
// ni el total. Se consulta al abrirla (y con "Actualizar"); no se guarda. Sin promedios, rangos, historial ni ventas.
// Cada anuncio se abre en el navegador del sistema; al volver, la app sigue en esta pantalla y "atrás" regresa a la ficha.
import React, { useEffect, useRef, useState } from 'react';
import { Linking, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEbay, useItem } from '@/api/hooks';
import type { EbayListing } from '@/api/types';
import { useTheme } from '@/theme/theme';
import { locale, useT } from '@/lib/i18n';
import { Btn, Empty, Icon, IconBtn, Photo, Screen, Segmented, T } from '@/components/ui';
import { radius } from '@/theme/tokens';

const isEbayUrl = (u: string) => { try { const x = new URL(u); return x.protocol === 'https:' && /(^|\.)ebay\.[a-z.]+$/i.test(x.hostname); } catch { return false; } };
const SYM: Record<string, string> = { USD: 'US$', GBP: '£', EUR: '€', CAD: 'CA$', AUD: 'AU$', MXN: '$' };
const price = (v: string, cur: string) => `${SYM[cur] ?? cur + ' '}${Number(v).toLocaleString(locale(), { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function EbayScreen() {
  const { id, cond } = useLocalSearchParams<{ id: string; cond?: string }>();
  const router = useRouter(); const { c } = useTheme(); const { t } = useT();
  const [condition, setCondition] = useState<'nuevo' | 'usado'>(cond === 'nuevo' ? 'nuevo' : 'usado');
  const item = useItem(id);
  const q = useEbay(id, condition);
  // Anuncios que estaban en la consulta anterior y ya no vienen: se muestran como "ya no disponible".
  const prev = useRef<{ cond: string; items: EbayListing[] } | null>(null);
  const [gone, setGone] = useState<EbayListing[]>([]);
  useEffect(() => {
    if (!q.data) return;
    const before = prev.current;
    setGone(before && before.cond === condition ? before.items.filter((x) => !q.data.items.some((y) => y.id === x.id)) : []);
    prev.current = { cond: condition, items: q.data.items };
  }, [q.data, condition]);
  const loading = q.isFetching;
  const fetchedAt = q.data ? new Date(q.data.fetchedAt).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' }) : null;
  const ship = (l: EbayListing) => l.shipping === 'ok'
    ? { color: c.success, icon: 'check' as const, text: l.shippingCost != null ? t('eb.shipOkCost', { cost: price(l.shippingCost, l.shippingCurrency ?? l.currency) }) : t('eb.shipOk') }
    : l.shipping === 'no' ? { color: c.error, icon: 'close' as const, text: t('eb.shipNo') } : { color: c.warn, icon: 'alert' as const, text: t('eb.shipUnk') };
  const open = (u: string) => { if (isEbayUrl(u)) Linking.openURL(u); };

  return (
    <Screen tabs={false}>
      <IconBtn name="back" label={t('common.back')} onPress={() => router.back()} style={{ marginLeft: -8 }} />
      <View style={{ gap: 4, marginTop: 4 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <T v="label" color={c.ext}>{t('eb.eyebrow')}</T>
        </View>
        <T v="title" accessibilityRole="header">{t('eb.title')}</T>
        <T v="caption">{t('eb.lead')}</T>
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 14, padding: 10, borderRadius: radius.field, borderWidth: 1, borderColor: c.border, backgroundColor: c.surface }}>
        {item.data ? <Photo item={item.data} size={44} rounded={8} showReticle={false} /> : null}
        <View style={{ flex: 1, gap: 1 }}>
          <T v="code" lines={1} style={{ fontSize: 13 }}>{q.data?.query ?? item.data?.code ?? ''}</T>
          <T v="caption">{loading ? t('eb.loading') : fetchedAt ? t('eb.fetchedAt', { time: fetchedAt }) : t('eb.notSaved')}</T>
        </View>
        <Btn variant="secondary" label={t('eb.refresh')} onPress={() => q.refetch()} disabled={loading} style={{ minHeight: 44, paddingHorizontal: 12 }} />
      </View>

      <View style={{ marginTop: 12 }}>
        <Segmented label={t('eb.condition')} value={condition} onChange={(v) => setCondition(v as 'nuevo' | 'usado')} options={[['nuevo', t('price.condNew')], ['usado', t('price.condUsed')]]} />
      </View>

      <View style={{ gap: 10, marginTop: 6 }}>
        {loading && !q.data ? (
          <View accessibilityLiveRegion="polite" style={{ gap: 10 }}>
            <T v="caption">{t('eb.loading')}</T>
            {[0, 1, 2].map((i) => <View key={i} style={{ height: 108, borderRadius: radius.card, backgroundColor: c.surface2 }} />)}
          </View>
        ) : q.error ? (
          <View accessibilityRole="alert" style={{ gap: 8, padding: 16, borderRadius: radius.card, borderWidth: 1, borderColor: c.border, backgroundColor: c.surface }}>
            <T v="callout" style={{ fontWeight: '600' }}>{t('eb.downTitle')}</T>
            <T v="caption">{t('eb.downBody')}</T>
            <Btn variant="secondary" label={t('common.retry')} icon="retry" onPress={() => q.refetch()} />
          </View>
        ) : q.data && !q.data.items.length && !gone.length ? (
          <Empty icon="search" title={t('eb.emptyTitle')} body={t('eb.emptyBody')} />
        ) : q.data ? (
          <>
            {q.data.items.map((l) => { const s = ship(l); return (
              <View key={l.id} style={{ gap: 8, padding: 14, borderRadius: radius.card, borderWidth: 1, borderColor: c.border, backgroundColor: c.surface }}>
                <T v="callout" lines={3}>{l.title}</T>
                <View style={{ flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', gap: 6 }}>
                  <T v="label">{t('eb.asked')}</T>
                  <T v="price">{price(l.price, l.currency)}</T>
                  <T v="currency">{t('eb.original', { cur: l.currency })}</T>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><Icon name={s.icon} size={20} color={s.color} /><T v="caption" color={s.color} style={{ fontWeight: '600', flexShrink: 1 }}>{s.text}</T></View>
                <Btn variant="secondary" label={t('eb.open')} accessibilityLabel={t('eb.openA11y', { title: l.title })} onPress={() => open(l.url)} style={{ alignSelf: 'flex-start', minHeight: 44 }} />
              </View>
            ); })}
            {gone.map((l) => (
              <View key={'g' + l.id} style={{ gap: 6, padding: 14, borderRadius: radius.card, borderWidth: 1, borderStyle: 'dashed', borderColor: c.border, opacity: 0.7 }}>
                <T v="callout" lines={2}>{l.title}</T>
                <T v="caption" color={c.error} style={{ fontWeight: '600' }}>{t('eb.gone')}</T>
              </View>
            ))}
            <T v="caption" style={{ marginTop: 4 }}>{t('eb.footer')}</T>
          </>
        ) : null}
      </View>
    </Screen>
  );
}
