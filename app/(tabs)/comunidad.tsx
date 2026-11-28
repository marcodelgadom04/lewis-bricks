import React, { useEffect, useState } from 'react';
import { Pressable, RefreshControl, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCollectors, useMe, usePosts, useUpdateSettings } from '@/api/hooks';
import { useTheme } from '@/theme/theme';
import { CollectorRow, Empty, ErrorBox, FadeSwap, Icon, IconBtn, Loading, PostCard, Screen, Segmented, T } from '@/components/ui';

export default function Comunidad() {
  const { c } = useTheme(); const router = useRouter();
  const params = useLocalSearchParams<{ tab?: string }>();
  const [tab, setTab] = useState<'people' | 'feed'>(params.tab === 'feed' ? 'feed' : 'people');
  useEffect(() => { if (params.tab === 'feed') setTab('feed'); }, [params.tab]);
  const cols = useCollectors(); const posts = usePosts(); const me = useMe(); const upd = useUpdateSettings();
  const pub = me.data?.settings.privacy.showInCommunity;
  const q = tab === 'people' ? cols : posts;
  return (
    <Screen refresh={<RefreshControl refreshing={q.isRefetching} onRefresh={() => { q.refetch(); }} />}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 6 }}>
        <T v="display" accessibilityRole="header">Comunidad</T>
        <IconBtn name="share" label="Compartir un ejemplar" onPress={() => router.push('/publicar')} />
      </View>
      <View style={{ marginVertical: 14 }}><Segmented label="Vista de comunidad" value={tab} onChange={setTab} options={[['people', 'Coleccionistas'], ['feed', 'Publicaciones']]} /></View>
      <FadeSwap swapKey={tab}>
      {q.isLoading ? <Loading /> : q.error ? <ErrorBox message={(q.error as Error).message} onRetry={() => q.refetch()} /> : tab === 'people' ? (
        <>
          <T v="caption" style={{ marginBottom: 10 }}>{cols.data?.items.length ?? 0} coleccionistas con colección pública.</T>
          {cols.data?.items.map((col) => <CollectorRow key={col.username} col={col} me={col.username === me.data?.username} onPress={() => router.push({ pathname: '/user/[username]', params: { username: col.username } })} />)}
          {!pub ? (
            <View style={{ flexDirection: 'row', gap: 10, backgroundColor: c.surface2, borderRadius: 12, padding: 12, marginTop: 8, alignItems: 'center' }}>
              <Icon name="privacy" size={20} /><T v="caption" style={{ flex: 1 }}>Tu colección es privada y no aparece aquí.</T>
              <Pressable accessibilityRole="button" onPress={() => upd.mutate({ privacy: { showInCommunity: true } })} style={{ minHeight: 44, justifyContent: 'center' }}><T v="caption" color={c.text} style={{ fontWeight: '600', textDecorationLine: 'underline' }}>Hacerla pública</T></Pressable>
            </View>
          ) : null}
        </>
      ) : !posts.data?.items.length ? <Empty icon="community" title="Aún no hay publicaciones" body="Comparte un set o una minifigura de tu colección." /> : (
        posts.data.items.map((p) => <PostCard key={p.id} post={p} onAuthor={() => router.push({ pathname: '/user/[username]', params: { username: p.author.username } })} onItem={() => router.push({ pathname: '/item/[id]', params: { id: p.item.id, u: p.author.username } })} />)
      )}
      </FadeSwap>
    </Screen>
  );
}
