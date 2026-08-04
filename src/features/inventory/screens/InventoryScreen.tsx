import { Ionicons } from "@expo/vector-icons";
import { FlashList } from "@shopify/flash-list";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import { Pressable, RefreshControl, StyleSheet, TextInput, View } from "react-native";

import { AppScreen } from "@/components/ui/AppScreen";
import { AppText } from "@/components/ui/AppText";
import { Card } from "@/components/ui/Card";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/StateView";
import { radius, spacing } from "@/theme/tokens";
import { useAppTheme } from "@/theme/use-app-theme";
import type { ProductType } from "@/types/api";
import { InventoryGroupCard } from "../components/InventoryGroupCard";
import { useInventoryGroups, useInventorySummary } from "../hooks/useInventory";
import type { InventoryGroup } from "../types/inventory";

type CollectionTab = "ALL" | "CATEGORY" | ProductType;
type CollectionListItem =
  | { kind: "category"; id: string; title: string; count: number }
  | { kind: "row"; id: string; groups: InventoryGroup[] };

const currency = (value: number, code: string) =>
  new Intl.NumberFormat("es-MX", { style: "currency", currency: code, maximumFractionDigits: 0 }).format(value);

export function InventoryScreen() {
  const theme = useAppTheme();
  const [tab, setTab] = useState<CollectionTab>("ALL");
  const [query, setQuery] = useState("");
  const params = useMemo(() => {
    const values = new URLSearchParams({ pageSize: "50", sortBy: "createdAt", order: "desc" });
    if (tab === "SET" || tab === "MINIFIGURE") values.set("type", tab);
    if (query.trim()) values.set("q", query.trim());
    return values.toString();
  }, [query, tab]);
  const list = useInventoryGroups(params);
  const summary = useInventorySummary();
  const refreshing = list.isRefetching || summary.isRefetching;
  const refresh = () => { void list.refetch(); void summary.refetch(); };
  const collectionItems = useMemo<CollectionListItem[]>(() => {
    const items = list.data?.items ?? [];
    if (tab !== "CATEGORY") return createRows(items);

    const byTheme = items.reduce<Record<string, InventoryGroup[]>>((groups, item) => {
      const themeName = item.product.theme?.trim() || "Sin categoría";
      groups[themeName] = [...(groups[themeName] ?? []), item];
      return groups;
    }, {});

    return Object.entries(byTheme)
      .sort(([left], [right]) => left.localeCompare(right, "es"))
      .flatMap(([title, groups]) => [
        { kind: "category" as const, id: `category-${title}`, title, count: groups.length },
        ...createRows(groups, title),
      ]);
  }, [list.data?.items, tab]);

  return (
    <AppScreen scroll={false} contentStyle={styles.root}>
      <View style={styles.heading}>
        <View style={styles.headingCopy}>
          <AppText variant="caption" style={{ color: theme.colors.primary }}>MI COLECCIÓN</AppText>
          <AppText variant="title">Colección</AppText>
        </View>
        {summary.data ? (
          <View style={[styles.unitCount, { backgroundColor: theme.colors.primarySoft }]}>
            <AppText variant="label" style={{ color: theme.colors.primary }}>{summary.data.totalUnits}</AppText>
            <AppText variant="caption" style={{ color: theme.colors.muted }}>unid.</AppText>
          </View>
        ) : null}
      </View>
      {summary.data ? (
        <Card style={styles.summary}>
          <View style={styles.summaryTop}>
            <View style={styles.summaryCopy}>
              <AppText variant="caption" style={{ color: theme.colors.muted }}>VALOR ESTIMADO</AppText>
              <AppText variant="title">{currency(summary.data.estimatedCurrentValue, summary.data.currency)}</AppText>
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel="Ver análisis de la colección" onPress={() => router.push("/insights")} style={[styles.insights, { backgroundColor: theme.colors.primarySoft }]}>
              <Ionicons name="stats-chart-outline" size={18} color={theme.colors.primary} />
              <AppText variant="caption" style={{ color: theme.colors.primary }}>Análisis</AppText>
            </Pressable>
          </View>
          <View style={[styles.metrics, { borderTopColor: theme.colors.line }]}>
            <Metric label="Invertido" value={currency(summary.data.totalInvested, summary.data.currency)} />
            <Metric label={summary.data.estimatedProfitLoss >= 0 ? "Ganancia" : "Pérdida"} value={currency(summary.data.estimatedProfitLoss, summary.data.currency)} />
            <Metric label="Distintos" value={String(summary.data.uniqueProducts)} />
          </View>
          {summary.data.productsWithoutValuation ? (
            <AppText variant="caption" style={{ color: theme.colors.gold }}>
              {summary.data.productsWithoutValuation} sin valuación disponible
            </AppText>
          ) : null}
        </Card>
      ) : null}
      <View style={[styles.search, { backgroundColor: theme.colors.surface, borderColor: theme.colors.line }]}>
        <Ionicons name="search" size={19} color={theme.colors.muted} />
        <TextInput value={query} onChangeText={setQuery} placeholder="Buscar en mi colección" placeholderTextColor={theme.colors.muted} style={[styles.input, { color: theme.colors.text }]} />
        {query ? <Pressable onPress={() => setQuery("")} accessibilityLabel="Limpiar búsqueda"><Ionicons name="close-circle" size={19} color={theme.colors.muted} /></Pressable> : null}
      </View>
      <View style={[styles.segment, { backgroundColor: theme.colors.primarySoft }]}>
        {(["ALL", "CATEGORY", "SET", "MINIFIGURE"] as const).map((item) => {
          const active = tab === item;
          const label = item === "SET" ? "Sets" : item === "MINIFIGURE" ? "Minifiguras" : item === "CATEGORY" ? "Por categoría" : "Todos";
          return <Pressable key={item} onPress={() => setTab(item)} accessibilityRole="button" accessibilityState={{ selected: active }} style={[styles.segmentItem, active && { backgroundColor: theme.colors.surface }]}><AppText variant="caption" numberOfLines={1} style={[styles.segmentLabel, { color: active ? theme.colors.primary : theme.colors.muted }]}>{label}</AppText></Pressable>;
        })}
      </View>
      <View style={styles.listLabel}>
        <AppText variant="subtitle">{tab === "CATEGORY" ? "Tu colección por categoría" : tab === "SET" ? "Sets en tu colección" : tab === "MINIFIGURE" ? "Minifiguras en tu colección" : "Toda tu colección"}</AppText>
      </View>
      {list.isLoading ? <LoadingState /> : list.isError ? <ErrorState onRetry={() => void list.refetch()} /> : !list.data?.items.length ? <EmptyState title="Aún no hay piezas aquí" message="Explora el catálogo, escanea una caja o toma una foto para sumar algo a tu colección." action="Explorar catálogo" onAction={() => router.push("/catalog")} /> : <FlashList data={collectionItems} keyExtractor={(item) => item.id} renderItem={({ item }) => item.kind === "category" ? <View style={styles.categoryHeading}><AppText variant="label">{item.title}</AppText><AppText variant="caption" style={{ color: theme.colors.muted }}>{item.count} {item.count === 1 ? "pieza" : "piezas"}</AppText></View> : <ProductRow groups={item.groups} />} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={theme.colors.primary} />} contentContainerStyle={styles.list} keyboardDismissMode="on-drag" />}
    </AppScreen>
  );
}

