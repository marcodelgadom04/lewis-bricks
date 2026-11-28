import React, { useRef, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, ScrollView, StyleSheet, View, Linking } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImageManipulator from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { recognizePhoto } from '@/api/hooks';
import type { Recognition } from '@/api/types';
import { Btn, Icon, IconBtn, Photo, T, displayName, tap } from '@/components/ui';
import { ThemeProvider } from '@/theme/theme';

const W = '#F2F2EF';
type Status = 'live' | 'analyzing' | 'results' | 'nomatch' | 'error';

// La cámara siempre es oscura: botones y textos usan la paleta oscura para que se lean sobre el visor.
export default function CamaraScreen() { return <ThemeProvider pref="dark" accent="ambar"><Camara /></ThemeProvider>; }

function Camara() {
  const router = useRouter(); const ins = useSafeAreaInsets();
  const [perm, requestPerm] = useCameraPermissions();
  const cam = useRef<CameraView>(null);
  const [kind, setKind] = useState<'set' | 'fig'>('set');
  const [status, setStatus] = useState<Status>('live');
  const [shot, setShot] = useState<string | null>(null);
  const [res, setRes] = useState<Recognition['items']>([]);
  const [pick, setPick] = useState<string | null>(null);
  const [errMsg, setErrMsg] = useState('');
  const [camError, setCamError] = useState(false);

  const manual = () => router.replace('/');
  /** Reduce a 1024 px JPEG (también convierte HEIC) y lo manda a identificar. */
  const analyze = async (uri: string) => {
    setStatus('analyzing');
    try {
      const small = await ImageManipulator.manipulateAsync(uri, [{ resize: { width: 1024 } }], { compress: 0.75, format: ImageManipulator.SaveFormat.JPEG, base64: true });
      setShot(small.uri);
      if (!small.base64) throw new Error('No se pudo preparar la foto. Intenta con otra.');
      const r = await recognizePhoto(small.base64, kind);
      const withMatch = r.items.filter((i) => i.match);
      if (!withMatch.length) { setStatus('nomatch'); return; }
      setRes(withMatch); setPick(withMatch[0].match!.id); setStatus('results');
    } catch (e) { setErrMsg((e as Error).message); setStatus('error'); }
  };
  const capture = async () => {
    if (!cam.current) return;
    tap();
    try {
      const p = await cam.current.takePictureAsync({ quality: 0.8, skipProcessing: Platform.OS === 'android' });
      await analyze(p.uri);
    } catch (e) { setErrMsg((e as Error).message); setStatus('error'); }
  };
  const fromGallery = async () => {
    tap();
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.9, allowsEditing: false });
    if (!r.canceled && r.assets[0]?.uri) await analyze(r.assets[0].uri);
  };
  const retake = () => { setShot(null); setRes([]); setPick(null); setStatus('live'); };

  const top = (
    <View style={{ paddingTop: ins.top + 6, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      <IconBtn name="close" label="Cerrar cámara" onPress={() => router.back()} style={{ backgroundColor: 'rgba(255,255,255,0.12)' }} />
      <View accessibilityRole="tablist" style={{ flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: 12, padding: 3 }}>
        {(['set', 'fig'] as const).map((k) => (
          <Pressable key={k} accessibilityRole="tab" accessibilityState={{ selected: kind === k }} onPress={() => { tap(); setKind(k); retake(); }} style={{ minHeight: 44, paddingHorizontal: 16, borderRadius: 9, justifyContent: 'center', backgroundColor: kind === k ? W : 'transparent' }}>
            <T v="callout" color={kind === k ? '#0A0B0C' : '#DADBD7'} style={{ fontWeight: '600' }}>{k === 'set' ? 'Set' : 'Minifigura'}</T>
          </Pressable>
        ))}
      </View>
      <View style={{ width: 44 }} />
    </View>
  );

  const stateCard = (icon: any, title: string, body: string, primary: React.ReactNode) => (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(12,13,14,0.86)', alignItems: 'center', justifyContent: 'center', padding: 28, gap: 12 }]} accessibilityRole="alert">
      <Icon name={icon} size={28} color={W} /><T v="headline" color={W} center>{title}</T><T v="caption" color="#BFC2BE" center>{body}</T>
      <View style={{ alignSelf: 'stretch', gap: 8, marginTop: 6 }}>{primary}<Btn label="Elegir de la galería" variant="secondary" icon="gallery" onPress={fromGallery} /><Btn label="Buscar a mano" variant="ghost" icon="search" onPress={manual} /></View>
    </View>
  );

  let body: React.ReactNode;
  if (!perm && !shot) body = <ActivityIndicator color={W} style={{ flex: 1 }} />;
  else if (!shot && !perm?.granted) body = <View style={{ flex: 1 }}>{stateCard('privacy', 'Sin acceso a la cámara', perm?.canAskAgain ? 'Permite el acceso para identificar sets y minifiguras con una foto.' : 'Actívalo en Ajustes › Lewis Bricks › Cámara. Mientras, busca por nombre o código.',
    perm?.canAskAgain ? <Btn label="Permitir cámara" icon="camera" onPress={requestPerm} /> : <Btn label="Abrir Ajustes" onPress={() => Linking.openSettings()} />)}</View>;
  else if (!shot && camError) body = <View style={{ flex: 1 }}>{stateCard('nocam', 'Cámara no disponible', 'Otra app la está usando o este dispositivo no tiene cámara.', <Btn label="Reintentar" icon="retry" onPress={() => setCamError(false)} />)}</View>;
  else body = (
    <View style={{ flex: 1, margin: 12, borderRadius: 22, overflow: 'hidden', backgroundColor: '#1C1E20' }}>
      {shot ? <Image source={{ uri: shot }} style={StyleSheet.absoluteFill} contentFit="cover" /> : <CameraView ref={cam} style={StyleSheet.absoluteFill} facing="back" onMountError={() => setCamError(true)} />}
      <View pointerEvents="none" style={{ position: 'absolute', left: '12%', right: '12%', top: '18%', bottom: '28%' }}>
        {[{ top: 0, left: 0, borderTopWidth: 2.5, borderLeftWidth: 2.5 }, { top: 0, right: 0, borderTopWidth: 2.5, borderRightWidth: 2.5 }, { bottom: 0, left: 0, borderBottomWidth: 2.5, borderLeftWidth: 2.5 }, { bottom: 0, right: 0, borderBottomWidth: 2.5, borderRightWidth: 2.5 }].map((s, i) =>
          <View key={i} style={[{ position: 'absolute', width: 30, height: 30, borderColor: status === 'results' ? '#FF8A4C' : W, borderRadius: 4 }, s]} />)}
      </View>
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 14, alignItems: 'center' }}>
        <T v="callout" color={W} center style={{ textShadowColor: 'rgba(0,0,0,0.6)', textShadowRadius: 4 }} accessibilityLiveRegion="polite">
          {status === 'live' ? (kind === 'set' ? 'Encuadra la caja o el número impreso' : 'Centra la minifigura de frente') : status === 'analyzing' ? 'Analizando…' : ''}
        </T>
      </View>
      {status === 'analyzing' ? <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}><ActivityIndicator color={W} size="large" /></View> : null}
      {status === 'nomatch' ? stateCard('alert', 'Sin coincidencias', 'Acércate al número del set o encuadra la figura de frente con buena luz.', <Btn label="Repetir toma" icon="retry" onPress={retake} />) : null}
      {status === 'error' ? stateCard('alert', 'No se pudo identificar', errMsg || 'El reconocimiento no está disponible.', <Btn label="Repetir toma" icon="retry" onPress={retake} />) : null}
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: '#0A0B0C' }}>
      {top}
      {body}
      {status === 'results' ? (
        <View style={{ backgroundColor: '#15181B', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 16, paddingBottom: ins.bottom + 16, maxHeight: '55%' }}>
          <T v="headline" color={W}>¿Es este modelo?</T><T v="caption" color="#BFC2BE" style={{ marginBottom: 10 }}>Confirma antes de guardar</T>
          <ScrollView>
            {res.map((r) => { const m = r.match!; const on = pick === m.id; return (
              <Pressable key={m.id + r.externalId} accessibilityRole="radio" accessibilityState={{ checked: on }} onPress={() => { tap(); setPick(m.id); }}
                style={{ flexDirection: 'row', gap: 12, alignItems: 'center', padding: 10, borderRadius: 14, borderWidth: on ? 2 : 1, borderColor: on ? W : 'rgba(255,255,255,0.18)', marginBottom: 8 }}>
                <Photo item={m} size={64} rounded={10} />
                <View style={{ flex: 1 }}><T v="code" color="#FF8A4C">{m.code}</T><T v="callout" color={W} lines={2} style={{ fontWeight: '600' }}>{displayName(m)}</T><T v="caption" color="#BFC2BE">{Math.round(r.score * 100)} % de coincidencia</T></View>
              </Pressable>); })}
          </ScrollView>
          <View style={{ gap: 8, marginTop: 6 }}>
            <Btn label="Sí, es este" icon="check" onPress={() => pick && router.replace({ pathname: '/registrar/[id]', params: { id: pick } })} />
            <View style={{ flexDirection: 'row', gap: 8 }}><Btn label="Repetir toma" variant="secondary" onPress={retake} style={{ flex: 1 }} /><Btn label="Buscar a mano" variant="secondary" onPress={manual} style={{ flex: 1 }} /></View>
          </View>
        </View>
      ) : (
        <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingBottom: ins.bottom + 16, paddingTop: 8 }}>
          <View style={{ flex: 1, alignItems: 'center' }}>
            {perm?.granted && !camError && status !== 'nomatch' && status !== 'error' ? <Pressable accessibilityRole="button" accessibilityLabel="Buscar a mano" onPress={manual} style={{ minHeight: 56, minWidth: 88, alignItems: 'center', justifyContent: 'center', gap: 4 }}>
              <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.14)', alignItems: 'center', justifyContent: 'center' }}><Icon name="search" size={20} color={W} /></View>
              <T v="caption" color={W} style={{ fontWeight: '600' }}>Buscar a mano</T>
            </Pressable> : null}
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="Tomar foto" disabled={status !== 'live' || !perm?.granted || camError} onPress={capture}
            style={{ width: 76, height: 76, borderRadius: 38, borderWidth: 4, borderColor: W, alignItems: 'center', justifyContent: 'center', opacity: status !== 'live' || !perm?.granted ? 0.35 : 1 }}>
            {({ pressed }) => <View style={{ width: 60, height: 60, borderRadius: 30, backgroundColor: W, transform: [{ scale: pressed ? 0.88 : 1 }] }} />}
          </Pressable>
          <View style={{ flex: 1, alignItems: 'center' }}>
            {status === 'live' ? (
              <Pressable accessibilityRole="button" accessibilityLabel="Elegir foto de la galería" onPress={fromGallery} style={{ minHeight: 56, minWidth: 88, alignItems: 'center', justifyContent: 'center', gap: 4 }}>
                <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.14)', alignItems: 'center', justifyContent: 'center' }}><Icon name="gallery" size={20} color={W} /></View>
                <T v="caption" color={W} style={{ fontWeight: '600' }}>Galería</T>
              </Pressable>
            ) : status === 'nomatch' || status === 'error' ? (
              <Pressable accessibilityRole="button" accessibilityLabel="Repetir toma" onPress={retake} style={{ minHeight: 56, minWidth: 88, alignItems: 'center', justifyContent: 'center', gap: 4 }}>
                <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.14)', alignItems: 'center', justifyContent: 'center' }}><Icon name="retry" size={20} color={W} /></View>
                <T v="caption" color={W} style={{ fontWeight: '600' }}>Repetir</T>
              </Pressable>
            ) : null}
          </View>
        </View>
      )}
    </View>
  );
}
