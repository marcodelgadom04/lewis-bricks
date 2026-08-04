import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useState } from "react";
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  TextInput,
  View,
} from "react-native";

import { AppScreen } from "@/components/ui/AppScreen";
import { AppText } from "@/components/ui/AppText";
import { Card } from "@/components/ui/Card";
import { ErrorState } from "@/components/ui/StateView";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { useAuthStore } from "@/stores/auth-store";
import { useSearchStore } from "@/stores/search-store";
import { radius, spacing } from "@/theme/tokens";
import { useAppTheme } from "@/theme/use-app-theme";
import type { Product } from "@/types/api";
import { ProductCard, ProductCardSkeleton } from "@/features/catalog/components/ProductCard";
import type { CommunityCollector } from "../services/home-service";
import { useHome } from "../hooks/useHome";

export function HomeScreen() {
  const theme = useAppTheme();
  const user = useAuthStore((state) => state.session?.user);
  const home = useHome();
  const [search, setSearch] = useState("");
  const setGlobalSearch = useSearchStore((state) => state.setQuery);
  const refreshing =
    home.catalogSets.isRefetching ||
    home.catalogMinifigures.isRefetching ||
    home.community.isRefetching;
  const refresh = () => void Promise.all([
    home.catalogSets.refetch(),
    home.catalogMinifigures.refetch(),
    home.community.refetch(),
  ]);
  const submitSearch = () => {
    const value = search.trim();
    if (!value) return;
    setGlobalSearch(value);
    router.push({ pathname: "/catalog", params: { q: value } } as never);
  };

  return (
    <AppScreen
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={theme.colors.primary} />
      }
    >
      <View style={styles.header}>
        <View style={styles.headerCopy}>
          <AppText variant="caption" style={{ color: theme.colors.primary }}>LEWIS BRICKS</AppText>
          <AppText variant="title">Hola, {user?.firstName ?? user?.displayName ?? "coleccionista"}</AppText>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Notificaciones"
          onPress={() => router.push("/notifications")}
          style={[styles.iconButton, { backgroundColor: theme.colors.surface, borderColor: theme.colors.line }]}
        >
          <Ionicons name="notifications-outline" size={21} color={theme.colors.text} />
        </Pressable>
      </View>

      <View style={[styles.search, { backgroundColor: theme.colors.surface, borderColor: theme.colors.line }]}>
        <Ionicons name="search" size={20} color={theme.colors.muted} />
        <TextInput
          value={search}
          onChangeText={setSearch}
          onSubmitEditing={submitSearch}
          returnKeyType="search"
          placeholder="Busca un set o minifigura"
          placeholderTextColor={theme.colors.muted}
          style={[styles.searchInput, { color: theme.colors.text }]}
        />
        {search ? (
          <Pressable accessibilityLabel="Limpiar búsqueda" onPress={() => setSearch("")}>
            <Ionicons name="close-circle" size={19} color={theme.colors.muted} />
          </Pressable>
        ) : null}
      </View>

      <ScanCard />

      <CatalogPreview
        title="Sets para explorar"
        type="SET"
        items={home.catalogSets.data?.items ?? []}
        isLoading={home.catalogSets.isLoading}
        isError={home.catalogSets.isError}
        onRetry={() => void home.catalogSets.refetch()}
      />
      <CatalogPreview
        title="Minifiguras para explorar"
        type="MINIFIGURE"
        items={home.catalogMinifigures.data?.items ?? []}
        isLoading={home.catalogMinifigures.isLoading}
        isError={home.catalogMinifigures.isError}
        onRetry={() => void home.catalogMinifigures.refetch()}
      />

      <View style={styles.communitySection}>
        <SectionHeader
          title="Colecciones de la comunidad"
          action={home.community.data?.items.length ? "Ver todas" : undefined}
          onAction={home.community.data?.items.length ? () => router.push("/community") : undefined}
        />
        {home.community.isLoading ? <CommunitySkeletons /> : null}
        {home.community.isError ? <ErrorState onRetry={() => void home.community.refetch()} /> : null}
        {!home.community.isLoading && !home.community.isError && !home.community.data?.items.length ? (
          <Card style={styles.emptyCommunity}>
            <Ionicons name="people-outline" size={24} color={theme.colors.primary} />
            <View style={styles.flex}>
              <AppText variant="label">Aún no hay colecciones públicas</AppText>
              <AppText variant="caption" style={{ color: theme.colors.muted }}>
                Comparte la tuya desde Perfil. Solo se ven las piezas y cantidades, nunca su valor.
              </AppText>
            </View>
          </Card>
        ) : null}
        {home.community.data?.items.length ? (
          <FlatList
            horizontal
            data={home.community.data.items}
            keyExtractor={(collector) => collector.id}
            renderItem={({ item }) => <CommunityCard collector={item} />}
            ItemSeparatorComponent={() => <View style={{ width: spacing.sm }} />}
            showsHorizontalScrollIndicator={false}
          />
        ) : null}
      </View>
    </AppScreen>
  );
}

