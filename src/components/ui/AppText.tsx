import type { PropsWithChildren } from 'react';
import { Text, type TextProps } from 'react-native';

import { useAppTheme } from '@/theme/use-app-theme';

type Variant = 'display' | 'title' | 'subtitle' | 'body' | 'caption' | 'label';
const variants = {
  display: { fontSize: 34, lineHeight: 40, fontWeight: '800' as const },
  title: { fontSize: 24, lineHeight: 30, fontWeight: '800' as const },
  subtitle: { fontSize: 18, lineHeight: 24, fontWeight: '700' as const },
  body: { fontSize: 15, lineHeight: 21, fontWeight: '400' as const },
  caption: { fontSize: 12, lineHeight: 17, fontWeight: '500' as const },
  label: { fontSize: 14, lineHeight: 18, fontWeight: '700' as const },
};

export function AppText({ children, style, variant = 'body', ...props }: PropsWithChildren<TextProps & { variant?: Variant }>) {
  const theme = useAppTheme();
  return <Text maxFontSizeMultiplier={1.5} {...props} style={[variants[variant], { color: theme.colors.text }, style]}>{children}</Text>;
}
