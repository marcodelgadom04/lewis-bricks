import React, { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUpdateSettings } from '@/api/hooks';
import { ThemeProvider } from '@/theme/theme';
import { Btn, ChoiceGroup, ErrorBox, Glass, T } from '@/components/ui';
import { tr, type TKey } from '@/lib/i18n';

const PAPER = '#ECEDEA';

/** Idioma y moneda iniciales según el teléfono (se pueden cambiar aquí y después en Perfil). */
function deviceDefaults(): { language: 'es' | 'en'; currency: 'MXN' | 'USD' } {
  let locale = 'es-MX';
  try { locale = Intl.DateTimeFormat().resolvedOptions().locale || locale; } catch { /* sin Intl: español */ }
  const language = locale.toLowerCase().startsWith('en') ? 'en' : 'es';
  return { language, currency: /-US$/i.test(locale) ? 'USD' : 'MXN' };
}


export default function WelcomeScreen() {
  return <ThemeProvider pref="dark" accent="ambar"><Welcome /></ThemeProvider>;
}

function Welcome() {
  const ins = useSafeAreaInsets(); const router = useRouter();
  const upd = useUpdateSettings();
  const [prefs, setPrefs] = useState(deviceDefaults);
  // Los textos se ven en el idioma que el usuario va eligiendo (aún no está guardado en la cuenta).
  const t = (k: TKey) => tr(prefs.language, k);
  const save = () => upd.mutate({ ...prefs, onboarded: true }, { onSuccess: () => router.replace('/') });
  return (
    <View style={{ flex: 1, backgroundColor: '#15181B' }}>
      <LinearGradient colors={['#23282D', '#15181B']} style={{ position: 'absolute', inset: 0 } as any} />
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'flex-end', paddingHorizontal: 16, paddingTop: ins.top + 24, paddingBottom: ins.bottom + 16 }}>
        <View style={{ alignItems: 'center', gap: 10, marginBottom: 24 }}>
          <Image source={require('../assets/icon.png')} style={{ width: 72, height: 72, borderRadius: 18 }} accessibilityLabel="Lewis Bricks" />
          <T v="display" color={PAPER} center accessibilityRole="header">{t('welcome.title')}</T>
          <T v="caption" color="#A6ADB4" center style={{ maxWidth: 320 }}>{t('welcome.body')}</T>
        </View>
        <Glass radius={28} scheme="dark" style={{ padding: 16, paddingTop: 0 }}>
          <ChoiceGroup label={t('welcome.lang')} value={prefs.language} onChange={(language) => setPrefs((p) => ({ ...p, language }))} options={[['es', 'Español', 'México'], ['en', 'English', 'US']]} />
          <ChoiceGroup label={t('welcome.cur')} value={prefs.currency} onChange={(currency) => setPrefs((p) => ({ ...p, currency }))} options={[['MXN', `${t('welcome.mxn')} (MXN)`, '$'], ['USD', `${t('welcome.usd')} (USD)`, 'US$']]} />
          <T v="caption" style={{ marginTop: 14 }}>{t('common.estimatesNote')}</T>
          {upd.isError ? <View style={{ marginTop: 10 }}><ErrorBox message={t('welcome.err')} /></View> : null}
          <Btn label={t('welcome.go')} loading={upd.isPending} onPress={save} style={{ marginTop: 16 }} />
        </Glass>
      </ScrollView>
    </View>
  );
}
