import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AddToCollectionSheet } from "@/features/catalog/components/AddToCollectionSheet";
import { radius, spacing } from "@/theme/tokens";
import { useAppTheme } from "@/theme/use-app-theme";
import { AppText } from "../ui/AppText";

type TabItem = {
  route: "index" | "inventory" | "favorites" | "profile";
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
};

type CollectionTabBarProps = {
  state: { index: number; routes: Array<{ name: string }> };
  navigation: { navigate: (name: string) => void };
};

const leftTabs: TabItem[] = [
  { route: "index", label: "Inicio", icon: "home-outline" },
  { route: "inventory", label: "Inventario", icon: "cube-outline" },
];
const rightTabs: TabItem[] = [
  { route: "favorites", label: "Favoritos", icon: "heart-outline" },
  { route: "profile", label: "Perfil", icon: "person-outline" },
];

export function CollectionTabBar({ state, navigation }: CollectionTabBarProps) {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const [adding, setAdding] = useState(false);
  const activeRoute = state.routes[state.index]?.name;

  const renderTab = (tab: TabItem) => {
    const active = activeRoute === tab.route;
    return (
      <Pressable
        key={tab.route}
        accessibilityRole="tab"
        accessibilityState={{ selected: active }}
        accessibilityLabel={tab.label}
        onPress={() => navigation.navigate(tab.route)}
        style={({ pressed }) => [styles.tab, { opacity: pressed ? 0.7 : 1 }]}
      >
        <Ionicons
          name={tab.icon}
          size={22}
          color={active ? theme.colors.primary : theme.colors.muted}
        />
        <AppText
          variant="caption"
          style={{ color: active ? theme.colors.primary : theme.colors.muted, fontSize: 10 }}
        >
          {tab.label}
        </AppText>
      </Pressable>
    );
  };

  return (
    <>
      <View
        style={[
          styles.shell,
          {
            backgroundColor: theme.colors.surface,
            borderTopColor: theme.colors.line,
            paddingBottom: Math.max(insets.bottom, spacing.sm),
          },
        ]}
      >
        <View style={styles.content}>
          <View style={styles.group}>{leftTabs.map(renderTab)}</View>
          <View style={styles.addSlot}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Agregar pieza al inventario"
              onPress={() => setAdding(true)}
              style={({ pressed }) => [
                styles.add,
                {
                  backgroundColor: theme.colors.primary,
                  borderColor: theme.colors.surface,
                  opacity: pressed ? 0.78 : 1,
                },
              ]}
            >
              <Ionicons name="add" color={theme.colors.onPrimary} size={27} />
            </Pressable>
          </View>
          <View style={styles.group}>{rightTabs.map(renderTab)}</View>
        </View>
      </View>
      <AddToCollectionSheet visible={adding} onClose={() => setAdding(false)} />
    </>
  );
}

const styles = StyleSheet.create({
  shell: { borderTopWidth: 1 },
  content: { height: 64, flexDirection: "row", alignItems: "center", paddingHorizontal: spacing.xs },
  group: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "space-around" },
  tab: { width: 66, minHeight: 50, alignItems: "center", justifyContent: "center", gap: 3 },
  addSlot: { width: 70, alignItems: "center", justifyContent: "center" },
  add: {
    width: 56,
    height: 56,
    borderRadius: radius.lg,
    borderWidth: 4,
    alignItems: "center",
    justifyContent: "center",
    marginTop: -22,
    shadowColor: "#0C1428",
    shadowOpacity: 0.2,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
});
