import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { AppButton } from './AppButton';
import { AppText } from './AppText';
import { spacing } from '@/theme/tokens';
import { useAppTheme } from '@/theme/use-app-theme';

export function LoadingState({ label = 'Cargando...' }: { label?: string }) { const t = useAppTheme(); return <View style={styles.root}><ActivityIndicator color={t.colors.primary} /><AppText>{label}</AppText></View>; }
export function EmptyState({ title, message, action, onAction }: { title: string; message: string; action?: string; onAction?: () => void }) { const t = useAppTheme(); return <View style={styles.root}><Ionicons name="cube-outline" size={34} color={t.colors.muted} /><AppText variant="subtitle">{title}</AppText><AppText style={styles.center}>{message}</AppText>{action && onAction ? <AppButton title={action} onPress={onAction} variant="secondary" /> : null}</View>; }
export function ErrorState({ onRetry }: { onRetry: () => void }) { const t = useAppTheme(); return <View style={styles.root}><Ionicons name="cloud-offline-outline" size={34} color={t.colors.danger} /><AppText variant="subtitle">No pudimos cargar esta seccion</AppText><AppText style={styles.center}>Revisa tu conexion e intenta nuevamente.</AppText><AppButton title="Reintentar" onPress={onRetry} variant="secondary" icon="refresh" /></View>; }
const styles = StyleSheet.create({ root: { minHeight: 160, alignItems: 'center', justifyContent: 'center', gap: spacing.sm, padding: spacing.lg }, center: { textAlign: 'center' } });
