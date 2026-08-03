import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type TextInputProps,
} from "react-native";
import { AppText } from "./AppText";
import { radius, spacing } from "@/theme/tokens";
import { useAppTheme } from "@/theme/use-app-theme";

export function FormField({
  label,
  error,
  multiline,
  secureTextEntry,
  ...props
}: TextInputProps & { label: string; error?: string }) {
  const t = useAppTheme();
  const [passwordVisible, setPasswordVisible] = useState(false);
  const canRevealPassword = Boolean(secureTextEntry);
  return (
    <View style={styles.group}>
      <AppText variant="label">{label}</AppText>
      <View style={styles.field}>
        <TextInput
          {...props}
          multiline={multiline}
          secureTextEntry={canRevealPassword && !passwordVisible}
          placeholderTextColor={t.colors.muted}
          style={[
            styles.input,
            multiline && styles.multiline,
            canRevealPassword && styles.passwordInput,
            {
              color: t.colors.text,
              backgroundColor: t.colors.surface,
              borderColor: error ? t.colors.danger : t.colors.line,
            },
          ]}
        />
        {canRevealPassword ? (
          <Pressable
            accessibilityLabel={
              passwordVisible ? "Ocultar contrasena" : "Mostrar contrasena"
            }
            accessibilityRole="button"
            hitSlop={10}
            onPress={() => setPasswordVisible((visible) => !visible)}
            style={styles.visibilityButton}
          >
            <Ionicons
              name={passwordVisible ? "eye-off-outline" : "eye-outline"}
              size={21}
              color={t.colors.muted}
            />
          </Pressable>
        ) : null}
      </View>
      <>
        {error ? (
          <AppText variant="caption" style={{ color: t.colors.danger }}>
            {error}
          </AppText>
        ) : null}
      </>
    </View>
  );
}
const styles = StyleSheet.create({
  group: { gap: spacing.xs },
  field: { position: "relative" },
  input: {
    minHeight: 52,
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: 18,
    fontSize: 15,
  },
  passwordInput: { paddingRight: 54 },
  multiline: { minHeight: 108, paddingTop: 14, textAlignVertical: "top" },
  visibilityButton: {
    position: "absolute",
    right: 16,
    top: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
  },
});
