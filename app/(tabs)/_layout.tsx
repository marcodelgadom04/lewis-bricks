import React from 'react';
import { Platform, Pressable, View } from 'react-native';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/theme';
import { Glass, Icon, T, tap } from '@/components/ui';
import type { IconName } from '@/components/icons';
import { useT, type TKey } from '@/lib/i18n';

type BottomTabBarProps = Parameters<NonNullable<React.ComponentProps<typeof Tabs>['tabBar']>>[0];
const TABS: Record<string, [TKey, IconName]> = { index: ['tabs.collection', 'collection'], explorar: ['tabs.explore', 'search'], comunidad: ['tabs.community', 'community'], perfil: ['tabs.profile', 'user'] };

/**
 * Barra flotante igual en iOS y Android: cápsula separada de los bordes, esquinas de 32 y la pestaña activa como pastilla.
 * iOS 26: Liquid Glass del sistema. Android/web: vidrio esmerilado propio (Expo 58 no trae Liquid Glass en Android) con sombra.
 * Con "Reducir transparencia" la superficie es opaca.
 */
function GlassTabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const { c, mode } = useTheme(); const { t } = useT();
  const ins = useSafeAreaInsets();
  const android = Platform.OS === 'android';
  const activeBg = mode === 'dark' ? 'rgba(236,237,234,0.12)' : 'rgba(18,20,22,0.07)';
  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', left: 18, right: 18, bottom: Math.max(ins.bottom - 6, 14) }}>
      <View style={android ? { borderRadius: 32, elevation: 10, shadowColor: '#000', backgroundColor: c.surface } : undefined}>
        <Glass radius={32} style={{ flexDirection: 'row', padding: 6 }}>
          {state.routes.map((r: { key: string; name: string }, i: number) => {
            const tab = TABS[r.name]; if (!tab) return null;
            const focused = state.index === i; const label = t(tab[0]); const icon: IconName = tab[1];
            return (
              <Pressable key={r.key} accessibilityRole="tab" accessibilityState={{ selected: focused }} accessibilityLabel={label}
                onPress={() => { tap(); const e: any = emitter.emit({ type: 'tabPress', target: r.key, canPreventDefault: true } as any); if (!focused && !e?.defaultPrevented) navigateToTab(r.key); }}
                style={({ pressed }) => ({ flex: 1, minHeight: 52, alignItems: 'center', justifyContent: 'center', gap: 2, borderRadius: 26,
                  backgroundColor: focused ? activeBg : 'transparent', transform: [{ scale: pressed ? 0.96 : 1 }] })}>
                <Icon name={icon} color={focused ? c.text : c.text2} />
                <T v="caption" color={focused ? c.text : c.text2} style={{ fontSize: 11, fontWeight: '600' }} maxFontSizeMultiplier={1.3}>{label}</T>
              </Pressable>
            );
          })}
        </Glass>
      </View>
    </View>
  );
}

export default function TabsLayout() {
  const { c } = useTheme();
  return (
    <Tabs tabBar={(p) => <GlassTabBar {...p} />} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: c.bg }, animation: 'fade' }}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="explorar" />
      <Tabs.Screen name="comunidad" />
      <Tabs.Screen name="perfil" />
    </Tabs>
  );
}
