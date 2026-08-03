import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Image, Platform, Pressable, StyleSheet, View } from "react-native";

import { AppButton } from "@/components/ui/AppButton";
import { AppScreen } from "@/components/ui/AppScreen";
import { AppText } from "@/components/ui/AppText";
import { radius, spacing } from "@/theme/tokens";
import { useAppTheme } from "@/theme/use-app-theme";
import { useSocialAuth } from "../hooks/useSocialAuth";

const appIcon = require("../../../../assets/images/icon.png");

export function WelcomeScreen() {
  const theme = useAppTheme();
  const auth = useSocialAuth();

  return (
    <AppScreen scroll={false} contentStyle={styles.content}>
      <View style={styles.brand}>
        <Image
          accessibilityLabel="Icono de Lewis Bricks"
          source={appIcon}
          style={styles.appIcon}
        />
        <View style={styles.copy}>
          <AppText variant="caption" style={{ color: theme.colors.primary }}>
            LEWIS BRICKS
          </AppText>
          <AppText style={styles.centeredText} variant="display">
            Tu coleccion, bien cuidada.
          </AppText>
          <AppText style={[styles.centeredText, { color: theme.colors.muted }]}>
            Explora, organiza y entiende el valor estimado de cada pieza de tu
            coleccion.
          </AppText>
        </View>
      </View>

      <View style={styles.actions}>
        <AppButton
          title="Iniciar sesion con correo"
          icon="mail-outline"
          onPress={() => router.push("/(auth)/login")}
        />
        <View style={styles.divider}>
          <View style={[styles.line, { backgroundColor: theme.colors.line }]} />
          <AppText variant="caption" style={{ color: theme.colors.muted }}>
            o continua con
          </AppText>
          <View style={[styles.line, { backgroundColor: theme.colors.line }]} />
        </View>
        <AppButton
          title="Google"
          icon="logo-google"
          onPress={() => void auth.google()}
          loading={auth.loading === "google"}
          disabled={!auth.googleReady}
          variant="secondary"
        />
        {Platform.OS === "ios" ? (
          <AppButton
            title="Apple"
            icon="logo-apple"
            onPress={() => void auth.apple()}
            loading={auth.loading === "apple"}
            variant="secondary"
          />
        ) : null}
      </View>

      <Pressable
        accessibilityLabel="Crear una cuenta"
        accessibilityRole="button"
        onPress={() => router.push("/(auth)/register")}
        style={styles.registerLink}
      >
        <AppText style={{ color: theme.colors.muted }}>
          No tienes cuenta?{" "}
          <AppText style={{ color: theme.colors.primary }}>
            Crear cuenta
          </AppText>
        </AppText>
        <Ionicons color={theme.colors.primary} name="arrow-forward" size={16} />
      </Pressable>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.xl,
    justifyContent: "center",
    paddingBottom: spacing.lg,
    paddingTop: spacing.xl,
  },
  brand: { alignItems: "center", gap: spacing.lg },
  appIcon: { borderRadius: radius.lg, height: 72, width: 72 },
  copy: { alignItems: "center", gap: spacing.sm },
  centeredText: { textAlign: "center" },
  actions: { gap: spacing.sm, marginTop: spacing.xl },
  divider: { alignItems: "center", flexDirection: "row", gap: spacing.sm },
  line: { flex: 1, height: StyleSheet.hairlineWidth },
  registerLink: {
    alignItems: "center",
    alignSelf: "center",
    flexDirection: "row",
    gap: spacing.xs,
    padding: spacing.sm,
  },
});
