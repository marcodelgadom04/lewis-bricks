import { Ionicons } from "@expo/vector-icons";
import { FlashList } from "@shopify/flash-list";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import { Pressable, RefreshControl, StyleSheet, TextInput, View } from "react-native";

import { BottomSheet } from "@/components/ui/BottomSheet";
import { AppScreen } from "@/components/ui/AppScreen";
import { AppText } from "@/components/ui/AppText";
import { Card } from "@/components/ui/Card";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/StateView";
import { radius, spacing } from "@/theme/tokens";
import { useAppTheme } from "@/theme/use-app-theme";
import type { ProductType } from "@/types/api";
import { InventoryGroupCard } from "../components/InventoryGroupCard";
import { useInventoryGroups, useInventorySummary } from "../hooks/useInventory";

type CollectionFilter = "sealed" | "complete" | "retired" | "withoutValuation";
type Sort = "createdAt" | "name";

const filterOptions: { value: CollectionFilter; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { value: "sealed", label: "Sellados", icon: "lock-closed-outline" },
  { value: "complete", label: "Completos", icon: "checkmark-circle-outline" },
  { value: "retired", label: "Retirados", icon: "time-outline" },
  { value: "withoutValuation", label: "Sin valuación", icon: "pricetag-outline" },
];

const currency = (value: number, code: string) =>
  new Intl.NumberFormat("es-MX", { style: "currency", currency: code, maximumFractionDigits: 0 }).format(value);

export function InventoryScreen() {
  const theme = useAppTheme();
  const [type, setType] = useState<ProductType>();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<CollectionFilter>();
  const [sortBy, setSortBy] = useState<Sort>("createdAt");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const params = useMemo(() => {
    const values = new URLSearchParams({ pageSize: "50", sortBy, order: sortBy === "createdAt" ? "desc" : "asc" });
    if (type) values.set("type", type);
    if (query.trim()) values.set("q", query.trim());
    if (filter === "sealed") values.set("isSealed", "true");
    if (filter === "complete") values.set("isComplete", "true");
    if (filter === "retired") values.set("lifecycleStatus", "RETIRED");
    if (filter === "withoutValuation") values.set("hasValuation", "false");
    return values.toString();
  }, [filter, query, sortBy, type]);
  const list = useInventoryGroups(params);
  const summary = useInventorySummary();
  const refreshing = list.isRefetching || summary.isRefetching;
  const refresh = () => { void list.refetch(); void summary.refetch(); };
  const activeFilter = filterOptions.find((item) => item.value === filter);

  return (
    <AppScreen scroll={false} contentStyle={styles.root}>
      <View style={styles.heading}>
        <View style={styles.headingCopy}>
          <AppText variant="caption" style={{ color: theme.colors.primary }}>MI COLECCIÓN</AppText>
          <AppText variant="title">Inventario</AppText>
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
              <Ionicons name="stats-chart-outline" size={20} color={theme.colors.primary} />
            </Pressable>
          </View>
          <View style={[styles.metrics, { borderTopColor: theme.colors.line }]}>
            <Metric label="Invertido" value={currency(summary.data.totalInvested, summary.data.currency)} />
            <Metric label="Diferencia" value={currency(summary.data.estimatedProfitLoss, summary.data.currency)} />
            <Metric label="Distintos" value={String(summary.data.uniqueProducts)} />
          </View>
          {summary.data.productsWithoutValuation ? (
            <AppText variant="caption" style={{ color: theme.colors.gold }}>
              {summary.data.productsWithoutValuation} sin valuación disponible
            </AppText>
          ) : null}
        </Card>
      ) : null}
      <View style={styles.controls}>
        <View style={[styles.search, { backgroundColor: theme.colors.surface, borderColor: theme.colors.line }]}>
          <Ionicons name="search" size={19} color={theme.colors.muted} />
          <TextInput value={query} onChangeText={setQuery} placeholder="Buscar en mi colección" placeholderTextColor={theme.colors.muted} style={[styles.input, { color: theme.colors.text }]} />
          {query ? <Pressable onPress={() => setQuery("")} accessibilityLabel="Limpiar búsqueda"><Ionicons name="close-circle" size={19} color={theme.colors.muted} /></Pressable> : null}
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Abrir filtros" onPress={() => setFiltersOpen(true)} style={[styles.filterButton, { backgroundColor: filter ? theme.colors.primary : theme.colors.surface, borderColor: filter ? theme.colors.primary : theme.colors.line }]}>
          <Ionicons name="options-outline" size={21} color={filter ? theme.colors.onPrimary : theme.colors.text} />
          {filter ? <View style={[styles.filterDot, { backgroundColor: "#FED813" }]} /> : null}
        </Pressable>
      </View>
      <View style={[styles.segment, { backgroundColor: theme.colors.primarySoft }]}>
        {([undefined, "SET", "MINIFIGURE"] as const).map((item) => {
          const active = type === item;
          return <Pressable key={item ?? "all"} onPress={() => setType(item)} accessibilityRole="button" accessibilityState={{ selected: active }} style={[styles.segmentItem, active && { backgroundColor: theme.colors.surface }]}><AppText variant="caption" style={{ color: active ? theme.colors.primary : theme.colors.muted }}>{item === "SET" ? "Sets" : item === "MINIFIGURE" ? "Minifiguras" : "Todo"}</AppText></Pressable>;
        })}
      </View>
      <View style={styles.listLabel}>
        <AppText variant="subtitle">{activeFilter?.label ?? "Todo mi inventario"}</AppText>
        <Pressable accessibilityRole="button" onPress={() => setFiltersOpen(true)}><AppText variant="caption" style={{ color: theme.colors.primary }}>{sortBy === "createdAt" ? "Recientes" : "A-Z"}</AppText></Pressable>
      </View>
      {list.isLoading ? <LoadingState /> : list.isError ? <ErrorState onRetry={() => void list.refetch()} /> : !list.data?.items.length ? <EmptyState title="Aún no hay piezas aquí" message="Explora el catálogo, escanea una caja o toma una foto para sumar algo a tu colección." action="Explorar catálogo" onAction={() => router.push("/catalog")} /> : <FlashList data={list.data.items} keyExtractor={(item) => item.id} renderItem={({ item }) => <View style={styles.item}><InventoryGroupCard group={item} /></View>} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={theme.colors.primary} />} contentContainerStyle={styles.list} keyboardDismissMode="on-drag" />}
      <InventoryFiltersSheet visible={filtersOpen} onClose={() => setFiltersOpen(false)} filter={filter} setFilter={setFilter} sortBy={sortBy} setSortBy={setSortBy} />
    </AppScreen>
  );
}

