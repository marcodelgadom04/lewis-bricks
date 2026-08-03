import type { PropsWithChildren, ReactNode } from 'react';
import { useNetworkState } from 'expo-network';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { spacing } from '@/theme/tokens';
import { useAppTheme } from '@/theme/use-app-theme';
import { AppText } from './AppText';

type Props = PropsWithChildren<{ scroll?: boolean; refreshControl?: ReactNode; contentStyle?: object }>;

export function AppScreen({ children, scroll = true, refreshControl, contentStyle }: Props) {
  const theme = useAppTheme();
  const network = useNetworkState();
  const offline = network.isConnected === false || network.isInternetReachable === false;
  const content = <View style={[styles.content, contentStyle]}>{offline ? <View accessibilityRole="alert" style={[styles.offline, { backgroundColor: '#FED813' }]}><AppText variant="caption" style={styles.offlineText}>Sin conexion. Mostramos los datos disponibles y reintentaremos al volver a conectarte.</AppText></View> : null}{children}</View>;
  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.colors.background }]} edges={['top']}>
      {scroll ? (
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          refreshControl={refreshControl as never}>
          {content}
        </ScrollView>
      ) : content}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { flexGrow: 1 },
  content: { flex: 1, paddingHorizontal: spacing.md, paddingBottom: spacing.xl },
  offline: { marginHorizontal: -spacing.md, paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  offlineText: { color: '#14213D', textAlign: 'center' },
});
