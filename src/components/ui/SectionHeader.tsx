import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from './AppText';
import { useAppTheme } from '@/theme/use-app-theme';

export function SectionHeader({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  const theme = useAppTheme();
  return <View style={styles.row}><AppText variant="subtitle">{title}</AppText>{action && onAction ? <Pressable onPress={onAction} hitSlop={8}><AppText variant="label" style={{ color: theme.colors.primary }}>{action}</AppText></Pressable> : null}</View>;
}
const styles = StyleSheet.create({ row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 } });
