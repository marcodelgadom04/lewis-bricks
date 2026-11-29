import React from 'react';
import { ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/theme';
import { activeFilters, useCol, type Sort } from '@/store/ui';
import { Btn, Chip, IconBtn, T, SheetFooter, lbl } from '@/components/ui';
import { useT } from '@/lib/i18n';

export default function Filtros() {
  const { c } = useTheme(); const router = useRouter(); const ins = useSafeAreaInsets(); const f = useCol(); const { t } = useT();
  const group = <K extends 'sort' | 'condition' | 'presentation' | 'integrity'>(k: K, label: string, opts: [string, string][]) => (
    <View style={{ marginTop: 18 }}><T v="label" style={{ marginBottom: 8 }}>{label}</T>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{opts.map(([v, l]) => <Chip key={v} label={l} selected={f[k] === v} onPress={() => f.set({ [k]: v } as any)} />)}</View></View>
  );
  return (
    <View style={{ flex: 1, backgroundColor: c.surface }}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 18, paddingBottom: 12, backgroundColor: c.surface, zIndex: 2 }}><T v="headline" accessibilityRole="header">{t('col.filterSort')}</T><IconBtn name="close" label={t('common.close')} onPress={() => router.back()} /></View>
      <View style={{ flex: 1, overflow: 'hidden' }}><ScrollView automaticallyAdjustKeyboardInsets keyboardDismissMode="interactive" contentInsetAdjustmentBehavior="never" automaticallyAdjustContentInsets={false} contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 20 }}>
        {group('sort', t('fil.sortBy'), (['recent', 'name', 'value', 'code', 'year'] satisfies Sort[]).map((k) => [k, t(`sort.${k}`)]))}
        {group('condition', t('fil.condition'), [['all', t('common.allF')], ['nuevo', lbl('nuevo')], ['usado', lbl('usado')]])}
        {group('presentation', t('fil.built'), [['all', t('common.allM')], ['sellado', lbl('sellado')], ['armado', lbl('armado')], ['desarmado', lbl('desarmado')]])}
        {group('integrity', t('fil.integrity'), [['all', t('common.allF')], ['completo', lbl('completo')], ['incompleto', lbl('incompleto')], ['sin revisar', lbl('sin revisar')]])}
      </ScrollView></View>
      <SheetFooter style={{ gap: 6 }}>
        <Btn label={t('fil.done')} onPress={() => router.back()} />
        {activeFilters(f) ? <Btn label={t('fil.clear')} variant="ghost" onPress={f.clear} /> : null}
      </SheetFooter>
    </View>
  );
}
