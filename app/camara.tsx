import { FigureSets } from '@/components/FigureSets';
import React, { useRef, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, ScrollView, StyleSheet, View, Linking } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImageManipulator from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { recognizePhoto, useCollection, useItem } from '@/api/hooks';
import type { Recognition } from '@/api/types';
import { Btn, Icon, IconBtn, Photo, T, displayName, tap } from '@/components/ui';
import { ThemeProvider } from '@/theme/theme';
import { useT } from '@/lib/i18n';

const W = '#F2F2EF';
type Status = 'live' | 'analyzing' | 'results' | 'nomatch' | 'error';

// La cámara siempre es oscura: botones y textos usan la paleta oscura para que se lean sobre el visor.
export default function CamaraScreen() { return <ThemeProvider pref="dark" accent="ambar"><Camara /></ThemeProvider>; }

function Camara() {
  const router = useRouter(); const ins = useSafeAreaInsets(); const { t } = useT();
  const [perm, requestPerm] = useCameraPermissions();
  const cam = useRef<CameraView>(null);
  const { setId } = useLocalSearchParams<{ setId?: string }>();
  const contextSet = useItem(setId);
  const collection = useCollection();
  const ownedCopy = (id: string) => collection.data?.items.find(copy => copy.catalogId === id)?.cid
    ?? collection.data?.setFigs?.find(fig => fig.item.id === id)?.fromSet.cid;
  const inContext = (id: string) => !!contextSet.data?.minifigs.some(fig => fig.id === id);
  const [kind, setKind] = useState<'set' | 'fig'>(setId ? 'fig' : 'set');
  const [status, setStatus] = useState<Status>('live');
  const [shot, setShot] = useState<string | null>(null);
  const [res, setRes] = useState<Recognition['items']>([]);
  const [pick, setPick] = useState<string | null>(null);
  const selectedFig = res.find(r => r.match?.id === pick)?.match;
  const selectedDetail = useItem(selectedFig?.type === 'fig' ? selectedFig.id : undefined);
  const [errMsg, setErrMsg] = useState('');
  const [cameraReady, setCameraReady] = useState(false);
  const [camError, setCamError] = useState(false);

  const activePhoto = useRef(0);
  const manual = () => {
    const candidate = res[0];
    router.replace({ pathname: '/explorar', params: { scanQuery: candidate?.externalId || candidate?.name || '' } });
  };
  /** Reduce a 1024 px JPEG (también convierte HEIC) y lo manda a identificar. */
  const analyze = async (uri: string) => {
    const attempt = ++activePhoto.current;
    setShot(uri);
    setRes([]);
    setStatus('analyzing');
    try {
      const small = await ImageManipulator.manipulateAsync(uri, [{ resize: { width: 1024 } }], { compress: 0.75, format: ImageManipulator.SaveFormat.JPEG, base64: true });
      if (attempt !== activePhoto.current) return;
      setShot(small.uri);
      if (!small.base64) throw new Error(t('cam.prepFail'));
      const r = await recognizePhoto(small.base64, kind, setId);
      if (attempt !== activePhoto.current) return;
      const withMatch = r.items.filter((i) => i.match);
      if (!withMatch.length) { setRes(r.items); setStatus('nomatch'); return; }
      setRes(withMatch); setPick(null); setStatus('results');
    } catch (e) { if (attempt === activePhoto.current) { setErrMsg((e as Error).message); setStatus('error'); } }
  };
  const capture = async () => {
    if (!cam.current || !cameraReady) { setErrMsg(t('cam.prepFail')); setStatus('error'); return; }
    tap();
    try {
      const p = await cam.current.takePictureAsync({ quality: 0.8, skipProcessing: Platform.OS === 'android' });
      await analyze(p.uri);
    } catch (e) { setErrMsg((e as Error).message); setStatus('error'); }
  };
  const fromGallery = async () => {
    tap();
    try {
      const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.9, allowsEditing: false });
      if (!r.canceled && r.assets[0]?.uri) await analyze(r.assets[0].uri);
    } catch (e) { setErrMsg((e as Error).message); setStatus('error'); }
  };
  const retake = () => { activePhoto.current++; if (shot) setCameraReady(false); setShot(null); setRes([]); setPick(null); setStatus('live'); };

  const top = (
    <View style={{ paddingTop: ins.top + 6, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      <IconBtn name="close" label={t('cam.close')} onPress={() => router.back()} style={{ backgroundColor: 'rgba(255,255,255,0.12)' }} />
      <View accessibilityRole="tablist" style={{ flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: 12, padding: 3 }}>
        {(['set', 'fig'] as const).map((k) => (
          <Pressable key={k} accessibilityRole="tab" accessibilityLabel={k === 'set' ? t('type.set') : t('type.fig')} accessibilityState={{ selected: kind === k }} onPress={() => { tap(); setKind(k); retake(); }} style={{ minHeight: 44, paddingHorizontal: 16, borderRadius: 9, justifyContent: 'center', backgroundColor: kind === k ? W : 'transparent' }}>
            <T v="callout" color={kind === k ? '#0A0B0C' : '#DADBD7'} style={{ fontWeight: '600' }}>{k === 'set' ? t('type.set') : t('type.fig')}</T>
          </Pressable>
        ))}
      </View>
      <View style={{ width: 44 }} />
    </View>
  );

  const stateCard = (icon: any, title: string, body: string, primary: React.ReactNode) => (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(12,13,14,0.86)', alignItems: 'center', justifyContent: 'center', padding: 28, gap: 12 }]} accessibilityRole="alert">
      <Icon name={icon} size={28} color={W} /><T v="headline" color={W} center>{title}</T><T v="caption" color="#BFC2BE" center>{body}</T>
      <View style={{ alignSelf: 'stretch', gap: 8, marginTop: 6 }}>{primary}<Btn label={t('cam.gallery')} variant="secondary" icon="gallery" onPress={fromGallery} /><Btn label={t('cam.manual')} variant="ghost" icon="search" onPress={manual} /></View>
    </View>
  );

  let body: React.ReactNode;
  if (!perm && !shot) body = <ActivityIndicator color={W} style={{ flex: 1 }} />;
  else if (!shot && !perm?.granted) body = <View style={{ flex: 1 }}>{stateCard('privacy', t('cam.noAccess'), perm?.canAskAgain ? t('cam.allowBody') : t('cam.settingsBody'),
    perm?.canAskAgain ? <Btn label={t('cam.allow')} icon="camera" onPress={requestPerm} /> : <Btn label={t('cam.openSettings')} onPress={() => Linking.openSettings()} />)}</View>;
  else if (!shot && camError) body = <View style={{ flex: 1 }}>{stateCard('nocam', t('cam.unavailable'), t('cam.unavailableBody'), <Btn label={t('common.retry')} icon="retry" onPress={() => setCamError(false)} />)}</View>;
  else body = (
    <View style={{ flex: 1, margin: 12, borderRadius: 22, overflow: 'hidden', backgroundColor: '#1C1E20' }}>
      {shot ? <Image source={{ uri: shot }} style={StyleSheet.absoluteFill} contentFit="cover" /> : <CameraView ref={cam} style={StyleSheet.absoluteFill} facing="back" onCameraReady={() => setCameraReady(true)} onMountError={() => { setCameraReady(false); setCamError(true); }} />}
      <View pointerEvents="none" style={{ position: 'absolute', left: '12%', right: '12%', top: '18%', bottom: '28%' }}>
        {[{ top: 0, left: 0, borderTopWidth: 2.5, borderLeftWidth: 2.5 }, { top: 0, right: 0, borderTopWidth: 2.5, borderRightWidth: 2.5 }, { bottom: 0, left: 0, borderBottomWidth: 2.5, borderLeftWidth: 2.5 }, { bottom: 0, right: 0, borderBottomWidth: 2.5, borderRightWidth: 2.5 }].map((s, i) =>
          <View key={i} style={[{ position: 'absolute', width: 30, height: 30, borderColor: status === 'results' ? '#FF8A4C' : W, borderRadius: 4 }, s]} />)}
      </View>
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 14, alignItems: 'center' }}>
        <T v="callout" color={W} center style={{ textShadowColor: 'rgba(0,0,0,0.6)', textShadowRadius: 4 }} accessibilityLiveRegion="polite">
          {status === 'live' ? (kind === 'set' ? t('cam.frameSet') : t('cam.frameFig')) : status === 'analyzing' ? t('cam.analyzing') : ''}
        </T>
      </View>
      {status === 'analyzing' ? <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}><ActivityIndicator color={W} size="large" /></View> : null}
      {status === 'nomatch' ? stateCard('alert', t('cam.noMatch'), [res[0]?.name, res[0]?.externalId, kind === 'fig' ? t('cam.variantHelp') : t('cam.noMatchBody')].filter(Boolean).join(' · '), <Btn label={t('cam.retake')} icon="retry" onPress={retake} />) : null}
      {status === 'error' ? stateCard('alert', t('cam.failed'), errMsg || t('cam.recUnavailable'), <Btn label={t('cam.retake')} icon="retry" onPress={retake} />) : null}
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: '#0A0B0C' }}>
      {top}
      {body}
      {status === 'results' ? (
        <View style={{ backgroundColor: '#15181B', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 16, paddingBottom: ins.bottom + 16, maxHeight: '55%' }}>
          <T v="headline" color={W}>{t('cam.isThis')}</T><T v="caption" color="#BFC2BE" style={{ marginBottom: 10 }}>{kind === 'fig' ? t('cam.variantHelp') : t('cam.confirm')}</T>
          <FigureSets sets={selectedDetail.data?.id === pick ? selectedDetail.data?.sets : undefined} />
          <ScrollView>
            {res.map((r) => { const m = r.match!; const on = pick === m.id; return (
              <Pressable key={m.id + r.externalId} accessibilityRole="radio" testID={`scan-candidate-${m.id}`} accessibilityLabel={`${m.code} ${displayName(m)}`} accessibilityState={{ checked: on }} onPress={() => { tap(); setPick(m.id); }}
                style={{ flexDirection: 'row', gap: 12, alignItems: 'center', padding: 10, borderRadius: 14, borderWidth: on ? 2 : 1, borderColor: on ? W : 'rgba(255,255,255,0.18)', marginBottom: 8 }}>
                <Photo item={m} size={64} rounded={10} />
                <View style={{ flex: 1 }}><T v="code" color="#FF8A4C">{m.code}</T><T v="callout" color={W} lines={2} style={{ fontWeight: '600' }}>{displayName(m)}</T><T v="caption" color="#BFC2BE">{[inContext(m.id) && contextSet.data ? t('cam.inSet', { code: contextSet.data.code }) : '', ownedCopy(m.id) ? t('cam.owned') : '', m.traits, m.theme, r.setCodes?.length ? t('common.sets') + ' ' + r.setCodes.join(', ') : ''].filter(Boolean).join(' · ')}</T></View>
              </Pressable>); })}
          </ScrollView>
          <View style={{ gap: 8, marginTop: 6 }}>
            {pick && ownedCopy(pick) ? <Btn label={t('cam.viewOwned')} variant="secondary" onPress={() => router.push({ pathname: '/copy/[cid]', params: { cid: ownedCopy(pick)! } })} /> : null}
            <Btn label={pick && ownedCopy(pick) ? t('common.addAnother') : t('cam.yes')} disabled={!pick} icon="check" onPress={() => pick && router.replace({ pathname: '/registrar/[id]', params: { id: pick, from: 'camara', ...(setId ? { setId } : {}) } })} />
            <View style={{ flexDirection: 'row', gap: 8 }}><Btn label={t('cam.retake')} variant="secondary" onPress={retake} style={{ flex: 1 }} /><Btn label={t('cam.manual')} variant="secondary" onPress={manual} style={{ flex: 1 }} /></View>
          </View>
        </View>
      ) : (
        <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingBottom: ins.bottom + 16, paddingTop: 8 }}>
          <View style={{ flex: 1, alignItems: 'center' }}>
            {perm?.granted && !camError && status !== 'nomatch' && status !== 'error' ? <Pressable accessibilityRole="button" accessibilityLabel={t('cam.manual')} onPress={manual} style={{ minHeight: 56, minWidth: 88, alignItems: 'center', justifyContent: 'center', gap: 4 }}>
              <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.14)', alignItems: 'center', justifyContent: 'center' }}><Icon name="search" size={20} color={W} /></View>
              <T v="caption" color={W} style={{ fontWeight: '600' }}>{t('cam.manual')}</T>
            </Pressable> : null}
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel={t('cam.takePhoto')} disabled={status !== 'live' || !perm?.granted || !cameraReady || camError} onPress={capture}
            style={{ width: 76, height: 76, borderRadius: 38, borderWidth: 4, borderColor: W, alignItems: 'center', justifyContent: 'center', opacity: status !== 'live' || !perm?.granted || !cameraReady ? 0.35 : 1 }}>
            {({ pressed }) => <View style={{ width: 60, height: 60, borderRadius: 30, backgroundColor: W, transform: [{ scale: pressed ? 0.88 : 1 }] }} />}
          </Pressable>
          <View style={{ flex: 1, alignItems: 'center' }}>
            {status === 'live' ? (
              <Pressable accessibilityRole="button" accessibilityLabel={t('cam.galleryPhoto')} onPress={fromGallery} style={{ minHeight: 56, minWidth: 88, alignItems: 'center', justifyContent: 'center', gap: 4 }}>
                <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.14)', alignItems: 'center', justifyContent: 'center' }}><Icon name="gallery" size={20} color={W} /></View>
                <T v="caption" color={W} style={{ fontWeight: '600' }}>{t('cam.galleryShort')}</T>
              </Pressable>
            ) : status === 'nomatch' || status === 'error' ? (
              <Pressable accessibilityRole="button" accessibilityLabel={t('cam.retake')} onPress={retake} style={{ minHeight: 56, minWidth: 88, alignItems: 'center', justifyContent: 'center', gap: 4 }}>
                <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.14)', alignItems: 'center', justifyContent: 'center' }}><Icon name="retry" size={20} color={W} /></View>
                <T v="caption" color={W} style={{ fontWeight: '600' }}>{t('cam.retakeShort')}</T>
              </Pressable>
            ) : null}
          </View>
        </View>
      )}
    </View>
  );
}
