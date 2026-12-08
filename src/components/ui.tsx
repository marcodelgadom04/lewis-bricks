import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Animated, Modal, Easing, Keyboard, Linking, KeyboardAvoidingView, LayoutAnimation, AccessibilityInfo, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View, type TextStyle, type ViewStyle, type PressableProps, type ScrollViewProps } from 'react-native';
import { Image } from 'expo-image';
import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/theme';
import { type as typeScale, radius, touch } from '@/theme/tokens';
import { Icons, type IconName } from './icons';
import type { Copy, Item, Collector, Post, PublicCopy, ItemDetail, MarketEstimate, OwnEstimate } from '@/api/types';
import { getCurrency } from '@/lib/currency';
import { cleanMoney, formatMoneyInput } from '@/lib/copyDisplay';
import { getLanguage, locale, t, useT, type TKey } from '@/lib/i18n';

export const MIN_TOUCH = Platform.OS === 'android' ? touch.android : touch.ios;
/** Importe en la moneda elegida por el usuario (ya convertido por el servidor). Formato fijo: Hermes no respeta currencyDisplay. */
export const mxn = (v: number | null | undefined) => (v == null ? '—' : `${getCurrency() === 'USD' ? 'US$' : '$'}${Math.round(v).toLocaleString(locale())}`);
/** Precio de lanzamiento en su moneda original, p. ej. "US$799.99 · 2017". No se convierte a pesos: no inventamos tipo de cambio. */
// Símbolos fijos: Hermes ignora `currencyDisplay` en es-MX y mostraría "USD 799.99".
const CUR_SYMBOL: Record<string, string> = { USD: 'US$', GBP: '£', CAD: 'CA$', EUR: '€' };
export const retailText = (r: { amount: number; currency: string; firstAvailable: string | null }) =>
  `${CUR_SYMBOL[r.currency] ?? r.currency + ' '}${r.amount.toLocaleString(locale(), { minimumFractionDigits: 2, maximumFractionDigits: 2 })}${r.firstAvailable ? ' · ' + r.firstAvailable.slice(0, 4) : ''}`;
/** Etiqueta de condición, presentación o integridad ('nuevo', 'armado', 'sin revisar'…) en el idioma actual. */
export const lbl = (k: string) => t(`lbl.${k}` as TKey);
/** Tipo de artículo: Set, Minifigura, Pieza. */
export const typeLabel = (k: Item['type']) => t(`type.${k}`);
/** Nombre a mostrar: en español la traducción del catálogo si existe; en inglés el nombre original. */
export const displayName = (i: Pick<Item, 'name' | 'nameEs'>) => (getLanguage() === 'es' && i.nameEs ? i.nameEs : i.name);
/** true si el nombre mostrado no es el original (para enseñar el original debajo). */
export const isTranslatedName = (i: Pick<Item, 'name' | 'nameEs'>) => displayName(i) !== i.name;
const numFmt = (n: number) => n.toLocaleString(locale());
export const tap = () => { if (Platform.OS !== 'web') Haptics.selectionAsync().catch(() => {}); };

// ---------- Texto ----------
type Variant = keyof typeof typeScale;
export function T({ v = 'body', color, style, children, lines, center, ...rest }: { v?: Variant; color?: string; style?: TextStyle | TextStyle[]; children: React.ReactNode; lines?: number; center?: boolean } & React.ComponentProps<typeof Text>) {
  const { c } = useTheme();
  const s = typeScale[v] as any;
  const { maxScale, numberOfLines, ...ts } = s;
  const muted = v === 'caption' || v === 'label' || v === 'currency';
  return <Text maxFontSizeMultiplier={maxScale} numberOfLines={lines ?? numberOfLines} style={[ts, { color: color ?? (muted ? c.text2 : c.text) }, center && { textAlign: 'center' }, style]} {...rest}>{children}</Text>;
}
export function Icon({ name, size = 24, color }: { name: IconName; size?: 20 | 24 | 28; color?: string }) {
  const { c } = useTheme(); const I = Icons[name]; return <I size={size} color={color ?? c.text} />;
}

// ---------- Superficie de vidrio: Liquid Glass (iOS 26) · vidrio propio (Android/web) · opaco ----------
export function Glass({ style, children, radius: r = 32, scheme }: { style?: ViewStyle; children: React.ReactNode; radius?: number; scheme?: 'light' | 'dark' }) {
  const { c, mode: themeMode, reduceTransparency } = useTheme();
  const mode = scheme ?? themeMode;
  if (Platform.OS === 'ios' && !reduceTransparency && isLiquidGlassAvailable()) {
    return <GlassView glassEffectStyle="regular" isInteractive colorScheme={scheme ?? themeMode} style={[{ borderRadius: r, overflow: 'hidden' }, style]}>{children}</GlassView>;
  }
  const translucent = !reduceTransparency;
  const web: any = Platform.OS === 'web' && translucent ? { backdropFilter: 'blur(22px) saturate(1.7)', WebkitBackdropFilter: 'blur(22px) saturate(1.7)' } : null;
  return (
    <View style={[{ borderRadius: r, overflow: 'hidden', backgroundColor: translucent ? (mode === 'dark' ? (Platform.OS === 'android' ? 'rgba(36,40,44,0.94)' : 'rgba(36,40,44,0.86)') : (Platform.OS === 'android' ? 'rgba(255,255,255,0.93)' : 'rgba(255,255,255,0.80)')) : (mode === 'dark' ? '#191C1F' : c.surface),
      borderWidth: StyleSheet.hairlineWidth, borderColor: mode === 'dark' ? 'rgba(255,255,255,0.12)' : 'rgba(18,20,22,0.10)' }, web, style]}>
      {translucent && <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 1, backgroundColor: mode === 'dark' ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.9)' }} />}
      {children}
    </View>
  );
}

// ---------- Botones ----------
export function Btn({ label, onPress, variant = 'primary', icon, loading, disabled, style, accessibilityLabel }: { label: string; onPress?: () => void; variant?: 'primary' | 'secondary' | 'ghost' | 'danger'; icon?: IconName; loading?: boolean; disabled?: boolean; style?: ViewStyle; accessibilityLabel?: string }) {
  const { c } = useTheme();
  // Botón principal en tinta (el color de siempre de la app).
  const bg = variant === 'primary' ? c.primary : variant === 'danger' ? c.error : 'transparent';
  const fg = variant === 'primary' ? c.onPrimary : variant === 'danger' ? '#FFFFFF' : c.text;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? label} accessibilityState={{ disabled: !!disabled, busy: !!loading }} disabled={disabled || loading}
      onPress={() => { tap(); onPress?.(); }}
      style={({ pressed }) => [{ minHeight: touch.primaryButton, borderRadius: Platform.OS === 'android' ? 26 : radius.field, backgroundColor: bg, borderWidth: variant === 'secondary' ? 1 : 0, borderColor: c.border,
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 18, opacity: disabled ? 0.4 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] }, style]}>
      {loading ? <ActivityIndicator color={fg} /> : <>{icon && <Icon name={icon} color={fg} size={20} />}<T v="callout" color={fg} style={{ fontWeight: '600' }}>{label}</T></>}
    </Pressable>
  );
}
export function IconBtn({ name, onPress, label, active, style, size = 24 }: { name: IconName; onPress: () => void; label: string; active?: boolean; style?: ViewStyle; size?: 20 | 24 | 28 }) {
  const { c } = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: !!active }} onPress={() => { tap(); onPress(); }} hitSlop={4}
      style={({ pressed }) => [{ width: MIN_TOUCH, height: MIN_TOUCH, borderRadius: Platform.OS === 'android' ? MIN_TOUCH / 2 : 12, alignItems: 'center', justifyContent: 'center',
        backgroundColor: active ? c.selBg : pressed ? c.selSoft : 'transparent', borderWidth: active === undefined ? 0 : 1, borderColor: active ? c.selBg : c.border }, style]}>
      <Icon name={name} size={size} color={active ? c.selFg : c.text} />
    </Pressable>
  );
}

// ---------- Foto con retícula y código ----------
/**
 * Miniatura del CDN de Rebrickable (400 px). Las fotos originales de sets y minifiguras pesan de 300 KB a 2 MB;
 * la miniatura ~30–110 KB. Las piezas ya son ligeras y se dejan tal cual.
 */
export function thumbUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  if (!url.includes('cdn.rebrickable.com/media/sets/')) return url;
  return url.replace('cdn.rebrickable.com/media/', 'cdn.rebrickable.com/media/thumbs/') + '/400x400p.jpg';
}

export function Photo({ item, uri, size, ratio = 1, code, rounded = radius.card, showReticle = true, full }: { item?: Item; uri?: string | null; size?: number; ratio?: number; code?: string | null; rounded?: number; showReticle?: boolean; full?: boolean }) {
  const { c } = useTheme();
  const original = uri ?? item?.imgUrl ?? null;
  // Cadena de respaldo: miniatura → original → ícono.
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const src = step === 2 ? null : step === 0 && !full ? thumbUrl(original) : original;
  const onError = () => setStep((s) => (s === 0 && !full && thumbUrl(original) !== original ? 1 : 2));
  const corner = (pos: ViewStyle) => <View pointerEvents="none" style={[{ position: 'absolute', width: 14, height: 14, borderColor: 'rgba(255,255,255,0.95)' }, pos]} />;
  return (
    <View style={[{ backgroundColor: c.photoBg, borderRadius: rounded, overflow: 'hidden' }, size ? { width: size, height: size } : { width: '100%', aspectRatio: ratio }]}>
      {src ? <Image source={{ uri: src }} placeholder={full ? { uri: thumbUrl(original) ?? undefined } : undefined} placeholderContentFit="contain" recyclingKey={src} cachePolicy="memory-disk" priority={full ? 'high' : 'normal'} style={StyleSheet.absoluteFill} contentFit="contain" transition={180} onError={onError} accessibilityIgnoresInvertColors />
        : <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}><Icon name={item?.type === 'fig' ? 'fig' : item?.type === 'part' ? 'part' : 'set'} size={28} color={c.text2} /></View>}
      {showReticle && !size && <>{code ? null : corner({ top: 10, left: 10, borderTopWidth: 1.5, borderLeftWidth: 1.5 })}{corner({ top: 10, right: 10, borderTopWidth: 1.5, borderRightWidth: 1.5 })}{corner({ bottom: 10, left: 10, borderBottomWidth: 1.5, borderLeftWidth: 1.5 })}{corner({ bottom: 10, right: 10, borderBottomWidth: 1.5, borderRightWidth: 1.5 })}</>}
      {code ? <View style={{ position: 'absolute', left: 12, top: 12, backgroundColor: c.codeBg, borderRadius: radius.code, paddingHorizontal: 8, paddingVertical: 3 }}><T v="code" color={c.codeFg} style={{ fontSize: 13 }}>{code}</T></View> : null}
    </View>
  );
}

