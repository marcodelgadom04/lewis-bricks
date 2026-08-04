import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";

import { AppButton } from "@/components/ui/AppButton";
import { AppHeader } from "@/components/ui/AppHeader";
import { AppScreen } from "@/components/ui/AppScreen";
import { AppText } from "@/components/ui/AppText";
import { EmptyState, ErrorState } from "@/components/ui/StateView";
import { useSearchStore } from "@/stores/search-store";
import { radius, spacing } from "@/theme/tokens";
import { useAppTheme } from "@/theme/use-app-theme";
import type { ProductType } from "@/types/api";
import { ProductCard, ProductCardSkeleton } from "../components/ProductCard";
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
  const appliedRouteSearch = useRef<string | null>(null);
  const [draftQuery, setDraftQuery] = useState(query);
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
    if (!params.q) return;
    const key = `${params.q}|${params.type ?? ""}|${params.source ?? ""}`;
    if (appliedRouteSearch.current === key) return;
    appliedRouteSearch.current = key;
    setQuery(params.q);
    setDraftQuery(params.q);
    setType(params.type);
  }, [params.q, params.source, params.type, setQuery, setType]);

  useEffect(() => {
    setDraftQuery(query);
  }, [query]);

  const submit = () => {
    const normalized = draftQuery.trim();
    setQuery(normalized);
    if (normalized) void addRecent(normalized);
  };
  const selectProduct = (productId: string) => {
    if (query.trim()) void addRecent(query);
    router.push(`/product/${productId}`);
  };

  return (
    <AppScreen contentStyle={styles.root}>
      <AppHeader title="Explorar" />
      <View style={styles.heading}>
        <View style={styles.headingCopy}>
          <AppText variant="subtitle">Explora el catálogo</AppText>
          <AppText style={{ color: theme.colors.muted }}>
            Elige una coincidencia para agregarla a tu inventario.
          </AppText>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Tomar foto de una pieza"
          onPress={() => router.push("/catalog/scan?mode=photo")}
          style={[styles.scan, { backgroundColor: theme.colors.primary }]}
        >
          <Ionicons name="camera-outline" size={22} color={theme.colors.onPrimary} />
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
          value={draftQuery}
          onChangeText={setDraftQuery}
          onSubmitEditing={submit}
          placeholder="Identificador (ej. 77076) o nombre"
          placeholderTextColor={theme.colors.muted}
          style={[styles.input, { color: theme.colors.text }]}
          returnKeyType="search"
          autoCorrect={false}
        />
        {draftQuery ? (
          <Pressable
            accessibilityLabel="Limpiar búsqueda y filtro"
            onPress={() => {
              setDraftQuery("");
              setQuery("");
              setType(undefined);
            }}
            hitSlop={8}
          >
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
      <View style={styles.results}>
      {draftQuery.trim() !== query.trim() ? (
        <EmptyState
          title="Listo para buscar"
          message="Presiona Buscar en el teclado para consultar el catálogo."
        />
      ) : !query.trim() ? (
        recent.length ? (
          <RecentSearches
            recent={recent}
            onSelect={(recentQuery) => {
              setDraftQuery(recentQuery);
              setQuery(recentQuery);
            }}
            onClear={() => void clearRecent()}
          />
        ) : (
          <EmptyState
            title="Busca o escanea una pieza"
            message="Escribe el identificador, como 77076, o toma una foto para ver coincidencias."
            action="Tomar foto"
            onAction={() => router.push("/catalog/scan?mode=photo")}
          />
        )
      ) : result.isLoading ? (
        <CatalogSearchSkeleton />
      ) : result.isError ? (
        <ErrorState onRetry={() => void result.refetch()} />
      ) : !items.length ? (
        <EmptyState
          title="Sin coincidencias"
          message={
            unavailable.length
              ? "No encontramos esta pieza porque algunas fuentes no están disponibles ahora. Intenta de nuevo en unos minutos."
              : "Prueba con el identificador del set, su nombre o una foto más clara."
          }
          action="Tomar foto"
          onAction={() => router.push("/catalog/scan?mode=photo")}
        />
      ) : (
        <View style={styles.productList}>
          {items.map((item) => (
            <ProductCard
              key={item.id}
              product={item}
              compact
              onPress={() => selectProduct(item.id)}
            />
          ))}
          {result.hasNextPage ? (
            <AppButton
              title={result.isFetchingNextPage ? "Buscando más piezas" : "Ver más resultados"}
              variant="secondary"
              loading={result.isFetchingNextPage}
              onPress={() => void result.fetchNextPage()}
            />
          ) : null}
        </View>
      )}
      </View>
    </AppScreen>
  );
}

function CatalogSearchSkeleton({ count = 3 }: { count?: number }) {
  return (
    <View style={styles.skeletonList} accessibilityRole="progressbar" accessibilityLabel="Buscando en el catálogo">
      {Array.from({ length: count }, (_, index) => (
        <ProductCardSkeleton compact key={index} />
      ))}
    </View>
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
  results: { minHeight: 0 },
  productList: { gap: spacing.sm, paddingBottom: spacing.xl },
  skeletonList: { gap: spacing.sm, paddingBottom: spacing.lg },
  recent: { gap: spacing.xs },
  recentHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: spacing.sm, marginBottom: spacing.xs },
  recentItem: { minHeight: 52, borderBottomWidth: 1, flexDirection: "row", alignItems: "center", gap: spacing.sm },
  recentCopy: { flex: 1 },
});
