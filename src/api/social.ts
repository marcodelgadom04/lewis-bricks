// Inicio de sesión con Apple y Google. Reutiliza el flujo del proyecto anterior
// (expo-apple-authentication + expo-auth-session) y lo conecta a /auth/apple y /auth/google.
import { useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import * as AppleAuthentication from 'expo-apple-authentication';
import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';
import { useQueryClient } from '@tanstack/react-query';
import { api } from './client';
import type { User } from './types';
import { useAuth } from '@/store/auth';
import { t } from '@/lib/i18n';

WebBrowser.maybeCompleteAuthSession();
const UNCONFIGURED = 'unconfigured.apps.googleusercontent.com';
const ids = {
  ios: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID || undefined,
  android: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID || undefined,
  web: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID || undefined,
};

export function useSocialAuth() {
  const setToken = useAuth((s) => s.setToken); const qc = useQueryClient();
  const [loading, setLoading] = useState<'apple' | 'google' | null>(null);
  const [error, setError] = useState('');
  const [appleAvailable, setAppleAvailable] = useState(false);
  const handled = useRef<string | null>(null);
  const googleClientId = Platform.select({ ios: ids.ios, android: ids.android, default: ids.web });
  const [request, response, prompt] = Google.useIdTokenAuthRequest({
    ...(Platform.OS === 'ios' && ids.ios ? { redirectUri: ids.ios.split('.').reverse().join('.') + ':/oauthredirect' } : {}),
    iosClientId: ids.ios ?? UNCONFIGURED, androidClientId: ids.android ?? UNCONFIGURED, webClientId: ids.web ?? UNCONFIGURED, selectAccount: true,
  });

  useEffect(() => { if (Platform.OS === 'ios') AppleAuthentication.isAvailableAsync().then(setAppleAvailable).catch(() => {}); }, []);

  const finish = async (provider: 'apple' | 'google', token: string, name?: string, authorizationCode?: string) => {
    const r = await api<{ token: string; user: User }>(`/auth/${provider}`, { method: 'POST', json: { token, name, authorizationCode } });
    qc.setQueryData(['me'], r.user); await setToken(r.token);
  };

  useEffect(() => {
    if (response?.type !== 'success') {
      if (response) setLoading(null);
      if (response?.type === 'error') setError(t('err.google'));
      return;
    }
    const token = response.params.id_token ?? response.authentication?.idToken;
    if (!token) {
      setError(t('err.google'));
      setLoading(null);
      return;
    }
    if (handled.current === token) return;
    handled.current = token;
    finish('google', token).catch((e: Error) => {
      handled.current = null;
      setError(e.message);
    }).finally(() => setLoading(null));
  }, [response]);

  const google = async () => {
    setError('');
    if (!googleClientId || !request) { setError(t('err.googleUnconfigured')); return; }
    setLoading('google');
    try {
      const r = await prompt();
      if (r.type !== 'success') {
        if (r.type !== 'cancel' && r.type !== 'dismiss') setError(t('err.google'));
        setLoading(null);
      }
    } catch {
      setError(t('err.google'));
      setLoading(null);
    }
  };

  const apple = async () => {
    setError(''); setLoading('apple');
    let cred: AppleAuthentication.AppleAuthenticationCredential;
    try {
      cred = await AppleAuthentication.signInAsync({ requestedScopes: [AppleAuthentication.AppleAuthenticationScope.FULL_NAME, AppleAuthentication.AppleAuthenticationScope.EMAIL] });
    } catch (e) {
      // Los errores nativos de Apple llegan en inglés; se muestran traducidos al idioma de la app.
      if ((e as { code?: string }).code !== 'ERR_REQUEST_CANCELED') setError(t('err.apple'));
      setLoading(null); return;
    }
    try {
      if (!cred.identityToken) throw new Error(t('err.appleToken'));
      const name = [cred.fullName?.givenName, cred.fullName?.familyName].filter(Boolean).join(' ') || undefined;
      await finish('apple', cred.identityToken, name, cred.authorizationCode || undefined);
    } catch (e) {
      setError(e instanceof Error ? e.message : t('err.tryAgain'));
    } finally { setLoading(null); }
  };

  return { apple, google, loading, error, appleAvailable, googleReady: Boolean(googleClientId && request) };
}