export function Price({ value, lg, label }: { value: number | null | undefined; lg?: boolean; label?: string }) {
  return <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 5 }}><T v={lg ? 'priceLg' : 'price'} lines={1}>{mxn(value)}</T>{value != null && <T v="currency">{getCurrency()}</T>}{label ? <T v="caption">{label}</T> : null}</View>;
}
export function Tag({ text, tone }: { text: string; tone?: 'ok' | 'warn' }) {
  const { c } = useTheme();
  return <View style={{ backgroundColor: tone === 'ok' ? c.successBg : tone === 'warn' ? c.errorBg : c.surface2, borderRadius: 5, paddingHorizontal: 6, paddingVertical: 2 }}><T v="caption" color={tone === 'ok' ? c.success : tone === 'warn' ? c.error : c.text} style={{ fontSize: 11.5, fontWeight: '600' }}>{text}</T></View>;
}
export function copyTags(cp: Pick<Copy, 'type' | 'condition' | 'presentation' | 'integrity' | 'quantity'>) {
  const tags: { text: string; tone?: 'ok' | 'warn' }[] = [{ text: lbl(cp.condition) }];
  if (cp.type === 'part') tags.push({ text: `× ${cp.quantity}` });
  if (cp.presentation) tags.push({ text: lbl(cp.presentation) });
  if (cp.integrity) tags.push({ text: cp.type === 'fig' && cp.integrity !== 'sin revisar' ? lbl(`fig.${cp.integrity}`) : lbl(cp.integrity), tone: cp.integrity === 'incompleto' ? 'warn' : cp.integrity === 'completo' ? 'ok' : undefined });
  return tags;
}
export const Tags = ({ tags }: { tags: { text: string; tone?: 'ok' | 'warn' }[] }) => <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4 }}>{tags.map((t, i) => <Tag key={i} {...t} />)}</View>;

// ---------- Controles ----------
export function Chip({ label, selected, onPress, icon }: { label: string; selected?: boolean; onPress: () => void; icon?: IconName }) {
  const { c } = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: !!selected }} onPress={() => { tap(); onPress(); }}
      style={({ pressed }) => ({ minHeight: MIN_TOUCH, paddingHorizontal: 14, borderRadius: Platform.OS === 'android' ? 8 : 10, borderWidth: 1, borderColor: selected ? c.selBg : c.border, backgroundColor: selected ? c.selBg : c.surface,
        flexDirection: 'row', alignItems: 'center', gap: 6, transform: [{ scale: pressed ? 0.97 : 1 }] })}>
      {icon && <Icon name={icon} size={20} color={selected ? c.selFg : c.text} />}<T v="callout" color={selected ? c.selFg : c.text} style={{ flexShrink: 1 }}>{label}</T>
    </Pressable>
  );
}
/** Indicador que se desliza bajo la opción activa (segmentados y cuadrícula/lista). */
function useSlider(index: number, count: number) {
  const [w, setW] = useState(0);
  const x = useRef(new Animated.Value(0)).current;
  const seg = w > 0 ? (w - 6 - 2 * (count - 1)) / count : 0;
  const first = useRef(true);
  useEffect(() => {
    if (!seg) return;
    const to = index * (seg + 2);
    if (first.current) { x.setValue(to); first.current = false; return; }
    Animated.spring(x, { toValue: to, useNativeDriver: true, damping: 20, stiffness: 260, mass: 0.7 }).start();
  }, [index, seg]);
  return { seg, x, onLayout: (e: { nativeEvent: { layout: { width: number } } }) => setW(e.nativeEvent.layout.width) };
}

export function Segmented<V extends string>({ value, options, onChange, label }: { value: V; options: [V, string][]; onChange: (v: V) => void; label: string }) {
  const { c } = useTheme();
  const idx = Math.max(0, options.findIndex(([v]) => v === value));
  const { seg, x, onLayout } = useSlider(idx, options.length);
  const r = Platform.OS === 'android' ? 21 : 9;
  return (
    <View onLayout={onLayout} accessibilityRole="tablist" accessibilityLabel={label} style={{ flexDirection: 'row', backgroundColor: c.surface2, borderRadius: Platform.OS === 'android' ? 24 : 12, padding: 3, gap: 2 }}>
      {seg ? <Animated.View pointerEvents="none" style={{ position: 'absolute', top: 3, bottom: 3, left: 3, width: seg, borderRadius: r, backgroundColor: c.surface, transform: [{ translateX: x }], shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 4, shadowOffset: { width: 0, height: 1 } }} /> : null}
      {options.map(([v, l]) => (
        <Pressable key={v} accessibilityRole="tab" accessibilityState={{ selected: value === v }} onPress={() => { if (v === value) return; tap(); onChange(v); }}
          style={{ flex: 1, minHeight: MIN_TOUCH, borderRadius: r, alignItems: 'center', justifyContent: 'center', backgroundColor: !seg && value === v ? c.surface : 'transparent' }}>
          <T v="callout" color={value === v ? c.text : c.text2} style={{ fontWeight: '600' }} lines={1}>{l}</T>
        </Pressable>
      ))}
    </View>
  );
}
export function ViewToggle({ value, onChange }: { value: 'grid' | 'list'; onChange: (v: 'grid' | 'list') => void }) {
  const { c } = useTheme(); const { t } = useT();
  const { seg, x, onLayout } = useSlider(value === 'grid' ? 0 : 1, 2);
  const r = Platform.OS === 'android' ? 21 : 9;
  return (
    <View onLayout={onLayout} style={{ flexDirection: 'row', backgroundColor: c.surface2, borderRadius: Platform.OS === 'android' ? 24 : 12, padding: 3, gap: 2 }}>
      {seg ? <Animated.View pointerEvents="none" style={{ position: 'absolute', top: 3, bottom: 3, left: 3, width: seg, borderRadius: r, backgroundColor: c.surface, transform: [{ translateX: x }] }} /> : null}
      {(['grid', 'list'] as const).map((v) => (
        <Pressable key={v} accessibilityRole="button" accessibilityLabel={v === 'grid' ? t('ui.gridView') : t('ui.listView')} accessibilityState={{ selected: value === v }} onPress={() => { if (v === value) return; tap(); onChange(v); }}
          style={{ width: 40, height: MIN_TOUCH - 6, borderRadius: r, alignItems: 'center', justifyContent: 'center', backgroundColor: !seg && value === v ? c.surface : 'transparent' }}>
          <Icon name={v} size={20} color={value === v ? c.text : c.text2} />
        </Pressable>
      ))}
    </View>
  );
}

/** Anima el siguiente cambio de layout (filtros que agregan/quitan tarjetas). Respeta "Reducir movimiento". */
let reduceMotion = false;
AccessibilityInfo.isReduceMotionEnabled().then((v) => { reduceMotion = v; }).catch(() => {});
AccessibilityInfo.addEventListener?.('reduceMotionChanged', (v: boolean) => { reduceMotion = v; });
/** Confirmación nativa (Alert) para acciones importantes; en web usa window.confirm porque Alert con botones no hace nada ahí. */
export function confirmAction(title: string, body: string, yes: string, onYes: () => void, opts: { destructive?: boolean } = {}) {
  if (Platform.OS === 'web') { if (globalThis.confirm?.(`${title}\n\n${body}`)) onYes(); return; }
  Alert.alert(title, body, [{ text: t('common.cancel'), style: 'cancel' }, { text: yes, style: opts.destructive ? 'destructive' : 'default', onPress: onYes }]);
}
export function animateLayout() {
  if (reduceMotion || Platform.OS === 'web') return;
  // Solo 'update': animar altas/bajas de vistas con LayoutAnimation provoca cierres en la nueva arquitectura (RCTComponentViewRegistry).
  LayoutAnimation.configureNext({ duration: 240, update: { type: 'spring', springDamping: 0.85 } });
}

