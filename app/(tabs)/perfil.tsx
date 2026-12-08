import React, { useState } from 'react';
import * as Apple from 'expo-apple-authentication';
import { Alert, Linking, Platform, Pressable, Share, View } from 'react-native';
import { useRouter } from 'expo-router';
import Constants from 'expo-constants';
import { useCollection, useMe, useServerInfo, useUpdateSettings } from '@/api/hooks';
import { API_URL, api } from '@/api/client';
import { useAuth } from '@/store/auth';
import { useTheme } from '@/theme/theme';
import { accents, type Accent } from '@/theme/tokens';
import { Avatar, Btn, Group, Icon, Loading, Row, Screen, Segmented, SwitchRow, T, tap, ConfirmModal } from '@/components/ui';
import { useT } from '@/lib/i18n';

export default function Perfil() {
  const { c, mode } = useTheme(); const router = useRouter(); const { t } = useT();
  const me = useMe(); const server = useServerInfo(); const col = useCollection(); const upd = useUpdateSettings(); const logout = useAuth((s) => s.logout);
  // Eliminar cuenta (lo exigen las tiendas): confirmación en un modal centrado; al confirmar se borra en el servidor y se cierra sesión.
  const [confirmDelete, setConfirmDelete] = useState(false); const [deleting, setDeleting] = useState(false); const [deleteErr, setDeleteErr] = useState('');
  if (!me.data) return <Screen><Loading /></Screen>;
  const removeAccount = async () => {
    setDeleting(true); setDeleteErr('');
    try {
      let credentials;
      if (me.data?.needsAppleGrant && Platform.OS === 'ios' && await Apple.isAvailableAsync()) {
        try {
          const result = await Apple.signInAsync();
          if (result.identityToken && result.authorizationCode) credentials = { identityToken: result.identityToken, authorizationCode: result.authorizationCode };
        } catch (error) {
          if ((error as {code?: string}).code === 'ERR_REQUEST_CANCELED') return;
          // Si Apple no entrega credenciales, completar el borrado y mostrar la ayuda manual.
        }
      }
      const result = await api<{manualAppleRevoke?: boolean} | undefined>('/me', { method: 'DELETE', json: credentials });
      setConfirmDelete(false);
      await out();
      if (result?.manualAppleRevoke) Alert.alert(t('prof.deleted'), t('prof.appleDisconnect'), [
        { text: 'OK' }, { text: t('prof.appleGuide'), onPress: () => { void Linking.openURL('https://support.apple.com/102571'); } },
      ]);
    }
    catch (e) { setDeleteErr(`${t('prof.deleteFail')}: ${(e as Error).message}`); }
    finally { setDeleting(false); }
  };
  const askDelete = () => { setDeleteErr(''); setConfirmDelete(true); };
  const u = me.data; const s = u.settings; const n = s.notifications; const p = s.privacy; const sum = col.data?.summary;
  const out = () => logout();
  return (
    <Screen>
      <View style={{ alignItems: 'flex-start', gap: 8, marginTop: 12 }}>
        <Avatar name={u.name} color={u.avatarColor} size={76} />
        <T v="title" accessibilityRole="header">{u.name}</T>
        <T v="caption">@{u.username}{u.bio ? ` · ${u.bio}` : ''}</T>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 6, alignSelf: 'stretch' }}>
          {[[t('prof.statSets'), sum?.sets ?? 0], [t('prof.statFigs'), sum?.minifigs ?? 0], [t('prof.statParts'), sum?.parts ?? 0]].map(([l, v]) => (
            <View key={l as string} style={{ flex: 1, backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, borderRadius: 12, padding: 10 }}><T v="price" style={{ fontSize: 20 }}>{v}</T><T v="caption">{l}</T></View>
          ))}
        </View>
        <View style={{ flexDirection: 'row', gap: 8, alignSelf: 'stretch', marginTop: 4 }}>
          <Btn label={t('edit.title')} icon="pencil" variant="secondary" style={{ flex: 1 }} onPress={() => router.push('/editar-perfil')} />
          <Btn label={t('prof.viewPublic')} icon="globe" variant="secondary" style={{ flex: 1 }} disabled={!p.showInCommunity} onPress={() => router.push({ pathname: '/user/[username]', params: { username: u.username } })} />
        </View>
      </View>

      {u.role === 'admin' ? (
        <Group title={t('prof.admin')}>
          <Row icon="community" label={t('prof.users')} value={t('prof.manage')} onPress={() => router.push('/admin')} />
        </Group>
      ) : null}

      <Group title={t('prof.privacy')}>
        <SwitchRow label={t('prof.showInCommunity')} sub={p.showInCommunity ? t('prof.publicSub') : t('prof.privateSub')} value={p.showInCommunity} onChange={(v) => upd.mutate({ privacy: { showInCommunity: v } })} />
        <SwitchRow label={t('prof.showFigs')} value={p.showMinifigs} disabled={!p.showInCommunity} onChange={(v) => upd.mutate({ privacy: { showMinifigs: v } })} />
        <SwitchRow label={t('prof.showState')} sub={t('prof.showStateSub')} value={p.showItemState} disabled={!p.showInCommunity} onChange={(v) => upd.mutate({ privacy: { showItemState: v } })} />
        <SwitchRow label={t('prof.showValues')} sub={t('prof.hiddenDefault')} value={p.showValuations} disabled={!p.showInCommunity} onChange={(v) => upd.mutate({ privacy: { showValuations: v } })} />
        <Row icon="eyeoff" label={t('prof.privateNotes')} value={t('prof.neverPublished')} />
      </Group>

      <Group title={t('prof.appearance')}>
        <View style={{ padding: 14, gap: 8 }}><View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}><Icon name="moon" size={20} /><T v="callout">{t('prof.theme')}</T></View>
          <Segmented label={t('prof.theme')} value={s.theme} onChange={(theme) => upd.mutate({ theme })} options={[['system', t('prof.system')], ['light', t('prof.light')], ['dark', t('prof.dark')]]} /></View>
        <View style={{ padding: 14, gap: 8 }}><View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}><Icon name="palette" size={20} /><T v="callout">{t('prof.accent')}</T></View>
          <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
            {(Object.keys(accents) as Accent[]).map((k) => (
              <Pressable key={k} accessibilityRole="radio" accessibilityLabel={t(`accent.${k}`)} accessibilityState={{ checked: s.accent === k }} onPress={() => { tap(); upd.mutate({ accent: k }); }}
                style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: s.accent === k ? c.text : 'transparent' }}>
                <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: accents[k][mode] }} />
              </Pressable>
            ))}
            <T v="caption">{t(`accent.${s.accent}`)}</T>
          </View></View>
      </Group>

      <Group title={t('prof.notifications')}>
        <SwitchRow label={t('prof.allowNotif')} value={n.enabled} onChange={(v) => upd.mutate({ notifications: { enabled: v } })} />
        <SwitchRow label={t('prof.valueChanges')} sub={t('prof.valueChangesSub')} value={n.valueChanges} disabled={!n.enabled} onChange={(v) => upd.mutate({ notifications: { valueChanges: v } })} />
        <SwitchRow label={t('prof.communityAct')} value={n.community} disabled={!n.enabled} onChange={(v) => upd.mutate({ notifications: { community: v } })} />
        <SwitchRow label={t('prof.releases')} value={n.releases} disabled={!n.enabled} onChange={(v) => upd.mutate({ notifications: { releases: v } })} />
        <SwitchRow label={t('prof.missingRem')} sub={t('prof.missingRemSub')} value={n.missingReminders} disabled={!n.enabled} onChange={(v) => upd.mutate({ notifications: { missingReminders: v } })} />
      </Group>

      <Group title={t('tabs.collection')}>
        <View style={{ padding: 14, gap: 8 }}><View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}><Icon name="book" size={20} /><T v="callout">{t('prof.language')}</T></View>
          <Segmented label={t('prof.language')} value={s.language ?? 'es'} onChange={(language) => upd.mutate({ language })} options={[['es', 'Español'], ['en', 'English']]} /></View>
        <View style={{ padding: 14, gap: 8 }}><View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}><Icon name="globe" size={20} /><T v="callout">{t('prof.currency')}</T></View>
          <Segmented label={t('prof.currency')} value={s.currency ?? 'MXN'} onChange={(currency) => upd.mutate({ currency })} options={[['MXN', t('prof.pesos')], ['USD', t('prof.dollars')]]} />
          <T v="caption">{t('prof.currencyNote')}</T></View>
        <Row icon="collection" label={t('prof.priceSource')} value={server.data?.bricklink ? 'BrickLink' : t('prof.ownEstimate')} />
        <Row icon="download" label={t('prof.export')} value="CSV" onPress={async () => {
          const r = await fetch(`${API_URL}/me/export.csv`, { headers: { Authorization: `Bearer ${useAuth.getState().token}` } });
          if (Platform.OS === 'web') { const b = await r.blob(); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'lewis-bricks.csv'; a.click(); }
          else await Share.share({ title: 'lewis-bricks.csv', message: await r.text() });
        }} />
      </Group>

      <Group title={t('prof.account')}>
        <Row icon="logout" label={t('prof.logout')} onPress={out} />
        <Row icon="trash" label={t('prof.deleteBtn')} danger onPress={askDelete} />
      </Group>
      <ConfirmModal visible={confirmDelete} destructive title={t('prof.deleteQ')} body={t('prof.deleteBody')} confirmLabel={t('prof.deleteBtn')}
        loading={deleting} error={deleteErr} onConfirm={removeAccount} onCancel={() => setConfirmDelete(false)} />
      <T v="caption" center style={{ marginTop: 22 }}>{t('prof.legal', { v: Constants.expoConfig?.version ?? '' })}</T>
      <T v="caption" center style={{ marginTop: 6 }}>{t('prof.estimates')}</T>
      {/* Aviso obligatorio de los términos del API de BrickLink (texto literal): solo si el servidor usa BrickLink. */}
      {server.data?.bricklink ? <T v="caption" center style={{ marginTop: 6 }}>The term 'BrickLink' is a trademark of the LEGO Group BrickLink. This application uses the BrickLink API but is not endorsed or certified by LEGO BrickLink, Inc.</T> : null}
    </Screen>
  );
}
