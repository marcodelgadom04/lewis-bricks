import React, { useDeferredValue, useState } from 'react';
import { Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useAdminAction, useAdminUsers, useMe } from '@/api/hooks';
import type { AdminUser } from '@/api/types';
import { useTheme } from '@/theme/theme';
import { Avatar, Btn, Empty, ErrorBox, Field, IconBtn, Loading, Screen, SearchField, Segmented, T, Tag } from '@/components/ui';

export default function Admin() {
  const { c } = useTheme(); const router = useRouter(); const me = useMe();
  const isAdmin = me.data?.role === 'admin';
  const [q, setQ] = useState(''); const dq = useDeferredValue(q);
  const [filter, setFilter] = useState<'all' | 'active' | 'disabled'>('all');
  const users = useAdminUsers(dq, isAdmin); const act = useAdminAction();
  const [showNew, setShowNew] = useState(false); const [email, setEmail] = useState(''); const [name, setName] = useState(''); const [username, setUsername] = useState('');
  const [confirm, setConfirm] = useState<string | null>(null);

  if (!isAdmin) return <Screen tabs={false}><IconBtn name="back" label="Volver" onPress={() => router.back()} /><ErrorBox message="Solo el administrador puede ver esta sección." /></Screen>;
  const list = (users.data?.items ?? []).filter((u) => filter === 'all' || u.status === filter);
  const t = users.data?.totals;
  const err = (act.create.error || act.update.error || act.remove.error) as Error | null;

  return (
    <Screen tabs={false}>
      <IconBtn name="back" label="Volver" onPress={() => router.back()} style={{ marginLeft: -8 }} />
      <T v="title" accessibilityRole="header" style={{ marginTop: 4 }}>Usuarios registrados</T>
      <T v="caption" style={{ marginTop: 4 }}>Solo tú, como administrador, ves esta sección.</T>
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 14 }}>
        {[['Total', t?.total], ['Activos', t?.active], ['Desactivados', t?.disabled]].map(([l, n]) => (
          <View key={l as string} style={{ flex: 1, backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, borderRadius: 12, padding: 10 }}><T v="price" style={{ fontSize: 20 }}>{n ?? 0}</T><T v="caption">{l}</T></View>
        ))}
      </View>
      <View style={{ marginTop: 14, gap: 10 }}>
        <SearchField compact value={q} onChange={setQ} placeholder="Buscar por nombre, correo o usuario" />
        <Segmented label="Filtrar usuarios" value={filter} onChange={setFilter} options={[['all', 'Todos'], ['active', 'Activos'], ['disabled', 'Desactivados']]} />
        <Btn label={showNew ? 'Cancelar alta' : 'Dar de alta un usuario'} icon={showNew ? 'close' : 'plus'} variant="secondary" onPress={() => setShowNew(!showNew)} />
      </View>
      {showNew ? (
        <View style={{ backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, borderRadius: 16, padding: 14, marginTop: 10 }}>
          <Field label="Nombre" value={name} onChange={setName} autoCapitalize="words" />
          <Field label="Correo" value={email} onChange={setEmail} keyboardType="email-address" autoCapitalize="none" />
          <Field label="Usuario" value={username} onChange={(s) => setUsername(s.toLowerCase())} autoCapitalize="none" />
          <T v="caption" style={{ marginTop: 10 }}>No se asigna contraseña. La persona entra con Apple o Google usando ese correo, o con “¿Olvidaste tu contraseña?”.</T>
          <Btn label="Crear usuario" icon="check" style={{ marginTop: 12 }} loading={act.create.isPending} disabled={!name || !email || !username}
            onPress={() => act.create.mutate({ email, name, username }, { onSuccess: () => { setShowNew(false); setEmail(''); setName(''); setUsername(''); } })} />
        </View>
      ) : null}
      {err ? <ErrorBox message={err.message} /> : null}
      <View style={{ marginTop: 14 }}>
        {users.isLoading ? <Loading /> : !list.length ? <Empty icon="user" title="Sin usuarios" body="Cambia la búsqueda o el filtro." /> : list.map((u) => (
          <UserRow key={u.id} u={u} self={u.id === me.data?.id} confirming={confirm === u.id}
            onToggle={() => act.update.mutate({ id: u.id, status: u.status === 'active' ? 'disabled' : 'active' })}
            onAskDelete={() => setConfirm(u.id)} onCancel={() => setConfirm(null)}
            onDelete={() => act.remove.mutate(u.id, { onSuccess: () => setConfirm(null) })} />
        ))}
      </View>
    </Screen>
  );
}

function UserRow({ u, self, confirming, onToggle, onAskDelete, onCancel, onDelete }: { u: AdminUser; self: boolean; confirming: boolean; onToggle: () => void; onAskDelete: () => void; onCancel: () => void; onDelete: () => void }) {
  const { c } = useTheme();
  const providers = u.providers.length ? u.providers.map((p) => (p === 'google' ? 'Google' : p === 'apple' ? 'Apple' : 'Correo')).join(' · ') : 'Sin acceso aún';
  return (
    <View style={{ backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, borderRadius: 14, padding: 12, marginBottom: 8, gap: 10, opacity: u.status === 'disabled' ? 0.75 : 1 }}>
      <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
        <Avatar name={u.name} color={u.status === 'disabled' ? '#8B9299' : '#3A4A5C'} />
        <View style={{ flex: 1 }}>
          <T v="callout" style={{ fontWeight: '600' }}>{u.name}{self ? '  (tú)' : ''}</T>
          <T v="caption" lines={1}>{u.email} · @{u.username}</T>
          <T v="caption">{providers} · {u.copies} ejemplares · desde {u.createdAt.slice(0, 10)}</T>
        </View>
      </View>
      <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
        {u.role === 'admin' ? <Tag text="Administrador" tone="ok" /> : null}
        <Tag text={u.status === 'active' ? 'Activo' : 'Desactivado'} tone={u.status === 'active' ? 'ok' : 'warn'} />
      </View>
      {!self ? (confirming ? (
        <View style={{ gap: 8 }} accessibilityRole="alert">
          <T v="caption" color={c.error}>Se borran su cuenta, colección y publicaciones. No se puede deshacer.</T>
          <View style={{ flexDirection: 'row', gap: 8 }}><Btn label="Eliminar" variant="danger" icon="trash" style={{ flex: 1 }} onPress={onDelete} /><Btn label="Cancelar" variant="secondary" style={{ flex: 1 }} onPress={onCancel} /></View>
        </View>
      ) : (
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Btn label={u.status === 'active' ? 'Desactivar' : 'Activar'} variant="secondary" style={{ flex: 1 }} onPress={onToggle} />
          <Pressable accessibilityRole="button" accessibilityLabel={`Eliminar a ${u.name}`} onPress={onAskDelete} style={{ minHeight: 52, paddingHorizontal: 16, borderRadius: 14, alignItems: 'center', justifyContent: 'center' }}><T v="callout" color={c.error} style={{ fontWeight: '600' }}>Eliminar</T></Pressable>
        </View>
      )) : null}
    </View>
  );
}
