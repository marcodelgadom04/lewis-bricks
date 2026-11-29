import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQueryClient } from '@tanstack/react-query';
import { api } from '@/api/client';
import type { User } from '@/api/types';
import { useAuth } from '@/store/auth';
import { ThemeProvider } from '@/theme/theme';
import { Btn, ErrorBox, Field, Glass, IconBtn, T } from '@/components/ui';
import { useT } from '@/lib/i18n';

export default function RecuperarScreen() { return <ThemeProvider pref="dark" accent="ambar"><Recuperar /></ThemeProvider>; }

function Recuperar() {
  const params = useLocalSearchParams<{ email?: string }>(); const { t } = useT();
  const router = useRouter(); const ins = useSafeAreaInsets(); const qc = useQueryClient(); const setToken = useAuth((s) => s.setToken);
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [email, setEmail] = useState(params.email ?? ''); const [code, setCode] = useState(''); const [password, setPassword] = useState('');
  const [err, setErr] = useState(''); const [info, setInfo] = useState(''); const [busy, setBusy] = useState(false);

  const sendCode = async () => {
    setErr(''); setBusy(true);
    try { const r = await api<{ message: string }>('/auth/password/forgot', { method: 'POST', json: { email } }); setInfo(r.message); setStep('code'); }
    catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  };
  const reset = async () => {
    setErr(''); setBusy(true);
    try { const r = await api<{ token: string; user: User }>('/auth/password/reset', { method: 'POST', json: { email, code, password } }); qc.setQueryData(['me'], r.user); await setToken(r.token); }
    catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'android' ? 'height' : undefined} style={{ flex: 1, backgroundColor: '#15181B' }}>
      <ScrollView automaticallyAdjustKeyboardInsets contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 16, paddingTop: ins.top + 8, paddingBottom: ins.bottom + 16 }} keyboardShouldPersistTaps="handled">
        <IconBtn name="back" label={t('common.back')} onPress={() => router.back()} style={{ marginLeft: -8 }} />
        <T v="title" color="#ECEDEA" style={{ marginTop: 12 }} accessibilityRole="header">{t('rec.title')}</T>
        <T v="caption" color="#A6ADB4" style={{ marginTop: 6, marginBottom: 18 }}>{step === 'email' ? t('rec.intro') : t('rec.check', { info })}</T>
        <Glass radius={24} scheme="dark" style={{ padding: 16 }}>
          {step === 'email' ? <>
            <Field label={t('common.email')} value={email} onChange={setEmail} keyboardType="email-address" autoCapitalize="none" />
            {err ? <ErrorBox message={err} /> : null}
            <Btn label={t('rec.send')} icon="share" loading={busy} disabled={!email.includes('@')} onPress={sendCode} style={{ marginTop: 16 }} />
          </> : <>
            <Field label={t('rec.code')} value={code} onChange={(s) => setCode(s.replace(/\D/g, '').slice(0, 6))} placeholder="000000" hint={t('rec.digits', { n: code.length })} keyboardType="number-pad" autoCapitalize="none" maxLength={6} />
            <Field label={t('rec.newPassword')} value={password} onChange={setPassword} secure autoCapitalize="none" hint={t('common.minPassword')} />
            {err ? <ErrorBox message={err} /> : null}
            <Btn label={t('rec.save')} icon="check" loading={busy} disabled={code.length !== 6 || password.length < 8} onPress={reset} style={{ marginTop: 16 }} />
            <Btn label={t('rec.resend')} variant="ghost" onPress={sendCode} />
          </>}
        </Glass>
        <T v="caption" color="#8B9299" style={{ marginTop: 14 }}>{t('rec.social')}</T>
      </ScrollView>
      <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: ins.top, backgroundColor: '#15181B', opacity: 0.96 }} />
    </KeyboardAvoidingView>
  );
}
