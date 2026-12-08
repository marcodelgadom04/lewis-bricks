import React, { useCallback, useEffect, useState } from 'react';
import { AppState, Linking, ScrollView, useWindowDimensions, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { api } from '@/api/client';
import { useServerInfo } from '@/api/hooks';
import { useT } from '@/lib/i18n';
import { BottomSheet, Btn, ErrorBox, Loading, T } from './ui';

type Offer = { title: string; url: string; amount: string; currency: string; shipsToMexico: boolean };
type Result = { status: 'ready'; offers: Offer[] } | { status: 'disabled' | 'unavailable' };

export function EbayListings({ id }: { id: string }) {
  const enabled = useServerInfo().data?.ebayListings;
  const { t } = useT();
  const { height } = useWindowDimensions();
  const [open, setOpen] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const close = useCallback(() => { setOpen(false); setResult(null); }, []);
  useFocusEffect(useCallback(() => close, [close]));
  useEffect(() => {
    if (!open || !enabled) return;
    const controller = new AbortController();
    const subscription = AppState.addEventListener('change', state => { if (state === 'background') close(); });
    setResult(null);
    api<Result>('/catalog/' + encodeURIComponent(id) + '/ebay-listings', { signal: controller.signal, cache: 'no-store' })
      .then(value => { if (!controller.signal.aborted) setResult(value); })
      .catch(() => { if (!controller.signal.aborted) setResult({ status: 'unavailable' }); });
    return () => { controller.abort(); subscription.remove(); };
  }, [open, enabled, id, attempt, close]);
  if (!enabled) return null;
  return <>
    <Btn label={t('ebay.show')} icon="globe" variant="secondary" onPress={() => setOpen(true)} />
    <BottomSheet open={open} onClose={close} title={t('ebay.heading')}>
      <ScrollView style={{ maxHeight: height * 0.6 }} contentContainerStyle={{ gap: 12 }}>
        <T v="caption">{t('ebay.note')}</T>
        {!result ? <Loading /> : result.status === 'disabled' ? <T>{t('ebay.off')}</T> :
          result.status === 'unavailable' ? <ErrorBox message={t('ebay.error')} onRetry={() => setAttempt(n => n + 1)} /> :
          'offers' in result && (result.offers.length ? result.offers.map((offer, index) =>
            <View key={index} style={{ gap: 6 }}>
              <T v="callout">{offer.title}</T>
              <T v="price">{t('ebay.ask', { amount: offer.amount, currency: offer.currency })}</T>
              <T v="caption">{t(offer.shipsToMexico ? 'ebay.mx' : 'ebay.unknown')}</T>
              <Btn variant="secondary" label={t('ebay.open')} onPress={() => {
                Linking.openURL(offer.url).catch(() => setResult({ status: 'unavailable' }));
              }} />
            </View>) : <T>{t('ebay.empty')}</T>)}
      </ScrollView>
    </BottomSheet>
  </>;
}