/** Al cambiar `swapKey` (filtro, pestaña, vista) el contenido entra con un fundido y un leve desplazamiento. */
export function FadeSwap({ swapKey, children, style }: { swapKey: string; children: React.ReactNode; style?: ViewStyle }) {
  const v = useRef(new Animated.Value(1)).current;
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (reduceMotion) return;
    v.setValue(0);
    Animated.timing(v, { toValue: 1, duration: 260, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [swapKey]);
  return <Animated.View style={[{ opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) }] }, style]}>{children}</Animated.View>;
}
export function ChoiceGroup<V extends string>({ label, value, options, onChange, error }: { label: string; value: V | null; options: [V, string, string?][]; onChange: (v: V) => void; error?: boolean }) {
  const { c } = useTheme(); const { t } = useT();
  return (
    <View style={{ marginTop: 18 }} accessibilityRole="radiogroup" accessibilityLabel={label}>
      <T v="label" style={{ marginBottom: 8 }}>{label}</T>
      <View style={{ flexDirection: 'row', gap: 6 }}>
        {options.map(([v, l, sub]) => {
          const on = value === v;
          return (
            <Pressable key={v} accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={l} onPress={() => { tap(); onChange(v); }}
              style={({ pressed }) => ({ flex: 1, minHeight: 52, borderRadius: 12, borderWidth: 1, borderColor: on ? c.selBg : error && !value ? c.error : c.border, backgroundColor: on ? c.selBg : c.bg,
                alignItems: 'center', justifyContent: 'center', paddingVertical: 6, transform: [{ scale: pressed ? 0.97 : 1 }] })}>
              <T v="callout" color={on ? c.selFg : c.text} style={{ fontWeight: '600' }}>{l}</T>
              {sub ? <T v="caption" color={on ? c.selFg : c.text2} style={{ fontSize: 11.5 }}>{sub}</T> : null}
              {on && <View style={{ position: 'absolute', top: 6, right: 6, width: 8, height: 8, borderRadius: 4, backgroundColor: c.accent }} />}
            </Pressable>
          );
        })}
      </View>
      {error && !value ? <View style={{ flexDirection: 'row', gap: 6, marginTop: 6, alignItems: 'center' }} accessibilityRole="alert"><Icon name="alert" size={20} color={c.error} /><T v="caption" color={c.error}>{t('ui.chooseOption')}</T></View> : null}
    </View>
  );
}
export function CheckChip({ label, on, onPress, icon }: { label: string; on: boolean; onPress: () => void; icon?: IconName }) {
  const { c } = useTheme();
  return (
    <Pressable accessibilityRole="checkbox" accessibilityLabel={label} accessibilityState={{ checked: on }} onPress={() => { tap(); onPress(); }}
      style={{ minHeight: MIN_TOUCH, paddingHorizontal: 12, borderRadius: 10, borderWidth: 1, borderColor: on ? c.selBg : c.border, backgroundColor: on ? c.selBg : c.bg, flexDirection: 'row', alignItems: 'center', gap: 6, maxWidth: '100%', paddingVertical: 6 }}>
      <Icon name={on ? 'check' : icon ?? 'tag'} size={20} color={on ? c.selFg : c.text} /><T v="callout" color={on ? c.selFg : c.text} style={{ flexShrink: 1 }}>{label}</T>
    </Pressable>
  );
}
export function Stepper({ value, min, max, onChange, label }: { value: number; min: number; max: number; onChange: (n: number) => void; label: string }) {
  const { c } = useTheme(); const { t } = useT();
  const b = (d: number, name: IconName, l: string) => (
    <Pressable accessibilityRole="button" accessibilityLabel={l} disabled={d < 0 ? value <= min : value >= max} onPress={() => { tap(); onChange(Math.max(min, Math.min(max, value + d))); }}
      style={{ width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center', opacity: (d < 0 ? value <= min : value >= max) ? 0.3 : 1 }}><Icon name={name} size={20} /></Pressable>
  );
  return <View accessibilityLabel={`${label}: ${value}`} style={{ flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: c.border, borderRadius: 12, backgroundColor: c.bg }}>{b(-1, 'minus', t('ui.less'))}<T v="price" style={{ minWidth: 48, textAlign: 'center' }}>{value}</T>{b(1, 'plus', t('ui.more'))}</View>;
}
export function SwitchRow({ label, sub, value, onChange, disabled }: { label: string; sub?: string; value: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  const { c } = useTheme();
  return (
    <Pressable accessibilityRole="switch" accessibilityState={{ checked: value, disabled: !!disabled }} accessibilityLabel={label} disabled={disabled} onPress={() => { tap(); onChange(!value); }}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingHorizontal: 14, paddingVertical: 8, opacity: disabled ? 0.4 : 1 }}>
      <View style={{ flex: 1 }}><T v="callout">{label}</T>{sub ? <T v="caption">{sub}</T> : null}</View>
      <Switch value={value} onValueChange={(v) => { tap(); onChange(v); }} disabled={disabled} trackColor={{ true: c.text, false: c.surface2 }} thumbColor={Platform.OS === 'android' ? (value ? c.bg : '#FFFFFF') : undefined} {...(Platform.OS === 'web' ? { activeThumbColor: c.bg, activeTrackColor: c.text } as any : {})} importantForAccessibility="no" />
    </Pressable>
  );
}
export function Row({ icon, label, value, onPress, danger }: { icon: IconName; label: string; value?: string; onPress?: () => void; danger?: boolean }) {
  const { c } = useTheme();
  const body = <>
    <View style={{ width: 32, height: 32, borderRadius: 9, backgroundColor: c.surface2, alignItems: 'center', justifyContent: 'center' }}><Icon name={icon} size={20} color={danger ? c.error : c.text} /></View>
    <T v="callout" color={danger ? c.error : c.text} style={{ flex: 1 }}>{label}</T>
    {value ? <T v="caption" style={{ maxWidth: '42%', flexShrink: 1, textAlign: 'right' }}>{value}</T> : null}
    {onPress && !danger ? <Icon name="chev" size={20} color={c.text2} /> : null}
  </>;
  const st = { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 12, minHeight: 54, paddingHorizontal: 14, paddingVertical: 10 };
  return onPress ? <Pressable accessibilityRole="button" accessibilityLabel={value ? `${label}, ${value}` : label} onPress={onPress} style={({ pressed }) => [st, pressed && { backgroundColor: c.selSoft }]}>{body}</Pressable> : <View style={st}>{body}</View>;
}
export function Group({ title, children }: { title?: string; children: React.ReactNode }) {
  const { c } = useTheme();
  const kids = React.Children.toArray(children).filter(Boolean);
  return (
    <View style={{ marginTop: 22 }}>
      {title ? <T v="label" style={{ marginBottom: 8, marginLeft: 4 }}>{title}</T> : null}
      <View style={{ backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, borderRadius: radius.card, overflow: 'hidden' }}>
        {kids.map((k, i) => <View key={i} style={i < kids.length - 1 ? { borderBottomWidth: 1, borderBottomColor: c.border } : null}>{k}</View>)}
      </View>
    </View>
  );
}
export function Avatar({ name, color, size = 40 }: { name: string; color: string; size?: number }) {
  const ini = name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  return <View aria-hidden style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: '#FFFFFF', fontFamily: 'Sora_600SemiBold', fontSize: size * 0.36 }}>{ini}</Text></View>;
}
export function SearchField({ value, onChange, onSubmit, placeholder, onCamera, autoFocus, compact, onFocus, onBlur, inputRef }: { value: string; onChange: (s: string) => void; placeholder: string; onCamera?: () => void; onSubmit?: () => void; autoFocus?: boolean; compact?: boolean; onFocus?: () => void; onBlur?: () => void; inputRef?: React.Ref<React.ComponentRef<typeof TextInput>> }) {
  const { c } = useTheme(); const { t } = useT();
  const [focus, setFocus] = React.useState(false);
  const h = compact ? MIN_TOUCH : 52;
  return (
    <View style={{ flexDirection: 'row', gap: 8, flex: compact ? 1 : undefined }}>
      <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: h, paddingLeft: 14, paddingRight: 4, borderRadius: compact && Platform.OS === 'android' ? 24 : compact ? 12 : 14, backgroundColor: c.surface, borderWidth: 1, borderColor: focus ? c.text : c.border }}>
        <Icon name="search" size={compact ? 20 : 24} color={c.text2} />
        <TextInput ref={inputRef} onSubmitEditing={onSubmit} value={value} onChangeText={onChange} placeholder={placeholder} placeholderTextColor={c.text2} autoFocus={autoFocus} returnKeyType="search" autoCorrect={false} autoCapitalize="none"
          onFocus={() => { setFocus(true); onFocus?.(); }} onBlur={() => { setFocus(false); onBlur?.(); }} accessibilityLabel={placeholder}
          style={{ flex: 1, minHeight: h - 4, color: c.text, fontFamily: 'IBMPlexSans_500Medium', fontSize: compact ? 15 : 17, outlineStyle: 'none' } as any} />
        {value ? <IconBtn name="close" size={20} label={t('ui.clearSearch')} onPress={() => onChange('')} /> : null}
      </View>
      {onCamera ? (
        <Pressable accessibilityRole="button" accessibilityLabel={t('ui.scan')} onPress={() => { tap(); onCamera(); }}
          style={({ pressed }) => ({ width: 52, height: 52, borderRadius: 14, backgroundColor: c.selBg, alignItems: 'center', justifyContent: 'center', transform: [{ scale: pressed ? 0.93 : 1 }] })}>
          <Icon name="camera" color={c.selFg} />
        </Pressable>
      ) : null}
    </View>
  );
}

