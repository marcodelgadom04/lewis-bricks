import { Ionicons } from "@expo/vector-icons";
import { FlashList } from "@shopify/flash-list";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";

import { AppHeader } from "@/components/ui/AppHeader";
import { AppScreen } from "@/components/ui/AppScreen";
import { AppText } from "@/components/ui/AppText";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/StateView";
import { useSearchStore } from "@/stores/search-store";
import { radius, spacing } from "@/theme/tokens";
import { useAppTheme } from "@/theme/use-app-theme";
import type { ProductType } from "@/types/api";
import { ProductCard } from "../components/ProductCard";
import { useInfiniteCatalogSearch } from "../hooks/useCatalogSearch";

export function SearchScreen() {
  const theme = useAppTheme();
  const params = useLocalSearchParams<{ q?: string; type?: ProductType; source?: string }>();
  const query = useSearchStore((state) => state.query);
  const setQuery = useSearchStore((state) => state.setQuery);
  const type = useSearchStore((state) => state.type);
  const setType = useSearchStore((state) => state.setType);
  const recent = useSearchStore((state) => state.recent);
  const hydrateRecent = useSearchStore((state) => state.hydrateRecent);
  const addRecent = useSearchStore((state) => state.addRecent);
  const clearRecent = useSearchStore((state) => state.clearRecent);
  const result = useInfiniteCatalogSearch(query, {
    type,
    sortBy: "itemNumber",
    order: "asc",
  });
  const items = result.data?.pages.flatMap((page) => page.items) ?? [];
  const unavailable = result.data?.pages.flatMap((page) => page.providersUnavailable ?? []) ?? [];

  useEffect(() => {
    void hydrateRecent();
  }, [hydrateRecent]);

  useEffect(() => {
    if (params.q && params.q !== query) setQuery(params.q);
    if (params.type && params.type !== type) setType(params.type);
  }, [params.q, params.type, query, setQuery, setType, type]);

  const submit = () => void addRecent(query);
  const selectProduct = (productId: string) => {
    if (query.trim()) void addRecent(query);
    router.push({ pathname: "/inventory/add", params: { productId } } as never);
  };

  return (
    <AppScreen scroll={false} contentStyle={styles.root}>
      <AppHeader title="Catálogo" />
      <View style={styles.heading}>
        <View style={styles.headingCopy}>
          <AppText variant="subtitle">Encuentra una pieza</AppText>
          <AppText style={{ color: theme.colors.muted }}>
            Elige una coincidencia para agregarla a tu inventario.
          </AppText>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Escanear una pieza o código"
          onPress={() => router.push("/catalog/scan?mode=barcode")}
          style={[styles.scan, { backgroundColor: theme.colors.primary }]}
        >
          <Ionicons name="scan-outline" size={22} color={theme.colors.onPrimary} />
        </Pressable>
      </View>
      {params.source === "photo" ? (
        <View style={[styles.notice, { backgroundColor: theme.colors.primarySoft }]}> 
          <Ionicons name="sparkles-outline" size={18} color={theme.colors.primary} />
          <AppText variant="caption" style={{ color: theme.colors.text, flex: 1 }}>
            Te mostramos las coincidencias sugeridas por la foto. Confirma la pieza antes de agregarla.
          </AppText>
        </View>
      ) : null}
      <View style={[styles.search, { backgroundColor: theme.colors.surface, borderColor: theme.colors.line }]}>
        <Ionicons name="search" size={20} color={theme.colors.muted} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={submit}
          placeholder="Número, nombre, UPC o EAN"
          placeholderTextColor={theme.colors.muted}
          style={[styles.input, { color: theme.colors.text }]}
          returnKeyType="search"
          autoCorrect={false}
        />
        {query ? (
          <Pressable accessibilityLabel="Limpiar búsqueda" onPress={() => setQuery("")} hitSlop={8}>
            <Ionicons name="close-circle" size={20} color={theme.colors.muted} />
          </Pressable>
        ) : null}
      </View>
      <View style={[styles.segment, { backgroundColor: theme.colors.primarySoft }]}>
        {([undefined, "SET", "MINIFIGURE"] as const).map((item) => {
          const active = type === item;
          return (
            <Pressable
              key={item ?? "ALL"}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => setType(item)}
              style={[styles.segmentItem, active && { backgroundColor: theme.colors.surface }]}
            >
              <AppText variant="caption" style={{ color: active ? theme.colors.primary : theme.colors.muted }}>
                {item === "SET" ? "Sets" : item === "MINIFIGURE" ? "Minifiguras" : "Todo"}
              </AppText>
            </Pressable>
          );
        })}
      </View>
      {!query.trim() ? (
        recent.length ? (
          <RecentSearches recent={recent} onSelect={setQuery} onClear={() => void clearRecent()} />
        ) : (
          <EmptyState
            title="Busca o escanea una pieza"
            message="Puedes escribir su número o nombre, leer el código de una caja o tomarle una foto."
            action="Abrir cámara"
            onAction={() => router.push("/catalog/scan?mode=barcode")}
          />
        )
      ) : result.isLoading ? (
        <LoadingState label="Buscando en el catálogo..." />
      ) : result.isError ? (
        <ErrorState onRetry={() => void result.refetch()} />
      ) : !items.length ? (
        <EmptyState
          title="Sin coincidencias"
          message={
            unavailable.length
              ? `No encontramos esta pieza. Proveedor no disponible: ${[...new Set(unavailable)].join(", ")}.`
              : "Prueba con otro número, nombre o escanea el código de la caja."
          }
          action="Escanear código"
          onAction={() => router.push("/catalog/scan?mode=barcode")}
        />
      ) : (
        <FlashList
          data={items}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.item}>
              <ProductCard product={item} compact onPress={() => selectProduct(item.id)} />
            </View>
          )}
          contentContainerStyle={styles.list}
          keyboardDismissMode="on-drag"
          keyboardShouldPersistTaps="handled"
          onEndReached={() => {
            if (result.hasNextPage && !result.isFetchingNextPage) void result.fetchNextPage();
          }}
          onEndReachedThreshold={0.45}
          ListFooterComponent={result.isFetchingNextPage ? <LoadingState label="Cargando más..." /> : null}
        />
      )}
    </AppScreen>
  );
}

