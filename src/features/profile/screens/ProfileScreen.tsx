import { Ionicons } from "@expo/vector-icons";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import {
  Alert,
  Image,
  Pressable,
  StyleSheet,
  Switch,
  View,
} from "react-native";

import { AppButton } from "@/components/ui/AppButton";
import { AppScreen } from "@/components/ui/AppScreen";
import { AppText } from "@/components/ui/AppText";
import { Card } from "@/components/ui/Card";
import { ErrorState, LoadingState } from "@/components/ui/StateView";
import { useAuthStore } from "@/stores/auth-store";
import { radius, spacing } from "@/theme/tokens";
import { useAppTheme } from "@/theme/use-app-theme";
import { profileService } from "../services/profile-service";
import { inventoryService } from "@/features/inventory/services/inventory-service";

const currencies = ["MXN", "USD", "EUR"];
const languages = [
  ["es-MX", "Espanol"],
  ["en", "English"],
] as const;
const themes = [
  ["SYSTEM", "Sistema"],
  ["LIGHT", "Claro"],
  ["DARK", "Oscuro"],
] as const;
const valuationSources = [
  ["BRICKECONOMY", "BrickEconomy"],
  ["BRICKLINK", "BrickLink"],
] as const;

export function ProfileScreen() {
  const theme = useAppTheme();
  const session = useAuthStore((state) => state.session);
  const setSession = useAuthStore((state) => state.setSession);
  const updateStoredUser = useAuthStore((state) => state.updateUser);
  const client = useQueryClient();
  const query = useQuery({
    queryKey: ["profile"],
    queryFn: profileService.get,
  });
  const summary = useQuery({
    queryKey: ["inventory", "summary"],
    queryFn: inventoryService.summary,
  });
  const update = useMutation({
    mutationFn: profileService.update,
    onSuccess: async (user) => {
      await updateStoredUser({ ...session!.user, ...user });
      await client.invalidateQueries({ queryKey: ["profile"] });
    },
    onError: (error: Error) =>
      Alert.alert("No pudimos actualizar", error.message),
  });

  const logout = async () => {
    try {
      await profileService.logout();
    } finally {
      await setSession(null);
    }
  };
  const remove = () =>
    Alert.alert(
      "Eliminar cuenta definitivamente",
      "Se eliminaran tu perfil, inventario, favoritos, sesiones y todos los datos relacionados. Esta accion no se puede deshacer.",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: () =>
            void profileService
              .removeAccount()
              .then(() => setSession(null))
              .catch((error: Error) =>
                Alert.alert("No pudimos eliminar", error.message),
              ),
        },
      ],
    );

  if (query.isLoading)
    return (
      <AppScreen>
        <LoadingState label="Cargando perfil..." />
      </AppScreen>
    );
  if (query.isError || !query.data)
    return (
      <AppScreen>
        <ErrorState onRetry={() => void query.refetch()} />
      </AppScreen>
    );
  const profile = query.data;

  return (
    <AppScreen>
      <View style={styles.titleRow}>
        <AppText variant="title">Perfil</AppText>
        <Ionicons
          name="settings-outline"
          size={23}
          color={theme.colors.muted}
        />
      </View>
      <Card style={styles.identity}>
        {profile.avatarUrl ? (
          <Image source={{ uri: profile.avatarUrl }} style={styles.avatar} />
        ) : (
          <View
            style={[
              styles.avatar,
              styles.fallback,
              { backgroundColor: theme.colors.primarySoft },
            ]}
          >
            <Ionicons name="person" size={28} color={theme.colors.primary} />
          </View>
        )}
        <View style={styles.flex}>
          <AppText variant="subtitle">
            {profile.displayName ??
              `${profile.firstName ?? ""} ${profile.lastName ?? ""}`.trim()}
          </AppText>
          <AppText style={{ color: theme.colors.muted }}>
            {profile.email}
          </AppText>
          <AppText variant="caption" style={{ color: theme.colors.muted }}>
            {profile.identities
              .map((identity) =>
                identity.provider === "GOOGLE"
                  ? "Google"
                  : identity.provider === "APPLE"
                    ? "Apple"
                    : "Correo y contrasena",
              )
              .join(" + ")}
          </AppText>
        </View>
      </Card>
      <Card style={styles.metricGrid}>
        <Metric label="Sets" value={summary.data?.totalSets ?? 0} />
        <Metric
          label="Minifiguras"
          value={summary.data?.totalMinifigures ?? 0}
        />
        <Metric
          label="Unidades"
          value={
            summary.data?.totalUnits ?? profile._count?.inventoryUnits ?? 0
          }
        />
        <Metric
          label="Invertido"
          value={
            summary.data
              ? money(summary.data.totalInvested, summary.data.currency)
              : "-"
          }
        />
        <Metric
          label="Valor estimado"
          value={
            summary.data
              ? money(summary.data.estimatedCurrentValue, summary.data.currency)
              : "-"
          }
        />
        <Metric
          label="Desde"
          value={
            profile.createdAt ? new Date(profile.createdAt).getFullYear() : "-"
          }
        />
      </Card>

      <SettingSection title="Moneda preferida">
        {currencies.map((currency) => (
          <Choice
            key={currency}
            active={profile.preferredCurrency === currency}
            label={currency}
            onPress={() => update.mutate({ preferredCurrency: currency })}
          />
        ))}
      </SettingSection>
      <SettingSection title="Idioma">
        {languages.map(([value, label]) => (
          <Choice
            key={value}
            active={profile.preferredLanguage === value}
            label={label}
            onPress={() => update.mutate({ preferredLanguage: value })}
          />
        ))}
      </SettingSection>
      <SettingSection title="Apariencia">
        {themes.map(([value, label]) => (
          <Choice
            key={value}
            active={profile.theme === value}
            label={label}
            onPress={() => update.mutate({ theme: value })}
          />
        ))}
      </SettingSection>
      <SettingSection title="Fuentes de precio">
        {valuationSources.map(([value, label]) => {
          const active = profile.preferredValuationSources.includes(value);
          return (
            <Choice
              key={value}
              active={active}
              label={label}
              onPress={() => {
                const next = active
                  ? profile.preferredValuationSources.filter(
                      (source) => source !== value,
                    )
                  : [...profile.preferredValuationSources, value];
                if (next.length)
                  update.mutate({ preferredValuationSources: next });
              }}
            />
          );
        })}
        <AppText variant="caption" style={{ color: theme.colors.muted }}>
          Las valuaciones dependen de disponibilidad, credenciales y cobertura
          de cada proveedor.
        </AppText>
      </SettingSection>
      <Card style={styles.notificationSetting}>
        <View style={styles.flex}>
          <AppText variant="label">Alertas de la coleccion</AppText>
          <AppText variant="caption" style={{ color: theme.colors.muted }}>
            Cambios de valor, ofertas, retiros y proximos lanzamientos.
          </AppText>
        </View>
        <Switch
          accessibilityLabel="Activar alertas de la coleccion"
          value={profile.notificationsEnabled}
          onValueChange={(notificationsEnabled) =>
            update.mutate({ notificationsEnabled })
          }
          trackColor={{
            false: theme.colors.line,
            true: theme.colors.primarySoft,
          }}
          thumbColor={
            profile.notificationsEnabled
              ? theme.colors.primary
              : theme.colors.muted
          }
        />
      </Card>

      <View style={styles.menu}>
        <MenuRow
          icon="notifications-outline"
          label="Notificaciones"
          onPress={() => router.push("/notifications")}
        />
        <MenuRow
          icon="phone-portrait-outline"
          label="Sesiones activas"
          onPress={() => router.push("/sessions")}
        />
        {session?.user.role === "ADMIN" ? (
          <MenuRow
            icon="people-outline"
            label="Administrar usuarios"
            onPress={() => router.push("/admin/users")}
          />
        ) : null}
      </View>
      <AppButton
        title="Cerrar sesion"
        variant="secondary"
        icon="log-out-outline"
        onPress={() => void logout()}
      />
      <AppButton
        title="Eliminar mi cuenta"
        variant="ghost"
        icon="trash-outline"
        onPress={remove}
      />
    </AppScreen>
  );
}

