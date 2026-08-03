import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, View } from "react-native";
import { AppText } from "@/components/ui/AppText";
import { Card } from "@/components/ui/Card";
import { useAppTheme } from "@/theme/use-app-theme";
import { radius, spacing } from "@/theme/tokens";
import type { InventorySummary } from "../services/home-service";

const money = (value: number, currency: string) =>
  new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(value);
export function CollectionSummary({ data }: { data: InventorySummary }) {
  const theme = useAppTheme();
  const gain = data.estimatedProfitLoss >= 0;
  return (
    <Card style={[styles.card, { backgroundColor: theme.colors.primary }]}>
      <View style={styles.heading}>
        <View>
          <AppText variant="caption" style={styles.light}>
            VALOR DE LA COLECCION
          </AppText>
          <AppText variant="display" style={styles.light}>
            {money(data.estimatedCurrentValue, data.currency)}
          </AppText>
        </View>
        <View style={styles.icon}>
          <Ionicons name="analytics" color={theme.colors.primary} size={24} />
        </View>
      </View>
      <View style={styles.metrics}>
        <Metric
          label="Invertido"
          value={money(data.totalInvested, data.currency)}
        />
        <Metric label="Unidades" value={String(data.totalUnits)} />
        <Metric label="Productos" value={String(data.uniqueProducts)} />
      </View>
      <AppText variant="caption" style={styles.light}>
        {gain ? "Ganancia estimada" : "Perdida estimada"}:{" "}
        {money(data.estimatedProfitLoss, data.currency)}
        {data.currencyConversionStatus !== "AVAILABLE"
          ? " · Conversion parcial"
          : ""}
      </AppText>
    </Card>
  );
}
function Metric({ label, value }: { label: string; value: string }) {
  return (
    <View>
      <AppText variant="caption" style={styles.mutedLight}>
        {label}
      </AppText>
      <AppText variant="label" style={styles.light}>
        {value}
      </AppText>
    </View>
  );
}
const styles = StyleSheet.create({
  card: { gap: spacing.md, borderWidth: 0 },
  heading: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  icon: {
    width: 46,
    height: 46,
    borderRadius: radius.md,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  metrics: { flexDirection: "row", justifyContent: "space-between" },
  light: { color: "#FFFFFF" },
  mutedLight: { color: "#DCE9FF" },
});
