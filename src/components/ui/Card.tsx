import type { PropsWithChildren } from "react";
import { Platform, StyleSheet, View, type ViewProps } from "react-native";

import { radius, spacing } from "@/theme/tokens";
import { useAppTheme } from "@/theme/use-app-theme";

export function Card({
  children,
  style,
  ...props
}: PropsWithChildren<ViewProps>) {
  const theme = useAppTheme();
  return (
    <View
      {...props}
      style={[
        styles.card,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.line,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: radius.lg,
    padding: spacing.md,
    shadowColor: "#000",
    shadowOpacity: 0.035,
    shadowRadius: 9,
    shadowOffset: { width: 0, height: 4 },
    ...Platform.select({
      ios: { shadowOpacity: 0.035, shadowRadius: 9, shadowOffset: { width: 0, height: 4 } },
      // Android elevation paints rectangular shadows around rounded cards.
      android: { elevation: 0 },
    }),
  },
});
