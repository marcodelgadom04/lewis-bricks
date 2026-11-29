import React, { useState } from 'react';
import { Platform, Pressable, ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useMe, useUpdateProfile } from '@/api/hooks';
import { useTheme } from '@/theme/theme';
import { Avatar, Btn, ErrorBox, Field, IconBtn, T, tap, SheetKeyboard, SheetFooter, FormScrollView } from '@/components/ui';
import { useT } from '@/lib/i18n';

const COLORS = ['#5B6166', '#3A4A5C', '#8A4B2A', '#24506B', '#5C3B5E', '#6B4A2B'];

export default function EditarPerfil() {
  const { c } = useTheme(); const router = useRouter(); const ins = useSafeAreaInsets(); const { t } = useT();
  const me = useMe(); const upd = useUpdateProfile();
  const [name, setName] = useState(me.data?.name ?? ''); const [username, setUsername] = useState(me.data?.username ?? '');
  const [bio, setBio] = useState(me.data?.bio ?? ''); const [color, setColor] = useState(me.data?.avatarColor ?? COLORS[0]);
  return (
    <SheetKeyboard style={{ backgroundColor: c.surface }}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 18, paddingBottom: 12, backgroundColor: c.surface, zIndex: 2 }}><T v="headline" accessibilityRole="header">{t('edit.title')}</T><IconBtn name="close" label={t('common.close')} onPress={() => router.back()} /></View>
      <View style={{ flex: 1, overflow: 'hidden' }}><FormScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 20 }}>
        <View style={{ alignItems: 'center', marginTop: 12, gap: 12 }}>
          <Avatar name={name || '?'} color={color} size={76} />
          <View accessibilityRole="radiogroup" accessibilityLabel={t('edit.avatarColor')} style={{ flexDirection: 'row', gap: 8 }}>
            {COLORS.map((k) => <Pressable key={k} accessibilityRole="radio" accessibilityState={{ checked: color === k }} accessibilityLabel={t('edit.color', { k })} onPress={() => { tap(); setColor(k); }} style={{ width: 44, height: 44, borderRadius: 22, borderWidth: 2, borderColor: color === k ? c.text : 'transparent', alignItems: 'center', justifyContent: 'center' }}><View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: k }} /></Pressable>)}
          </View>
        </View>
        <Field label={t('common.name')} value={name} onChange={setName} autoCapitalize="words" maxLength={80} />
        <Field label={t('common.username')} value={username} onChange={(s) => setUsername(s.toLowerCase().replace(/^@/, ''))} autoCapitalize="none" hint={t('common.usernameHint')} maxLength={24} />
        <Field label={t('edit.bio')} value={bio} onChange={setBio} multiline maxLength={160} />
        {upd.error ? <ErrorBox message={(upd.error as Error).message} /> : null}
      </FormScrollView></View>
      <SheetFooter>
        <Btn label={t('edit.save')} icon="check" loading={upd.isPending} disabled={!name.trim()} onPress={() => upd.mutate({ name: name.trim(), username, bio, avatarColor: color }, { onSuccess: () => router.back() })} />
      </SheetFooter>
    </SheetKeyboard>
  );
}
