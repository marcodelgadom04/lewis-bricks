import React, { useDeferredValue, useState } from 'react';
import { Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useAdminAction, useAdminUsers, useMe } from '@/api/hooks';
import type { AdminUser } from '@/api/types';
import { useTheme } from '@/theme/theme';
import { Avatar, Btn, Empty, ErrorBox, Field, IconBtn, Loading, Screen, SearchField, Segmented, T, Tag } from '@/components/ui';
import { useT } from '@/lib/i18n';

export default function Admin() {
  const { c } = useTheme(); const router = useRouter(); const me = useMe(); const { t } = useT();
  const isAdmin = me.data?.role === 'admin';
  const [q, setQ] = useState(''); const dq = useDeferredValue(q);
  const [filter, setFilter] = useState<'all' | 'active' | 'disabled'>('all');
  const users = useAdminUsers(dq, isAdmin); const act = useAdminAction();
  const [showNew, setShowNew] = useState(false); const [email, setEmail] = useState(''); const [name, setName] = useState(''); const [username, setUsername] = useState('');
  const [confirm, setConfirm] = useState<string | null>(null);

  if (!isAdmin) return <Screen tabs={false}><IconBtn name="back" label={t('common.back')} onPress={() => router.back()} /><ErrorBox message={t('admin.only')} /></Screen>;
  const list = (users.data?.items ?? []).filter((u) => filter === 'all' || u.status === filter);
  const tot = users.data?.totals;
  const err = (act.create.error || act.update.error || act.remove.error) as Error | null;

  return (
    <Screen tabs={false}>
      <IconBtn name="back" label={t('common.back')} onPress={() => router.back()} style={{ marginLeft: -8 }} />
      <T v="title" accessibilityRole="header" style={{ marginTop: 4 }}>{t('prof.users')}</T>
      <T v="caption" style={{ marginTop: 4 }}>{t('admin.onlyYou')}</T>
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 14 }}>
        {[[t('admin.total'), tot?.total], [t('admin.active'), tot?.active], [t('admin.disabled'), tot?.disabled]].map(([l, n]) => (
          <View key={l as string} style={{ flex: 1, backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, borderRadius: 12, padding: 10 }}><T v="price" style={{ fontSize: 20 }}>{n ?? 0}</T><T v="caption">{l}</T></View>
        ))}
      </View>
      <View style={{ marginTop: 14, gap: 10 }}>
        <SearchField compact value={q} onChange={setQ} placeholder={t('admin.search')} />
        <Segmented label={t('admin.filter')} value={filter} onChange={setFilter} options={[['all', t('common.allM')], ['active', t('admin.active')], ['disabled', t('admin.disabled')]]} />
        <Btn label={showNew ? t('admin.cancelNew') : t('admin.new')} icon={showNew ? 'close' : 'plus'} variant="secondary" onPress={() => setShowNew(!showNew)} />
      </View>
      {showNew ? (
        <View style={{ backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, borderRadius: 16, padding: 14, marginTop: 10 }}>
          <Field label={t('common.name')} value={name} onChange={setName} autoCapitalize="words" />
          <Field label={t('common.email')} value={email} onChange={setEmail} keyboardType="email-address" autoCapitalize="none" />
          <Field label={t('common.username')} value={username} onChange={(s) => setUsername(s.toLowerCase())} autoCapitalize="none" />
          <T v="caption" style={{ marginTop: 10 }}>{t('admin.noPassword')}</T>
          <Btn label={t('admin.create')} icon="check" style={{ marginTop: 12 }} loading={act.create.isPending} disabled={!name || !email || !username}
            onPress={() => act.create.mutate({ email, name, username }, { onSuccess: () => { setShowNew(false); setEmail(''); setName(''); setUsername(''); } })} />
        </View>
      ) : null}
      {err ? <ErrorBox message={err.message} /> : null}
      <View style={{ marginTop: 14 }}>
        {users.isLoading ? <Loading /> : !list.length ? <Empty icon="user" title={t('admin.none')} body={t('admin.noneBody')} /> : list.map((u) => (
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
  const { c } = useTheme(); const { t } = useT();
  const providers = u.providers.length ? u.providers.map((p) => (p === 'google' ? 'Google' : p === 'apple' ? 'Apple' : t('admin.emailProvider'))).join(' · ') : t('admin.noAccess');
  return (
    <View style={{ backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, borderRadius: 14, padding: 12, marginBottom: 8, gap: 10, opacity: u.status === 'disabled' ? 0.75 : 1 }}>
      <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
        <Avatar name={u.name} color={u.status === 'disabled' ? '#8B9299' : '#3A4A5C'} />
        <View style={{ flex: 1 }}>
          <T v="callout" style={{ fontWeight: '600' }}>{u.name}{self ? t('common.you') : ''}</T>
          <T v="caption" lines={1}>{u.email} · @{u.username}</T>
          <T v="caption">{t('admin.meta', { providers, n: u.copies, date: u.createdAt.slice(0, 10) })}</T>
        </View>
      </View>
      <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
        {u.role === 'admin' ? <Tag text={t('admin.adminTag')} tone="ok" /> : null}
        <Tag text={u.status === 'active' ? t('admin.activeTag') : t('admin.disabledTag')} tone={u.status === 'active' ? 'ok' : 'warn'} />
      </View>
      {!self ? (confirming ? (
        <View style={{ gap: 8 }} accessibilityRole="alert">
          <T v="caption" color={c.error}>{t('admin.deleteBody')}</T>
          <View style={{ flexDirection: 'row', gap: 8 }}><Btn label={t('common.delete')} variant="danger" icon="trash" style={{ flex: 1 }} onPress={onDelete} /><Btn label={t('common.cancel')} variant="secondary" style={{ flex: 1 }} onPress={onCancel} /></View>
        </View>
      ) : (
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Btn label={u.status === 'active' ? t('admin.deactivate') : t('admin.activate')} variant="secondary" style={{ flex: 1 }} onPress={onToggle} />
          <Pressable accessibilityRole="button" accessibilityLabel={t('admin.deleteNamed', { name: u.name })} onPress={onAskDelete} style={{ minHeight: 52, paddingHorizontal: 16, borderRadius: 14, alignItems: 'center', justifyContent: 'center' }}><T v="callout" color={c.error} style={{ fontWeight: '600' }}>{t('common.delete')}</T></Pressable>
        </View>
      )) : null}
    </View>
  );
}
