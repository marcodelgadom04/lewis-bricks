import { Ionicons } from "@expo/vector-icons";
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
import { ErrorState, LoadingState } from "@/components/ui/StateView";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ProductCard } from "@/features/catalog/components/ProductCard";
import { useSearchStore } from "@/stores/search-store";
import { useAuthStore } from "@/stores/auth-store";
import { useAppTheme } from "@/theme/use-app-theme";
import { radius, spacing } from "@/theme/tokens";
import { useHome } from "../hooks/useHome";
import { CollectionSummary } from "../components/CollectionSummary";
import { OfferCard } from "../components/OfferCard";
import { NewsCard } from "../components/NewsCard";

export function HomeScreen() {
  const theme = useAppTheme();
  const user = useAuthStore((s) => s.session?.user);
  const home = useHome();
  const [search, setSearch] = useState("");
  const setGlobalSearch = useSearchStore((s) => s.setQuery);
  const queries = Object.values(home);
  const refreshing = queries.some((q) => q.isRefetching);
  const refresh = () => void Promise.all(queries.map((q) => q.refetch()));
  const submitSearch = () => {
    if (!search.trim()) return;
    setGlobalSearch(search.trim());
    router.push({ pathname: "/catalog", params: { q: search.trim() } } as never);
  };
  return (
    <AppScreen
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={refresh}
          tintColor={theme.colors.primary}
        />
      }
    >
      <View style={styles.header}>
        <View>
          <AppText variant="caption" style={{ color: theme.colors.muted }}>
            MI COLECCION
          </AppText>
          <AppText variant="title">
            Hola, {user?.firstName ?? user?.displayName ?? "coleccionista"}
          </AppText>
        </View>
        <Pressable
          accessibilityLabel="Notificaciones"
          onPress={() => router.push("/notifications")}
          style={[
            styles.iconButton,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.line,
            },
          ]}
        >
          <Ionicons
            name="notifications-outline"
            size={22}
            color={theme.colors.text}
          />
        </Pressable>
      </View>
      <View
        style={[
          styles.search,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.line,
          },
        ]}
      >
        <Ionicons name="search" size={20} color={theme.colors.muted} />
        <TextInput
          value={search}
          onChangeText={setSearch}
          onSubmitEditing={submitSearch}
          returnKeyType="search"
          placeholder="Busca por numero, nombre o tema"
          placeholderTextColor={theme.colors.muted}
          style={[styles.searchInput, { color: theme.colors.text }]}
        />
      </View>
      {home.summary.isLoading ? (
        <LoadingState label="Calculando tu coleccion..." />
      ) : home.summary.isError ? (
        <ErrorState onRetry={() => void home.summary.refetch()} />
      ) : home.summary.data ? (
        <CollectionSummary data={home.summary.data} />
      ) : null}
      <QuickActions />
      <HomeSection
        title="Ofertas"
        action="Ver todas"
        onAction={() => router.push("/discover/offers")}
        loading={home.offers.isLoading}
        itemCount={home.offers.data?.items.length ?? 0}
        empty="No hay ofertas comparables verificadas por ahora."
      >
        <FlatList
          horizontal
          data={home.offers.data?.items ?? []}
          keyExtractor={(x) => x.id}
          renderItem={({ item }) => <OfferCard offer={item} />}
          ItemSeparatorComponent={() => <View style={{ width: 12 }} />}
          showsHorizontalScrollIndicator={false}
        />
      </HomeSection>
      <HomeSection
        title="Tendencias"
        action="Ver todas"
        onAction={() => router.push("/discover/trending")}
        loading={home.trending.isLoading}
        itemCount={home.trending.data?.items.length ?? 0}
        empty="Las tendencias apareceran cuando exista actividad real."
      >
        <FlatList
          horizontal
          data={home.trending.data?.items ?? []}
          keyExtractor={(x) => x.id}
          renderItem={({ item }) => <ProductCard product={item} />}
          ItemSeparatorComponent={() => <View style={{ width: 12 }} />}
          showsHorizontalScrollIndicator={false}
        />
      </HomeSection>
      <HomeSection
        title="Proximos lanzamientos"
        action="Ver todos"
        onAction={() => router.push("/discover/upcoming")}
        loading={home.upcoming.isLoading}
        itemCount={home.upcoming.data?.items.length ?? 0}
        empty="No hay lanzamientos confirmados en las fuentes activas."
      >
        <FlatList
          horizontal
          data={home.upcoming.data?.items ?? []}
          keyExtractor={(x) => x.id}
          renderItem={({ item }) => <ProductCard product={item} />}
          ItemSeparatorComponent={() => <View style={{ width: 12 }} />}
          showsHorizontalScrollIndicator={false}
        />
      </HomeSection>
      <HomeSection
        title="Noticias recientes"
        action="Ver todas"
        onAction={() => router.push("/discover/news")}
        loading={home.news.isLoading}
        itemCount={home.news.data?.items.length ?? 0}
        empty="Configura una fuente RSS verificada para mostrar noticias."
      >
        <FlatList
          horizontal
          data={home.news.data?.items ?? []}
          keyExtractor={(x) => x.id}
          renderItem={({ item }) => <NewsCard article={item} />}
          ItemSeparatorComponent={() => <View style={{ width: 12 }} />}
          showsHorizontalScrollIndicator={false}
        />
      </HomeSection>
    </AppScreen>
  );
}

