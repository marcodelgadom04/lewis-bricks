import React, { useState } from 'react';
import { View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCollection, useCollector, useMe } from '@/api/hooks';
import { useTheme } from '@/theme/theme';
import { Avatar, ErrorBox, Glass, GridTile, Icon, IconBtn, Loading, Photo, Pressable2, Screen, T, Tags, ViewToggle, FadeSwap, animateLayout, copyTags, displayName, publicSub, tap } from '@/components/ui';

export default function UserScreen() {
  const { username } = useLocalSearchParams<{ username: string }>();
  const router = useRouter(); const { c } = useTheme();
  const q = useCollector(username); const col = useCollection(); const me = useMe();
  const [f, setF] = useState<'set' | 'fig'>('set'); const [view, setView] = useState<'grid' | 'list'>('grid');
  if (q.isLoading) return <Screen tabs={false}><Loading /></Screen>;
  if (q.error || !q.data) return <Screen tabs={false}><IconBtn name="back" label="Volver" onPress={() => router.back()} /><ErrorBox message={(q.error as Error)?.message ?? 'Perfil no disponible'} /></Screen>;
  const { profile, items } = q.data;
  const shown = items.filter((i) => i.type === f);
  const isMe = me.data?.username === profile.username;
  const owned = new Set(col.data?.items.map((i) => i.catalogId));
  const open = (id: string) => router.push({ pathname: '/item/[id]', params: { id, u: profile.username } });
  return (
    <Screen tabs={false}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Glass radius={22}><IconBtn name="back" label="Volver" onPress={() => router.back()} /></Glass>
      </View>
      <View style={{ gap: 8, marginTop: 8 }}>
        <Avatar name={profile.name} color={profile.avatarColor} size={76} />
        <T v="title" accessibilityRole="header">{profile.name}</T>
        <T v="caption">@{profile.username}{profile.bio ? ` · ${profile.bio}` : ''} · Desde {profile.since}</T>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 6 }} accessibilityLabel="Filtrar colección">
          {([['set', profile.counts.sets, 'sets'], ['fig', profile.counts.minifigs, 'minifiguras']] as const).map(([k, n, l]) => (
            <Pressable2 key={k} on={f === k} onPress={() => { tap(); animateLayout(); setF(k); }} label={`${n} ${l}`}><T v="price" style={{ fontSize: 20 }} color={f === k ? c.selFg : c.text}>{n}</T><T v="caption" color={f === k ? c.selFg : c.text2}>{l}</T></Pressable2>
          ))}
          <View style={{ flex: 1, backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, borderRadius: 12, padding: 10 }}><T v="price" style={{ fontSize: 20 }}>{profile.counts.posts}</T><T v="caption">publicaciones</T></View>
        </View>
      </View>
      <View style={{ flexDirection: 'row', gap: 10, backgroundColor: c.surface2, borderRadius: 12, padding: 12, marginTop: 14 }}>
        <Icon name="privacy" size={20} /><T v="caption" style={{ flex: 1 }}>{isMe ? 'Así ven tu colección los demás.' : `Ves solo lo que ${profile.name.split(' ')[0]} comparte.`} Valuaciones y notas privadas ocultas.</T>
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 20, marginBottom: 10 }}>
        <T v="headline">{f === 'set' ? 'Sets' : 'Minifiguras'} · {shown.length}</T><ViewToggle value={view} onChange={(v) => { animateLayout(); setView(v); }} />
      </View>
      <FadeSwap swapKey={`${f}|${view}`}>
      {view === 'grid' ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
          {shown.map((pc, i) => <View key={pc.item.id + i} style={{ width: '47.5%' }}><GridTile item={pc.item} title={displayName(pc.item)} sub={publicSub(pc)} owned={!isMe && owned.has(pc.item.id)} onPress={() => open(pc.item.id)} /></View>)}
        </View>
      ) : shown.map((pc, i) => (
        <Pressable2 key={pc.item.id + i} row onPress={() => open(pc.item.id)} label={displayName(pc.item)}>
          <Photo item={pc.item} size={64} rounded={10} />
          <View style={{ flex: 1, gap: 4 }}><T v="callout" lines={2} style={{ fontWeight: '600' }}>{displayName(pc.item)}</T><T v="code">{pc.item.code}</T>{pc.condition ? <Tags tags={copyTags({ type: pc.type, condition: pc.condition, presentation: pc.presentation ?? undefined, integrity: pc.integrity ?? undefined })} /> : null}</View>
          <T v="caption">{pc.item.theme}{'\n'}{pc.item.year ?? ''}</T>
        </Pressable2>
      ))}
      </FadeSwap>
    </Screen>
  );
}
