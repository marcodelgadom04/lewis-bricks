import { Ionicons } from "@expo/vector-icons";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import { useState } from "react";
import { Alert, Image, Pressable, StyleSheet, Switch, View } from "react-native";

import { AppButton } from "@/components/ui/AppButton";
import { AppScreen } from "@/components/ui/AppScreen";
import { AppText } from "@/components/ui/AppText";
import { Card } from "@/components/ui/Card";
import { ErrorState, LoadingState } from "@/components/ui/StateView";
import { inventoryService } from "@/features/inventory/services/inventory-service";
import { useAuthStore } from "@/stores/auth-store";
import { radius, spacing } from "@/theme/tokens";
import { useAppTheme } from "@/theme/use-app-theme";
import { profileService } from "../services/profile-service";

const currencies = ["MXN", "USD", "EUR"];
const languages = [["es-MX", "Español"], ["en", "English"]] as const;
const themes = [["SYSTEM", "Sistema"], ["LIGHT", "Claro"], ["DARK", "Oscuro"]] as const;

export function ProfileScreen() {
  const theme = useAppTheme();
  const session = useAuthStore((state) => state.session);
  const setSession = useAuthStore((state) => state.setSession);
  const updateStoredUser = useAuthStore((state) => state.updateUser);
  const client = useQueryClient();
  const [loggingOut, setLoggingOut] = useState(false);
  const profileQuery = useQuery({ queryKey: ["profile"], queryFn: profileService.get });
  const summaryQuery = useQuery({ queryKey: ["inventory", "summary"], queryFn: inventoryService.summary });
  const update = useMutation({
    mutationFn: profileService.update,
    onSuccess: async (user) => {
      if (session) await updateStoredUser({ ...session.user, ...user });
      await client.invalidateQueries({ queryKey: ["profile"] });
      await client.invalidateQueries({ queryKey: ["home", "community"] });
    },
    onError: (error: Error) => Alert.alert("No pudimos actualizar", error.message),
  });

  const logout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await profileService.logout();
    } finally {
      await client.cancelQueries();
      client.clear();
      await setSession(null);
      router.replace("/(auth)/welcome");
      setLoggingOut(false);
    }
  };
  const remove = () => Alert.alert(
    "Eliminar cuenta definitivamente",
    "Se eliminarán tu perfil, inventario, favoritos, sesiones y todos los datos relacionados. Esta acción no se puede deshacer.",
    [
      { text: "Cancelar", style: "cancel" },
      { text: "Eliminar", style: "destructive", onPress: () => void profileService.removeAccount().then(async () => { await client.cancelQueries(); client.clear(); await setSession(null); router.replace("/(auth)/welcome"); }).catch((error: Error) => Alert.alert("No pudimos eliminar", error.message)) },
    ],
  );

  if (profileQuery.isLoading) return <AppScreen><LoadingState label="Cargando perfil..." /></AppScreen>;
  if (profileQuery.isError || !profileQuery.data) return <AppScreen><ErrorState onRetry={() => void profileQuery.refetch()} /></AppScreen>;

  const profile = profileQuery.data;
  const displayName = profile.displayName ?? (`${profile.firstName ?? ""} ${profile.lastName ?? ""}`.trim() || "Coleccionista");
  const access = profile.identities.map((identity) => identity.provider === "GOOGLE" ? "Google" : identity.provider === "APPLE" ? "Apple" : "Correo").join(" + ");

  return (
    <AppScreen>
      <View style={styles.heading}><AppText variant="subtitle">Mi perfil</AppText><Pressable accessibilityRole="button" accessibilityLabel="Abrir sesiones" onPress={() => router.push("/sessions")} style={[styles.headingButton, { backgroundColor: theme.colors.surface, borderColor: theme.colors.line }]}><Ionicons name="settings-outline" size={20} color={theme.colors.text} /></Pressable></View>

      <View style={styles.identity}>
        {profile.avatarUrl ? <Image source={{ uri: profile.avatarUrl }} style={styles.avatar} /> : <View style={[styles.avatar, { backgroundColor: theme.colors.primary }]}><Ionicons name="person" size={32} color={theme.colors.onPrimary} /></View>}
        <AppText variant="title" style={styles.center}>{displayName}</AppText>
        <AppText style={[styles.center, { color: theme.colors.muted }]}>{profile.email}</AppText>
        <View style={[styles.provider, { backgroundColor: theme.colors.primarySoft }]}><Ionicons name="shield-checkmark-outline" size={15} color={theme.colors.primary} /><AppText variant="caption" style={{ color: theme.colors.primary }}>Acceso con {access || "cuenta"}</AppText></View>
      </View>

      <View style={styles.metrics}>
        <Metric value={summaryQuery.data?.uniqueProducts ?? 0} label="Piezas" />
        <Metric value={summaryQuery.data?.totalUnits ?? profile._count?.inventoryUnits ?? 0} label="Unidades" />
        <Metric value={summaryQuery.data?.retiredProducts ?? 0} label="Retirados" />
      </View>

      <SectionTitle title="Cuenta" />
      <Card style={styles.groupCard}>
        <InfoRow icon="person-outline" label="Nombre" value={displayName} />
        <InfoRow icon="mail-outline" label="Correo" value={profile.email} />
        <InfoRow icon="calendar-outline" label="Coleccionista desde" value={profile.createdAt ? new Date(profile.createdAt).getFullYear().toString() : "-"} last />
      </Card>

      <SectionTitle title="Comunidad" />
      <Card style={styles.groupCard}>
        <View style={styles.settingRow}>
          <View style={[styles.rowIcon, { backgroundColor: theme.colors.primarySoft }]}><Ionicons name="people-outline" size={20} color={theme.colors.primary} /></View>
          <View style={styles.rowCopy}><AppText variant="label">Mostrar mi colección</AppText><AppText variant="caption" style={{ color: theme.colors.muted }}>Comparte piezas y cantidades; tus precios nunca se muestran.</AppText></View>
          <View style={styles.switchSlot}><Switch accessibilityLabel="Mostrar mi colección en comunidad" value={profile.isCollectionPublic} disabled={update.isPending} onValueChange={(isCollectionPublic) => update.mutate({ isCollectionPublic })} trackColor={{ false: theme.colors.line, true: theme.colors.primarySoft }} thumbColor={profile.isCollectionPublic ? theme.colors.primary : theme.colors.muted} /></View>
        </View>
      </Card>

      <SectionTitle title="Preferencias" />
      <Card style={styles.groupCard}>
        <Selector label="Moneda" values={currencies.map((value) => [value, value] as const)} active={profile.preferredCurrency} onSelect={(preferredCurrency) => update.mutate({ preferredCurrency })} />
        <Selector label="Idioma" values={languages} active={profile.preferredLanguage} onSelect={(preferredLanguage) => update.mutate({ preferredLanguage })} />
        <Selector label="Apariencia" values={themes} active={profile.theme} onSelect={(value) => update.mutate({ theme: value as "SYSTEM" | "LIGHT" | "DARK" })} last />
      </Card>

      <SectionTitle title="Avisos y seguridad" />
      <Card style={styles.groupCard}>
        <View style={[styles.settingRow, styles.divider, { borderColor: theme.colors.line }]}>
          <View style={[styles.rowIcon, { backgroundColor: "#FFF4B0" }]}><Ionicons name="notifications-outline" size={20} color={theme.colors.text} /></View>
          <View style={styles.rowCopy}><AppText variant="label">Alertas de la colección</AppText><AppText variant="caption" style={{ color: theme.colors.muted }}>Cambios de valor y piezas retiradas.</AppText></View>
          <View style={styles.switchSlot}><Switch accessibilityLabel="Activar alertas de la colección" value={profile.notificationsEnabled} disabled={update.isPending} onValueChange={(notificationsEnabled) => update.mutate({ notificationsEnabled })} trackColor={{ false: theme.colors.line, true: theme.colors.primarySoft }} thumbColor={profile.notificationsEnabled ? theme.colors.primary : theme.colors.muted} /></View>
        </View>
        <ActionRow icon="phone-portrait-outline" label="Sesiones activas" onPress={() => router.push("/sessions")} />
        {session?.user.role === "ADMIN" ? <ActionRow icon="people-outline" label="Administrar usuarios" onPress={() => router.push("/admin/users")} /> : null}
        <ActionRow icon="trash-outline" label="Eliminar mi cuenta" onPress={remove} destructive last />
      </Card>

      <View style={styles.actions}><AppButton title="Cerrar sesión" variant="secondary" icon="log-out-outline" loading={loggingOut} onPress={() => void logout()} /></View>
    </AppScreen>
  );
}

