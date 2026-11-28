import React, { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAddCopy, useCollection, useItem, useMe } from '@/api/hooks';
import { useTheme } from '@/theme/theme';
import type { Condition, Copy, Integrity, Presentation } from '@/api/types';
import { useCol } from '@/store/ui';
import { Btn, CheckChip, CheckRow, ChoiceGroup, ErrorBox, Field, Icon, IconBtn, Loading, Photo, Stepper, T, Tags, copyTags, displayName } from '@/components/ui';

export default function Registrar() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter(); const { c } = useTheme(); const ins = useSafeAreaInsets();
  const item = useItem(id); const col = useCollection(); const add = useAddCopy(); const me = useMe(); const setCol = useCol((s) => s.set);
  const [condition, setCondition] = useState<Condition | null>(null);
  const [presentation, setPresentation] = useState<Presentation | null>(null);
  const [integrity, setIntegrity] = useState<Integrity | null>(null);
  const [missing, setMissing] = useState(''); const [note, setNote] = useState(''); const [details, setDetails] = useState('');
  const [hasBox, setBox] = useState(true); const [hasManual, setManual] = useState(true);
  const [figs, setFigs] = useState<string[] | null>(null); const [acc, setAcc] = useState<string[] | null>(null);
  const [fromSet, setFromSet] = useState<string | null>(null); const [qty, setQty] = useState(1);
  const [err, setErr] = useState(false); const [saved, setSaved] = useState<Copy | null>(null);
  const scroll = useRef<any>(null);
  useEffect(() => { if (item.data) { setFigs((v) => v ?? item.data!.minifigs.map((m) => m.id)); setAcc((v) => v ?? item.data!.accessories); } }, [item.data]);

  if (item.isLoading || !item.data) return <View style={{ flex: 1, backgroundColor: c.surface }}>{item.error ? <ErrorBox message={(item.error as Error).message} /> : <Loading />}</View>;
  const it = item.data; const owned = col.data?.items.filter((x) => x.catalogId === it.id).length ?? 0;
  const ready = it.type === 'set' ? !!(condition && presentation && integrity) : it.type === 'fig' ? !!(condition && integrity) : !!condition;
  const toggle = (arr: string[], v: string) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

  const save = () => {
    if (!ready) { setErr(true); return; }
    const base = { catalogId: it.id, condition: condition!, note };
    const body = it.type === 'set' ? { ...base, type: 'set' as const, presentation: presentation!, integrity: integrity!, missing: integrity === 'incompleto' ? missing : '', hasBox, hasManual, minifigsHave: figs ?? [] }
      : it.type === 'fig' ? { ...base, type: 'fig' as const, integrity: integrity!, accessoriesHave: acc ?? [], fromSetId: fromSet, details }
      : { ...base, type: 'part' as const, quantity: qty };
    add.mutate(body, { onSuccess: (cp) => setSaved(cp) });
  };

  const header = (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 16, paddingTop: 18, paddingBottom: 12, backgroundColor: c.surface, zIndex: 2, borderBottomWidth: 1, borderBottomColor: c.border }}>
      <Photo item={it} size={64} rounded={12} />
      <View style={{ flex: 1 }}><T v="code" color={c.accent}>{it.code}</T><T v="callout" lines={2} style={{ fontWeight: '600' }}>{displayName(it)}</T><T v="caption">{owned ? `Nuevo ejemplar · ya tienes ${owned}` : 'Registrar mi ejemplar'}</T></View>
      <IconBtn name="close" label="Cerrar" onPress={() => router.back()} />
    </View>
  );

  if (saved) {
    const pub = me.data?.settings.privacy.showInCommunity;
    return (
      <View style={{ flex: 1, backgroundColor: c.surface }}>
        {header}
        <View style={{ flex: 1, overflow: 'hidden' }}><ScrollView contentInsetAdjustmentBehavior="never" automaticallyAdjustContentInsets={false} contentContainerStyle={{ padding: 16, paddingBottom: ins.bottom + 24, gap: 12 }}>
          <View style={{ alignItems: 'center', gap: 10, paddingVertical: 16 }} accessibilityLiveRegion="assertive">
            <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: c.successBg, alignItems: 'center', justifyContent: 'center' }}><Icon name="check" size={28} color={c.success} /></View>
            <T v="title" center>Guardado en tu colección</T>
            <Tags tags={copyTags(saved)} />
            {saved.missing ? <T v="caption" color={c.error} center>Faltan: {saved.missing}</T> : null}
          </View>
          {saved.type !== 'part' ? (
            <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center', backgroundColor: c.surface2, borderRadius: 14, padding: 12 }}>
              <Icon name="community" /><View style={{ flex: 1 }}><T v="callout" style={{ fontWeight: '600' }}>¿Compartirlo con la comunidad?</T><T v="caption">{pub ? 'Aparecerá en Publicaciones. Valuación y notas siguen ocultas.' : 'Tu colección es privada; te pediremos hacerla pública.'}</T></View>
            </View>
          ) : null}
          {saved.type !== 'part' ? <View style={{ flexDirection: 'row', gap: 8 }}>
            <Btn label="Compartir" icon="share" style={{ flex: 1 }} onPress={() => router.replace({ pathname: '/publicar', params: { cid: saved.cid } })} />
            <Btn label="Ahora no" variant="secondary" style={{ flex: 1 }} onPress={() => { setCol({ mode: 'all', theme: null }); router.dismissAll?.(); router.navigate('/coleccion'); }} />
          </View> : null}
          <Btn label="Ver en mi colección" icon="collection" variant={saved.type === 'part' ? 'primary' : 'ghost'} onPress={() => { setCol({ mode: 'all', theme: null }); router.dismissAll?.(); router.navigate('/coleccion'); }} />
          <Btn label="Añadir otro ejemplar" variant="ghost" onPress={() => { setSaved(null); setCondition(null); setPresentation(null); setIntegrity(null); setMissing(''); setNote(''); }} />
        </ScrollView></View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1, backgroundColor: c.surface }}>
      {header}
      <View style={{ flex: 1, overflow: 'hidden' }}><ScrollView contentInsetAdjustmentBehavior="never" automaticallyAdjustContentInsets={false} ref={scroll} contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }} keyboardShouldPersistTaps="handled">
        <ChoiceGroup label="Condición" value={condition} onChange={setCondition} error={err} options={[['nuevo', 'Nuevo', 'sin uso'], ['usado', 'Usado', 'con uso']]} />
        {it.type === 'set' ? <>
          <ChoiceGroup label="¿Está armado?" value={presentation} onChange={setPresentation} error={err} options={[['sellado', 'Sellado'], ['armado', 'Armado'], ['desarmado', 'Desarmado']]} />
          <ChoiceGroup label="Integridad" value={integrity} onChange={(v) => { setIntegrity(v); if (v === 'incompleto') setTimeout(() => scroll.current?.scrollTo({ y: 330, animated: true }), 50); }} error={err} options={[['completo', 'Completo'], ['incompleto', 'Incompleto'], ['sin revisar', 'Sin revisar']]} />
          {integrity === 'incompleto' ? <Field label="¿Qué piezas faltan?" value={missing} onChange={setMissing} placeholder="Ej.: 2 placas grises y una rueda" multiline hint="Privado. Se guarda solo en este ejemplar." /> : null}
          <T v="label" style={{ marginTop: 18, marginBottom: 8 }}>Incluye</T>
          <View style={{ flexDirection: 'row', gap: 8 }}><CheckChip label="Caja" icon="box" on={hasBox} onPress={() => setBox(!hasBox)} /><CheckChip label="Instructivo" icon="book" on={hasManual} onPress={() => setManual(!hasManual)} /></View>
          {it.minifigs.length ? <>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 18, marginBottom: 8 }}><T v="label">¿Qué minifiguras vienen?</T><T v="caption"><T v="code">{figs?.length ?? 0}</T> de {it.minifigs.length}</T></View>
            <View style={{ flexDirection: 'row', gap: 8, marginBottom: 8 }}>
              <CheckChip label="Todas" icon="check" on={(figs?.length ?? 0) === it.minifigs.length} onPress={() => setFigs(it.minifigs.map((m) => m.id))} />
              <CheckChip label="Ninguna" icon="close" on={(figs?.length ?? 0) === 0} onPress={() => setFigs([])} />
            </View>
            {it.minifigs.map((m) => <CheckRow key={m.id} item={m} title={m.name} sub={`${m.code}${m.quantity > 1 ? ` · × ${m.quantity}` : ''}`} on={!!figs?.includes(m.id)} onPress={() => setFigs(toggle(figs ?? [], m.id))} />)}
          </> : null}
        </> : null}
        {it.type === 'fig' ? <>
          <ChoiceGroup label="Integridad" value={integrity} onChange={setIntegrity} error={err} options={[['completo', 'Completa'], ['incompleto', 'Incompleta'], ['sin revisar', 'Sin revisar']]} />
          {it.accessories.length ? <>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 18, marginBottom: 8 }}><T v="label">Accesorios que tiene</T><T v="caption">{acc?.length ?? 0}/{it.accessories.length}</T></View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{it.accessories.map((a) => <CheckChip key={a} label={a} on={!!acc?.includes(a)} onPress={() => setAcc(toggle(acc ?? [], a))} />)}</View>
          </> : null}
          {it.sets.length ? <>
            <T v="label" style={{ marginTop: 18, marginBottom: 8 }}>¿Venía con un set? (opcional)</T>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {it.sets.slice(0, 6).map((s) => <CheckChip key={s.id} label={s.code} icon="set" on={fromSet === s.id} onPress={() => setFromSet(fromSet === s.id ? null : s.id)} />)}
              <CheckChip label="Suelta" icon="fig" on={!fromSet} onPress={() => setFromSet(null)} />
            </View>
          </> : null}
          <Field label="Detalles (opcional)" value={details} onChange={setDetails} placeholder="Ej.: rayón en el casco, impresión gastada" multiline maxLength={300} />
        </> : null}
        {it.type === 'part' ? <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 18 }}><View><T v="label">Cantidad</T><T v="caption">{it.color ?? ''}</T></View><Stepper value={qty} min={1} max={9999} onChange={setQty} label="Cantidad" /></View> : null}
        <Field label="Nota privada (opcional)" value={note} onChange={setNote} placeholder="Dónde lo compraste…" maxLength={500} />
        {add.error ? <ErrorBox message={(add.error as Error).message} /> : null}
      </ScrollView></View>
      <View style={{ padding: 16, paddingBottom: Math.max(ins.bottom, 16), borderTopWidth: 1, borderTopColor: c.border, backgroundColor: c.surface, gap: 6 }}>
        <Btn label="Guardar ejemplar" icon="check" onPress={save} loading={add.isPending} style={{ opacity: ready ? 1 : 0.5 }} accessibilityLabel={ready ? 'Guardar ejemplar' : 'Guardar ejemplar. Faltan respuestas'} />
        {!ready ? <T v="caption" center>Responde las preguntas para guardar</T> : null}
      </View>
    </KeyboardAvoidingView>
  );
}
