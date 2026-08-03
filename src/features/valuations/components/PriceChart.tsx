import Svg, { Path } from 'react-native-svg';
import { View } from 'react-native';
import { useAppTheme } from '@/theme/use-app-theme';
import type { PricePoint } from '../services/valuation-service';
export function PriceChart({ points }: { points: PricePoint[] }) { const t = useAppTheme(); if (points.length < 2) return null; const values = points.map((p) => Number(p.value)); const min = Math.min(...values), max = Math.max(...values); const path = values.map((value, index) => { const x = (index / (values.length - 1)) * 300; const y = 100 - ((value - min) / Math.max(1, max - min)) * 88; return `${index ? 'L' : 'M'} ${x} ${y}`; }).join(' '); return <View accessibilityLabel="Grafica de valor historico"><Svg width="100%" height={110} viewBox="0 0 300 110"><Path d={path} fill="none" stroke={t.colors.primary} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" /></Svg></View>; }