function RecentSearches({ recent, onSelect, onClear }: { recent: string[]; onSelect: (query: string) => void; onClear: () => void }) {
  const theme = useAppTheme();
  return (
    <View style={styles.recent}>
      <View style={styles.recentHeader}>
        <AppText variant="subtitle">Búsquedas recientes</AppText>
        <Pressable accessibilityRole="button" onPress={onClear}>
          <AppText variant="label" style={{ color: theme.colors.primary }}>Limpiar</AppText>
        </Pressable>
      </View>
      {recent.map((item) => (
        <Pressable key={item} onPress={() => onSelect(item)} style={[styles.recentItem, { borderColor: theme.colors.line }]}>
          <Ionicons name="time-outline" size={19} color={theme.colors.muted} />
          <AppText style={styles.recentCopy}>{item}</AppText>
          <Ionicons name="arrow-up-outline" size={16} color={theme.colors.muted} />
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { paddingTop: spacing.xs, gap: spacing.md },
  heading: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  headingCopy: { flex: 1, gap: 3 },
  scan: { width: 50, height: 50, borderRadius: radius.md, alignItems: "center", justifyContent: "center" },
  notice: { padding: spacing.sm, borderRadius: radius.md, flexDirection: "row", alignItems: "center", gap: spacing.sm },
  search: { minHeight: 54, borderWidth: 1, borderRadius: radius.lg, paddingHorizontal: spacing.md, flexDirection: "row", alignItems: "center", gap: spacing.sm },
  input: { flex: 1, fontSize: 16, paddingVertical: 12 },
  segment: { height: 44, borderRadius: radius.md, padding: 4, flexDirection: "row", gap: 4 },
  segmentItem: { flex: 1, borderRadius: radius.sm, alignItems: "center", justifyContent: "center" },
  list: { paddingBottom: 120 },
  item: { marginBottom: spacing.sm },
  recent: { gap: spacing.xs },
  recentHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: spacing.sm, marginBottom: spacing.xs },
  recentItem: { minHeight: 52, borderBottomWidth: 1, flexDirection: "row", alignItems: "center", gap: spacing.sm },
  recentCopy: { flex: 1 },
});