function SectionTitle({ title }: { title: string }) { return <AppText variant="label" style={styles.sectionTitle}>{title}</AppText>; }
function Metric({ value, label }: { value: number; label: string }) { const theme = useAppTheme(); return <View style={[styles.metric, { backgroundColor: theme.colors.surface, borderColor: theme.colors.line }]}><AppText variant="subtitle">{value}</AppText><AppText variant="caption" style={{ color: theme.colors.muted }}>{label}</AppText></View>; }
function InfoRow({ icon, label, value, last }: { icon: keyof typeof Ionicons.glyphMap; label: string; value: string; last?: boolean }) { const theme = useAppTheme(); return <View style={[styles.infoRow, !last && styles.divider, !last && { borderColor: theme.colors.line }]}><Ionicons name={icon} size={20} color={theme.colors.primary} /><View style={styles.rowCopy}><AppText variant="caption" style={{ color: theme.colors.muted }}>{label}</AppText><AppText variant="label" numberOfLines={1}>{value}</AppText></View></View>; }
function ActionRow({ icon, label, onPress, last, destructive }: { icon: keyof typeof Ionicons.glyphMap; label: string; onPress: () => void; last?: boolean; destructive?: boolean }) { const theme = useAppTheme(); const color = destructive ? theme.colors.danger : theme.colors.primary; return <Pressable accessibilityRole="button" onPress={onPress} style={[styles.actionRow, !last && styles.divider, !last && { borderColor: theme.colors.line }]}><View style={[styles.rowIcon, { backgroundColor: destructive ? '#FFE4E4' : theme.colors.primarySoft }]}><Ionicons name={icon} size={19} color={color} /></View><View style={styles.actionCopy}><AppText variant="label" style={destructive ? { color } : undefined}>{label}</AppText></View><Ionicons name="chevron-forward" size={18} color={destructive ? color : theme.colors.muted} /></Pressable>; }
function Selector({ label, values, active, onSelect, last }: { label: string; values: readonly (readonly [string, string])[]; active: string; onSelect: (value: string) => void; last?: boolean }) { const theme = useAppTheme(); return <View style={[styles.selector, !last && styles.divider, !last && { borderColor: theme.colors.line }]}><AppText variant="label">{label}</AppText><View style={styles.choiceRow}>{values.map(([value, title]) => <Pressable key={value} accessibilityRole="button" accessibilityState={{ selected: active === value }} onPress={() => onSelect(value)} style={[styles.choice, { backgroundColor: active === value ? theme.colors.primarySoft : theme.colors.background, borderColor: active === value ? theme.colors.primary : theme.colors.line }]}><AppText variant="caption" style={{ color: active === value ? theme.colors.primary : theme.colors.muted }}>{title}</AppText></Pressable>)}</View></View>; }