function InventoryFiltersSheet({ visible, onClose, filter, setFilter, sortBy, setSortBy }: { visible: boolean; onClose: () => void; filter?: CollectionFilter; setFilter: (filter?: CollectionFilter) => void; sortBy: Sort; setSortBy: (sort: Sort) => void }) {
  const theme = useAppTheme();
  return <BottomSheet visible={visible} onClose={onClose} title="Filtrar inventario" subtitle="Aplica una condición y el orden que prefieras.">
    <View style={styles.sheetSection}>
      <AppText variant="caption" style={{ color: theme.colors.muted }}>CONDICIÓN</AppText>
      {filterOptions.map((option) => <SheetOption key={option.value} icon={option.icon} label={option.label} active={filter === option.value} onPress={() => setFilter(filter === option.value ? undefined : option.value)} />)}
    </View>
    <View style={styles.sheetSection}>
      <AppText variant="caption" style={{ color: theme.colors.muted }}>ORDEN</AppText>
      <SheetOption icon="time-outline" label="Más recientes" active={sortBy === "createdAt"} onPress={() => setSortBy("createdAt")} />
      <SheetOption icon="text-outline" label="Nombre A-Z" active={sortBy === "name"} onPress={() => setSortBy("name")} />
    </View>
    <Pressable onPress={() => { setFilter(undefined); setSortBy("createdAt"); }} style={styles.clearFilters}><AppText variant="label" style={{ color: theme.colors.primary }}>Restablecer filtros</AppText></Pressable>
  </BottomSheet>;
}

function SheetOption({ icon, label, active, onPress }: { icon: keyof typeof Ionicons.glyphMap; label: string; active: boolean; onPress: () => void }) {
  const theme = useAppTheme();
  return <Pressable accessibilityRole="button" accessibilityState={{ selected: active }} onPress={onPress} style={[styles.sheetOption, { borderColor: theme.colors.line, backgroundColor: active ? theme.colors.primarySoft : theme.colors.surface }]}><Ionicons name={icon} size={20} color={active ? theme.colors.primary : theme.colors.muted} /><AppText style={styles.optionCopy}>{label}</AppText>{active ? <Ionicons name="checkmark-circle" size={20} color={theme.colors.primary} /> : <Ionicons name="ellipse-outline" size={20} color={theme.colors.muted} />}</Pressable>;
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
  insights: { width: 44, height: 44, borderRadius: radius.md, alignItems: "center", justifyContent: "center" },
  metrics: { paddingTop: spacing.sm, borderTopWidth: 1, flexDirection: "row", gap: spacing.sm },
  metric: { flex: 1, gap: 2 },
  controls: { flexDirection: "row", gap: spacing.sm },
  search: { flex: 1, minHeight: 52, borderRadius: radius.md, borderWidth: 1, paddingHorizontal: spacing.md, flexDirection: "row", alignItems: "center", gap: spacing.sm },
  input: { flex: 1, paddingVertical: 10, fontSize: 15 },
  filterButton: { width: 52, height: 52, borderRadius: radius.md, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  filterDot: { width: 7, height: 7, borderRadius: radius.pill, position: "absolute", top: 11, right: 11 },
  segment: { height: 42, padding: 4, borderRadius: radius.md, flexDirection: "row", gap: 4 },
  segmentItem: { flex: 1, borderRadius: radius.sm, alignItems: "center", justifyContent: "center" },
  listLabel: { marginTop: spacing.sm, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  item: { marginBottom: spacing.sm },
  list: { paddingBottom: 120, paddingTop: spacing.sm },
  sheetSection: { gap: spacing.xs },
  sheetOption: { minHeight: 52, borderWidth: 1, borderRadius: radius.md, paddingHorizontal: spacing.sm, alignItems: "center", flexDirection: "row", gap: spacing.sm },
  optionCopy: { flex: 1 },
  clearFilters: { minHeight: 42, alignItems: "center", justifyContent: "center", marginTop: spacing.xs },
});
