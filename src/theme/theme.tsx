import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { AccessibilityInfo, useColorScheme, Platform } from 'react-native';
import { colors, type Accent, type ThemePref, type Colors, type Mode } from './tokens';

type ThemeValue = { c: Colors; mode: Mode; accent: Accent; reduceMotion: boolean; reduceTransparency: boolean; fontScale: number };
const Ctx = createContext<ThemeValue | null>(null);

export function ThemeProvider({ pref, accent, children }: { pref: ThemePref; accent: Accent; children: React.ReactNode }) {
  const system = useColorScheme();
  const mode: Mode = pref === 'system' ? (system === 'dark' ? 'dark' : 'light') : pref;
  const [reduceMotion, setRM] = useState(false);
  const [reduceTransparency, setRT] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setRM).catch(() => {});
    if (Platform.OS === 'ios') AccessibilityInfo.isReduceTransparencyEnabled().then(setRT).catch(() => {});
    const a = AccessibilityInfo.addEventListener('reduceMotionChanged', setRM);
    const b = AccessibilityInfo.addEventListener('reduceTransparencyChanged', setRT);
    return () => { a.remove(); b.remove(); };
  }, []);
  const value = useMemo(() => ({ c: colors(mode, accent), mode, accent, reduceMotion, reduceTransparency, fontScale: 1 }), [mode, accent, reduceMotion, reduceTransparency]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export function useTheme() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useTheme fuera de ThemeProvider');
  return v;
}