function createRows(groups: InventoryGroup[], prefix = "all"): CollectionListItem[] {
  return Array.from({ length: Math.ceil(groups.length / 2) }, (_, index) => ({
    kind: "row" as const,
    id: `${prefix}-${groups.slice(index * 2, index * 2 + 2).map((group) => group.id).join("-")}`,
    groups: groups.slice(index * 2, index * 2 + 2),
  }));
}

function ProductRow({ groups }: { groups: InventoryGroup[] }) {
  return <View style={styles.productRow}>{groups.map((group) => <View key={group.id} style={styles.item}><InventoryGroupCard group={group} /></View>)}{groups.length === 1 ? <View style={styles.item} /> : null}</View>;
}

function Metric({ label, value }: { label: string; value: string }) {
  const theme = useAppTheme();
  return <View style={styles.metric}><AppText variant="caption" style={{ color: theme.colors.muted }}>{label}</AppText><AppText variant="label" numberOfLines={1}>{value}</AppText></View>;
}

const styles = StyleSheet.create({
  root: { paddingTop: spacing.md, gap: spacing.sm },
  heading: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  headingCopy: { gap: 2 },
  unitCount: { minWidth: 58, height: 42, borderRadius: radius.md, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 3 },
  summary: { gap: spacing.sm },
  summaryTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: spacing.sm },
  summaryCopy: { flex: 1, gap: 3 },
  insights: { minHeight: 40, borderRadius: radius.pill, paddingHorizontal: spacing.sm, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 5 },
  metrics: { paddingTop: spacing.sm, borderTopWidth: 1, flexDirection: "row", gap: spacing.sm },
  metric: { flex: 1, gap: 2 },
  search: { minHeight: 52, borderRadius: radius.md, borderWidth: 1, paddingHorizontal: spacing.md, flexDirection: "row", alignItems: "center", gap: spacing.sm },
  input: { flex: 1, paddingVertical: 10, fontSize: 15 },
  segment: { height: 42, padding: 4, borderRadius: radius.md, flexDirection: "row", gap: 4 },
  segmentItem: { flex: 1, borderRadius: radius.sm, alignItems: "center", justifyContent: "center" },
  segmentLabel: { fontSize: 11, textAlign: "center" },
  listLabel: { marginTop: spacing.sm },
  categoryHeading: { paddingTop: spacing.md, paddingBottom: spacing.xs, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  productRow: { flexDirection: "row", gap: spacing.sm, marginBottom: spacing.sm },
  item: { flex: 1, minWidth: 0 },
  list: { paddingBottom: 120, paddingTop: spacing.sm },
});
