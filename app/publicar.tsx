import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCollection, useMe, usePublish, useUpdateSettings } from '@/api/hooks';
import { useTheme } from '@/theme/theme';
import { Btn, Empty, ErrorBox, Field, IconBtn, Photo, SwitchRow, T, Tags, copyTags, tap } from '@/components/ui';

export default function Publicar() {
  const { cid } = useLocalSearchParams<{ cid?: string }>();
  const { c } = useTheme(); const router = useRouter(); const ins = useSafeAreaInsets();
  const col = useCollection(); const me = useMe(); const pub = usePublish(); const upd = useUpdateSettings();
  const pool = (col.data?.items ?? []).filter((i) => i.type !== 'part');
  const [sel, setSel] = useState<string | undefined>(cid);
  const [note, setNote] = useState(''); const [showState, setShowState] = useState(true); const [showValue, setShowValue] = useState(false);
  const current = pool.find((p) => p.cid === sel) ?? pool[0];
  const visible = me.data?.settings.privacy.showInCommunity;
  const header = <View style={{ flexDirection: "row", alignItems: "center", justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 18, paddingBottom: 12, backgroundColor: c.surface, zIndex: 2 }}><View><T v="headline" accessibilityRole="header">Compartir en Comunidad</T><T v="caption">Tú decides qué se ve</T></View><IconBtn name="close" label="Cerrar" onPress={() => router.back()} /></View>;
  if (!visible) return (
    <View style={{ flex: 1, backgroundColor: c.surface }}>{header}
      <View style={{ padding: 16 }}><Empty icon="privacy" title="Tu colección es privada" body="Para publicar, activa “Aparecer en Comunidad”. Valuaciones y notas privadas siguen ocultas." action={<Btn label="Hacer pública y continuar" icon="globe" loading={upd.isPending} onPress={() => upd.mutate({ privacy: { showInCommunity: true } })} />} /></View>
    </View>
  );
  if (!current) return <View style={{ flex: 1, backgroundColor: c.surface }}>{header}<View style={{ padding: 16 }}><Empty icon="collection" title="Primero registra un set o minifigura" /></View></View>;
  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1, backgroundColor: c.surface }}>
      {header}
      <View style={{ flex: 1, overflow: 'hidden' }}><ScrollView contentInsetAdjustmentBehavior="never" automaticallyAdjustContentInsets={false} contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 20 }} keyboardShouldPersistTaps="handled">
        <T v="label" style={{ marginTop: 14, marginBottom: 8 }}>Ejemplar</T>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {pool.map((p) => (
            <Pressable key={p.cid} accessibilityRole="radio" accessibilityState={{ checked: p.cid === current.cid }} accessibilityLabel={`${p.item.name} ${p.item.code}`} onPress={() => { tap(); setSel(p.cid); }} style={{ width: 84, gap: 4 }}>
              <View style={{ borderRadius: 12, borderWidth: 2.5, borderColor: p.cid === current.cid ? c.text : 'transparent' }}><Photo item={p.item} size={78} rounded={10} /></View>
              <T v="code" style={{ fontSize: 12 }} lines={1}>{p.item.code}</T>
            </Pressable>
          ))}
        </ScrollView>
        <Field label="Nota pública" value={note} onChange={setNote} placeholder={`Algo breve sobre ${current.item.nameEs ?? current.item.name}`} multiline maxLength={280} />
        <View style={{ marginTop: 12, borderTopWidth: 1, borderTopColor: c.border }}>
          <SwitchRow label="Mostrar estado" sub={copyTags(current).map((t) => t.text).join(' · ')} value={showState} onChange={setShowState} />
          <SwitchRow label="Mostrar valuación" sub="Oculta por defecto" value={showValue} onChange={setShowValue} />
        </View>
        <T v="caption" style={{ marginTop: 10 }}>Tu publicación aparecerá con tu nombre. Notas privadas y faltantes nunca se publican.</T>
        {pub.error ? <ErrorBox message={(pub.error as Error).message} /> : null}
      </ScrollView></View>
      <View style={{ padding: 16, paddingBottom: Math.max(ins.bottom, 16), borderTopWidth: 1, borderTopColor: c.border }}>
        <Btn label="Publicar" icon="share" loading={pub.isPending} onPress={() => pub.mutate({ copyId: current.cid, note, showState, showValue }, { onSuccess: () => { router.dismissAll?.(); router.navigate({ pathname: '/comunidad', params: { tab: 'feed' } }); } })} />
      </View>
    </KeyboardAvoidingView>
  );
}
