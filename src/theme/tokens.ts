// Lewis Bricks · tokens de diseño (dirección "Instrumento óptico")
// Fuente de verdad: lewis-bricks.html. Si cambias un valor aquí, actualiza el prototipo.

export type Mode = 'light' | 'dark';
export type ThemePref = 'system' | 'light' | 'dark';
export type Accent = 'ambar' | 'cobalto' | 'ladrillo' | 'grafito';

// Dirección "Archivo": marfil cálido, tinta oscura (también el botón principal; la lima se descartó),
// verde salvia para el estimado propio y ámbar para lo externo (anuncios de eBay).
export const palette = {
  light: {
    bg: '#F5F2EA',
    surface: '#FFFFFF',
    surface2: '#ECEBE3',
    text: '#202925',
    text2: '#4F5B55',
    border: '#D9D7CC',
    focus: '#315D4B',
    selBg: '#202925',
    selFg: '#F5F2EA',
    selSoft: '#E4E2D8',
    success: '#1B6B3E',
    successBg: '#E2EEDF',
    error: '#B0282B',
    errorBg: '#F8E5E2',
    warn: '#8A5300',
    scrim: 'rgba(20,26,23,0.42)',
    photoBg: '#ECEBE3',
    codeBg: 'rgba(32,41,37,0.88)',
    codeFg: '#FFFFFF',
    primary: '#202925',
    onPrimary: '#F5F2EA',
    est: '#DDE8DC',
    onEst: '#203F33',
    estLine: '#315D4B',
    ext: '#8A5300',
  },
  dark: {
    bg: '#141715',
    surface: '#1D211F',
    surface2: '#272C29',
    text: '#EEEBE2',
    text2: '#AEB5AF',
    border: '#363C38',
    focus: '#9CC9B0',
    selBg: '#EEEBE2',
    selFg: '#141715',
    selSoft: '#2C322F',
    success: '#5CC489',
    successBg: '#172A1F',
    error: '#FF7A72',
    errorBg: '#351C1B',
    warn: '#F2B35A',
    scrim: 'rgba(0,0,0,0.6)',
    photoBg: '#2A2F2C',
    codeBg: 'rgba(238,235,226,0.92)',
    codeFg: '#141715',
    primary: '#EEEBE2',
    onPrimary: '#141715',
    est: '#22352B',
    onEst: '#D4E8D8',
    estLine: '#8FCBA7',
    ext: '#F2B35A',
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
