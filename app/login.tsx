import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import * as AppleAuthentication from 'expo-apple-authentication';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQueryClient } from '@tanstack/react-query';
import { api } from '@/api/client';
import type { User } from '@/api/types';
import { useSocialAuth } from '@/api/social';
import { useAuth } from '@/store/auth';
import { ThemeProvider, useTheme } from '@/theme/theme';
import { Btn, ErrorBox, Field, Glass, Segmented, T, tap } from '@/components/ui';
import { useT } from '@/lib/i18n';

const PAPER = '#ECEDEA';

export default function LoginScreen() {
  return <ThemeProvider pref="dark" accent="ambar"><Login /></ThemeProvider>;
}

function GoogleMark() {
  return <View style={{ width: 20, height: 20, borderRadius: 10, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' }}><T v="callout" color="#4285F4" style={{ fontWeight: '700', fontSize: 15, lineHeight: 18 }}>G</T></View>;
}

function Login() {
  const { c } = useTheme(); const ins = useSafeAreaInsets(); const router = useRouter(); const { t } = useT();
  const social = useSocialAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [name, setName] = useState(''); const [username, setUsername] = useState('');
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const setToken = useAuth((s) => s.setToken); const qc = useQueryClient();
  const reg = mode === 'register';

  const submit = async () => {
    setErr(''); setBusy(true);
    try {
      const r = await api<{ token: string; user: User }>(reg ? '/auth/register' : '/auth/login', { method: 'POST', json: reg ? { email, password, name, username } : { email, password } });
      qc.setQueryData(['me'], r.user); await setToken(r.token);
    } catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#15181B' }}>
      <LinearGradient colors={['#23282D', '#15181B']} style={{ position: 'absolute', inset: 0 } as any} />
      <KeyboardAvoidingView behavior={Platform.OS === 'android' ? 'height' : undefined} style={{ flex: 1 }}>
        <ScrollView automaticallyAdjustKeyboardInsets contentContainerStyle={{ flexGrow: 1, justifyContent: 'flex-end', paddingHorizontal: 16, paddingTop: ins.top + 8, paddingBottom: ins.bottom + 12 }} keyboardShouldPersistTaps="handled">
          {/* Compacto para que el login quepa en pantalla sin desplazarse. */}
          <View style={{ alignItems: 'center', gap: 6, marginBottom: 14 }}>
            <Image source={require('../assets/icon.png')} style={{ width: 60, height: 60, borderRadius: 15 }} accessibilityLabel="Lewis Bricks" />
            <T v="title" color={PAPER} center>Lewis Bricks</T>
            <T v="caption" color="#A6ADB4" center style={{ maxWidth: 300 }}>{t('login.tagline')}</T>
          </View>

          <Glass radius={28} scheme="dark" style={{ padding: 14, gap: 8 }}>
            <Segmented label={t('login.access')} value={mode} onChange={(m) => { setMode(m); setErr(''); }} options={[['login', t('login.signIn')], ['register', t('login.register')]]} />
            {Platform.OS === 'ios' && social.appleAvailable ? (
              <AppleAuthentication.AppleAuthenticationButton key={mode}
                buttonType={reg ? AppleAuthentication.AppleAuthenticationButtonType.SIGN_UP : AppleAuthentication.AppleAuthenticationButtonType.SIGN_IN}
                buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.WHITE} cornerRadius={14} style={{ height: 52, width: '100%', marginTop: 6 }} onPress={social.apple} />
            ) : null}
            <Pressable accessibilityRole="button" accessibilityLabel={reg ? t('login.googleRegister') : t('login.googleContinue')} disabled={!!social.loading} onPress={() => { tap(); social.google(); }}
              style={({ pressed }) => ({ minHeight: 52, borderRadius: 14, borderWidth: 1, borderColor: c.border, backgroundColor: c.surface, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, transform: [{ scale: pressed ? 0.98 : 1 }], opacity: social.loading ? 0.6 : 1 })}>
              <GoogleMark /><T v="callout" style={{ fontWeight: '600' }}>{social.loading === 'google' ? t('login.connecting') : reg ? t('login.googleRegister') : t('login.googleContinue')}</T>
            </Pressable>
            {social.error ? <ErrorBox message={social.error} /> : null}
            <T v="caption" center>{reg ? t('login.regHint') : t('login.orEmail')}</T>

            {reg && <>
              <Field tight label={t('common.name')} value={name} onChange={setName} autoCapitalize="words" />
              <Field tight label={t('common.username')} value={username} onChange={(s) => setUsername(s.toLowerCase())} autoCapitalize="none" hint={t('common.usernameHint')} />
            </>}
            <Field tight testID="login-email" label={t('common.email')} value={email} onChange={setEmail} keyboardType="email-address" autoCapitalize="none" />
            <Field tight testID="login-password" label={t('common.password')} value={password} onChange={setPassword} secure autoCapitalize="none" hint={reg ? t('common.minPassword') : undefined} />
            {err ? <ErrorBox message={err} /> : null}
            <Btn label={reg ? t('login.registerEmail') : t('login.signIn')} onPress={submit} loading={busy} disabled={!email || !password || (reg && (!name || !username))} style={{ marginTop: 4 }} />
            {!reg ? (
              <Pressable accessibilityRole="button" accessibilityLabel={t('login.forgot')} onPress={() => router.push({ pathname: '/recuperar', params: { email } })} style={{ minHeight: 44, alignItems: 'center', justifyContent: 'center' }}>
                <T v="callout" color={PAPER} style={{ textDecorationLine: 'underline' }}>{t('login.forgot')}</T>
              </Pressable>
            ) : null}
          </Glass>
          <T v="caption" color="#8B9299" center style={{ marginTop: 10 }}>{t('login.legal')}</T>
        </ScrollView>
      </KeyboardAvoidingView>
      <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: ins.top, backgroundColor: '#15181B', opacity: 0.96 }} />
    </View>
  );
}
