import { Platform, StyleSheet, View } from "react-native";

import { AppButton } from "@/components/ui/AppButton";
import { AppText } from "@/components/ui/AppText";
import { spacing } from "@/theme/tokens";
import { useAppTheme } from "@/theme/use-app-theme";
import { useSocialAuth } from "../hooks/useSocialAuth";

export function SocialAuthOptions({
  label = "o continúa con",
}: {
  label?: string;
}) {
  const theme = useAppTheme();
  const auth = useSocialAuth();

  return (
    <View style={styles.container}>
      <View style={styles.divider}>
        <View style={[styles.line, { backgroundColor: theme.colors.line }]} />
        <AppText variant="caption" style={{ color: theme.colors.muted }}>
          {label}
        </AppText>
        <View style={[styles.line, { backgroundColor: theme.colors.line }]} />
      </View>
      <AppButton
        title="Continuar con Google"
        icon="logo-google"
        onPress={() => void auth.google()}
        loading={auth.loading === "google"}
        disabled={!auth.googleReady}
        variant="secondary"
      />
      {Platform.OS === "ios" ? (
        <AppButton
          title="Continuar con Apple"
          icon="logo-apple"
          onPress={() => void auth.apple()}
          loading={auth.loading === "apple"}
          variant="secondary"
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.sm },
  divider: { alignItems: "center", flexDirection: "row", gap: spacing.sm },
  line: { flex: 1, height: StyleSheet.hairlineWidth },
});