// ---------- Tarjetas y filas ----------
export function CatalogCard({ item, owned, onOpen, onAdd }: { item: Item; owned: number; onOpen: () => void; onAdd: () => void }) {
  const { c } = useTheme(); const { t } = useT();
  const meta = item.type === 'set' ? t('ui.cardMetaSet', { theme: item.theme, year: item.year ?? '—', pieces: numFmt(item.pieces ?? 0), figs: item.minifigCount }) : item.type === 'fig' ? `${t('type.fig')} · ${item.theme || t('common.noTheme')} · ${item.year ?? '—'}` : `${t('type.part')}${item.color ? ' · ' + item.color : ''}`;
  return (
    <View style={{ backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, borderRadius: radius.card, overflow: 'hidden', marginBottom: 14 }}>
      <Pressable accessibilityRole="button" accessibilityLabel={t('ui.openItem', { name: displayName(item), code: item.code })} onPress={onOpen}>
        <Photo item={item} ratio={4 / 3} rounded={0} code={item.code} />
        <View style={{ padding: 14, paddingBottom: 4, gap: 4 }}>
          <T v="headline">{displayName(item)}</T>
          {isTranslatedName(item) ? <T v="caption">{item.name}</T> : null}
          <T v="caption">{meta}</T>
          {owned ? <View style={{ alignSelf: 'flex-start', flexDirection: 'row', gap: 4, alignItems: 'center', backgroundColor: c.successBg, borderRadius: 6, paddingHorizontal: 7, paddingVertical: 2, marginTop: 2 }}><Icon name="check" size={20} color={c.success} /><T v="caption" color={c.success} style={{ fontWeight: '600' }}>{t('ui.youHave', { n: owned })}</T></View> : null}
        </View>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={t('ui.addNamed', { name: displayName(item) })} onPress={() => { tap(); onAdd(); }}
        style={({ pressed }) => ({ margin: 10, minHeight: 48, borderRadius: 12, backgroundColor: c.selBg, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, transform: [{ scale: pressed ? 0.98 : 1 }] })}>
        <Icon name="plus" color={c.selFg} /><T v="callout" color={c.selFg} style={{ fontWeight: '600' }}>{owned ? t('common.addAnother') : t('common.addToCollection')}</T>
      </Pressable>
    </View>
  );
}
/** Tarjeta compacta de catálogo para cuadrícula de 2 columnas, con botón de añadir sobre la foto. */
export function CatalogTile({ item, owned, onOpen, onAdd }: { item: Item; owned: number; onOpen: () => void; onAdd: () => void }) {
  const { c } = useTheme(); const { t } = useT();
  const meta = item.type === 'set' ? t('ui.tileMetaSet', { year: item.year ?? '—', pieces: numFmt(item.pieces ?? 0) }) : item.type === 'fig' ? `${t('type.fig')}${item.year ? ' · ' + item.year : ''}` : `${t('type.part')}${item.color ? ' · ' + item.color : ''}`;
  return (
    <View style={{ flex: 1, gap: 6 }}>
      <Pressable accessibilityRole="button" accessibilityLabel={t('ui.openItem', { name: displayName(item), code: item.code })} onPress={onOpen} style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.98 : 1 }] })}>
        <Photo item={item} code={item.code} showReticle={false} />
        {owned ? <View style={{ position: 'absolute', top: 10, right: 10, flexDirection: 'row', alignItems: 'center', gap: 2, backgroundColor: c.success, borderRadius: 12, paddingHorizontal: 7, height: 24 }}><Icon name="check" size={20} color="#FFFFFF" /><Text style={{ color: '#FFFFFF', fontFamily: 'IBMPlexMono_600SemiBold', fontSize: 12 }}>{owned}</Text></View> : null}
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={t('ui.addNamed', { name: displayName(item) })} onPress={() => { tap(); onAdd(); }} hitSlop={6}
        style={({ pressed }) => ({ position: 'absolute', right: 8, top: 8, width: 44, height: 44, borderRadius: 22, backgroundColor: c.selBg, alignItems: 'center', justifyContent: 'center', transform: [{ scale: pressed ? 0.92 : 1 }], marginTop: 0, display: owned ? 'none' : 'flex' })}>
        <Icon name="plus" color={c.selFg} />
      </Pressable>
      <Pressable onPress={onOpen} accessibilityElementsHidden importantForAccessibility="no">
        {/* Siempre 2 renglones de título: las tarjetas de una fila miden lo mismo. */}
        <T v="callout" lines={2} style={{ fontWeight: '600', minHeight: 44 }}>{displayName(item)}</T>
        <T v="caption" lines={1}>{meta}</T>
      </Pressable>
      {owned ? (
        <Pressable accessibilityRole="button" accessibilityLabel={t('ui.addAnotherNamed', { name: displayName(item) })} onPress={() => { tap(); onAdd(); }} style={{ minHeight: 40, marginTop: 'auto', borderRadius: 10, borderWidth: 1, borderColor: c.border, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 4 }}>
          <Icon name="plus" size={20} /><T v="caption" color={c.text} style={{ fontWeight: '600' }}>{t('ui.anotherCopy')}</T>
        </Pressable>
      ) : null}
    </View>
  );
}

export function GridTile({ item, title, sub, warn, badge, owned, onPress, a11y, hideCode }: { item: Item; hideCode?: boolean; title: string; sub?: string; warn?: boolean; badge?: string; owned?: boolean; onPress: () => void; a11y?: string }) {
  const { c } = useTheme(); const { t } = useT();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={a11y ?? t('ui.codeA11y', { title, code: item.code })} onPress={onPress} style={({ pressed }) => ({ flex: 1, gap: 6, transform: [{ scale: pressed ? 0.98 : 1 }] })}>
      <View>
        <Photo item={item} code={hideCode ? null : item.code} />
        {warn ? <View style={{ position: 'absolute', top: 10, right: 10, width: 26, height: 26, borderRadius: 13, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' }}><Icon name="alert" size={20} color={c.error} /></View> : null}
        {owned ? <View style={{ position: 'absolute', top: 10, right: 10, width: 24, height: 24, borderRadius: 12, backgroundColor: c.success, alignItems: 'center', justifyContent: 'center' }}><Icon name="check" size={20} color="#FFFFFF" /></View> : null}
        {badge ? <View style={{ position: 'absolute', right: 10, bottom: 10, backgroundColor: c.codeBg, borderRadius: 5, paddingHorizontal: 7, paddingVertical: 2 }}><T v="code" color={c.codeFg} style={{ fontSize: 12 }}>{badge}</T></View> : null}
      </View>
      <T v="callout" lines={2} style={{ fontWeight: '600', minHeight: 44 }}>{title}</T>
      {sub ? <T v="caption" lines={1}>{sub}</T> : null}
    </Pressable>
  );
}
export function copySub(cp: Copy) {
  if (cp.type === 'part') return `${lbl(cp.condition)} · × ${cp.quantity}`;
  if (cp.type === 'fig') return `${lbl(cp.condition)} · ${t('ui.accShort', { n: cp.accessoriesHave?.length ?? 0 })}`;
  return `${lbl(cp.condition)}${cp.presentation ? ' · ' + lbl(cp.presentation) : ''}`;
}
/** Valuación de un ejemplar: precio vigente, "Actualizando" mientras el servidor trae el de BrickLink, o "—". */
export const valuationText = (v: Copy['valuation']) => (v.amount != null ? mxn(v.amount) : v.status === 'actualizando' ? t('common.updating') : '—');

export function InventoryRow({ cp, onPress }: { cp: Copy; onPress: () => void }) {
  const { c } = useTheme(); const { t } = useT();
  const it = cp.item;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={t('ui.rowA11y', { type: typeLabel(cp.type), name: displayName(it), code: it.code, value: valuationText(cp.valuation) })} onPress={onPress}
      style={({ pressed }) => ({ flexDirection: 'row', gap: 12, padding: 12, backgroundColor: pressed ? c.selSoft : c.surface, borderWidth: 1, borderColor: c.border, borderRadius: 14, marginBottom: 8 })}>
      <Photo item={it} size={64} rounded={10} />
      <View style={{ flex: 1, gap: 4 }}>
        <T v="callout" lines={2} style={{ fontWeight: '600' }}>{displayName(it)}</T>
        <T v="code">{it.code}</T>
        <Tags tags={copyTags(cp)} />
        {cp.type === 'set' && it.minifigCount ? <T v="caption">{t('ui.figsOf', { have: cp.minifigsHave?.length ?? 0, total: it.minifigCount })}</T> : null}
        {cp.integrity === 'incompleto' && cp.type === 'set' ? <View style={{ flexDirection: 'row', gap: 4 }}><Icon name="alert" size={20} color={c.error} /><T v="caption" color={c.error} style={{ flex: 1 }}>{cp.missing ? t('ui.missing', { list: cp.missing }) : t('ui.missingNone')}</T></View> : null}
        {cp.type === 'fig' && cp.details ? <T v="caption">{cp.details}</T> : null}
      </View>
      <View style={{ alignItems: 'flex-end' }}>{cp.valuation.amount == null && cp.valuation.status === 'actualizando' ? <T v="caption">{t('common.updating')}</T> : <T v="price">{mxn(cp.valuation.amount)}</T>}<T v="caption">{t('ui.valuation')}</T></View>
    </Pressable>
  );
}
/** Hoja inferior simple: el fondo hace fundido y solo la hoja sube desde abajo. Cerrar con la X, tocando fuera o con "atrás". */
export function BottomSheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
  const { c } = useTheme(); const { t } = useT(); const ins = useSafeAreaInsets();
  const [shown, setShown] = useState(open);
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (open) { setShown(true); anim.setValue(0); Animated.timing(anim, { toValue: 1, duration: 260, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start(); }
    else if (shown) Animated.timing(anim, { toValue: 0, duration: 180, easing: Easing.in(Easing.cubic), useNativeDriver: true }).start(() => setShown(false));
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Modal visible={shown} transparent animationType="none" statusBarTranslucent onRequestClose={onClose}>
      <View style={{ flex: 1, justifyContent: 'flex-end' }}>
        <Pressable accessibilityRole="button" accessibilityLabel={t('common.close')} onPress={onClose} style={StyleSheet.absoluteFill}><Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.45)', opacity: anim }]} /></Pressable>
        <Animated.View accessibilityViewIsModal style={{ transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [600, 0] }) }], backgroundColor: c.surface, borderTopLeftRadius: radius.sheet, borderTopRightRadius: radius.sheet, padding: 16, paddingBottom: Math.max(ins.bottom, 16), gap: 14 }}>
          <View style={{ alignSelf: 'center', width: 36, height: 5, borderRadius: 3, backgroundColor: c.border }} />
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <T v="headline" accessibilityRole="header">{title}</T>
            <IconBtn name="close" label={t('common.close')} onPress={onClose} />
          </View>
          {children}
        </Animated.View>
      </View>
    </Modal>
  );
}
/** Fila navegable: miniatura, título, subtítulo y flecha a la derecha. */
export function LinkRow({ item, title, sub, onPress }: { item?: Item; title: string; sub?: string; onPress: () => void }) {
  const { c } = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={sub ? `${title}, ${sub}` : title} onPress={() => { tap(); onPress(); }}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 10, minHeight: MIN_TOUCH, backgroundColor: pressed ? c.selSoft : c.surface, borderWidth: 1, borderColor: c.border, borderRadius: 14, marginBottom: 8 })}>
      {item ? <Photo item={item} size={52} rounded={10} showReticle={false} /> : <View style={{ width: 52, height: 52, borderRadius: 10, backgroundColor: c.surface2, alignItems: 'center', justifyContent: 'center' }}><Icon name="set" color={c.text2} /></View>}
      <View style={{ flex: 1, gap: 2 }}>
        <T v="callout" lines={2} style={{ fontWeight: '600' }}>{title}</T>
        {sub ? <T v="code" style={{ fontSize: 13 }}>{sub}</T> : null}
      </View>
      <Icon name="chev" size={20} color={c.text2} />
    </Pressable>
  );
}
/** Tarjeta pequeña de total (p. ej. valor de lanzamiento o lo que pagaste) con cuánto de la colección cubre. */
export function ValueStat({ label, amount, sub, a11y }: { label: string; amount: number | null; sub: string; a11y?: string }) {
  const { c } = useTheme();
  return (
    <View accessible accessibilityLabel={a11y ?? `${label}: ${mxn(amount)}. ${sub}`} style={{ flex: 1, padding: 12, borderRadius: radius.control, borderWidth: 1, borderColor: c.border, backgroundColor: c.surface, gap: 2 }}>
      <T v="caption" lines={1}>{label}</T>
      <T v="price" lines={1}>{mxn(amount)}</T>
      <T v="caption" lines={1} style={{ fontSize: 12 }}>{sub}</T>
    </View>
  );
}

