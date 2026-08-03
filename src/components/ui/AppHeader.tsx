import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import { AppText } from "./AppText";
import { radius } from "@/theme/tokens";
import { useAppTheme } from "@/theme/use-app-theme";

export function AppHeader({
  title,
  action,
}: {
  title?: string;
  action?: React.ReactNode;
}) {
  const t = useAppTheme();
  return (
    <View style={styles.row}>
      <Pressable
        accessibilityLabel="Regresar"
        onPress={() => router.back()}
        style={[
          styles.icon,
          { borderColor: t.colors.line, backgroundColor: t.colors.surface },
        ]}
      >
        <Ionicons name="arrow-back" size={21} color={t.colors.text} />
      </Pressable>
      {title ? (
        <AppText variant="subtitle" style={styles.title} numberOfLines={1}>
          {title}
        </AppText>
      ) : (
        <View style={styles.title} />
      )}
      {action ?? <View style={styles.placeholder} />}
    </View>
  );
}
const styles = StyleSheet.create({
  row: { height: 62, flexDirection: "row", alignItems: "center", gap: 12 },
  icon: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { flex: 1 },
  placeholder: { width: 44 },
});