const styles = StyleSheet.create({
  heading: { paddingTop: spacing.md, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  headingButton: { width: 42, height: 42, borderRadius: radius.pill, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  identity: { alignItems: "center", gap: 5, marginTop: spacing.md },
  avatar: { width: 88, height: 88, borderRadius: radius.pill, alignItems: "center", justifyContent: "center", marginBottom: 4 },
  center: { textAlign: "center" },
  provider: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: spacing.sm, paddingVertical: 5, borderRadius: radius.pill, marginTop: 3 },
  metrics: { flexDirection: "row", gap: spacing.sm, marginTop: spacing.lg },
  metric: { flex: 1, minHeight: 72, borderWidth: 1, borderRadius: radius.lg, alignItems: "center", justifyContent: "center", gap: 2 },
  sectionTitle: { marginTop: spacing.lg, marginBottom: spacing.sm },
  groupCard: { paddingVertical: 2, paddingHorizontal: spacing.md },
  infoRow: { minHeight: 65, flexDirection: "row", alignItems: "center", gap: spacing.sm },
  settingRow: { minHeight: 86, paddingVertical: spacing.sm, flexDirection: "row", alignItems: "center", gap: spacing.sm },
  actionRow: { minHeight: 62, flexDirection: "row", alignItems: "center", gap: spacing.sm },
  divider: { borderBottomWidth: StyleSheet.hairlineWidth },
  rowIcon: { width: 38, height: 38, borderRadius: radius.sm, alignItems: "center", justifyContent: "center" },
  rowCopy: { flex: 1, minWidth: 0, gap: 2 },
  switchSlot: { minWidth: 51, minHeight: 32, alignItems: "flex-end", justifyContent: "center" },
  actionCopy: { flex: 1, minWidth: 0 },
  selector: { paddingVertical: spacing.sm, gap: spacing.sm },
  choiceRow: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  choice: { minHeight: 34, borderWidth: 1, borderRadius: radius.pill, paddingHorizontal: 10, alignItems: "center", justifyContent: "center" },
  actions: { gap: spacing.sm, marginTop: spacing.lg },
});