export function TypeTile({ icon, count, label, on, onPress }: { icon: IconName; count: number; label: string; on: boolean; onPress: () => void }) {
  const { c } = useTheme(); const { t } = useT();
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected: on }} accessibilityLabel={`${count} ${label}${on ? t('ui.activeFilter') : ''}`} onPress={() => { tap(); onPress(); }}
      style={({ pressed }) => ({ flex: 1, minHeight: 84, borderRadius: 16, borderWidth: 1, borderColor: on ? c.selBg : c.border, backgroundColor: on ? c.selBg : c.surface, padding: 12, justifyContent: 'space-between', transform: [{ scale: pressed ? 0.97 : 1 }] })}>
      <Icon name={icon} size={20} color={on ? c.selFg : c.text} />
      <View><T v="price" color={on ? c.selFg : c.text} style={{ fontSize: 22 }}>{count}</T><T v="caption" color={on ? c.selFg : c.text2}>{label}</T></View>
    </Pressable>
  );
}
export function ThemeFolder({ theme, items, total, onPress }: { theme: string; items: Copy[]; total: number; onPress: () => void }) {
  const { c } = useTheme(); const { t } = useT();
  const ph = items.slice(0, 4);
  const s = items.filter((i) => i.type === 'set').length, f = items.filter((i) => i.type === 'fig').length, p = items.filter((i) => i.type === 'part').length;
  const meta = [s && `${s} ${s === 1 ? t('ui.set1') : t('ui.setN')}`, f && `${f} ${t('ui.minifigShort')}`, p && `${p} ${p === 1 ? t('ui.lot1') : t('ui.lotN')}`].filter(Boolean).join(' · ');
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={t('ui.folderA11y', { theme, n: items.length, meta })} onPress={onPress} style={({ pressed }) => ({ flex: 1, gap: 3, transform: [{ scale: pressed ? 0.98 : 1 }] })}>
      <View style={{ aspectRatio: 1, borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: c.border, backgroundColor: c.surface2, flexDirection: 'row', flexWrap: 'wrap', gap: 3, marginBottom: 5 }}>
        {ph.map((cp) => <View key={cp.cid} style={{ flexBasis: ph.length === 1 ? '100%' : '48.5%', flexGrow: 1, height: ph.length <= 2 ? '100%' : '48.5%', backgroundColor: c.photoBg }}>{cp.item.imgUrl ? <Image source={{ uri: cp.item.imgUrl }} style={StyleSheet.absoluteFill} contentFit="contain" /> : null}</View>)}
        {items.length > 4 ? <View style={{ position: 'absolute', right: 8, bottom: 8, backgroundColor: c.codeBg, borderRadius: 6, paddingHorizontal: 7, paddingVertical: 2 }}><T v="code" color={c.codeFg} style={{ fontSize: 12 }}>+{items.length - 4}</T></View> : null}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}><T v="callout" style={{ fontWeight: '600', flex: 1 }} lines={1}>{theme}</T><View style={{ backgroundColor: c.selBg, borderRadius: 6, paddingHorizontal: 7 }}><T v="code" color={c.selFg} style={{ fontSize: 12 }}>{items.length}</T></View></View>
      <T v="caption" lines={1}>{meta}</T>
      <T v="caption">{mxn(total)} {getCurrency()}</T>
    </Pressable>
  );
}
export function CheckRow({ item, title, sub, on, onPress, readOnly, right }: { item: Item | null; title: string; sub: string; on: boolean; onPress?: () => void; readOnly?: boolean; right?: React.ReactNode }) {
  const { c } = useTheme(); const { t } = useT();
  const content = <>
    <View style={{ opacity: on || readOnly ? 1 : 0.45 }}>{item ? <Photo item={item} size={48} rounded={9} /> : <View style={{ width: 48, height: 48, borderRadius: 9, backgroundColor: c.photoBg }} />}</View>
    <View style={{ flex: 1 }}><T v="callout" lines={2} style={{ fontWeight: '600' }}>{title}</T><T v="caption" lines={1}>{sub}</T></View>
    {right !== undefined ? right : readOnly ? <T v="caption" color={on ? c.success : c.error} style={{ fontWeight: '600' }}>{on ? t('ui.haveIt') : t('ui.missingOne')}</T>
      : <View style={{ width: 26, height: 26, borderRadius: 8, borderWidth: 2, borderColor: on ? c.selBg : c.border, backgroundColor: on ? c.selBg : 'transparent', alignItems: 'center', justifyContent: 'center' }}>{on ? <Icon name="check" size={20} color={c.selFg} /> : null}</View>}
  </>;
  const st = { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 10, minHeight: 60, padding: 6, paddingRight: 10, borderRadius: 12, borderWidth: 1, borderColor: c.border, backgroundColor: readOnly ? c.surface : c.bg, marginBottom: 6 };
  return onPress ? <Pressable accessibilityRole={readOnly ? 'button' : 'checkbox'} accessibilityState={{ checked: on }} accessibilityLabel={title} onPress={() => { tap(); onPress(); }} style={st}>{content}</Pressable> : <View style={st}>{content}</View>;
}
export function CollectorRow({ col, onPress, me }: { col: Collector; onPress: () => void; me?: boolean }) {
  const { c } = useTheme(); const { t } = useT();
  const label = `${col.counts.sets} ${col.counts.sets === 1 ? t('ui.set1') : t('ui.setN')}${col.counts.minifigs ? ` · ${t('ui.nMinifigs', { n: col.counts.minifigs })}` : ''}`;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={t('ui.viewCollection', { name: col.name, label })} onPress={onPress}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, backgroundColor: pressed ? c.selSoft : c.surface, borderWidth: 1, borderColor: c.border, borderRadius: 14, marginBottom: 8 })}>
      <Avatar name={col.name} color={col.avatarColor} size={48} />
      <View style={{ flex: 1, gap: 2 }}>
        <T v="callout" style={{ fontWeight: '600' }}>{col.name}{me ? t('common.you') : ''}</T><T v="caption">{label}</T>
        <View style={{ flexDirection: 'row', gap: 6, marginTop: 6 }}>{col.preview.map((p) => <Photo key={p.id} item={p} size={32} rounded={8} />)}</View>
      </View>
      <Icon name="chev" size={20} color={c.text2} />
    </Pressable>
  );
}
export function PostCard({ post, onAuthor, onItem }: { post: Post; onAuthor: () => void; onItem: () => void }) {
  const { c } = useTheme(); const { t } = useT();
  const ago = timeAgo(post.createdAt);
  const label = `${post.author.counts.sets} ${post.author.counts.sets === 1 ? t('ui.set1') : t('ui.setN')}${post.author.counts.minifigs ? ` · ${t('ui.nMinifigs', { n: post.author.counts.minifigs })}` : ''}`;
  return (
    <View style={{ backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, borderRadius: 18, overflow: 'hidden', marginBottom: 14 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', padding: 10, gap: 10 }}>
        <Pressable accessibilityRole="button" accessibilityLabel={t('ui.openProfile', { name: post.author.name, label })} onPress={onAuthor} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48 }}>
          <Avatar name={post.author.name} color={post.author.avatarColor} /><View><T v="callout" style={{ fontWeight: '600' }}>{post.author.name}</T><T v="caption">{label}</T></View>
        </Pressable>
        <T v="caption">{ago}</T>
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel={t('ui.viewItem', { name: displayName(post.item) })} onPress={onItem}><Photo item={post.item} ratio={4 / 3} rounded={0} code={post.item.code} /></Pressable>
      <View style={{ padding: 14, gap: 10 }}>
        {post.note ? <T>{post.note}</T> : null}
        {post.state ? <Tags tags={copyTags({ type: post.item.type, condition: post.state.condition, presentation: post.state.presentation ?? undefined, integrity: post.state.integrity ?? undefined })} /> : null}
        <Pressable accessibilityRole="button" accessibilityLabel={t('ui.viewItem', { name: displayName(post.item) })} onPress={onItem} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44, paddingHorizontal: 12, borderRadius: 10, backgroundColor: c.surface2, alignSelf: 'flex-start', maxWidth: '100%' }}>
          <Icon name={post.item.type === 'fig' ? 'fig' : 'set'} size={20} /><T v="code">{post.item.code}</T><T v="callout" lines={1} style={{ flexShrink: 1 }}>{displayName(post.item)}</T>
        </Pressable>
      </View>
    </View>
  );
}
export function publicSub(pc: PublicCopy) { return pc.condition ? `${lbl(pc.condition)}${pc.presentation ? ' · ' + lbl(pc.presentation) : ''}` : pc.item.theme; }
export function timeAgo(iso: string) {
  const s = (Date.now() - Date.parse(iso)) / 1000;
  if (s < 3600) return t('time.min', { n: Math.max(1, Math.round(s / 60)) }); if (s < 86400) return t('time.hours', { n: Math.round(s / 3600) });
  const d = Math.round(s / 86400); return d === 1 ? t('time.yesterday') : t('time.days', { n: d });
}

