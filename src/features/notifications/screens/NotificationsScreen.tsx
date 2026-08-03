import { Ionicons } from "@expo/vector-icons";
import { FlashList } from "@shopify/flash-list";
import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { Pressable, StyleSheet, View } from "react-native";
import { AppHeader } from "@/components/ui/AppHeader";
import { AppScreen } from "@/components/ui/AppScreen";
import { AppText } from "@/components/ui/AppText";
import { Card } from "@/components/ui/Card";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/components/ui/StateView";
import { radius, spacing } from "@/theme/tokens";
import { useAppTheme } from "@/theme/use-app-theme";
import { notificationsService } from "../services/notifications-service";

export function NotificationsScreen() {
  const t = useAppTheme();
  const client = useQueryClient();
  const query = useInfiniteQuery({
    queryKey: ["notifications"],
    queryFn: ({ pageParam }) => notificationsService.list(pageParam, 20),
    initialPageParam: 1,
    getNextPageParam: (last) =>
      last.meta && last.meta.page * last.meta.pageSize < last.meta.total
        ? last.meta.page + 1
        : undefined,
  });
  const items = query.data?.pages.flatMap((page) => page.items) ?? [];
  const refresh = () =>
    client.invalidateQueries({ queryKey: ["notifications"] });
  const read = useMutation({
    mutationFn: notificationsService.read,
    onSuccess: refresh,
  });
  const archive = useMutation({
    mutationFn: notificationsService.archive,
    onSuccess: refresh,
  });
  return (
    <AppScreen scroll={false} contentStyle={styles.root}>
      <AppHeader title="Notificaciones" />
      {query.isLoading ? (
        <LoadingState />
      ) : query.isError ? (
        <ErrorState onRetry={() => void query.refetch()} />
      ) : !items.length ? (
        <EmptyState
          title="Todo al dia"
          message="Los cambios de valor, retiros, ofertas y lanzamientos apareceran aqui."
        />
      ) : (
        <FlashList
          data={items}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <Pressable
              disabled={item.status === "READ"}
              onPress={() => read.mutate(item.id)}
              style={styles.row}
            >
              <Card
                style={[
                  styles.item,
                  item.status === "UNREAD" && { borderColor: t.colors.primary },
                ]}
              >
                <View
                  style={[
                    styles.icon,
                    { backgroundColor: t.colors.primarySoft },
                  ]}
                >
                  <Ionicons
                    name="notifications-outline"
                    size={20}
                    color={t.colors.primary}
                  />
                </View>
                <View style={styles.flex}>
                  <AppText variant="label">{item.title}</AppText>
                  <AppText style={{ color: t.colors.muted }}>
                    {item.body}
                  </AppText>
                  <AppText variant="caption" style={{ color: t.colors.muted }}>
                    {new Date(item.createdAt).toLocaleString()}
                  </AppText>
                </View>
                {item.status === "UNREAD" ? (
                  <View
                    style={[styles.dot, { backgroundColor: t.colors.primary }]}
                  />
                ) : null}
                <Pressable
                  accessibilityLabel="Archivar notificacion"
                  hitSlop={10}
                  onPress={() => archive.mutate(item.id)}
                >
                  <Ionicons name="close" size={19} color={t.colors.muted} />
                </Pressable>
              </Card>
            </Pressable>
          )}
          contentContainerStyle={styles.list}
          onEndReached={() => {
            if (query.hasNextPage && !query.isFetchingNextPage)
              void query.fetchNextPage();
          }}
          onEndReachedThreshold={0.45}
          ListFooterComponent={
            query.isFetchingNextPage ? (
              <LoadingState label="Cargando mas..." />
            ) : null
          }
        />
      )}
    </AppScreen>
  );
}
const styles = StyleSheet.create({
  root: { paddingBottom: 0 },
  list: { paddingBottom: spacing.xl },
  row: { marginBottom: spacing.sm },
  item: { flexDirection: "row", gap: spacing.md, alignItems: "flex-start" },
  icon: {
    width: 42,
    height: 42,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  flex: { flex: 1, gap: 4 },
  dot: { width: 8, height: 8, borderRadius: 4, marginTop: 6 },
});