function Metric({ label, value }: { label: string; value: string | number }) {
  const t = useAppTheme();
  return (
    <View style={styles.metric}>
      <AppText variant="subtitle">{value}</AppText>
      <AppText variant="caption" style={{ color: t.colors.muted }}>
        {label}
      </AppText>
    </View>
  );
}
function money(value: number, currency: string) {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(value);
}
function SettingSection({
  title,
  children,
}: React.PropsWithChildren<{ title: string }>) {
  return (
    <View style={styles.section}>
      <AppText variant="label">{title}</AppText>
      <View style={styles.choices}>{children}</View>
    </View>
  );
}
function Choice({
  active,
  label,
  onPress,
}: {
  active: boolean;
  label: string;
  onPress: () => void;
}) {
  const t = useAppTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={[
        styles.choice,
        {
          borderColor: active ? t.colors.primary : t.colors.line,
          backgroundColor: active ? t.colors.primarySoft : t.colors.surface,
        },
      ]}
    >
      <AppText
        variant="caption"
        style={{ color: active ? t.colors.primary : t.colors.text }}
      >
        {label}
      </AppText>
      {active ? (
        <Ionicons name="checkmark" size={16} color={t.colors.primary} />
      ) : null}
    </Pressable>
  );
}
function MenuRow({
  icon,
  label,
  caption,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  caption?: string;
  onPress?: () => void;
}) {
  const t = useAppTheme();
  return (
    <Pressable
      disabled={!onPress}
      onPress={onPress}
      style={[styles.menuRow, { borderColor: t.colors.line }]}
    >
      <Ionicons name={icon} size={21} color={t.colors.primary} />
      <View style={styles.flex}>
        <AppText variant="label">{label}</AppText>
        {caption ? (
          <AppText variant="caption" style={{ color: t.colors.muted }}>
            {caption}
          </AppText>
        ) : null}
      </View>
      {onPress ? (
        <Ionicons name="chevron-forward" size={18} color={t.colors.muted} />
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  titleRow: {
    paddingTop: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  identity: {
    marginTop: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  avatar: { width: 64, height: 64, borderRadius: 32 },
  fallback: { alignItems: "center", justifyContent: "center" },
  flex: { flex: 1, gap: 2 },
  metricGrid: {
    marginTop: spacing.md,
    flexDirection: "row",
    flexWrap: "wrap",
    rowGap: spacing.md,
  },
  metric: { width: "33.333%", alignItems: "center", gap: 2 },
  section: { marginTop: spacing.lg, gap: spacing.sm },
  choices: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  choice: {
    minHeight: 44,
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: 15,
    flexDirection: "row",
    gap: 6,
    alignItems: "center",
  },
  notificationSetting: {
    marginTop: spacing.lg,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  menu: { marginVertical: spacing.lg },
  menuRow: {
    minHeight: 62,
    borderBottomWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
});
