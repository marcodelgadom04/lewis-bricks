import { Ionicons } from "@expo/vector-icons";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Redirect } from "expo-router";
import { Alert, StyleSheet, View } from "react-native";

import { AppButton } from "@/components/ui/AppButton";
import { AppHeader } from "@/components/ui/AppHeader";
import { AppScreen } from "@/components/ui/AppScreen";
import { AppText } from "@/components/ui/AppText";
import { Card } from "@/components/ui/Card";
import { FormField } from "@/components/ui/FormField";
import { ErrorState, LoadingState } from "@/components/ui/StateView";
import { useAuthStore } from "@/stores/auth-store";
import { radius, spacing } from "@/theme/tokens";
import { useAppTheme } from "@/theme/use-app-theme";
import { useState } from "react";
import { adminService, type AdminUser } from "../services/admin-service";

export function AdminUsersScreen() {
  const session = useAuthStore((state) => state.session);
  const theme = useAppTheme();
  const [search, setSearch] = useState("");
  const client = useQueryClient();
  const users = useQuery({
    queryKey: ["admin", "users", search],
    queryFn: () => adminService.users(search),
  });
  const update = useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: Parameters<typeof adminService.updateAccess>[1];
    }) => adminService.updateAccess(id, data),
    onSuccess: () =>
      void client.invalidateQueries({ queryKey: ["admin", "users"] }),
    onError: (error: Error) =>
      Alert.alert("No pudimos actualizar", error.message),
  });

  if (session?.user.role !== "ADMIN")
    return <Redirect href="/(tabs)/profile" />;
  return (
    <AppScreen>
      <AppHeader title="Administrar usuarios" />
      <AppText style={[styles.intro, { color: theme.colors.muted }]}>
        Consulta accesos y suspende cuentas cuando sea necesario. Los cambios
        quedan auditados.
      </AppText>
      <FormField
        label="Buscar por nombre o correo"
        value={search}
        onChangeText={setSearch}
        autoCapitalize="none"
        autoCorrect={false}
        placeholder="Buscar usuario"
      />
      {users.isLoading ? <LoadingState label="Cargando usuarios..." /> : null}
      {users.isError ? (
        <ErrorState onRetry={() => void users.refetch()} />
      ) : null}
      <View style={styles.list}>
        {users.data?.items.map((user) => (
          <UserCard
            key={user.id}
            user={user}
            isCurrentUser={user.id === session.user.id}
            loading={update.isPending && update.variables?.id === user.id}
            onUpdate={(data) => update.mutate({ id: user.id, data })}
          />
        ))}
      </View>
      {users.data && !users.data.items.length ? (
        <AppText style={[styles.intro, { color: theme.colors.muted }]}>
          No encontramos usuarios con esa busqueda.
        </AppText>
      ) : null}
    </AppScreen>
  );
}

function UserCard({
  user,
  isCurrentUser,
  loading,
  onUpdate,
}: {
  user: AdminUser;
  isCurrentUser: boolean;
  loading: boolean;
  onUpdate: (data: Parameters<typeof adminService.updateAccess>[1]) => void;
}) {
  const theme = useAppTheme();
  const name =
    user.displayName ??
    (`${user.firstName ?? ""} ${user.lastName ?? ""}`.trim() || user.email);
  const isSuspended = user.status === "SUSPENDED";
  const providers =
    user.identities
      .map((identity) =>
        identity.provider === "PASSWORD" ? "Correo" : identity.provider,
      )
      .join(" + ") || "Sin proveedor";
  const changeStatus = () =>
    Alert.alert(
      isSuspended ? "Reactivar cuenta" : "Suspender cuenta",
      isSuspended
        ? `Permitiras que ${user.email} vuelva a entrar.`
        : `Se cerraran las sesiones activas de ${user.email}.`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: isSuspended ? "Reactivar" : "Suspender",
          style: isSuspended ? "default" : "destructive",
          onPress: () =>
            onUpdate({ status: isSuspended ? "ACTIVE" : "SUSPENDED" }),
        },
      ],
    );
  const changeRole = () =>
    Alert.alert(
      user.role === "ADMIN"
        ? "Quitar administracion"
        : "Convertir en administrador",
      user.role === "ADMIN"
        ? `${user.email} dejara de administrar usuarios y configuraciones protegidas.`
        : `${user.email} podra administrar usuarios y configuraciones protegidas.`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Confirmar",
          onPress: () =>
            onUpdate({ role: user.role === "ADMIN" ? "USER" : "ADMIN" }),
        },
      ],
    );
  return (
    <Card style={styles.card}>
      <View style={styles.cardTop}>
        <View
          style={[styles.avatar, { backgroundColor: theme.colors.primarySoft }]}
        >
          <Ionicons
            name="person-outline"
            size={21}
            color={theme.colors.primary}
          />
        </View>
        <View style={styles.flex}>
          <AppText variant="label">{name}</AppText>
          <AppText variant="caption" style={{ color: theme.colors.muted }}>
            {user.email}
          </AppText>
          <AppText variant="caption" style={{ color: theme.colors.muted }}>
            {providers}
          </AppText>
        </View>
        <View
          style={[
            styles.badge,
            {
              backgroundColor: isSuspended
                ? "#FFE4E1"
                : theme.colors.primarySoft,
            },
          ]}
        >
          <AppText
            variant="caption"
            style={{
              color: isSuspended ? theme.colors.danger : theme.colors.primary,
            }}
          >
            {isSuspended
              ? "Suspendida"
              : user.role === "ADMIN"
                ? "Admin"
                : "Activa"}
          </AppText>
        </View>
      </View>
      {isCurrentUser ? (
        <AppText variant="caption" style={{ color: theme.colors.muted }}>
          Esta es tu cuenta actual.
        </AppText>
      ) : (
        <View style={styles.actions}>
          <AppButton
            title={isSuspended ? "Reactivar" : "Suspender"}
            variant={isSuspended ? "secondary" : "ghost"}
            onPress={changeStatus}
            loading={loading}
          />
          <AppButton
            title={user.role === "ADMIN" ? "Quitar admin" : "Hacer admin"}
            variant="ghost"
            onPress={changeRole}
            disabled={loading}
          />
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  intro: { marginBottom: spacing.md },
  list: { gap: spacing.sm, marginTop: spacing.lg },
  card: { gap: spacing.sm },
  cardTop: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  flex: { flex: 1, gap: 2 },
  badge: {
    borderRadius: 999,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
  },
  actions: { flexDirection: "row", gap: spacing.sm },
});
