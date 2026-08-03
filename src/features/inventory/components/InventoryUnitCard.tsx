import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import { AppText } from "@/components/ui/AppText";
import { Card } from "@/components/ui/Card";
import { radius, spacing } from "@/theme/tokens";
import { useAppTheme } from "@/theme/use-app-theme";
import type { InventoryUnit } from "../types/inventory";

const labels = {
  NEW_SEALED: "Nueva sellada",
  NEW_OPEN_BOX: "Nueva abierta",
  USED_COMPLETE: "Usada completa",
  USED_INCOMPLETE: "Usada incompleta",
  DAMAGED: "Danada",
  UNKNOWN: "Sin definir",
};
export function InventoryUnitCard({ unit }: { unit: InventoryUnit }) {
  const t = useAppTheme();
  return (
    <Pressable
      onPress={() => router.push(`/inventory/product/${unit.productId}`)}
    >
      <Card style={styles.card}>
        <View
          style={[styles.imageBox, { backgroundColor: t.colors.primarySoft }]}
        >
          {unit.product.imageUrl ? (
            <Image
              source={{ uri: unit.product.imageUrl }}
              style={styles.image}
              contentFit="contain"
            />
          ) : (
            <Ionicons name="cube-outline" size={34} color={t.colors.muted} />
          )}
        </View>
        <View style={styles.copy}>
          <AppText variant="caption" style={{ color: t.colors.primary }}>
            {unit.product.itemNumber} · {labels[unit.condition]}
          </AppText>
          <AppText variant="label" numberOfLines={2}>
            {unit.product.name}
          </AppText>
          <AppText variant="caption" style={{ color: t.colors.muted }}>
            {unit.storageLocation ?? "Sin ubicacion"}
            {unit.purchasePrice
              ? ` · ${unit.purchaseCurrency} ${unit.purchasePrice}`
              : ""}
          </AppText>
        </View>
        <Ionicons name="chevron-forward" size={20} color={t.colors.muted} />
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
