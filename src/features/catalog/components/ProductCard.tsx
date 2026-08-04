import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { Pressable, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { AppText } from "@/components/ui/AppText";
import { Card } from "@/components/ui/Card";
import { SkeletonBlock } from "@/components/ui/StateView";
import type { Product } from "@/types/api";
import { radius, spacing } from "@/theme/tokens";
import { useAppTheme } from "@/theme/use-app-theme";

export function ProductCard({
  product,
  compact = false,
  onPress,
}: {
  product: Product;
  compact?: boolean;
  onPress?: () => void;
}) {
  const theme = useAppTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Abrir ${product.name}`}
      onPress={onPress ?? (() => router.push(`/product/${product.id}`))}
      style={({ pressed }) => ({ opacity: pressed ? 0.78 : 1 })}
    >
      <Card style={[styles.card, compact && styles.compact]}>
        <View
          style={[
            styles.imageBox,
            compact && styles.compactImageBox,
            { backgroundColor: theme.colors.primarySoft },
          ]}
        >
          {product.imageUrl ? (
            <Image
              source={{ uri: product.imageUrl }}
              style={styles.image}
              contentFit="contain"
              transition={180}
            />
          ) : (
            <Ionicons
              name="cube-outline"
              size={42}
              color={theme.colors.muted}
            />
          )}
        </View>
        <View style={styles.copy}>
          <AppText variant="caption" style={{ color: theme.colors.primary }}>
            {product.type === "SET" ? "SET" : "MINIFIGURA"} ·{" "}
            {product.itemNumber}
          </AppText>
          <AppText variant="label" numberOfLines={2}>
            {product.name}
          </AppText>
          <AppText
            variant="caption"
            numberOfLines={1}
            style={{ color: theme.colors.muted }}
          >
            {product.theme ?? "Tema sin especificar"}
            {product.releaseYear ? ` · ${product.releaseYear}` : ""}
          </AppText>
          {!compact && product.estimatedValue && product.valuationCurrency ? (
            <AppText variant="label">
              {new Intl.NumberFormat("es-MX", {
                style: "currency",
                currency: product.valuationCurrency,
              }).format(Number(product.estimatedValue))}
              {product.variation30d !== null &&
              product.variation30d !== undefined
                ? ` · ${product.variation30d >= 0 ? "+" : ""}${product.variation30d.toFixed(1)}%`
                : ""}
            </AppText>
          ) : null}
          {!compact && product.trendReason ? (
            <AppText variant="caption" style={{ color: theme.colors.muted }}>
              {trendLabel(product.trendReason)} · {product.trendSource}
            </AppText>
          ) : null}
          {!compact && product.releaseDate ? (
            <AppText variant="caption" style={{ color: theme.colors.muted }}>
              {product.dateConfidence === "ESTIMATED"
                ? "Fecha estimada"
                : "Fecha confirmada"}
              : {new Date(product.releaseDate).toLocaleDateString("es-MX")}
            </AppText>
          ) : null}
          {!compact ? <AppText variant="caption" style={{ color: theme.colors.muted }}>Fuente: {product.source}</AppText> : null}
        </View>
      </Card>
    </Pressable>
  );
}

export function ProductCardSkeleton({ compact = false }: { compact?: boolean }) {
  const theme = useAppTheme();
  return (
    <Card style={[styles.card, compact && styles.compact]} accessibilityRole="progressbar">
      <View
        style={[
          styles.imageBox,
          compact && styles.compactImageBox,
          { backgroundColor: theme.colors.primarySoft },
        ]}
      />
      <View style={styles.copy}>
        <SkeletonBlock width="38%" height={11} />
        <SkeletonBlock width="88%" height={16} />
        <SkeletonBlock width="62%" height={12} />
      </View>
    </Card>
  );
}
function trendLabel(reason: string) {
  return (
    (
      {
        MOST_ADDED_TO_INVENTORY: "Muy agregado",
        MOST_FAVORITED: "Muy guardado",
        MOST_VIEWED: "Muy consultado",
        RECENTLY_UPDATED: "Actualizado recientemente",
      } as Record<string, string>
    )[reason] ?? reason
  );
}
const styles = StyleSheet.create({
  card: { width: 188, height: 260, padding: spacing.sm, gap: spacing.sm },
  compact: { width: "100%", height: 112, flexDirection: "row", alignItems: "center" },
  imageBox: {
    height: 126,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  compactImageBox: { width: 92, height: 92, flexShrink: 0 },
  image: { width: "100%", height: "100%" },
  copy: { flex: 1, minWidth: 0, gap: 3 },
});
