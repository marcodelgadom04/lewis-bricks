import { router } from "expo-router";
import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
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
import { registerPassword } from "../services/auth-service";
import { SocialAuthOptions } from "../components/SocialAuthOptions";

export function RegisterScreen() {
  const theme = useAppTheme();
  const setSession = useAuthStore((state) => state.setSession);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    if (!email.trim() || !password) {
      Alert.alert(
        "Completa tus datos",
        "Escribe al menos tu correo y contrasena.",
      );
      return;
    }
    if (password.length < 12) {
      Alert.alert("Contrasena muy corta", "Usa al menos 12 caracteres.");
      return;
    }
    if (password !== confirmation) {
      Alert.alert(
        "Las contrasenas no coinciden",
        "Revisa la confirmacion de tu contrasena.",
      );
      return;
    }
    setSubmitting(true);
    try {
      await setSession(
        await registerPassword({
          firstName: firstName.trim() || undefined,
          lastName: lastName.trim() || undefined,
          email,
          password,
        }),
      );
      router.replace("/(tabs)");
    } catch (error) {
      Alert.alert(
        "No pudimos crear tu cuenta",
        error instanceof Error ? error.message : "Intenta de nuevo.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppScreen contentStyle={styles.content}>
      <AppHeader />
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.form}
      >
        <View style={styles.copy}>
          <AppText variant="title" style={styles.copyText}>
            Empieza tu coleccion
          </AppText>
          <AppText style={[styles.copyText, { color: theme.colors.muted }]}>
            Guarda tu inventario de forma privada y agrega Apple o Google cuando
            quieras.
          </AppText>
        </View>
        <SocialAuthOptions label="regístrate con" />
        <AppText variant="caption" style={[styles.emailLabel, { color: theme.colors.muted }]}>O crea tu cuenta con correo</AppText>
        <FormField
          label="Nombre"
          value={firstName}
          onChangeText={setFirstName}
          autoComplete="given-name"
          textContentType="givenName"
          placeholder="Tu nombre"
        />
        <FormField
          label="Apellido"
          value={lastName}
          onChangeText={setLastName}
          autoComplete="family-name"
          textContentType="familyName"
          placeholder="Tu apellido"
        />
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
          autoComplete="new-password"
          textContentType="newPassword"
          placeholder="Minimo 12 caracteres"
        />
        <FormField
          label="Confirmar contrasena"
          value={confirmation}
          onChangeText={setConfirmation}
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="new-password"
          textContentType="newPassword"
          placeholder="Escribe la contrasena de nuevo"
          onSubmitEditing={() => void submit()}
          returnKeyType="done"
        />
        <AppButton
          title="Crear cuenta"
          icon="person-add-outline"
          onPress={() => void submit()}
          loading={submitting}
        />
      </KeyboardAvoidingView>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.xl },
  form: { flex: 1, gap: spacing.md, justifyContent: "center" },
  copy: { alignItems: "center", gap: spacing.xs, marginBottom: spacing.sm },
  copyText: { textAlign: "center" },
  emailLabel: { textAlign: "center", marginTop: spacing.xs },
});