// ---------- Estructura ----------
export function Screen({ children, scroll = true, tabs = true, refresh, scrollRef, ...rest }: { children: React.ReactNode; scroll?: boolean; tabs?: boolean; refresh?: React.ReactElement; scrollRef?: React.Ref<React.ComponentRef<typeof ScrollView>> } & ScrollViewProps) {
  const { c } = useTheme(); const ins = useSafeAreaInsets();
  const pad = { paddingTop: ins.top + 8, paddingHorizontal: 16, paddingBottom: (tabs ? 110 : 32) + ins.bottom };
  if (!scroll) return <View style={[{ flex: 1, backgroundColor: c.bg }, pad]}>{children}</View>;
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ScrollView ref={scrollRef} style={{ flex: 1 }} contentContainerStyle={pad} contentInsetAdjustmentBehavior="never" automaticallyAdjustContentInsets={false} automaticallyAdjustKeyboardInsets keyboardDismissMode="interactive" keyboardShouldPersistTaps="handled" refreshControl={refresh as any} {...rest}>{children}</ScrollView>
      {/* Fondo bajo la barra de estado: el contenido no se encima con la hora al hacer scroll. */}
      <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: ins.top, backgroundColor: c.bg, opacity: 0.96 }} />
    </View>
  );
}
export function Empty({ icon, title, body, action }: { icon: IconName; title: string; body?: string; action?: React.ReactNode }) {
  const { c } = useTheme();
  return <View style={{ alignItems: 'center', gap: 10, padding: 28, borderWidth: 1, borderStyle: 'dashed', borderColor: c.border, borderRadius: 16, marginTop: 16 }}><Icon name={icon} size={28} color={c.text2} /><T v="headline" center>{title}</T>{body ? <T v="caption" center>{body}</T> : null}{action}</View>;
}
export function ErrorBox({ message, onRetry }: { message: string; onRetry?: () => void }) {
  const { c } = useTheme(); const { t } = useT();
  return <View accessibilityRole="alert" style={{ backgroundColor: c.errorBg, borderRadius: 12, padding: 12, gap: 8, marginTop: 12 }}><View style={{ flexDirection: 'row', gap: 8 }}><Icon name="alert" color={c.error} /><T color={c.error} style={{ flex: 1 }}>{message}</T></View>{onRetry ? <Btn label={t('common.retry')} variant="secondary" icon="retry" onPress={onRetry} /> : null}</View>;
}
export function Loading() { const { c } = useTheme(); return <View style={{ padding: 32, alignItems: 'center' }}><ActivityIndicator color={c.text} /></View>; }
export function SplitLabel({ icon, label }: { icon?: IconName; label: string }) {
  const { c } = useTheme();
  return <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 24, marginBottom: 8 }}>{icon ? <Icon name={icon} size={20} color={c.text2} /> : null}<T v="label">{label}</T><View style={{ flex: 1, height: 1, backgroundColor: c.border }} /></View>;
}
/** Aviso obligatorio junto a cualquier valor estimado: no son precios oficiales (clave `price.estimateNotice`). */
export const estimateNotice = () => t('price.estimateNotice');
const shortDate = (iso: string) => new Date(iso).toLocaleDateString(locale(), { day: 'numeric', month: 'short', year: 'numeric' });

/**
 * Valor de referencia de un artículo: BrickLink (si hay llaves) y la estimación de nuestro catálogo de precios
 * (nuevo y usado, con rango), precio de lanzamiento convertido, fecha, fuentes y el aviso de que no es oficial.
 */
export function PriceReference({ it, calculating, mine }: { it: ItemDetail; calculating?: boolean; mine?: 'nuevo' | 'usado' }) {
  const { c } = useTheme(); const { t } = useT();
  const [open, setOpen] = useState(false);
  const m = it.market;
  const est = [m?.nuevo, m?.usado].filter(Boolean) as MarketEstimate[];
  const latest = est.map((e) => e.fetchedAt).sort().at(-1);
  const sources = [...new Map(est.flatMap((e) => e.sources).map((x) => [x.url, x])).values()];
  const row = (label: string, e: MarketEstimate | null | undefined): [string, React.ReactNode] => [label, e?.avg != null
    ? <View style={{ alignItems: 'flex-end' }}><T v="price">{mxn(e.avg)}</T>{e.low != null && e.high != null ? <T v="caption">{`${mxn(e.low)} – ${mxn(e.high)}`}</T> : null}</View>
    : <T v="caption">{calculating || m?.stale ? t('common.calculating') : t('price.noReference')}</T>];
  const rows: [string, React.ReactNode][] = [];
  if (it.prices.nuevo?.avg != null || it.prices.usado?.avg != null) rows.push([t('price.blNew'), <Price value={it.prices.nuevo?.avg} />], [t('price.blUsed'), <Price value={it.prices.usado?.avg} />]);
  if (m) rows.push(row(t('price.estNew'), m.nuevo), row(t('price.estUsed'), m.usado));
  const com = (e: { avg: number; count: number } | null | undefined): React.ReactNode => <View style={{ alignItems: 'flex-end' }}><T v="price">{mxn(e!.avg)}</T><T v="caption">{t('price.communityCount', { n: e!.count })}</T></View>;
  // Sets y minifiguras: el estimado propio va en tarjetas Nuevo / Usado (ver OwnValueCards); piezas: precio de la comunidad.
  if (!it.estimate) {
    if (it.community?.nuevo) rows.push([t('price.communityNew'), com(it.community.nuevo)]);
    if (it.community?.usado) rows.push([t('price.communityUsed'), com(it.community.usado)]);
    if (it.retail) rows.push([t('price.retail'), <View style={{ alignItems: 'flex-end' }}>{it.retail.converted != null ? <T v="price">{`≈ ${mxn(it.retail.converted)}`}</T> : null}<T v={it.retail.converted != null ? 'caption' : 'price'}>{retailText(it.retail)}</T></View>]);
  }
  const own = !!it.estimate;
  if (!rows.length && !own) return <T v="caption">{t('price.none')}</T>;
  return (
    <View>
      {own ? <OwnValueCards it={it} mine={mine} /> : null}
      {rows.length ? <View style={{ marginTop: own ? 12 : 0 }}><KV rows={rows} /></View> : null}
      {m ? (
        <View style={{ marginTop: 10, padding: 12, borderRadius: radius.control, backgroundColor: c.surface2, gap: 6 }}>
          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start' }}>
            <Icon name="alert" size={20} color={c.text2} />
            <T v="caption" style={{ flex: 1 }}>{t('price.estimateNotice')}</T>
          </View>
          {latest ? <T v="caption">{`${t('price.updated', { date: shortDate(latest) })} · ${sources.length} ${sources.length === 1 ? t('price.source1') : t('price.sourceN')}${it.currency === 'MXN' ? t('price.converted') : ''}`}</T> : null}
          {sources.length ? (
            <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} accessibilityLabel={open ? t('price.hideSources') : t('price.showSources')} onPress={() => { tap(); animateLayout(); setOpen(!open); }} style={{ minHeight: MIN_TOUCH, justifyContent: 'center' }}>
              <T v="caption" color={c.text} style={{ fontWeight: '600', textDecorationLine: 'underline' }}>{open ? t('price.hideSources') : t('price.showSourcesN', { n: sources.length })}</T>
            </Pressable>
          ) : null}
          {open ? sources.map((x) => (
            <Pressable key={x.url} accessibilityRole="link" accessibilityLabel={t('price.openSource', { title: x.title })} onPress={() => { if (/^https:\/\//.test(x.url)) Linking.openURL(x.url); }} style={{ minHeight: MIN_TOUCH, justifyContent: 'center' }}>
              <T v="caption" lines={2} color={c.text}>{x.title}</T>
              <T v="caption" lines={1}>{x.url.replace(/^https?:\/\/(www\.)?/, '').split('/')[0]}</T>
            </Pressable>
          )) : null}
        </View>
      ) : null}
      {own ? null : <T v="caption" style={{ marginTop: 8 }}>{`${t('price.catalog')}${it.prices.nuevo || it.prices.usado ? t('price.blNote') : ''}${it.retail ? t('price.retailNote') : ''}${it.community?.nuevo || it.community?.usado ? t('price.communityNote') : ''}`}</T>}
    </View>
  );
}

/** Valor estimado de Lewis Bricks en dos tarjetas (Nuevo / Usado), el lanzamiento en una línea y un aviso corto. */
function OwnValueCards({ it, mine }: { it: ItemDetail; mine?: 'nuevo' | 'usado' }) {
  const { c } = useTheme(); const { t } = useT();
  const basis = (e: OwnEstimate) => {
    if (e.basis === 'referencia') return t('price.basisRef', { month: monthLabel(e.refMonth) });
    if (e.basis === 'lanzamiento') return t('price.basisLaunch');
    if (e.basis === 'comunidad') return t('price.basisUsers', { n: e.users });
    return e.refMonth ? t('price.basisRefUsers', { n: e.users }) : t('price.basisLaunchUsers', { n: e.users });
  };
  const card = (label: string, e: OwnEstimate | null | undefined, cond: 'nuevo' | 'usado') => (
    <View accessible accessibilityLabel={`${label}${mine === cond ? ` (${t('price.yourCopy')})` : ''}: ${e ? `${mxn(e.avg)}, ${basis(e)}` : t('price.noDataYet')}`}
      style={{ flex: 1, minWidth: 140, padding: 14, gap: 6, borderRadius: radius.card, borderWidth: mine === cond ? 2 : 1, borderColor: mine === cond ? c.text : c.border, backgroundColor: c.surface }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
        <T v="label">{label}</T>
        {mine === cond ? <View style={{ backgroundColor: c.text, borderRadius: radius.pill, paddingHorizontal: 8, paddingVertical: 2 }}><T v="caption" color={c.bg} style={{ fontSize: 11, fontWeight: '600' }}>{t('price.yourCopy')}</T></View> : null}
      </View>
      {e ? <T v="priceLg" lines={1}>{mxn(e.avg)}</T> : <T v="headline" color={c.text2}>{t('price.noDataYet')}</T>}
      <T v="caption" lines={2}>{e ? basis(e) : t('price.noDataYetHint')}</T>
    </View>
  );
  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {card(t('price.condNew'), it.estimate?.nuevo, 'nuevo')}
        {card(t('price.condUsed'), it.estimate?.usado, 'usado')}
      </View>
      {it.retail ? (
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12, paddingVertical: 10, borderTopWidth: 1, borderBottomWidth: 1, borderColor: c.border }}>
          <T v="caption" style={{ fontSize: 14 }}>{t('price.retail')}</T>
          <View style={{ alignItems: 'flex-end', flexShrink: 1 }}>
            <T v="price">{it.retail.converted != null ? `≈ ${mxn(it.retail.converted)}` : retailText(it.retail)}</T>
            {it.retail.converted != null ? <T v="caption">{retailText(it.retail)}</T> : null}
          </View>
        </View>
      ) : null}
      <EstimateInfo retail={!!it.retail} />
    </View>
  );
}
/** Aviso del estimado: una línea siempre visible (no es oficial) y, al tocar, cómo se calcula y las fuentes. */
function EstimateInfo({ retail }: { retail: boolean }) {
  const { c } = useTheme(); const { t } = useT(); const [open, setOpen] = useState(false);
  const points = [t('price.howRef'), t('price.howLaunch'), t('price.howUsers'), retail ? t('price.howSources') : t('price.howSourcesNoRetail')];
  return (
    <View style={{ borderRadius: radius.control, backgroundColor: c.surface2, overflow: 'hidden' }}>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} accessibilityHint={t('price.howHint')} onPress={() => { tap(); animateLayout(); setOpen(!open); }}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, paddingVertical: 10, minHeight: MIN_TOUCH }}>
        <Icon name="book" size={20} color={c.text2} />
        <View style={{ flex: 1 }}>
          <T v="caption" color={c.text} style={{ fontWeight: '600' }}>{t('price.ownShort')}</T>
          <T v="caption">{open ? t('price.howHide') : t('price.howShow')}</T>
        </View>
        <View style={{ transform: [{ rotate: open ? '-90deg' : '90deg' }] }}><Icon name="chev" size={20} color={c.text2} /></View>
      </Pressable>
      {open ? <View style={{ paddingHorizontal: 12, paddingBottom: 12, gap: 6 }}>
        {points.map((p) => <View key={p} style={{ flexDirection: 'row', gap: 8 }}><T v="caption">•</T><T v="caption" style={{ flex: 1 }}>{p}</T></View>)}
      </View> : null}
    </View>
  );
}

