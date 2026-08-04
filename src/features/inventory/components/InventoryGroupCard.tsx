import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";

import { AppText } from "@/components/ui/AppText";
import { Card } from "@/components/ui/Card";
import { radius, spacing } from "@/theme/tokens";
import { useAppTheme } from "@/theme/use-app-theme";
import type { InventoryGroup } from "../types/inventory";

const conditionLabels: Record<string, string> = {
  NEW_SEALED: "sellada",
  NEW_OPEN_BOX: "abierta",
  USED_COMPLETE: "usada completa",
  USED_INCOMPLETE: "incompleta",
  DAMAGED: "dañada",
  UNKNOWN: "sin definir",
};

export function InventoryGroupCard({ group }: { group: InventoryGroup }) {
  const theme = useAppTheme();
  const valuation = getValuation(group);
  const productType = group.product.type === "SET" ? "SET" : "MINIFIGURA";

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Abrir ${group.product.name}, ${group.quantity} unidades`}
      onPress={() => router.push(`/inventory/product/${group.productId}`)}
    >
      <Card style={styles.card}>
        <View style={[styles.imageBox, { backgroundColor: theme.colors.primarySoft }]}>
          <View style={[styles.typeBadge, { backgroundColor: theme.colors.surface }]}>
            <AppText variant="caption" style={{ color: theme.colors.primary }}>{productType}</AppText>
          </View>
          {group.product.imageUrl ? (
            <Image
              source={{ uri: group.product.imageUrl }}
              style={styles.image}
              contentFit="contain"
            />
          ) : (
            <Ionicons
              name="cube-outline"
              size={34}
              color={theme.colors.muted}
            />
          )}
        </View>
        <View style={styles.copy}>
          <AppText variant="caption" numberOfLines={1} style={{ color: theme.colors.primary }}>{group.product.itemNumber}</AppText>
          <AppText variant="label" numberOfLines={2}>
            {group.product.name}
          </AppText>
          <AppText
            variant="caption"
            numberOfLines={1}
            style={{ color: theme.colors.muted }}
          >
            {group.conditions
              .map((condition) => conditionLabels[condition])
              .join(", ")}
          </AppText>
          <View style={styles.footer}>
            <View style={[styles.quantity, { backgroundColor: theme.colors.primarySoft }]}>
              <AppText variant="caption" style={{ color: theme.colors.primary }}>{group.quantity} {group.quantity === 1 ? "unidad" : "unid."}</AppText>
            </View>
            <View style={styles.value}>
              <AppText variant="caption" style={{ color: theme.colors.muted }}>Valor estimado</AppText>
              <AppText variant="label" numberOfLines={1} style={{ color: valuation ? theme.colors.text : theme.colors.muted }}>
                {valuation ? formatCurrency(valuation.value, valuation.currency) : "Sin valuación"}
              </AppText>
            </View>
          </View>
        </View>
      </Card>
    </Pressable>
  );
}

function getValuation(group: InventoryGroup) {
  const product = group.product;
  if (product.estimatedValue && product.valuationCurrency) {
    return { value: Number(product.estimatedValue), currency: product.valuationCurrency };
  }

  const first = product.valuations?.[0];
  return first ? { value: Number(first.estimatedValue), currency: first.currency } : undefined;
}

function formatCurrency(value: number, currency: string) {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(value);
}

const styles = StyleSheet.create({
  card: { minHeight: 278, padding: spacing.sm, gap: spacing.sm },
  imageBox: {
    height: 132,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  image: { width: "100%", height: "100%" },
  typeBadge: { position: "absolute", zIndex: 1, top: 7, left: 7, borderRadius: radius.pill, paddingHorizontal: 7, paddingVertical: 3 },
  copy: { flex: 1, gap: 3 },
  footer: { marginTop: "auto", flexDirection: "row", alignItems: "flex-end", gap: spacing.xs },
  quantity: { borderRadius: radius.pill, paddingHorizontal: 7, paddingVertical: 4 },
  value: { flex: 1, alignItems: "flex-end", gap: 1 },
});
