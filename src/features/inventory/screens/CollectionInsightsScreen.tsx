import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';
import { AppHeader } from '@/components/ui/AppHeader';
import { AppScreen } from '@/components/ui/AppScreen';
import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { ErrorState, LoadingState } from '@/components/ui/StateView';
import { spacing } from '@/theme/tokens';
import { useAppTheme } from '@/theme/use-app-theme';
import { DistributionChart } from '../components/DistributionChart';
import { useInventorySummary } from '../hooks/useInventory';

export function CollectionInsightsScreen() {
  const theme = useAppTheme();
  const summary = useInventorySummary();
  if (summary.isLoading) return <AppScreen><AppHeader title="Análisis de colección" /><LoadingState /></AppScreen>;
  if (summary.isError || !summary.data) return <AppScreen><AppHeader title="Análisis de colección" /><ErrorState onRetry={() => void summary.refetch()} /></AppScreen>;
  const data = summary.data;
  const maxValue = Math.max(1, data.totalInvested, data.estimatedCurrentValue);
  const profit = data.estimatedProfitLoss >= 0;
  return <AppScreen>
    <AppHeader title="Análisis de colección" />
    <Card style={[styles.overview, { backgroundColor: theme.colors.primary }]}>
      <View style={styles.overviewTop}>
        <View style={styles.overviewCopy}>
          <AppText variant="caption" style={styles.light}>BALANCE ESTIMADO</AppText>
          <AppText variant="title" style={styles.light}>{new Intl.NumberFormat('es-MX', { style: 'currency', currency: data.currency, maximumFractionDigits: 0 }).format(data.estimatedProfitLoss)}</AppText>
          <AppText variant="caption" style={styles.light}>{profit ? 'Tu colección vale más que lo invertido.' : 'El valor estimado aún está por debajo de lo invertido.'}</AppText>
        </View>
        <View style={styles.overviewIcon}><Ionicons name={profit ? 'trending-up-outline' : 'trending-down-outline'} size={24} color={theme.colors.primary} /></View>
      </View>
      <View style={styles.overviewMetrics}>
        <OverviewMetric label="Piezas" value={String(data.totalUnits)} />
        <OverviewMetric label="Retirados" value={String(data.retiredProducts)} />
        <OverviewMetric label="Sin valuación" value={String(data.productsWithoutValuation)} />
      </View>
    </Card>
    <Card style={styles.section}>
      <AppText variant="subtitle">Inversion frente a valor actual</AppText>
      <ValueBar label="Inversion" value={data.totalInvested} max={maxValue} currency={data.currency} color={theme.colors.gold} />
      <ValueBar label="Valor estimado" value={data.estimatedCurrentValue} max={maxValue} currency={data.currency} color={theme.colors.primary} />
      <AppText variant="caption" style={{ color: theme.colors.muted }}>El valor actual es una estimacion y no garantiza un precio de venta.</AppText>
    </Card>
    <ChartSection title="Sets y minifiguras" data={data.typeDistribution} />
    <ChartSection title="Distribución por condición" data={data.conditionDistribution} />
    <ChartSection title="Temas principales" data={data.themeDistribution} />
  </AppScreen>;
}

function OverviewMetric({ label, value }: { label: string; value: string }) {
  return <View><AppText variant="caption" style={styles.mutedLight}>{label}</AppText><AppText variant="label" style={styles.light}>{value}</AppText></View>;
}

function ChartSection({ title, data }: { title: string; data: { label: string; count: number }[] }) {
  return <Card style={styles.section}><AppText variant="subtitle">{title}</AppText><DistributionChart data={data} /></Card>;
}

function ValueBar({ label, value, max, currency, color }: { label: string; value: number; max: number; currency: string; color: string }) {
  const theme = useAppTheme();
  const amount = new Intl.NumberFormat('es-MX', { style: 'currency', currency, maximumFractionDigits: 0 }).format(value);
  return <View style={styles.valueRow}><View style={styles.valueLabels}><AppText variant="caption">{label}</AppText><AppText variant="label">{amount}</AppText></View><View style={[styles.valueTrack, { backgroundColor: theme.colors.line }]}><View style={[styles.valueFill, { backgroundColor: color, width: `${Math.max(value ? 5 : 0, (value / max) * 100)}%` }]} /></View></View>;
}

const styles = StyleSheet.create({
  overview: { marginBottom: spacing.md, gap: spacing.md, borderWidth: 0 },
  overviewTop: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  overviewCopy: { flex: 1, gap: 3 },
  overviewIcon: { width: 46, height: 46, borderRadius: 16, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  overviewMetrics: { flexDirection: 'row', justifyContent: 'space-between' },
  section: { marginBottom: spacing.md, gap: spacing.md },
  valueRow: { gap: spacing.xs },
  valueLabels: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm },
  valueTrack: { height: 12, borderRadius: 6, overflow: 'hidden' },
  valueFill: { height: '100%', borderRadius: 6 },
  light: { color: '#FFFFFF' },
  mutedLight: { color: '#DCE9FF' },
});