function ScanCard() {
  const theme = useAppTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Escanear una pieza"
      onPress={() => router.push("/catalog/scan?mode=photo" as never)}
      style={({ pressed }) => [styles.scanCard, { backgroundColor: "#FFF4B0", opacity: pressed ? 0.88 : 1 }]}
    >
      <View style={styles.scanIcon}><Ionicons name="scan-outline" size={28} color={theme.colors.text} /></View>
      <View style={styles.flex}>
        <AppText variant="subtitle">Escanea una pieza</AppText>
        <AppText variant="caption" style={{ color: theme.colors.text }}>Toma una foto, lee su código o búscala para agregarla.</AppText>
      </View>
      <Ionicons name="arrow-forward" size={21} color={theme.colors.text} />
    </Pressable>
  );
}

function CatalogPreview({
  title,
  type,
  items,
  isLoading,
  isError,
  onRetry,
}: {
  title: string;
  type: "SET" | "MINIFIGURE";
  items: Product[];
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
}) {
  const theme = useAppTheme();

  return (
    <View style={styles.catalogSection}>
      <SectionHeader
        title={title}
        action="Ver catálogo"
        onAction={() => router.push({ pathname: "/catalog", params: { type } } as never)}
      />
      {isLoading ? (
        <View style={styles.catalogSkeletons} accessibilityRole="progressbar" accessibilityLabel="Consultando catálogo">
          <ProductCardSkeleton />
          <ProductCardSkeleton />
        </View>
      ) : null}
      {isError ? <ErrorState onRetry={onRetry} /> : null}
      {!isLoading && !isError && items.length ? (
        <FlatList
          horizontal
          data={items}
          keyExtractor={(product) => product.id}
          renderItem={({ item }) => <ProductCard product={item} />}
          ItemSeparatorComponent={() => <View style={{ width: spacing.sm }} />}
          showsHorizontalScrollIndicator={false}
        />
      ) : null}
      {!isLoading && !isError && !items.length ? (
        <Card style={styles.emptyCatalog}>
          <Ionicons name={type === "SET" ? "cube-outline" : "body-outline"} size={23} color={theme.colors.primary} />
          <View style={styles.flex}>
            <AppText variant="label">Explora por nombre o número</AppText>
            <AppText variant="caption" style={{ color: theme.colors.muted }}>El catálogo se carga desde las fuentes disponibles.</AppText>
          </View>
        </Card>
      ) : null}
    </View>
  );
}

