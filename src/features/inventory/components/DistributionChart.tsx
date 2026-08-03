import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { spacing } from '@/theme/tokens';
import { useAppTheme } from '@/theme/use-app-theme';
import type { DistributionItem } from '../types/inventory';

export function DistributionChart({ data, limit = 8 }: { data: DistributionItem[]; limit?: number }) {
  const theme = useAppTheme();
  const visible = data.filter((item) => item.count > 0).slice(0, limit);
  const max = Math.max(1, ...visible.map((item) => item.count));

  if (!visible.length) {
    return <AppText variant="caption" style={{ color: theme.colors.muted }}>Sin datos suficientes.</AppText>;
  }

  return <View style={styles.chart} accessibilityLabel="Grafica de distribucion de la coleccion">
    {visible.map((item) => <View key={item.label} style={styles.row}>
      <View style={styles.labels}><AppText variant="caption" numberOfLines={1} style={styles.label}>{formatLabel(item.label)}</AppText><AppText variant="caption" style={{ color: theme.colors.muted }}>{item.count}</AppText></View>
      <View style={[styles.track, { backgroundColor: theme.colors.line }]}><View style={[styles.bar, { backgroundColor: theme.colors.primary, width: `${Math.max(5, (item.count / max) * 100)}%` }]} /></View>
    </View>)}
  </View>;
}

function formatLabel(value: string) {
  return value.toLowerCase().replaceAll('_', ' ').replace(/^./, (letter) => letter.toUpperCase());
}

const styles = StyleSheet.create({
  chart: { gap: spacing.md },
  row: { gap: spacing.xs },
  labels: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm },
  label: { flex: 1 },
  track: { height: 9, borderRadius: 5, overflow: 'hidden' },
  bar: { height: '100%', borderRadius: 5 },
});
