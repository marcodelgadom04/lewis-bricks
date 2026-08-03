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
  DAMAGED: "danada",
  UNKNOWN: "sin definir",
};

export function InventoryGroupCard({ group }: { group: InventoryGroup }) {
  const theme = useAppTheme();
  const investments = Object.entries(group.investmentByCurrency).map(
    ([code, value]) => `${code} ${value.toLocaleString("es-MX")}`,
  );
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Abrir ${group.product.name}, ${group.quantity} unidades`}
      onPress={() => router.push(`/inventory/product/${group.productId}`)}
    >
      <Card style={styles.card}>
        <View
          style={[
            styles.imageBox,
            { backgroundColor: theme.colors.primarySoft },
          ]}
        >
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
          <AppText variant="caption" style={{ color: theme.colors.primary }}>
            {group.product.itemNumber} · {group.quantity}{" "}
            {group.quantity === 1 ? "unidad" : "unidades"}
          </AppText>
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
          <AppText
            variant="caption"
            numberOfLines={1}
            style={{ color: theme.colors.muted }}
          >
            {investments.length
              ? `Invertido: ${investments.join(" + ")}`
              : "Sin precio de compra"}
          </AppText>
        </View>
        <Ionicons name="chevron-forward" size={20} color={theme.colors.muted} />
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  imageBox: {
    width: 72,
    height: 72,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  image: { width: "100%", height: "100%" },
  copy: { flex: 1, gap: 3 },
});