function CommunityCard({ collector }: { collector: CommunityCollector }) {
  const theme = useAppTheme();
  const initial = collector.displayName.trim().charAt(0).toUpperCase();
  return <Pressable accessibilityRole="button" accessibilityLabel={`Abrir colección de ${collector.displayName}`} onPress={() => router.push(`/community/${collector.id}`)} style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}><Card style={styles.communityCard}><View style={styles.communityTop}><View style={[styles.rank, { backgroundColor: theme.colors.primarySoft }]}><AppText variant="caption" style={{ color: theme.colors.primary }}>#{collector.rank}</AppText></View>{collector.avatarUrl ? <Image source={{ uri: collector.avatarUrl }} style={styles.communityAvatar} /> : <View style={[styles.communityAvatar, { backgroundColor: theme.colors.primary }]}><AppText variant="label" style={{ color: theme.colors.onPrimary }}>{initial}</AppText></View>}</View><AppText variant="label" numberOfLines={1}>{collector.displayName}</AppText><AppText variant="caption" style={{ color: theme.colors.muted }}>{collector.uniqueProducts} piezas distintas · {collector.totalUnits} unidades</AppText><View style={styles.communityFooter}><AppText variant="caption" style={{ color: theme.colors.primary }}>Ver colección</AppText><Ionicons name="arrow-forward" size={16} color={theme.colors.primary} /></View></Card></Pressable>;
}

function CommunitySkeletons() {
  const theme = useAppTheme();
  return (
    <View style={styles.communitySkeletons} accessibilityRole="progressbar" accessibilityLabel="Cargando colecciones de la comunidad">
      {[0, 1].map((index) => (
        <Card key={index} style={styles.communitySkeleton}>
          <View style={[styles.skeletonCircle, { backgroundColor: theme.colors.primarySoft }]} />
          <View style={[styles.skeletonLine, { backgroundColor: theme.colors.primarySoft }]} />
          <View style={[styles.skeletonShort, { backgroundColor: theme.colors.primarySoft }]} />
        </Card>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingTop: spacing.md },
  headerCopy: { flex: 1, gap: 2 },
  iconButton: { width: 46, height: 46, borderRadius: radius.pill, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  search: { height: 52, marginTop: spacing.md, borderRadius: radius.lg, borderWidth: 1, flexDirection: "row", alignItems: "center", paddingHorizontal: spacing.md, gap: spacing.sm },
  searchInput: { flex: 1, fontSize: 15 },
  scanCard: { marginTop: spacing.md, minHeight: 82, padding: spacing.md, borderRadius: radius.xl, flexDirection: "row", alignItems: "center", gap: spacing.sm },
  scanIcon: { width: 44, height: 44, borderRadius: radius.md, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(255,255,255,0.52)" },
  flex: { flex: 1, gap: 2 },
  catalogSection: { marginTop: spacing.lg },
  catalogSkeletons: { flexDirection: "row", gap: spacing.sm },
  emptyCatalog: { minHeight: 86, flexDirection: "row", alignItems: "center", gap: spacing.sm },
  communitySection: { marginTop: spacing.xl + spacing.sm, marginBottom: spacing.lg },
  emptyCommunity: { minHeight: 96, flexDirection: "row", alignItems: "center", gap: spacing.sm },
  communityCard: { width: 194, minHeight: 178, padding: spacing.sm, gap: spacing.xs },
  communityTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  rank: { paddingHorizontal: spacing.sm, paddingVertical: 4, borderRadius: radius.pill },
  communityAvatar: { width: 40, height: 40, borderRadius: radius.pill, alignItems: "center", justifyContent: "center" },
  communityFooter: { marginTop: "auto", flexDirection: "row", alignItems: "center", gap: 4 },
  communitySkeletons: { flexDirection: "row", gap: spacing.sm },
  communitySkeleton: { width: 194, minHeight: 178, gap: spacing.sm },
  skeletonCircle: { width: 40, height: 40, borderRadius: radius.pill },
  skeletonLine: { height: 16, width: "74%", borderRadius: radius.sm },
  skeletonShort: { height: 12, width: "48%", borderRadius: radius.sm },
});
