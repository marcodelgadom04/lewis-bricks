import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, type StyleProp, View, type ViewStyle } from 'react-native';
import { AppButton } from './AppButton';
import { AppText } from './AppText';
import { radius, spacing } from '@/theme/tokens';
import { useAppTheme } from '@/theme/use-app-theme';

export function SkeletonBlock({
  width = '100%',
  height = 14,
  style,
}: {
  width?: number | `${number}%`;
  height?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const theme = useAppTheme();
  return (
    <View
      accessible={false}
      style={[
        styles.skeleton,
        { width, height, backgroundColor: theme.colors.primarySoft },
        style,
      ]}
    />
  );
}

export function LoadingState({ label = 'Cargando...' }: { label?: string }) {
  return (
    <View accessibilityRole="progressbar" accessibilityLabel={label} style={styles.loadingRoot}>
      <SkeletonBlock width="54%" height={19} />
      <SkeletonBlock width="92%" />
      <SkeletonBlock width="76%" />
    </View>
  );
}
export function EmptyState({ title, message, action, onAction }: { title: string; message: string; action?: string; onAction?: () => void }) { const t = useAppTheme(); return <View style={styles.root}><Ionicons name="cube-outline" size={34} color={t.colors.muted} /><AppText variant="subtitle">{title}</AppText><AppText style={styles.center}>{message}</AppText>{action && onAction ? <AppButton title={action} onPress={onAction} variant="secondary" /> : null}</View>; }
export function ErrorState({ onRetry }: { onRetry: () => void }) { const t = useAppTheme(); return <View style={styles.root}><Ionicons name="cloud-offline-outline" size={34} color={t.colors.danger} /><AppText variant="subtitle">No pudimos cargar esta seccion</AppText><AppText style={styles.center}>Revisa tu conexion e intenta nuevamente.</AppText><AppButton title="Reintentar" onPress={onRetry} variant="secondary" icon="refresh" /></View>; }
const styles = StyleSheet.create({
  root: { minHeight: 160, alignItems: 'center', justifyContent: 'center', gap: spacing.sm, padding: spacing.lg },
  loadingRoot: { minHeight: 160, alignItems: 'flex-start', justifyContent: 'center', gap: spacing.sm, padding: spacing.lg },
  skeleton: { borderRadius: radius.sm, opacity: 0.82 },
  center: { textAlign: 'center' },
});
