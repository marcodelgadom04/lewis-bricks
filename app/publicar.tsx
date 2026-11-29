import React, { useState } from 'react';
import { Platform, Pressable, ScrollView, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCollection, useMe, usePublish, useUpdateSettings } from '@/api/hooks';
import { useTheme } from '@/theme/theme';
import { Btn, Empty, ErrorBox, Field, IconBtn, Photo, SwitchRow, T, copyTags, displayName, tap, SheetKeyboard, SheetFooter, FormScrollView } from '@/components/ui';
import { useT } from '@/lib/i18n';

export default function Publicar() {
  const { cid } = useLocalSearchParams<{ cid?: string }>();
  const { c } = useTheme(); const router = useRouter(); const ins = useSafeAreaInsets(); const { t } = useT();
  const col = useCollection(); const me = useMe(); const pub = usePublish(); const upd = useUpdateSettings();
  const pool = (col.data?.items ?? []).filter((i) => i.type !== 'part');
  const [sel, setSel] = useState<string | undefined>(cid);
  const [note, setNote] = useState(''); const [showState, setShowState] = useState(true); const [showValue, setShowValue] = useState(false);
  const current = pool.find((p) => p.cid === sel) ?? pool[0];
  const visible = me.data?.settings.privacy.showInCommunity;
  const header = <View style={{ flexDirection: "row", alignItems: "center", justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 18, paddingBottom: 12, backgroundColor: c.surface, zIndex: 2 }}><View><T v="headline" accessibilityRole="header">{t('common.shareCommunity')}</T><T v="caption">{t('pub.subtitle')}</T></View><IconBtn name="close" label={t('common.close')} onPress={() => router.back()} /></View>;
  if (!visible) return (
    <View style={{ flex: 1, backgroundColor: c.surface }}>{header}
      <View style={{ padding: 16 }}><Empty icon="privacy" title={t('pub.privateTitle')} body={t('pub.privateBody')} action={<Btn label={t('pub.makePublic')} icon="globe" loading={upd.isPending} onPress={() => upd.mutate({ privacy: { showInCommunity: true } })} />} /></View>
    </View>
  );
  if (!current) return <View style={{ flex: 1, backgroundColor: c.surface }}>{header}<View style={{ padding: 16 }}><Empty icon="collection" title={t('pub.first')} /></View></View>;
  return (
    <SheetKeyboard style={{ backgroundColor: c.surface }}>
      {header}
      <View style={{ flex: 1, overflow: 'hidden' }}><FormScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 20 }}>
        <T v="label" style={{ marginTop: 14, marginBottom: 8 }}>{t('pub.copy')}</T>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {pool.map((p) => (
            <Pressable key={p.cid} accessibilityRole="radio" accessibilityState={{ checked: p.cid === current.cid }} accessibilityLabel={`${displayName(p.item)} ${p.item.code}`} onPress={() => { tap(); setSel(p.cid); }} style={{ width: 84, gap: 4 }}>
              <View style={{ borderRadius: 12, borderWidth: 2.5, borderColor: p.cid === current.cid ? c.text : 'transparent' }}><Photo item={p.item} size={78} rounded={10} /></View>
              <T v="code" style={{ fontSize: 12 }} lines={1}>{p.item.code}</T>
            </Pressable>
          ))}
        </ScrollView>
        <Field label={t('pub.note')} value={note} onChange={setNote} placeholder={t('pub.notePh', { name: displayName(current.item) })} multiline maxLength={280} />
        <View style={{ marginTop: 12, borderTopWidth: 1, borderTopColor: c.border }}>
          <SwitchRow label={t('pub.showState')} sub={copyTags(current).map((t) => t.text).join(' · ')} value={showState} onChange={setShowState} />
          <SwitchRow label={t('pub.showValue')} sub={t('pub.hiddenDefault')} value={showValue} onChange={setShowValue} />
        </View>
        <T v="caption" style={{ marginTop: 10 }}>{t('pub.footer')}</T>
        {pub.error ? <ErrorBox message={(pub.error as Error).message} /> : null}
      </FormScrollView></View>
      <SheetFooter>
        <Btn label={t('pub.publish')} icon="share" loading={pub.isPending} onPress={() => pub.mutate({ copyId: current.cid, note, showState, showValue }, { onSuccess: () => { router.dismissAll?.(); requestAnimationFrame(() => router.navigate({ pathname: '/comunidad', params: { tab: 'feed' } })); } })} />
      </SheetFooter>
    </SheetKeyboard>
  );
}
