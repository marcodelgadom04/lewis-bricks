import React from 'react';
import { ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/theme';
import { activeFilters, useCol, type Sort } from '@/store/ui';
import { Btn, Chip, IconBtn, T } from '@/components/ui';

export default function Filtros() {
  const { c } = useTheme(); const router = useRouter(); const ins = useSafeAreaInsets(); const f = useCol();
  const group = <K extends 'sort' | 'condition' | 'presentation' | 'integrity'>(k: K, label: string, opts: [string, string][]) => (
    <View style={{ marginTop: 18 }}><T v="label" style={{ marginBottom: 8 }}>{label}</T>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{opts.map(([v, l]) => <Chip key={v} label={l} selected={f[k] === v} onPress={() => f.set({ [k]: v } as any)} />)}</View></View>
  );
  return (
    <View style={{ flex: 1, backgroundColor: c.surface }}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 18, paddingBottom: 12, backgroundColor: c.surface, zIndex: 2 }}><T v="headline" accessibilityRole="header">Filtrar y ordenar</T><IconBtn name="close" label="Cerrar" onPress={() => router.back()} /></View>
      <View style={{ flex: 1, overflow: 'hidden' }}><ScrollView contentInsetAdjustmentBehavior="never" automaticallyAdjustContentInsets={false} contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 20 }}>
        {group('sort', 'Ordenar por', [['recent', 'Recientes'], ['name', 'Nombre'], ['value', 'Valuación'], ['code', 'Código'], ['year', 'Año']] satisfies [Sort, string][])}
        {group('condition', 'Condición', [['all', 'Todas'], ['nuevo', 'Nuevo'], ['usado', 'Usado']])}
        {group('presentation', '¿Armado? (sets)', [['all', 'Todos'], ['sellado', 'Sellado'], ['armado', 'Armado'], ['desarmado', 'Desarmado']])}
        {group('integrity', 'Integridad', [['all', 'Todas'], ['completo', 'Completo'], ['incompleto', 'Incompleto'], ['sin revisar', 'Sin revisar']])}
      </ScrollView></View>
      <View style={{ padding: 16, paddingBottom: Math.max(ins.bottom, 16), borderTopWidth: 1, borderTopColor: c.border, gap: 6 }}>
        <Btn label="Listo" onPress={() => router.back()} />
        {activeFilters(f) ? <Btn label="Quitar filtros" variant="ghost" onPress={f.clear} /> : null}
      </View>
    </View>
  );
}
