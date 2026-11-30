import React, { useState } from 'react';
import { View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCollection, useUpdateCopy } from '@/api/hooks';
import { useTheme } from '@/theme/theme';
import { useT } from '@/lib/i18n';
import { getCurrency } from '@/lib/currency';
import { purchaseAmount } from '@/lib/copyDisplay';
import { Btn, ErrorBox, Field, FormScrollView, IconBtn, Photo, SheetFooter, SheetKeyboard, T, displayName } from '@/components/ui';

/** Marca un ejemplar como vendido: sale de la colección y de los totales, y queda en Vendidos. El precio es opcional y privado. */
export default function Vender() {
  const { cid } = useLocalSearchParams<{ cid: string }>();
  const router = useRouter(); const { c } = useTheme(); const { t } = useT(); const ins = useSafeAreaInsets();
  const col = useCollection(); const upd = useUpdateCopy(cid);
  const cp = col.data?.items.find((x) => x.cid === cid);
  const [text, setText] = useState('');
  const price = purchaseAmount(text);
  if (!cp) return <View style={{ flex: 1, backgroundColor: c.surface, padding: 16 }}><ErrorBox message={t('copy.notFound')} /></View>;
  const save = () => { if (price === undefined) return; upd.mutate({ sold: { price } }, { onSuccess: () => router.back() }); };
  return (
    <SheetKeyboard style={{ backgroundColor: c.surface }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingTop: 18, paddingBottom: 12, backgroundColor: c.surface, zIndex: 2, borderBottomWidth: 1, borderBottomColor: c.border }}>
        <Photo item={cp.item} size={64} rounded={12} />
        <View style={{ flex: 1 }}><T v="code" color={c.accent}>{cp.item.code}</T><T v="callout" lines={2} style={{ fontWeight: '600' }}>{displayName(cp.item)}</T><T v="caption">{t('sell.title')}</T></View>
        <IconBtn name="close" label={t('common.close')} onPress={() => router.back()} />
      </View>
      <View style={{ flex: 1, overflow: 'hidden' }}><FormScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: ins.bottom + 24 }}>
        <Field label={t('sell.price', { currency: getCurrency() })} value={text} onChange={setText} keyboardType="decimal-pad" hint={t('sell.hint')} />
        {price === undefined ? <ErrorBox message={t('copy.invalidPaid')} /> : null}
        {upd.error ? <ErrorBox message={(upd.error as Error).message} /> : null}
      </FormScrollView></View>
      <SheetFooter>
        <Btn label={t('sell.save')} icon="tag" onPress={save} loading={upd.isPending} disabled={price === undefined} />
      </SheetFooter>
    </SheetKeyboard>
  );
}
