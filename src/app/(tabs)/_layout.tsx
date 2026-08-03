import { Tabs } from "expo-router";

import { CollectionTabBar } from "@/components/navigation/CollectionTabBar";

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <CollectionTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Inicio" }} />
      <Tabs.Screen name="search" options={{ href: null }} />
      <Tabs.Screen name="inventory" options={{ title: "Inventario" }} />
      <Tabs.Screen name="favorites" options={{ title: "Favoritos" }} />
      <Tabs.Screen name="profile" options={{ title: "Perfil" }} />
    </Tabs>
  );
}
