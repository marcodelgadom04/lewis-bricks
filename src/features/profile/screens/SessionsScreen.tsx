import { Ionicons } from "@expo/vector-icons";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Alert, StyleSheet, View } from "react-native";
import { AppButton } from "@/components/ui/AppButton";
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
import { profileService } from "../services/profile-service";

export function SessionsScreen() {
  const t = useAppTheme();
  const client = useQueryClient();
  const query = useQuery({
    queryKey: ["sessions"],
    queryFn: profileService.sessions,
  });
  const revoke = useMutation({
    mutationFn: profileService.revokeSession,
    onSuccess: () => client.invalidateQueries({ queryKey: ["sessions"] }),
    onError: (e: Error) =>
      Alert.alert("No pudimos cerrar la sesion", e.message),
  });
  return (
    <AppScreen>
      <AppHeader title="Sesiones activas" />
      {query.isLoading ? (
        <LoadingState />
      ) : query.isError ? (
        <ErrorState onRetry={() => void query.refetch()} />
      ) : !query.data?.length ? (
        <EmptyState
          title="Sin sesiones activas"
          message="No encontramos sesiones vigentes."
        />
      ) : (
        <View style={styles.list}>
          {query.data.map((session) => (
            <Card key={session.id} style={styles.session}>
              <View
                style={[styles.icon, { backgroundColor: t.colors.primarySoft }]}
              >
                <Ionicons
                  name={
                    session.platform?.toLowerCase().includes("ios")
                      ? "logo-apple"
                      : "phone-portrait-outline"
                  }
                  size={22}
                  color={t.colors.primary}
                />
              </View>
              <View style={styles.flex}>
                <AppText variant="label">
                  {session.deviceName ?? session.platform ?? "Dispositivo"}
                </AppText>
                <AppText variant="caption" style={{ color: t.colors.muted }}>
                  Ultimo uso: {new Date(session.lastUsedAt).toLocaleString()}
                </AppText>
              </View>
              <AppButton
                title="Cerrar"
                variant="ghost"
                onPress={() => revoke.mutate(session.id)}
                loading={revoke.isPending && revoke.variables === session.id}
              />
            </Card>
          ))}
        </View>
      )}
    </AppScreen>
  );
}
const styles = StyleSheet.create({
  list: { gap: spacing.sm },
  session: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  icon: {
    width: 42,
    height: 42,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  flex: { flex: 1, gap: 3 },
});