/** Filas etiqueta/valor. `bare`: dentro de una tarjeta que ya tiene borde (sin línea arriba ni abajo). */
export function KV({ rows, bare }: { rows: [string, React.ReactNode][]; bare?: boolean }) {
  const { c } = useTheme();
  return <View style={bare ? null : { borderTopWidth: 1, borderTopColor: c.border }}>{rows.map(([k, v], i) => <View key={i} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 16, paddingVertical: 12, borderBottomWidth: bare && i === rows.length - 1 ? 0 : 1, borderBottomColor: c.border }}><T v="caption" style={{ fontSize: 14 }}>{k}</T><View style={{ flexShrink: 1, alignItems: 'flex-end' }}>{typeof v === 'string' || typeof v === 'number' ? <T style={{ fontWeight: '500', textAlign: 'right' }}>{v}</T> : v}</View></View>)}</View>;
}
export function Field({ prefix, suffix, tight, testID, label, value, onChange, placeholder, multiline, hint, secure, keyboardType, autoCapitalize = 'sentences', maxLength }: { prefix?: string; suffix?: string; tight?: boolean; testID?: string; label: string; value: string; onChange: (s: string) => void; placeholder?: string; multiline?: boolean; hint?: string; secure?: boolean; keyboardType?: 'default' | 'email-address' | 'number-pad' | 'decimal-pad'; autoCapitalize?: 'none' | 'sentences' | 'words'; maxLength?: number }) {
  const { c } = useTheme(); const { t } = useT(); const [f, setF] = React.useState(false); const [show, setShow] = React.useState(false);
  const form = React.useContext(FormScroll); const box = useRef<any>(null);
  const revealOnFocus = () => {
    if (!form || !box.current) return;
    // Cuando el teclado ya está arriba, mide campo y teclado en coordenadas de ventana y desplaza lo necesario.
    // Dos pasadas: la hoja iOS crece y el espacio del teclado se agrega mientras anima.
    const pass = () => {
      const kb = typeof Keyboard.metrics === 'function' ? Keyboard.metrics() : undefined; if (!kb) return; // en web no existe
      box.current?.measureInWindow?.((_x: number, y: number, _w: number, h: number) => {
        const overlap = y + h + 16 - kb.screenY;
        if (overlap > 0) form.ref.current?.scrollTo({ y: form.offset.current + overlap, animated: true });
      });
    };
    setTimeout(pass, 350); setTimeout(pass, 750);
  };
  return (
    <View ref={box} collapsable={false} style={{ marginTop: tight ? 8 : 18, gap: 6 }}>
      <T v="label">{label}</T>
      <View>
        <TextInput testID={testID} value={value} onChangeText={onChange} placeholder={placeholder} placeholderTextColor={c.text2} multiline={multiline} secureTextEntry={secure && !show} keyboardType={keyboardType} autoCapitalize={autoCapitalize} maxLength={maxLength}
          autoCorrect={secure ? false : undefined} textContentType={secure ? 'password' : undefined}
          onFocus={() => { setF(true); revealOnFocus(); }} onBlur={() => setF(false)} accessibilityLabel={label}
          style={{ minHeight: multiline ? 96 : 52, borderRadius: 12, borderWidth: 1, borderColor: f ? c.text : c.border, backgroundColor: c.surface, color: c.text, fontFamily: 'IBMPlexSans_400Regular', fontSize: 16, paddingLeft: 14, paddingRight: secure ? 52 : 14, paddingVertical: 12, textAlignVertical: multiline ? 'top' : 'center', outlineStyle: 'none', ...(prefix ? { paddingLeft: 14 + prefix.length * 10 + 6 } : {}), ...(suffix ? { paddingRight: 14 + suffix.length * 10 + 6 } : {}) } as any} />
        {prefix ? <View pointerEvents="none" style={{ position: 'absolute', left: 14, top: 0, bottom: 0, justifyContent: 'center' }}><T v="code" color={c.text2}>{prefix}</T></View> : null}
        {suffix ? <View pointerEvents="none" style={{ position: 'absolute', right: 14, top: 0, bottom: 0, justifyContent: 'center' }}><T v="code" color={c.text2}>{suffix}</T></View> : null}
        {secure ? (
          <Pressable accessibilityRole="button" accessibilityLabel={show ? t('ui.hidePassword') : t('ui.showPassword')} onPress={() => { tap(); setShow(!show); }} hitSlop={4}
            style={{ position: 'absolute', right: 4, top: 4, bottom: 4, width: 44, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name={show ? 'eyeoff' : 'eye'} size={20} color={c.text2} />
          </Pressable>
        ) : null}
      </View>
      {hint ? <T v="caption">{hint}</T> : null}
    </View>
  );
}

/** Tarjeta seleccionable (contador) o fila pulsable. */
export function Pressable2({ children, on, onPress, label, row }: { children: React.ReactNode; on?: boolean; onPress: () => void; label: string; row?: boolean }) {
  const { c } = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: !!on }} onPress={onPress}
      style={({ pressed }) => row
        ? { flexDirection: 'row', gap: 12, padding: 12, backgroundColor: pressed ? c.selSoft : c.surface, borderWidth: 1, borderColor: c.border, borderRadius: 14, marginBottom: 8, alignItems: 'center' }
        : { flex: 1, minHeight: 64, padding: 10, borderRadius: 12, borderWidth: 1, borderColor: on ? c.selBg : c.border, backgroundColor: on ? c.selBg : c.surface, transform: [{ scale: pressed ? 0.97 : 1 }] }}>
      {children}
    </Pressable>
  );
}

type FormScrollCtx = { ref: React.RefObject<any>; offset: React.MutableRefObject<number> };
const FormScroll = React.createContext<FormScrollCtx | null>(null);
/**
 * ScrollView para formularios: se ajusta al teclado y, al enfocar un <Field>, lo desplaza a la vista.
 * Úsalo en toda pantalla u hoja con campos de texto (en lugar de un ScrollView suelto).
 */
