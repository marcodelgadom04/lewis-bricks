import { QueryClientProvider } from '@tanstack/react-query';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';

import { queryClient } from '@/services/query-client';
import { useAuthStore } from '@/stores/auth-store';
import { useAppTheme } from '@/theme/use-app-theme';

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const hydrated = useAuthStore((state) => state.hydrated);
  const hydrate = useAuthStore((state) => state.hydrate);
  const session = useAuthStore((state) => state.session);
  const theme = useAppTheme();
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (hydrated) void SplashScreen.hideAsync();
  }, [hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    const inAuth = segments[0] === '(auth)';
    if (!session && !inAuth) {
      queryClient.clear();
      router.replace('/(auth)/welcome');
    }
    if (session && inAuth) {
      router.replace('/(tabs)');
    }
  }, [hydrated, router, segments, session]);

  if (!hydrated) return null;

  const navigationTheme = theme.dark
    ? { ...DarkTheme, colors: { ...DarkTheme.colors, background: theme.colors.background, card: theme.colors.surface } }
    : { ...DefaultTheme, colors: { ...DefaultTheme.colors, background: theme.colors.background, card: theme.colors.surface } };

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <BottomSheetModalProvider>
          <ThemeProvider value={navigationTheme}>
            <StatusBar style={theme.dark ? 'light' : 'dark'} />
            <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: theme.colors.background } }}>
              <Stack.Screen name="index" />
              <Stack.Screen name="(auth)" />
              <Stack.Screen name="(tabs)" />
              <Stack.Screen name="catalog/index" />
              <Stack.Screen name="catalog/scan" options={{ presentation: 'fullScreenModal' }} />
              <Stack.Screen name="product/[id]" />
              <Stack.Screen name="inventory/add" options={{ presentation: 'modal' }} />
              <Stack.Screen name="inventory/product/[id]" />
              <Stack.Screen name="inventory/unit/[id]" />
              <Stack.Screen name="discover/[section]" />
              <Stack.Screen name="community/[userId]" />
              <Stack.Screen name="notifications" />
              <Stack.Screen name="sessions" />
              <Stack.Screen name="admin/users" />
              <Stack.Screen name="insights" />
            </Stack>
          </ThemeProvider>
        </BottomSheetModalProvider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}