function HomeSection({
  title,
  action,
  onAction,
  loading,
  itemCount,
  empty,
  children,
}: {
  title: string;
  action?: string;
  onAction?: () => void;
  loading: boolean;
  itemCount: number;
  empty: string;
  children: React.ReactNode;
}) {
  const t = useAppTheme();
  return (
    <View style={styles.section}>
      <SectionHeader title={title} action={action} onAction={onAction} />
      {loading ? (
        <LoadingState />
      ) : itemCount === 0 ? (
        <Card>
          <AppText style={{ color: t.colors.muted }}>{empty}</AppText>
        </Card>
      ) : (
        children
      )}
    </View>
  );
}
function QuickActions() {
  const theme = useAppTheme();
  return (
    <View style={styles.actions}>
      <Pressable
        style={styles.action}
        onPress={() => router.push("/catalog")}
      >
        <View
          style={[
            styles.actionIcon,
            { backgroundColor: theme.colors.primarySoft },
          ]}
        >
          <Ionicons name="add" size={24} color={theme.colors.primary} />
        </View>
        <AppText variant="label">Explorar</AppText>
      </Pressable>
      <Pressable
        style={styles.action}
        onPress={() => router.push("/(tabs)/inventory")}
      >
        <View
          style={[
            styles.actionIcon,
            { backgroundColor: theme.colors.primarySoft },
          ]}
        >
          <Ionicons
            name="albums-outline"
            size={22}
            color={theme.colors.primary}
          />
        </View>
        <AppText variant="label">Inventario</AppText>
      </Pressable>
      <Pressable
        style={styles.action}
        onPress={() => router.push("/(tabs)/favorites")}
      >
        <View
          style={[
            styles.actionIcon,
            { backgroundColor: theme.colors.primarySoft },
          ]}
        >
          <Ionicons
            name="heart-outline"
            size={22}
            color={theme.colors.primary}
          />
        </View>
        <AppText variant="label">Favoritos</AppText>
      </Pressable>
    </View>
  );
}
const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: spacing.md,
    marginBottom: spacing.md,
  },
  iconButton: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  search: {
    height: 52,
    borderRadius: radius.md,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  searchInput: { flex: 1, fontSize: 15 },
  actions: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginVertical: spacing.lg,
  },
  action: { alignItems: "center", gap: spacing.xs },
  actionIcon: {
    width: 50,
    height: 50,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  section: { marginBottom: spacing.lg },
});
