import { useColorScheme } from 'react-native';
import { useAuthStore } from '@/stores/auth-store';
import { palette } from './tokens';

export const useAppTheme = () => {
  const system = useColorScheme();
  const preference = useAuthStore((state) => state.session?.user.theme ?? 'SYSTEM');
  const dark = preference === 'DARK' || (preference === 'SYSTEM' && system === 'dark');
  return {
    dark,
    colors: {
      background: dark ? palette.dark : palette.canvas,
      surface: dark ? palette.darkPaper : palette.paper,
      text: dark ? '#F4F8FF' : palette.ink,
      muted: dark ? '#B4C4DD' : palette.muted,
      line: dark ? palette.darkLine : palette.line,
      primary: dark ? '#5CC8FF' : palette.blue,
      primarySoft: dark ? '#193860' : '#E2F2FF',
      onPrimary: '#FFFFFF',
      danger: palette.coral,
      gold: palette.warning,
    },
  };
};
