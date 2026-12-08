import React, { useEffect } from 'react';
import { Platform } from 'react-native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import * as SystemUI from 'expo-system-ui';
import { useFonts, Sora_500Medium, Sora_600SemiBold } from '@expo-google-fonts/sora';
import { IBMPlexSans_400Regular, IBMPlexSans_500Medium, IBMPlexSans_600SemiBold } from '@expo-google-fonts/ibm-plex-sans';
import { IBMPlexMono_500Medium, IBMPlexMono_600SemiBold } from '@expo-google-fonts/ibm-plex-mono';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient as qc } from '@/api/queryClient';
import { setCurrency } from '@/lib/currency';
import { LangContext, getLanguage, setLanguage } from '@/lib/i18n';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider, useTheme } from '@/theme/theme';
import { useAuth } from '@/store/auth';
import { useMe } from '@/api/hooks';
import { SHEET_DETENT } from '@/components/ui';

SplashScreen.preventAutoHideAsync().catch(() => {});

function Gate() {
  const { token, ready } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const me = useMe();
  // Primera vez (al registrarse o al entrar con una cuenta que aún no eligió): idioma y moneda.
  const needsWelcome = !!token && me.data ? !me.data.settings.onboarded : false;
  useEffect(() => {
    if (!ready) return;
    const inAuth = segments[0] === 'login' || segments[0] === 'recuperar';
    const inWelcome = segments[0] === 'bienvenida';
    if (!token && !inAuth) router.replace('/login');
    else if (token && needsWelcome && !inWelcome) router.replace('/bienvenida');
    else if (token && me.data && !needsWelcome && (inAuth || inWelcome)) router.replace('/');
  }, [token, ready, segments, needsWelcome, me.data]);
  return null;
}

function Nav() {
  const { c, mode } = useTheme();
  const seg = useSegments();
  const authScreen = seg[0] === 'login' || seg[0] === 'recuperar' || seg[0] === 'camara' || seg[0] === 'bienvenida'; // pantallas siempre oscuras
  useEffect(() => { SystemUI.setBackgroundColorAsync(c.bg).catch(() => {}); }, [c.bg]);
  const sheet = { presentation: 'formSheet' as const, sheetGrabberVisible: true, sheetAllowedDetents: [SHEET_DETENT], sheetCornerRadius: 28, headerShown: false, contentStyle: { backgroundColor: c.surface } };
  return (
    <>
      <StatusBar style={authScreen || mode === 'dark' ? 'light' : 'dark'} />
      <Gate />
      <Stack screenOptions={{ headerShown: false, statusBarStyle: mode === 'dark' ? 'light' : 'dark', contentStyle: { backgroundColor: c.bg }, animation: Platform.OS === 'android' ? 'fade_from_bottom' : 'default' }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="login" options={{ animation: 'fade', statusBarStyle: 'light' }} />
        <Stack.Screen name="recuperar" options={{ statusBarStyle: 'light' }} />
        <Stack.Screen name="bienvenida" options={{ animation: 'fade', statusBarStyle: 'light', gestureEnabled: false }} />
        <Stack.Screen name="admin" />
        <Stack.Screen name="item/[id]" />
        <Stack.Screen name="copy/[cid]" />
        <Stack.Screen name="ebay/[id]" />
        <Stack.Screen name="user/[username]" />
        <Stack.Screen name="camara" options={{ presentation: 'fullScreenModal', animation: 'slide_from_bottom', statusBarStyle: 'light', contentStyle: { backgroundColor: '#0A0B0C' } }} />
        <Stack.Screen name="registrar/[id]" options={sheet} />
        <Stack.Screen name="filtros" options={{ ...sheet, sheetAllowedDetents: [0.75] }} />
        <Stack.Screen name="vender/[cid]" options={{ ...sheet, sheetAllowedDetents: [0.6] }} />
        <Stack.Screen name="publicar" options={sheet} />
        <Stack.Screen name="editar-perfil" options={sheet} />
      </Stack>
    </>
  );
}

function Themed() {
  const me = useMe();
  const s = me.data?.settings;
  setCurrency(s?.currency); // antes de pintar: formato y encabezado X-Currency
  // Idioma: el de la cuenta; sin sesión se queda el último usado (español al abrir la app).
  const lang = s?.language ?? getLanguage();
  setLanguage(lang); // antes de pintar: t() fuera de componentes
  return <LangContext.Provider value={lang}><ThemeProvider pref={s?.theme ?? 'system'} accent={s?.accent ?? 'ambar'}><Nav /></ThemeProvider></LangContext.Provider>;
}

export default function Root() {
  const load = useAuth((s) => s.load);
  const ready = useAuth((s) => s.ready);
  const [fonts] = useFonts({ Sora_500Medium, Sora_600SemiBold, IBMPlexSans_400Regular, IBMPlexSans_500Medium, IBMPlexSans_600SemiBold, IBMPlexMono_500Medium, IBMPlexMono_600SemiBold });
  useEffect(() => { load(); }, []);
  useEffect(() => { if (fonts && ready) SplashScreen.hideAsync().catch(() => {}); }, [fonts, ready]);
  if (!fonts || !ready) return null;
  return <SafeAreaProvider><QueryClientProvider client={qc}><Themed /></QueryClientProvider></SafeAreaProvider>;
}
