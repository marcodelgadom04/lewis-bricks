// Lewis Bricks · tokens de diseño (dirección "Instrumento óptico")
// Fuente de verdad: lewis-bricks.html. Si cambias un valor aquí, actualiza el prototipo.

export type Mode = 'light' | 'dark';
export type ThemePref = 'system' | 'light' | 'dark';
export type Accent = 'ambar' | 'cobalto' | 'ladrillo' | 'grafito';

export const palette = {
  light: {
    bg: '#EDEEEB',
    surface: '#FFFFFF',
    surface2: '#E2E4E0',
    text: '#121416',
    text2: '#4D5359',
    border: '#C6C9C4',
    focus: '#1D5FD1',
    selBg: '#121416',
    selFg: '#FFFFFF',
    selSoft: '#DADDD8',
    success: '#1B7340',
    successBg: '#E3F1E8',
    error: '#B8232B',
    errorBg: '#FBE7E6',
    warn: '#8A5300',
    scrim: 'rgba(10,12,14,0.42)',
    photoBg: '#D9DBD6',
    codeBg: 'rgba(18,20,22,0.86)',
    codeFg: '#FFFFFF',
  },
  dark: {
    bg: '#0F1113',
    surface: '#191C1F',
    surface2: '#24282C',
    text: '#ECEDEA',
    text2: '#A6ADB4',
    border: '#363C42',
    focus: '#7AA7FF',
    selBg: '#ECEDEA',
    selFg: '#0F1113',
    selSoft: '#2B3035',
    success: '#4CC27A',
    successBg: '#16291D',
    error: '#FF6B6B',
    errorBg: '#331A1B',
    warn: '#F2B35A',
    scrim: 'rgba(0,0,0,0.6)',
    photoBg: '#2A2E31',
    codeBg: 'rgba(236,237,234,0.92)',
    codeFg: '#0F1113',
  },
} as const;

/** Acento elegible por el usuario en Perfil › Apariencia. Todos pasan 4.5:1 sobre surface y bg. */
export const accents: Record<Accent, { label: string; light: string; dark: string; onAccent: { light: string; dark: string } }> = {
  ambar:    { label: 'Ámbar',    light: '#B83F0B', dark: '#FF8A4C', onAccent: { light: '#FFFFFF', dark: '#0F1113' } },
  cobalto:  { label: 'Cobalto',  light: '#1F5BD6', dark: '#7AA7FF', onAccent: { light: '#FFFFFF', dark: '#0F1113' } },
  ladrillo: { label: 'Ladrillo', light: '#B4232C', dark: '#FF7A7A', onAccent: { light: '#FFFFFF', dark: '#0F1113' } },
  grafito:  { label: 'Grafito',  light: '#3D4650', dark: '#C3CAD1', onAccent: { light: '#FFFFFF', dark: '#0F1113' } },
};

export function colors(mode: Mode, accent: Accent = 'ambar') {
  return { ...palette[mode], accent: accents[accent][mode], onAccent: accents[accent].onAccent[mode] };
}
export type Colors = ReturnType<typeof colors>;

/** Familias: cargar con expo-font. Respaldo: System / SF Mono / Roboto Mono. */
export const fonts = {
  display: { regular: 'Sora_500Medium', semibold: 'Sora_600SemiBold' },
  body: { regular: 'IBMPlexSans_400Regular', medium: 'IBMPlexSans_500Medium', semibold: 'IBMPlexSans_600SemiBold' },
  mono: { medium: 'IBMPlexMono_500Medium', semibold: 'IBMPlexMono_600SemiBold' },
} as const;

/**
 * Escala tipográfica. maxScale = tope de Dynamic Type / escala de fuente (maxFontSizeMultiplier).
 * Los códigos y precios usan cifras tabulares (fontVariant: ['tabular-nums']).
 */
export const type = {
  display:  { fontFamily: fonts.display.semibold, fontSize: 32, lineHeight: 36, letterSpacing: -0.64, maxScale: 1.5 },
  title:    { fontFamily: fonts.display.semibold, fontSize: 24, lineHeight: 29, letterSpacing: -0.24, maxScale: 1.6 },
  headline: { fontFamily: fonts.display.semibold, fontSize: 18, lineHeight: 23, maxScale: 2, numberOfLines: 3 },
  body:     { fontFamily: fonts.body.regular, fontSize: 16, lineHeight: 24, maxScale: 2 },
  callout:  { fontFamily: fonts.body.medium, fontSize: 15, lineHeight: 22, maxScale: 2 },
  caption:  { fontFamily: fonts.body.medium, fontSize: 13, lineHeight: 18, maxScale: 2 },
  label:    { fontFamily: fonts.body.semibold, fontSize: 12, lineHeight: 16, letterSpacing: 0.72, textTransform: 'uppercase', maxScale: 2 },
  code:     { fontFamily: fonts.mono.medium, fontSize: 14, lineHeight: 20, letterSpacing: 0.28, fontVariant: ['tabular-nums'], maxScale: 2 },
  price:    { fontFamily: fonts.mono.semibold, fontSize: 17, lineHeight: 22, fontVariant: ['tabular-nums'], maxScale: 2 },
  priceLg:  { fontFamily: fonts.mono.semibold, fontSize: 26, lineHeight: 30, fontVariant: ['tabular-nums'], maxScale: 1.5 },
  currency: { fontFamily: fonts.mono.medium, fontSize: 11, lineHeight: 14, letterSpacing: 0.55 },
} as const;

/** A partir de esta escala: cuadrícula a 1 columna, valuación bajo el nombre, opciones en vertical. */
export const LARGE_TEXT_BREAKPOINT = 1.3;

export const space = { 4: 4, 8: 8, 12: 12, 16: 16, 20: 20, 24: 24, 32: 32, 40: 40, 56: 56 } as const;
export const layout = { gutter: 16, cardGap: 12, sectionGap: 22, gridColumns: 2 } as const;

export const radius = { code: 6, thumb: 10, control: 12, field: 14, card: 16, sheet: 28, sheetIOSInset: 34, pill: 999 } as const;

/** Mínimos táctiles. */
export const touch = { ios: 44, android: 48, primaryButton: 52, cameraButton: 52, tabBar: { ios: 64, android: 80 } } as const;

export const elevation = {
  flat: 0,
  outline: { borderWidth: 1 },                       // tarjetas y filas
  glass: { shadowOpacity: 0.28, shadowRadius: 15, shadowOffset: { width: 0, height: 10 } }, // solo navegación/flotantes
  sheet: { shadowOpacity: 0.2, shadowRadius: 20, shadowOffset: { width: 0, height: -10 } },
} as const;

/** Duraciones en ms. Con Reducir movimiento: usar `reduced`. */
export const motion = {
  press:   { duration: 120, scale: 0.97, reduced: 0 },
  select:  { duration: 180, dotSpring: 220, reduced: 0 },
  focus:   { duration: 220, easing: [0.2, 0.8, 0.2, 1], reduced: 0 },
  sheet:   { duration: 300, easing: [0.2, 0.85, 0.25, 1], reduced: 120 /* fundido */ },
  lock:    { duration: 320, reduced: 0 },
  breathe: { duration: 2400, reduced: null /* apagado */ },
} as const;

export const photo = { result: 4 / 3, grid: 1, detail: 1, objectFill: 0.75, codeTag: { top: 12, left: 12 } } as const;
