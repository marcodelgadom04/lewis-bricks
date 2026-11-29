import React, { useState } from 'react';
import { Alert, Platform, Pressable, Share, View } from 'react-native';
import { useRouter } from 'expo-router';
import Constants from 'expo-constants';
import { useCollection, useMe, useUpdateSettings } from '@/api/hooks';
import { API_URL, api } from '@/api/client';
import { useAuth } from '@/store/auth';
import { useTheme } from '@/theme/theme';
import { accents, type Accent } from '@/theme/tokens';
import { Avatar, Btn, Group, Icon, Loading, Row, Screen, Segmented, SwitchRow, T, tap } from '@/components/ui';

export default function Perfil() {
  const { c, mode } = useTheme(); const router = useRouter();
  const me = useMe(); const col = useCollection(); const upd = useUpdateSettings(); const logout = useAuth((s) => s.logout);
  const [confirmDelete, setConfirmDelete] = useState(false);
  if (!me.data) return <Screen><Loading /></Screen>;
  const removeAccount = async () => {
    try { await api('/me', { method: 'DELETE' }); await out(); }
    catch (e) { Alert.alert('No se pudo eliminar la cuenta', (e as Error).message); }
  };
  // En iOS/Android se usa la alerta nativa: nunca queda tapada por la barra de pestañas.
  const askDelete = () => Platform.OS === 'web' ? setConfirmDelete(true) : Alert.alert(
    '¿Eliminar tu cuenta?', 'Se borran tu colección, publicaciones y ajustes. No se puede deshacer.',
    [{ text: 'Cancelar', style: 'cancel' }, { text: 'Eliminar cuenta', style: 'destructive', onPress: removeAccount }],
  );
  const u = me.data; const s = u.settings; const n = s.notifications; const p = s.privacy; const sum = col.data?.summary;
  const out = () => logout();
  return (
    <Screen>
      <View style={{ alignItems: 'flex-start', gap: 8, marginTop: 12 }}>
        <Avatar name={u.name} color={u.avatarColor} size={76} />
        <T v="title" accessibilityRole="header">{u.name}</T>
        <T v="caption">@{u.username}{u.bio ? ` · ${u.bio}` : ''}</T>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 6, alignSelf: 'stretch' }}>
          {[['sets', sum?.sets ?? 0], ['minifiguras', sum?.minifigs ?? 0], ['piezas', sum?.parts ?? 0]].map(([l, v]) => (
            <View key={l as string} style={{ flex: 1, backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, borderRadius: 12, padding: 10 }}><T v="price" style={{ fontSize: 20 }}>{v}</T><T v="caption">{l}</T></View>
          ))}
        </View>
        <View style={{ flexDirection: 'row', gap: 8, alignSelf: 'stretch', marginTop: 4 }}>
          <Btn label="Editar perfil" icon="pencil" variant="secondary" style={{ flex: 1 }} onPress={() => router.push('/editar-perfil')} />
          <Btn label="Ver como público" icon="globe" variant="secondary" style={{ flex: 1 }} disabled={!p.showInCommunity} onPress={() => router.push({ pathname: '/user/[username]', params: { username: u.username } })} />
        </View>
      </View>

      {u.role === 'admin' ? (
        <Group title="Administración">
          <Row icon="community" label="Usuarios registrados" value="Ver y gestionar" onPress={() => router.push('/admin')} />
        </Group>
      ) : null}

      <Group title="Privacidad y Comunidad">
        <SwitchRow label="Aparecer en Comunidad" sub={p.showInCommunity ? 'Tu perfil y colección son públicos.' : 'Privada. Nadie puede ver tu colección.'} value={p.showInCommunity} onChange={(v) => upd.mutate({ privacy: { showInCommunity: v } })} />
        <SwitchRow label="Mostrar minifiguras" value={p.showMinifigs} disabled={!p.showInCommunity} onChange={(v) => upd.mutate({ privacy: { showMinifigs: v } })} />
        <SwitchRow label="Mostrar estado de cada pieza" sub="Condición y si está armado" value={p.showItemState} disabled={!p.showInCommunity} onChange={(v) => upd.mutate({ privacy: { showItemState: v } })} />
        <SwitchRow label="Mostrar valuaciones" sub="Oculto por defecto" value={p.showValuations} disabled={!p.showInCommunity} onChange={(v) => upd.mutate({ privacy: { showValuations: v } })} />
        <Row icon="eyeoff" label="Notas privadas y precio pagado" value="Nunca se publican" />
      </Group>

      <Group title="Apariencia">
        <View style={{ padding: 14, gap: 8 }}><View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}><Icon name="moon" size={20} /><T v="callout">Tema</T></View>
          <Segmented label="Tema" value={s.theme} onChange={(theme) => upd.mutate({ theme })} options={[['system', 'Sistema'], ['light', 'Claro'], ['dark', 'Oscuro']]} /></View>
        <View style={{ padding: 14, gap: 8 }}><View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}><Icon name="palette" size={20} /><T v="callout">Color de acento</T></View>
          <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
            {(Object.keys(accents) as Accent[]).map((k) => (
              <Pressable key={k} accessibilityRole="radio" accessibilityLabel={accents[k].label} accessibilityState={{ checked: s.accent === k }} onPress={() => { tap(); upd.mutate({ accent: k }); }}
                style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: s.accent === k ? c.text : 'transparent' }}>
                <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: accents[k][mode] }} />
              </Pressable>
            ))}
            <T v="caption">{accents[s.accent].label}</T>
          </View></View>
      </Group>

      <Group title="Notificaciones">
        <SwitchRow label="Permitir notificaciones" value={n.enabled} onChange={(v) => upd.mutate({ notifications: { enabled: v } })} />
        <SwitchRow label="Cambios de valuación" sub="Cuando un set tuyo sube o baja" value={n.valueChanges} disabled={!n.enabled} onChange={(v) => upd.mutate({ notifications: { valueChanges: v } })} />
        <SwitchRow label="Actividad de la comunidad" value={n.community} disabled={!n.enabled} onChange={(v) => upd.mutate({ notifications: { community: v } })} />
        <SwitchRow label="Lanzamientos y retiros" value={n.releases} disabled={!n.enabled} onChange={(v) => upd.mutate({ notifications: { releases: v } })} />
        <SwitchRow label="Recordatorio de faltantes" sub="Sets y minifiguras incompletos" value={n.missingReminders} disabled={!n.enabled} onChange={(v) => upd.mutate({ notifications: { missingReminders: v } })} />
      </Group>

      <Group title="Colección">
        <View style={{ padding: 14, gap: 8 }}><View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}><Icon name="book" size={20} /><T v="callout">Idioma</T></View>
          <Segmented label="Idioma" value={s.language ?? 'es'} onChange={(language) => upd.mutate({ language })} options={[['es', 'Español'], ['en', 'English']]} />
          {s.language === 'en' ? <T v="caption">English is coming soon: for now the app stays in Spanish.</T> : null}</View>
        <View style={{ padding: 14, gap: 8 }}><View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}><Icon name="globe" size={20} /><T v="callout">Moneda</T></View>
          <Segmented label="Moneda" value={s.currency ?? 'MXN'} onChange={(currency) => upd.mutate({ currency })} options={[['MXN', 'Pesos (MXN)'], ['USD', 'Dólares (USD)']]} />
          <T v="caption">Toda tu colección y los precios se muestran en esta moneda, al tipo de cambio del día.</T></View>
        <Row icon="collection" label="Fuente de precios" value="Estimación propia" />
        <Row icon="download" label="Exportar colección" value="CSV" onPress={async () => {
          const r = await fetch(`${API_URL}/me/export.csv`, { headers: { Authorization: `Bearer ${useAuth.getState().token}` } });
          if (Platform.OS === 'web') { const b = await r.blob(); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'lewis-bricks.csv'; a.click(); }
          else await Share.share({ title: 'lewis-bricks.csv', message: await r.text() });
        }} />
      </Group>

      <Group title="Cuenta">
        <Row icon="logout" label="Cerrar sesión" onPress={out} />
        <Row icon="trash" label="Eliminar cuenta" danger onPress={askDelete} />
      </Group>
      {confirmDelete ? (
        <View accessibilityRole="alert" style={{ marginTop: 12, backgroundColor: c.errorBg, borderRadius: 14, padding: 14, gap: 10 }}>
          <T color={c.error} style={{ fontWeight: '600' }}>¿Eliminar tu cuenta?</T>
          <T v="caption" color={c.error}>Se borran tu colección, publicaciones y ajustes. No se puede deshacer.</T>
          <Btn label="Eliminar cuenta" variant="danger" icon="trash" onPress={removeAccount} />
          <Btn label="Cancelar" variant="ghost" onPress={() => setConfirmDelete(false)} />
        </View>
      ) : null}
      <T v="caption" center style={{ marginTop: 22 }}>Lewis Bricks {Constants.expoConfig?.version ?? ''} · LEGO® es una marca del Grupo LEGO, que no patrocina esta app.</T>
      <T v="caption" center style={{ marginTop: 6 }}>Los valores de la app son estimaciones, no precios oficiales. Pueden variar y no son una oferta de compra o venta.</T>
      {/* Aviso obligatorio de los términos del API de BrickLink (texto literal). */}
      <T v="caption" center style={{ marginTop: 6 }}>The term 'BrickLink' is a trademark of the LEGO Group BrickLink. This application uses the BrickLink API but is not endorsed or certified by LEGO BrickLink, Inc.</T>
    </Screen>
  );
}
