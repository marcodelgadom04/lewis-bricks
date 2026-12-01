import { FigureSets } from '@/components/FigureSets';
import { purchaseAmount } from '@/lib/copyDisplay';
import { getCurrency } from '@/lib/currency';
import React, { useEffect, useRef, useState } from 'react';
import { Platform, ScrollView, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAddCopy, useCollection, useItem, useMe, useUpdateCopy } from '@/api/hooks';
import { useTheme } from '@/theme/theme';
import type { Condition, Copy, Integrity, Presentation } from '@/api/types';
import { useCol } from '@/store/ui';
import { useT } from '@/lib/i18n';
import { ym, Btn, MonthField, CheckChip, CheckRow, ChoiceGroup, ErrorBox, Field, Icon, IconBtn, Loading, Photo, Stepper, T, Tags, copyTags, displayName, lbl, SheetKeyboard, SheetFooter, FormScrollView, MoneyField } from '@/components/ui';

export default function Registrar() {
  // Con cid edita un ejemplar existente (mismo formulario, precargado); sin cid registra uno nuevo.
  const { id, cid, from, setId } = useLocalSearchParams<{ id: string; cid?: string; from?: string; setId?: string }>();
  // Si llegó desde el escáner, "Ahora no" regresa a la cámara para seguir escaneando (mismo set si venía de uno).
  const fromCamera = from === 'camara';
  const router = useRouter(); const { c } = useTheme(); const ins = useSafeAreaInsets(); const { t } = useT();
  const item = useItem(id); const col = useCollection(); const add = useAddCopy(); const me = useMe(); const resetCol = useCol((s) => s.reset);
  const goCollection = () => { resetCol({ mode: 'all', theme: null }); router.dismissAll?.(); requestAnimationFrame(() => router.navigate('/')); };
  const afterNotNow = () => fromCamera ? router.replace({ pathname: '/camara', params: setId ? { setId } : {} }) : goCollection();
  const editing = cid ? col.data?.items.find((x) => x.cid === cid) : undefined; const upd = useUpdateCopy(cid ?? '');
  const prefilled = useRef(false);
  const [paidText, setPaidText] = useState('');
  const paid = purchaseAmount(paidText);
  // Mes de compra: por defecto el actual (se cambia con el botón); null = no lo sabe.
  const [bought, setBought] = useState<string | null>(() => ym());
  const [condition, setCondition] = useState<Condition | null>(null);
  const [presentation, setPresentation] = useState<Presentation | null>(null);
  const [integrity, setIntegrity] = useState<Integrity | null>(null);
  const [missing, setMissing] = useState(''); const [note, setNote] = useState(''); const [details, setDetails] = useState('');
  const [hasBox, setBox] = useState(true); const [hasManual, setManual] = useState(true);
  const [figs, setFigs] = useState<string[] | null>(null); const [acc, setAcc] = useState<string[] | null>(null);
  const [fromSet, setFromSet] = useState<string | null>(null); const [qty, setQty] = useState(1);
  const [err, setErr] = useState(false); const [saved, setSaved] = useState<Copy | null>(null);
  const scroll = useRef<any>(null);
  useEffect(() => {
    if (!editing || prefilled.current) return; prefilled.current = true;
    setCondition(editing.condition); setPresentation(editing.presentation ?? null); setIntegrity(editing.integrity ?? null);
    setMissing(editing.missing ?? ''); setNote(editing.note ?? ''); setDetails(editing.details ?? '');
    setBox(editing.hasBox ?? true); setManual(editing.hasManual ?? true); setFigs(editing.minifigsHave ?? []); setAcc(editing.accessoriesHave ?? []);
    setFromSet(editing.fromSetId ?? null); setQty(editing.quantity ?? 1); setBought(editing.purchasedAt ?? editing.addedAt.slice(0, 7));
    // "Pagado" solo se precarga si está en la moneda actual (si no, se dejaría convertido con decimales).
    setPaidText(editing.paid != null && (!editing.paidCurrency || editing.paidCurrency === getCurrency()) ? String(editing.paid) : '');
  }, [editing]);
  useEffect(() => { if (item.data && !cid) { setFigs((v) => v ?? item.data!.minifigs.map((m) => m.id)); setAcc((v) => v ?? item.data!.accessories); } }, [item.data]);

  if (item.isLoading || !item.data || (cid && !editing && col.isLoading)) return <View style={{ flex: 1, backgroundColor: c.surface }}>{item.error ? <ErrorBox message={(item.error as Error).message} /> : <Loading />}</View>;
  const it = item.data; const owned = col.data?.items.filter((x) => x.catalogId === it.id).length ?? 0;
  const ready = it.type === 'set' ? !!(condition && presentation && integrity) : it.type === 'fig' ? !!(condition && integrity) : !!condition;
  const toggle = (arr: string[], v: string) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

  const save = () => {
    if (!ready || paid === undefined) { setErr(true); return; }
    if (editing) {
      const paidChanged = paidText.trim() !== (editing.paid != null && (!editing.paidCurrency || editing.paidCurrency === getCurrency()) ? String(editing.paid) : '');
      const common = { condition: condition!, note, purchasedAt: bought, ...(paidChanged ? { paid } : {}) };
      const body = it.type === 'set' ? { ...common, presentation: presentation!, integrity: integrity!, missing: integrity === 'incompleto' ? missing : '', hasBox, hasManual, minifigsHave: figs ?? [] }
        : it.type === 'fig' ? { ...common, integrity: integrity!, accessoriesHave: acc ?? [], fromSetId: fromSet, details } : { ...common, quantity: qty };
      upd.mutate(body, { onSuccess: () => router.back() });
      return;
    }
    const base = { catalogId: it.id, condition: condition!, note, paid, purchasedAt: bought };
    const body = it.type === 'set' ? { ...base, type: 'set' as const, presentation: presentation!, integrity: integrity!, missing: integrity === 'incompleto' ? missing : '', hasBox, hasManual, minifigsHave: figs ?? [] }
      : it.type === 'fig' ? { ...base, type: 'fig' as const, integrity: integrity!, accessoriesHave: acc ?? [], fromSetId: fromSet, details }
      : { ...base, type: 'part' as const, quantity: qty };
    add.mutate(body, { onSuccess: (cp) => setSaved(cp) });
  };

  const header = (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 16, paddingTop: 18, paddingBottom: 12, backgroundColor: c.surface, zIndex: 2, borderBottomWidth: 1, borderBottomColor: c.border }}>
      <Photo item={it} size={64} rounded={12} />
      <View style={{ flex: 1 }}><T v="code" color={c.accent}>{it.code}</T><T v="callout" lines={2} style={{ fontWeight: '600' }}>{displayName(it)}</T><T v="caption">{cid ? t('reg.editTitle') : owned ? t('reg.newCopy', { n: owned }) : t('reg.register')}</T></View>
      <IconBtn name="close" label={t('common.close')} onPress={() => router.back()} />
    </View>
  );

  if (saved) {
    const pub = me.data?.settings.privacy.showInCommunity;
    return (
      <View style={{ flex: 1, backgroundColor: c.surface }}>
        {header}
        <View style={{ flex: 1, overflow: 'hidden' }}><FormScrollView contentContainerStyle={{ padding: 16, paddingBottom: ins.bottom + 24, gap: 12 }}>
          <View style={{ alignItems: 'center', gap: 10, paddingVertical: 16 }} accessibilityLiveRegion="assertive">
            <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: c.successBg, alignItems: 'center', justifyContent: 'center' }}><Icon name="check" size={28} color={c.success} /></View>
            <T v="title" center>{t('reg.saved')}</T>
            <Tags tags={copyTags(saved)} />
            {saved.missing ? <T v="caption" color={c.error} center>{t('ui.missing', { list: saved.missing })}</T> : null}
          </View>
          {saved.type !== 'part' ? (
            <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center', backgroundColor: c.surface2, borderRadius: 14, padding: 12 }}>
              <Icon name="community" /><View style={{ flex: 1 }}><T v="callout" style={{ fontWeight: '600' }}>{t('reg.shareQ')}</T><T v="caption">{pub ? t('reg.sharePublic') : t('reg.sharePrivate')}</T></View>
            </View>
          ) : null}
          {saved.type !== 'part' ? <View style={{ flexDirection: 'row', gap: 8 }}>
            <Btn label={t('reg.share')} icon="share" style={{ flex: 1 }} onPress={() => router.replace({ pathname: '/publicar', params: { cid: saved.cid } })} />
            <Btn label={fromCamera ? t('reg.notNowScan') : t('reg.notNow')} variant="secondary" style={{ flex: 1 }} onPress={afterNotNow} />
          </View> : null}
          {saved.type === 'part' && fromCamera ? <Btn label={t('reg.notNowScan')} icon="camera" onPress={afterNotNow} /> : null}
          <Btn label={t('reg.viewInCol')} icon="collection" variant={saved.type === 'part' && !fromCamera ? 'primary' : 'ghost'} onPress={goCollection} />
          <Btn label={t('common.addAnother')} variant="ghost" onPress={() => { setSaved(null); setCondition(null); setPresentation(null); setIntegrity(null); setMissing(''); setNote(''); }} />
        </FormScrollView></View>
      </View>
    );
  }

  return (
    <SheetKeyboard style={{ backgroundColor: c.surface }}>
      {header}
      <View style={{ flex: 1, overflow: 'hidden' }}><FormScrollView scrollRef={scroll} contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }}>
        <ChoiceGroup label={t('fil.condition')} value={condition} onChange={setCondition} error={err} options={[['nuevo', lbl('nuevo'), t('reg.unused')], ['usado', lbl('usado'), t('reg.used')]]} />
        {it.type === 'set' ? <>
          <ChoiceGroup label={t('reg.isBuilt')} value={presentation} onChange={setPresentation} error={err} options={[['sellado', lbl('sellado')], ['armado', lbl('armado')], ['desarmado', lbl('desarmado')]]} />
          <ChoiceGroup label={t('fil.integrity')} value={integrity} onChange={(v) => { setIntegrity(v); if (v === 'incompleto') setTimeout(() => scroll.current?.scrollTo({ y: 330, animated: true }), 50); }} error={err} options={[['completo', lbl('completo')], ['incompleto', lbl('incompleto')], ['sin revisar', lbl('sin revisar')]]} />
          {integrity === 'incompleto' ? <Field label={t('reg.whatMissing')} value={missing} onChange={setMissing} placeholder={t('reg.missingPh')} multiline hint={t('reg.missingHint')} /> : null}
          <T v="label" style={{ marginTop: 18, marginBottom: 8 }}>{t('reg.includes')}</T>
          <View style={{ flexDirection: 'row', gap: 8 }}><CheckChip label={t('copy.box')} icon="box" on={hasBox} onPress={() => setBox(!hasBox)} /><CheckChip label={t('copy.manual')} icon="book" on={hasManual} onPress={() => setManual(!hasManual)} /></View>
          {it.minifigs.length ? <>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 18, marginBottom: 8 }}><T v="label">{t('reg.whichFigs')}</T><T v="caption"><T v="code">{figs?.length ?? 0}</T>{t('reg.of', { n: it.minifigs.length })}</T></View>
            <View style={{ flexDirection: 'row', gap: 8, marginBottom: 8 }}>
              <CheckChip label={t('common.allF')} icon="check" on={(figs?.length ?? 0) === it.minifigs.length} onPress={() => setFigs(it.minifigs.map((m) => m.id))} />
              <CheckChip label={t('reg.none')} icon="close" on={(figs?.length ?? 0) === 0} onPress={() => setFigs([])} />
            </View>
            {it.minifigs.map((m) => <CheckRow key={m.id} item={m} title={displayName(m)} sub={`${m.code}${m.quantity > 1 ? ` · × ${m.quantity}` : ''}`} on={!!figs?.includes(m.id)} onPress={() => setFigs(toggle(figs ?? [], m.id))} />)}
          </> : null}
        </> : null}
        {it.type === 'fig' ? <>
          <ChoiceGroup label={t('fil.integrity')} value={integrity} onChange={setIntegrity} error={err} options={[['completo', lbl('fig.completo')], ['incompleto', lbl('fig.incompleto')], ['sin revisar', lbl('sin revisar')]]} />
          {it.accessories.length ? <>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 18, marginBottom: 8 }}><T v="label">{t('reg.accHave')}</T><T v="caption">{acc?.length ?? 0}/{it.accessories.length}</T></View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{it.accessories.map((a) => <CheckChip key={a} label={a} on={!!acc?.includes(a)} onPress={() => setAcc(toggle(acc ?? [], a))} />)}</View>
          </> : null}
          <FigureSets sets={it.sets} />
          {it.sets.length ? <>
            <T v="label" style={{ marginTop: 18, marginBottom: 8 }}>{t('reg.cameWithSet')}</T>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {it.sets.slice(0, 6).map((s) => <CheckChip key={s.id} label={s.code} icon="set" on={fromSet === s.id} onPress={() => setFromSet(fromSet === s.id ? null : s.id)} />)}
              <CheckChip label={t('copy.loose')} icon="fig" on={!fromSet} onPress={() => setFromSet(null)} />
            </View>
          </> : null}
          <Field label={t('reg.detailsOpt')} value={details} onChange={setDetails} placeholder={t('reg.detailsPh')} multiline maxLength={300} />
        </> : null}
        {it.type === 'part' ? <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 18 }}><View><T v="label">{t('copy.quantity')}</T><T v="caption">{it.color ?? ''}</T></View><Stepper value={qty} min={1} max={9999} onChange={setQty} label={t('copy.quantity')} /></View> : null}
        <MoneyField label={t('copy.paidLabel')} value={paidText} onChange={setPaidText} currency={getCurrency()} />
        {paid === undefined ? <ErrorBox message={t('copy.invalidPaid')} /> : null}
        <MonthField label={t('reg.boughtWhen')} value={bought} onChange={setBought} hint={t('reg.boughtHint')} />
        <Field label={t('reg.notePrivate')} value={note} onChange={setNote} placeholder={t('reg.notePh')} maxLength={500} />
        {add.error || upd.error ? <ErrorBox message={((add.error || upd.error) as Error).message} /> : null}
      </FormScrollView></View>
      <SheetFooter style={{ gap: 6 }}>
        <Btn label={cid ? t('edit.save') : t('reg.save')} icon="check" onPress={save} loading={add.isPending || upd.isPending} style={{ opacity: ready ? 1 : 0.5 }} accessibilityLabel={ready ? (cid ? t('edit.save') : t('reg.save')) : t('reg.saveMissing')} />
        {!ready ? <T v="caption" center>{t('reg.answer')}</T> : null}
      </SheetFooter>
    </SheetKeyboard>
  );
}
