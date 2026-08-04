import { router } from "expo-router";
import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from "react-native";

import { AppButton } from "@/components/ui/AppButton";
import { AppHeader } from "@/components/ui/AppHeader";
import { AppScreen } from "@/components/ui/AppScreen";
import { AppText } from "@/components/ui/AppText";
import { FormField } from "@/components/ui/FormField";
import { useAuthStore } from "@/stores/auth-store";
import { spacing } from "@/theme/tokens";
import { useAppTheme } from "@/theme/use-app-theme";
import { passwordLogin } from "../services/auth-service";
import { SocialAuthOptions } from "../components/SocialAuthOptions";

export function PasswordLoginScreen() {
  const theme = useAppTheme();
  const setSession = useAuthStore((state) => state.setSession);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    if (!email.trim() || !password) {
      Alert.alert("Completa tus datos", "Escribe tu correo y contrasena.");
      return;
    }
    setSubmitting(true);
    try {
      await setSession(await passwordLogin(email, password));
      router.replace("/(tabs)");
    } catch (error) {
      Alert.alert(
        "No pudimos iniciar sesion",
        error instanceof Error ? error.message : "Intenta de nuevo.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppScreen scroll={false} contentStyle={styles.content}>
      <AppHeader />
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.form}
      >
        <View style={styles.copy}>
          <AppText variant="title" style={styles.copyText}>
            Que gusto verte de nuevo
          </AppText>
          <AppText style={[styles.copyText, { color: theme.colors.muted }]}>
            Usa el correo y la contrasena de tu cuenta.
          </AppText>
        </View>
        <FormField
          label="Correo electronico"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          keyboardType="email-address"
          textContentType="emailAddress"
          placeholder="tu@correo.com"
        />
        <FormField
          label="Contrasena"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="password"
          textContentType="password"
          placeholder="Tu contrasena"
          onSubmitEditing={() => void submit()}
          returnKeyType="go"
        />
        <AppButton
          title="Iniciar sesion"
          icon="log-in-outline"
          onPress={() => void submit()}
          loading={submitting}
        />
        <SocialAuthOptions label="o inicia sesión con" />
        <View style={styles.footer}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Crear una cuenta"
            onPress={() => router.push("/(auth)/register")}
            style={styles.registerLink}
          >
            <AppText style={{ color: theme.colors.muted }}>
              No tienes una cuenta?{" "}
              <AppText style={{ color: theme.colors.primary }}>
                Crear cuenta
              </AppText>
            </AppText>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.xl },
  form: { flex: 1, gap: spacing.md, justifyContent: "center" },
  copy: { alignItems: "center", gap: spacing.xs, marginBottom: spacing.sm },
  copyText: { textAlign: "center" },
  footer: { paddingTop: spacing.md },
  registerLink: { alignSelf: "center", padding: spacing.sm },
});