export function FormScrollView({ scrollRef, children, onScroll, ...rest }: ScrollViewProps & { scrollRef?: React.RefObject<any>; children: React.ReactNode }) {
  const own = useRef<any>(null); const ref = scrollRef ?? own; const offset = useRef(0);
  const [kbH, setKbH] = useState(0);
  useEffect(() => {
    if (Platform.OS !== 'ios') return;
    const s1 = Keyboard.addListener('keyboardWillShow', (e) => setKbH(e.endCoordinates.height));
    const s2 = Keyboard.addListener('keyboardWillHide', () => setKbH(0));
    return () => { s1.remove(); s2.remove(); };
  }, []);
  return (
    <FormScroll.Provider value={{ ref, offset }}>
      <ScrollView ref={ref} keyboardDismissMode="interactive" keyboardShouldPersistTaps="handled" contentInsetAdjustmentBehavior="never" automaticallyAdjustContentInsets={false}
        scrollEventThrottle={16} onScroll={(e) => { offset.current = e.nativeEvent.contentOffset.y; onScroll?.(e); }} {...rest}>
        {children}
        {/* Espacio del teclado: permite desplazar el último campo por encima de él (dentro de hojas iOS no hay inset automático). */}
        {kbH ? <View style={{ height: kbH }} /> : null}
      </ScrollView>
    </FormScroll.Provider>
  );
}

/** Altura de las hojas (formSheet) como fracción de la pantalla. */
export const SHEET_DETENT = 0.92;

/** true mientras el teclado está abierto. */
export function useKeyboardVisible() {
  const [v, setV] = useState(false);
  useEffect(() => {
    const show = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow', () => setV(true));
    const hide = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide', () => setV(false));
    return () => { show.remove(); hide.remove(); };
  }, []);
  return v;
}

/**
 * Contenedor de hoja con campos de texto. En iOS la hoja crece al abrir el teclado, así que no se usa
 * KeyboardAvoidingView: el ScrollView de la hoja lleva `automaticallyAdjustKeyboardInsets` y el pie se oculta con <SheetFooter>.
 */
export function SheetKeyboard({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  if (Platform.OS === 'android') return <KeyboardAvoidingView behavior="height" style={[{ flex: 1 }, style]}>{children}</KeyboardAvoidingView>;
  return <View style={[{ flex: 1 }, style]}>{children}</View>;
}

/** Pie fijo de una hoja (botón principal). Se oculta mientras se escribe para no encimarse con el teclado. */
export function SheetFooter({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  const { c } = useTheme(); const ins = useSafeAreaInsets(); const kb = useKeyboardVisible();
  if (kb) return null;
  return <View style={[{ padding: 16, paddingBottom: Math.max(ins.bottom, 16), borderTopWidth: 1, borderTopColor: c.border, backgroundColor: c.surface }, style]}>{children}</View>;
}

/**
 * Confirmación en un modal centrado (igual en iOS, Android y web): título, explicación y dos botones.
 * Para acciones que no se pueden deshacer (eliminar cuenta). Mientras `loading`, no se puede cerrar.
 */
export function ConfirmModal({ visible, title, body, confirmLabel, onConfirm, onCancel, destructive, loading, error }: { visible: boolean; title: string; body: string; confirmLabel: string; onConfirm: () => void; onCancel: () => void; destructive?: boolean; loading?: boolean; error?: string }) {
  const { c } = useTheme(); const { t } = useT();
  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent onRequestClose={() => { if (!loading) onCancel(); }}>
      <View style={{ flex: 1, justifyContent: 'center', padding: 24 }}>
        <Pressable accessibilityRole="button" accessibilityLabel={t('common.cancel')} onPress={() => { if (!loading) onCancel(); }} style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.55)' }]} />
        <View accessibilityViewIsModal accessibilityRole="alert" style={{ backgroundColor: c.surface, borderRadius: radius.sheet, padding: 20, gap: 10, maxWidth: 420, width: '100%', alignSelf: 'center' }}>
          {destructive ? <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: c.errorBg, alignItems: 'center', justifyContent: 'center' }}><Icon name="trash" color={c.error} /></View> : null}
          <T v="headline" accessibilityRole="header">{title}</T>
          <T v="callout" color={c.text2}>{body}</T>
          {error ? <ErrorBox message={error} /> : null}
          <View style={{ gap: 8, marginTop: 8 }}>
            <Btn label={confirmLabel} variant={destructive ? 'danger' : 'primary'} icon={destructive ? 'trash' : undefined} loading={loading} onPress={onConfirm} />
            <Btn label={t('common.cancel')} variant="secondary" disabled={loading} onPress={onCancel} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

/** Mes "AAAA-MM" en la hora local del teléfono (con UTC, el 30 de noviembre en la noche en México ya salía diciembre). */
export const ym = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
/** "AAAA-MM" → "marzo 2026" (nombres de mes del idioma de la app). */
export function monthLabel(v: string | null | undefined) {
  if (!v) return t('month.unknown');
  const names = t('month.long').split(',');
  return `${names[Number(v.slice(5, 7)) - 1]} ${v.slice(0, 4)}`;
}

/**
 * Campo de mes y año: un botón que abre una hoja inferior con el año (‹ ›) y los 12 meses.
 * No permite meses futuros. "No lo sé" deja la fecha vacía (null).
 */
export function MonthField({ label, value, onChange, hint }: { label: string; value: string | null; onChange: (v: string | null) => void; hint?: string }) {
  const { c } = useTheme(); const { t } = useT(); const ins = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  // El fondo aparece con fundido y solo la hoja sube desde abajo (con animationType="slide" el fondo oscuro también se deslizaba).
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => { if (open) { anim.setValue(0); Animated.timing(anim, { toValue: 1, duration: 260, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start(); } }, [open, anim]);
  const close = () => Animated.timing(anim, { toValue: 0, duration: 180, easing: Easing.in(Easing.cubic), useNativeDriver: true }).start(() => setOpen(false));
  const now = ym(); const maxYear = Number(now.slice(0, 4));
  const [year, setYear] = useState(Number((value ?? now).slice(0, 4)));
  const short = t('month.short').split(',');
  const pick = (m: number) => { onChange(`${year}-${String(m).padStart(2, '0')}`); close(); };
  return (
    <View style={{ marginTop: 18, gap: 6 }}>
      <T v="label">{label}</T>
      <Pressable accessibilityRole="button" accessibilityLabel={`${label}: ${monthLabel(value)}`} accessibilityHint={t('month.change')} onPress={() => { tap(); setYear(Number((value ?? now).slice(0, 4))); setOpen(true); }}
        style={({ pressed }) => ({ minHeight: 52, borderRadius: 12, borderWidth: 1, borderColor: c.border, backgroundColor: c.surface, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', transform: [{ scale: pressed ? 0.98 : 1 }] })}>
        <T style={{ fontWeight: '500', textTransform: 'capitalize' }} color={value ? c.text : c.text2}>{monthLabel(value)}</T>
        <T v="callout" color={c.text} style={{ fontWeight: '600', textDecorationLine: 'underline' }}>{t('month.change')}</T>
      </Pressable>
      {hint ? <T v="caption">{hint}</T> : null}
      <Modal visible={open} transparent animationType="none" statusBarTranslucent onRequestClose={() => close()}>
        <View style={{ flex: 1, justifyContent: 'flex-end' }}>
          <Pressable accessibilityRole="button" accessibilityLabel={t('common.close')} onPress={() => close()} style={StyleSheet.absoluteFill}><Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.45)', opacity: anim }]} /></Pressable>
          <Animated.View accessibilityViewIsModal style={{ transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [600, 0] }) }], backgroundColor: c.surface, borderTopLeftRadius: radius.sheet, borderTopRightRadius: radius.sheet, padding: 16, paddingBottom: Math.max(ins.bottom, 16), gap: 14 }}>
            <View style={{ alignSelf: 'center', width: 36, height: 5, borderRadius: 3, backgroundColor: c.border }} />
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <T v="headline" accessibilityRole="header">{label}</T>
              <IconBtn name="close" label={t('common.close')} onPress={() => close()} />
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
              <IconBtn name="back" label={t('month.prevYear')} onPress={() => setYear((y) => Math.max(1949, y - 1))} />
              <T v="price" style={{ fontSize: 22, minWidth: 72, textAlign: 'center' }} accessibilityLiveRegion="polite">{year}</T>
              <View style={{ opacity: year >= maxYear ? 0.3 : 1 }}><IconBtn name="chev" label={t('month.nextYear')} onPress={() => setYear((y) => Math.min(maxYear, y + 1))} /></View>
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {short.map((name, i) => {
                const v = `${year}-${String(i + 1).padStart(2, '0')}`; const future = v > now; const on = v === value;
                return (
                  <Pressable key={i} disabled={future} accessibilityRole="radio" accessibilityState={{ checked: on, disabled: future }} accessibilityLabel={monthLabel(v)} onPress={() => { tap(); pick(i + 1); }}
                    style={{ width: '23%', flexGrow: 1, minHeight: 48, borderRadius: 12, borderWidth: 1, borderColor: on ? c.selBg : c.border, backgroundColor: on ? c.selBg : c.bg, alignItems: 'center', justifyContent: 'center', opacity: future ? 0.3 : 1 }}>
                    <T v="callout" color={on ? c.selFg : c.text} style={{ fontWeight: '600', textTransform: 'capitalize' }}>{name}</T>
                  </Pressable>
                );
              })}
            </View>
            <Btn label={t('month.unknownBtn')} variant="ghost" onPress={() => { onChange(null); close(); }} />
          </Animated.View>
        </View>
      </Modal>
    </View>
  );
}

/**
 * Campo de dinero: teclado numérico, solo acepta dígitos y un punto (2 decimales) y muestra separador de miles
 * con el símbolo y el código de la moneda del usuario ("$ 16,500.50 MXN"). `value`/`onChange` usan el valor crudo ("16500.5").
 */
export function MoneyField({ label, value, onChange, currency, hint, testID }: { label: string; value: string; onChange: (raw: string) => void; currency: string; hint?: string; testID?: string }) {
  return <Field testID={testID} label={label} value={formatMoneyInput(value)} onChange={(s) => onChange(cleanMoney(s.replace(/,/g, '')))} keyboardType="decimal-pad"
    prefix={CUR_SYMBOL[currency] ?? '$'} suffix={currency} placeholder="0.00" hint={hint} />;
}
