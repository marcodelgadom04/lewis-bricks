import React from 'react';
import { Platform, Pressable, View } from 'react-native';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/theme';
import { Glass, Icon, T, tap } from '@/components/ui';
import type { IconName } from '@/components/icons';

type BottomTabBarProps = Parameters<NonNullable<React.ComponentProps<typeof Tabs>['tabBar']>>[0];
const TABS: Record<string, [string, IconName]> = { index: ['Explorar', 'search'], coleccion: ['Colección', 'collection'], comunidad: ['Comunidad', 'community'], perfil: ['Perfil', 'user'] };

/** Barra flotante: Liquid Glass en iOS 26; vidrio propio en Android/web; opaca con Reducir transparencia. */
function GlassTabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const { c } = useTheme();
  const ins = useSafeAreaInsets();
  const android = Platform.OS === 'android';
  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', left: android ? 0 : 18, right: android ? 0 : 18, bottom: android ? 0 : Math.max(ins.bottom - 6, 14) }}>
      <Glass radius={android ? 0 : 32} style={{ flexDirection: 'row', paddingHorizontal: 6, paddingTop: 6, paddingBottom: android ? ins.bottom + 6 : 6 }}>
        {state.routes.map((r: { key: string; name: string }, i: number) => {
          const focused = state.index === i; const [label, icon] = TABS[r.name] ?? [r.name, 'set'];
          return (
            <Pressable key={r.key} accessibilityRole="tab" accessibilityState={{ selected: focused }} accessibilityLabel={label}
              onPress={() => { tap(); const e: any = emitter.emit({ type: 'tabPress', target: r.key, canPreventDefault: true } as any); if (!focused && !e?.defaultPrevented) navigateToTab(r.key); }}
              style={{ flex: 1, minHeight: 52, alignItems: 'center', justifyContent: 'center', gap: 2, borderRadius: 26, backgroundColor: focused && !android ? (c.text === '#121416' ? 'rgba(18,20,22,0.08)' : 'rgba(236,237,234,0.12)') : 'transparent' }}>
              <View style={{ width: 56, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: focused && android ? c.selSoft : 'transparent' }}>
                <Icon name={icon} color={focused ? c.text : c.text2} />
              </View>
              <T v="caption" color={focused ? c.text : c.text2} style={{ fontSize: 11, fontWeight: '600' }} maxFontSizeMultiplier={1.3}>{label}</T>
            </Pressable>
          );
        })}
      </Glass>
    </View>
  );
}

export default function TabsLayout() {
  const { c } = useTheme();
  return (
    <Tabs tabBar={(p) => <GlassTabBar {...p} />} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: c.bg }, animation: 'fade' }}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="coleccion" />
      <Tabs.Screen name="comunidad" />
      <Tabs.Screen name="perfil" />
    </Tabs>
  );
}
