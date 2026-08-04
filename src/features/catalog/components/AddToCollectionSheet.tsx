import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";

import { BottomSheet } from "@/components/ui/BottomSheet";
import { AppText } from "@/components/ui/AppText";
import { radius, spacing } from "@/theme/tokens";
import { useAppTheme } from "@/theme/use-app-theme";

type Props = {
  visible: boolean;
  onClose: () => void;
  onAction?: (href: string) => void;
};

const actions = [
  {
    icon: "keypad-outline" as const,
    title: "Buscar identificador",
    description: "Escribe el número del set o minifigura, como 77076.",
    href: "/catalog",
  },
  {
    icon: "camera-outline" as const,
    title: "Tomar una foto",
    description: "Identifica una minifigura o set para buscarlo.",
    href: "/catalog/scan?mode=photo",
  },
  {
    icon: "barcode-outline" as const,
    title: "Leer código de barras",
    description: "Úsalo si la caja tiene UPC o EAN visible.",
    href: "/catalog/scan?mode=barcode",
  },
];

export function AddToCollectionSheet({ visible, onClose, onAction }: Props) {
  const theme = useAppTheme();
  const open = (href: string) => {
    if (onAction) {
      onAction(href);
      return;
    }

    onClose();
    router.push(href as never);
  };

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title="Agregar a mi colección"
      subtitle="Identifica primero la pieza y luego registra sus unidades."
    >
      <View style={styles.actions}>
        {actions.map((action) => (
          <Pressable
            key={action.title}
            accessibilityRole="button"
            onPress={() => open(action.href)}
            style={({ pressed }) => [
              styles.action,
              {
                backgroundColor: theme.colors.primarySoft,
                borderColor: theme.colors.line,
                opacity: pressed ? 0.78 : 1,
              },
            ]}
          >
            <View style={[styles.icon, { backgroundColor: theme.colors.surface }]}>
              <Ionicons name={action.icon} size={22} color={theme.colors.primary} />
            </View>
            <View style={styles.copy}>
              <AppText variant="label">{action.title}</AppText>
              <AppText variant="caption" style={{ color: theme.colors.muted }}>
                {action.description}
              </AppText>
            </View>
            <Ionicons name="chevron-forward" size={20} color={theme.colors.muted} />
          </Pressable>
        ))}
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  actions: { gap: spacing.sm },
  action: {
    minHeight: 74,
    padding: spacing.sm,
    borderWidth: 1,
    borderRadius: radius.lg,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  icon: { width: 46, height: 46, borderRadius: radius.md, alignItems: "center", justifyContent: "center" },
  copy: { flex: 1, gap: 2 },
});
