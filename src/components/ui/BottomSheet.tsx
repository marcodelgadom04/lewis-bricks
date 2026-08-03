import type { PropsWithChildren, ReactNode } from "react";
import { Modal, Pressable, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { radius, spacing } from "@/theme/tokens";
import { useAppTheme } from "@/theme/use-app-theme";
import { AppText } from "./AppText";

type Props = PropsWithChildren<{
  visible: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  trailing?: ReactNode;
}>;

export function BottomSheet({
  visible,
  onClose,
  title,
  subtitle,
  trailing,
  children,
}: Props) {
  const theme = useAppTheme();

  return (
    <Modal
      transparent
      animationType="slide"
      visible={visible}
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={styles.overlay}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Cerrar"
          style={StyleSheet.absoluteFill}
          onPress={onClose}
        />
        <SafeAreaView edges={["bottom"]} pointerEvents="box-none">
          <View
            style={[
              styles.sheet,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.line,
              },
            ]}
          >
            <View style={[styles.handle, { backgroundColor: theme.colors.line }]} />
            <View style={styles.header}>
              <View style={styles.copy}>
                <AppText variant="subtitle">{title}</AppText>
                {subtitle ? (
                  <AppText variant="caption" style={{ color: theme.colors.muted }}>
                    {subtitle}
                  </AppText>
                ) : null}
              </View>
              {trailing}
            </View>
            {children}
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(8, 16, 34, 0.42)" },
  sheet: {
    borderTopWidth: 1,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
    gap: spacing.md,
  },
  handle: { width: 38, height: 4, borderRadius: radius.pill, alignSelf: "center", marginTop: spacing.sm },
  header: { flexDirection: "row", alignItems: "flex-start", gap: spacing.sm },
  copy: { flex: 1, gap: 3 },
});
