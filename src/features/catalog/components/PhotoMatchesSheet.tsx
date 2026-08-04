import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useEffect, useMemo, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { AppText } from "@/components/ui/AppText";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { radius, spacing } from "@/theme/tokens";
import { useAppTheme } from "@/theme/use-app-theme";
import type { Product, ProductType } from "@/types/api";

type Filter = "ALL" | ProductType;

type Props = {
  visible: boolean;
  query: string;
  type?: ProductType;
  confidence: "HIGH" | "MEDIUM" | "LOW";
  note?: string;
  matches: Product[];
  onClose: () => void;
  onSelect: (product: Product) => void;
  onManualSearch: () => void;
};

const filters: { value: Filter; label: string }[] = [
  { value: "ALL", label: "Todo" },
  { value: "SET", label: "Sets" },
  { value: "MINIFIGURE", label: "Minifiguras" },
];

export function PhotoMatchesSheet({
  visible,
  query,
  type,
  confidence,
  note,
  matches,
  onClose,
  onSelect,
  onManualSearch,
}: Props) {
  const theme = useAppTheme();
  const [filter, setFilter] = useState<Filter>("ALL");

  useEffect(() => {
    if (visible) setFilter("ALL");
  }, [visible, query]);

  const filtered = useMemo(
    () => matches.filter((product) => filter === "ALL" || product.type === filter),
    [filter, matches],
  );
  const confidenceCopy = confidence === "HIGH" ? "Coincidencia probable" : "Revisa antes de agregar";

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title="Coincidencias más cercanas"
      subtitle={`${confidenceCopy}${note ? ` · ${note}` : ""}`}
      snapPoints={["58%", "92%"]}
      scrollable
    >
      <View style={[styles.segment, { backgroundColor: theme.colors.primarySoft }]}>
        {filters.map((option) => {
          const active = option.value === filter;
          return (
            <Pressable
              key={option.value}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => setFilter(option.value)}
              style={[styles.segmentButton, active && { backgroundColor: theme.colors.surface }]}
            >
              <AppText variant="caption" style={{ color: active ? theme.colors.primary : theme.colors.muted }}>
                {option.label}
              </AppText>
            </Pressable>
          );
        })}
      </View>

      <AppText variant="caption" style={[styles.searchingFor, { color: theme.colors.muted }]}>
        Buscamos: {query}
      </AppText>

      {filtered.length ? (
        <View style={styles.list}>
          {filtered.map((product, index) => {
            const productId = typeof product.id === "string" ? product.id.trim() : "";
            const selectable = Boolean(productId && productId !== "undefined" && productId !== "null");

            return (
              <Pressable
                key={selectable ? productId : `${product.type}-${product.itemNumber}-${index}`}
                accessibilityRole="button"
                accessibilityState={{ disabled: !selectable }}
                accessibilityLabel={`Agregar ${product.name}`}
                disabled={!selectable}
                onPress={() => onSelect(product)}
                style={({ pressed }) => [
                  styles.match,
                  {
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.colors.line,
                    opacity: !selectable ? 0.48 : pressed ? 0.78 : 1,
                  },
                ]}
              >
                <View style={[styles.imageBox, { backgroundColor: theme.colors.primarySoft }]}>
                  {product.imageUrl ? (
                    <Image source={{ uri: product.imageUrl }} contentFit="contain" style={styles.image} />
                  ) : (
                    <Ionicons name="cube-outline" size={30} color={theme.colors.muted} />
                  )}
                </View>
                <View style={styles.copy}>
                  <AppText variant="caption" style={{ color: theme.colors.primary }}>
                    {product.type === "SET" ? "SET" : "MINIFIGURA"} · {product.itemNumber}
                  </AppText>
                  <AppText variant="label" numberOfLines={2}>{product.name}</AppText>
                  <AppText variant="caption" numberOfLines={1} style={{ color: theme.colors.muted }}>
                    {product.theme ?? "Tema sin especificar"}
                  </AppText>
                </View>
                <View style={[styles.add, { backgroundColor: theme.colors.primarySoft }]}>
                  <Ionicons name="add" size={22} color={theme.colors.primary} />
                </View>
              </Pressable>
            );
          })}
        </View>
      ) : (
        <View style={[styles.empty, { backgroundColor: theme.colors.primarySoft }]}>
          <Ionicons name="search-outline" size={24} color={theme.colors.primary} />
          <View style={styles.copy}>
            <AppText variant="label">No hay una coincidencia clara todavía</AppText>
            <AppText variant="caption" style={{ color: theme.colors.muted }}>
              Busca por el número visible de la caja o por el nombre que detectamos.
            </AppText>
          </View>
        </View>
      )}

      <Pressable accessibilityRole="button" onPress={onManualSearch} style={styles.manual}>
        <Ionicons name="search-outline" size={18} color={theme.colors.primary} />
        <AppText variant="label" style={{ color: theme.colors.primary }}>Buscar manualmente</AppText>
      </Pressable>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  segment: { height: 44, borderRadius: radius.md, padding: 4, flexDirection: "row", gap: 4 },
  searchingFor: { marginTop: -spacing.xs },
  segmentButton: { flex: 1, borderRadius: radius.sm, alignItems: "center", justifyContent: "center" },
  list: { gap: spacing.sm },
  match: { minHeight: 86, borderWidth: 1, borderRadius: radius.lg, padding: spacing.sm, flexDirection: "row", alignItems: "center", gap: spacing.sm },
  imageBox: { width: 66, height: 66, borderRadius: radius.md, overflow: "hidden", alignItems: "center", justifyContent: "center" },
  image: { width: "100%", height: "100%" },
  copy: { flex: 1, gap: 2 },
  add: { width: 36, height: 36, borderRadius: radius.pill, alignItems: "center", justifyContent: "center" },
  empty: { borderRadius: radius.lg, padding: spacing.md, flexDirection: "row", alignItems: "flex-start", gap: spacing.sm },
  manual: { minHeight: 44, alignSelf: "center", flexDirection: "row", alignItems: "center", gap: spacing.xs, paddingHorizontal: spacing.sm },
});
