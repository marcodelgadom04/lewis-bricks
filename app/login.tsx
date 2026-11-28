import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import * as AppleAuthentication from 'expo-apple-authentication';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQueryClient } from '@tanstack/react-query';
import { api } from '@/api/client';
import type { User } from '@/api/types';
import { useSocialAuth } from '@/api/social';
import { useAuth } from '@/store/auth';
import { ThemeProvider, useTheme } from '@/theme/theme';
import { Btn, ErrorBox, Field, Glass, Icon, Segmented, T, tap } from '@/components/ui';

const PAPER = '#ECEDEA';

function GoogleMark() {
  // "G" simplificada con los colores de marca de Google (requisito de su guía de botones).
  return <View style={{ width: 20, height: 20, borderRadius: 10, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' }}><T v="callout" color="#4285F4" style={{ fontWeight: '700', fontSize: 15, lineHeight: 18 }}>G</T></View>;
}

export default function LoginScreen() {
  return <ThemeProvider pref="dark" accent="ambar"><Login /></ThemeProvider>;
}

function Login() {
  const { c } = useTheme(); const ins = useSafeAreaInsets();
  const social = useSocialAuth();
  const [mode, setMode] = useState<'social' | 'login' | 'register'>('social');
  const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [name, setName] = useState(''); const [username, setUsername] = useState('');
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const setToken = useAuth((s) => s.setToken); const qc = useQueryClient();

  const submit = async () => {
    setErr(''); setBusy(true);
    try {
      const r = await api<{ token: string; user: User }>(mode === 'login' ? '/auth/login' : '/auth/register', { method: 'POST', json: mode === 'login' ? { email, password } : { email, password, name, username } });
      qc.setQueryData(['me'], r.user); await setToken(r.token);
    } catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#15181B' }}>
      {/* Fondo de marca: tinta con retícula ámbar y collage de piezas detrás del vidrio */}
      <LinearGradient colors={['#23282D', '#15181B']} style={{ position: 'absolute', inset: 0 } as any} />
      {mode === 'social' ? <View pointerEvents="none" style={{ position: 'absolute', top: ins.top + 40, left: 0, right: 0, alignItems: 'center' }}>
        <Image source={require('../assets/splash-icon.png')} style={{ width: 300, height: 300, opacity: 0.16 }} />
      </View> : null}
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'flex-end', paddingHorizontal: 16, paddingTop: ins.top + 24, paddingBottom: ins.bottom + 16 }} keyboardShouldPersistTaps="handled">
          <View style={{ alignItems: 'center', gap: 10, marginBottom: 28 }}>
            <Image source={require('../assets/icon.png')} style={{ width: 84, height: 84, borderRadius: 20 }} accessibilityLabel="Lewis Bricks" />
            <T v="display" color={PAPER} center>Lewis Bricks</T>
            <T v="caption" color="#A6ADB4" center style={{ maxWidth: 300 }}>Identifica, guarda y recuerda el estado de cada set, minifigura y pieza.</T>
          </View>

          <Glass radius={28} scheme="dark" style={{ padding: 16, gap: 10 }}>
            {mode === 'social' ? (
              <>
                {Platform.OS === 'ios' && social.appleAvailable ? (
                  <AppleAuthentication.AppleAuthenticationButton buttonType={AppleAuthentication.AppleAuthenticationButtonType.CONTINUE} buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.WHITE}
                    cornerRadius={14} style={{ height: 52, width: '100%' }} onPress={social.apple} />
                ) : null}
                <Pressable accessibilityRole="button" accessibilityLabel="Continuar con Google" disabled={!!social.loading} onPress={() => { tap(); social.google(); }}
                  style={({ pressed }) => ({ minHeight: 52, borderRadius: 14, borderWidth: 1, borderColor: c.border, backgroundColor: c.surface, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, transform: [{ scale: pressed ? 0.98 : 1 }], opacity: social.loading ? 0.6 : 1 })}>
                  <GoogleMark /><T v="callout" style={{ fontWeight: '600' }}>{social.loading === 'google' ? 'Conectando…' : 'Continuar con Google'}</T>
                </Pressable>
                <Pressable accessibilityRole="button" onPress={() => setMode('login')} style={{ minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                  <Icon name="user" size={20} color={PAPER} /><T v="callout" color={PAPER} style={{ fontWeight: '600' }}>Usar correo y contraseña</T>
                </Pressable>
                {social.error ? <ErrorBox message={social.error} /> : null}
              </>
            ) : (
              <>
                <Segmented label="Acceso con correo" value={mode} onChange={setMode} options={[['login', 'Entrar'], ['register', 'Crear cuenta']]} />
                {mode === 'register' && <>
                  <Field label="Nombre" value={name} onChange={setName} autoCapitalize="words" />
                  <Field label="Usuario" value={username} onChange={(s) => setUsername(s.toLowerCase())} autoCapitalize="none" hint="3 a 24 caracteres" />
                </>}
                <Field label="Correo" value={email} onChange={setEmail} keyboardType="email-address" autoCapitalize="none" />
                <Field label="Contraseña" value={password} onChange={setPassword} secure autoCapitalize="none" hint={mode === 'register' ? 'Mínimo 8 caracteres' : undefined} />
                {err ? <ErrorBox message={err} /> : null}
                <Btn label={mode === 'login' ? 'Entrar' : 'Crear cuenta'} onPress={submit} loading={busy} disabled={!email || !password || (mode === 'register' && (!name || !username))} style={{ marginTop: 8 }} />
                <Btn label="Volver a Apple y Google" variant="ghost" onPress={() => setMode('social')} />
              </>
            )}
          </Glass>
          <T v="caption" color="#8B9299" center style={{ marginTop: 16 }}>LEGO® es una marca del Grupo LEGO, que no patrocina, autoriza ni respalda esta app.</T>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
