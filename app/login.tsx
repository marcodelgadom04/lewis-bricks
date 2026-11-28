import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, View } from 'react-native';
import { Image } from 'expo-image';
import { useQueryClient } from '@tanstack/react-query';
import { api } from '@/api/client';
import type { User } from '@/api/types';
import { useAuth } from '@/store/auth';
import { Btn, ErrorBox, Field, Screen, Segmented, T } from '@/components/ui';

export default function Login() {
  const [mode, setMode] = useState<'login' | 'register'>('login');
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
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
      <Screen tabs={false}>
        <View style={{ alignItems: 'center', marginTop: 24, gap: 12 }}>
          <Image source={require('../assets/icon.png')} style={{ width: 88, height: 88, borderRadius: 22 }} accessibilityLabel="Lewis Bricks" />
          <T v="display" center>Lewis Bricks</T>
          <T v="caption" center>Tu colección de sets, minifiguras y piezas, con el estado de cada ejemplar.</T>
        </View>
        <View style={{ marginTop: 28 }}><Segmented label="Acceso" value={mode} onChange={setMode} options={[['login', 'Entrar'], ['register', 'Crear cuenta']]} /></View>
        {mode === 'register' && <>
          <Field label="Nombre" value={name} onChange={setName} autoCapitalize="words" />
          <Field label="Usuario" value={username} onChange={(s) => setUsername(s.toLowerCase())} autoCapitalize="none" hint="3 a 24 caracteres: letras, números, punto o guion bajo" />
        </>}
        <Field label="Correo" value={email} onChange={setEmail} keyboardType="email-address" autoCapitalize="none" />
        <Field label="Contraseña" value={password} onChange={setPassword} secure autoCapitalize="none" hint={mode === 'register' ? 'Mínimo 8 caracteres' : undefined} />
        {err ? <ErrorBox message={err} /> : null}
        <Btn label={mode === 'login' ? 'Entrar' : 'Crear cuenta'} onPress={submit} loading={busy} disabled={!email || !password || (mode === 'register' && (!name || !username))} style={{ marginTop: 22 }} />
        <T v="caption" center style={{ marginTop: 18 }}>LEGO® es una marca del Grupo LEGO, que no patrocina, autoriza ni respalda esta app.</T>
      </Screen>
    </KeyboardAvoidingView>
  );
}
