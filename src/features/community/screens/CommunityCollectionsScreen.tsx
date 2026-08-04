import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { AppHeader } from '@/components/ui/AppHeader';
import { AppScreen } from '@/components/ui/AppScreen';
import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { EmptyState, ErrorState, SkeletonBlock } from '@/components/ui/StateView';
import { homeService, type CommunityCollector } from '@/features/home/services/home-service';
import { radius, spacing } from '@/theme/tokens';
import { useAppTheme } from '@/theme/use-app-theme';

export function CommunityCollectionsScreen() {
  const theme = useAppTheme();
  const [draft, setDraft] = useState('');
  const [search, setSearch] = useState('');
  const collections = useQuery({
    queryKey: ['community', 'directory', search],
    queryFn: () => homeService.community({ page: 1, pageSize: 50, q: search }),
  });
  const submitSearch = () => setSearch(draft.trim());
  const clearSearch = () => {
    setDraft('');
    setSearch('');
  };

  return (
    <AppScreen>
      <AppHeader title="Comunidad" />
      <View style={styles.copy}>
        <AppText variant="title">Colecciones públicas</AppText>
        <AppText style={{ color: theme.colors.muted }}>
          Explora piezas compartidas por otros coleccionistas.
        </AppText>
      </View>

      <View style={[styles.search, { backgroundColor: theme.colors.surface, borderColor: theme.colors.line }]}>
        <Pressable accessibilityRole="button" accessibilityLabel="Buscar colecciones" onPress={submitSearch} hitSlop={8}>
          <Ionicons name="search" size={20} color={theme.colors.muted} />
        </Pressable>
        <TextInput
          value={draft}
          onChangeText={setDraft}
          onSubmitEditing={submitSearch}
          returnKeyType="search"
          placeholder="Busca por nombre"
          placeholderTextColor={theme.colors.muted}
          style={[styles.searchInput, { color: theme.colors.text }]}
        />
        {draft ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Limpiar búsqueda" onPress={clearSearch} hitSlop={8}>
            <Ionicons name="close-circle" size={20} color={theme.colors.muted} />
          </Pressable>
        ) : null}
      </View>

      {!collections.isLoading && !collections.isError ? (
        <AppText variant="caption" style={[styles.total, { color: theme.colors.muted }]}>
          {collections.data?.meta?.total ?? 0} colecciones públicas
        </AppText>
      ) : null}

      {collections.isLoading ? <CommunityDirectorySkeleton /> : null}
      {collections.isError ? <ErrorState onRetry={() => void collections.refetch()} /> : null}
      {!collections.isLoading && !collections.isError && !collections.data?.items.length ? (
        <EmptyState
          title={search ? 'Sin coincidencias' : 'Aún no hay colecciones públicas'}
          message={search ? 'Prueba con otro nombre.' : 'Cuando alguien comparta su colección aparecerá aquí.'}
        />
      ) : null}
      <View style={styles.list}>
        {collections.data?.items.map((collector) => <CommunityRow key={collector.id} collector={collector} />)}
      </View>
    </AppScreen>
  );
}

function CommunityRow({ collector }: { collector: CommunityCollector }) {
  const theme = useAppTheme();
  const initial = collector.displayName.trim().charAt(0).toUpperCase();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Abrir colección de ${collector.displayName}`}
      onPress={() => router.push(`/community/${collector.id}`)}
      style={({ pressed }) => ({ opacity: pressed ? 0.82 : 1 })}
    >
      <Card style={styles.row}>
        {collector.avatarUrl ? (
          <Image source={{ uri: collector.avatarUrl }} style={styles.avatar} />
        ) : (
          <View style={[styles.avatar, { backgroundColor: theme.colors.primary }]}>
            <AppText variant="label" style={{ color: theme.colors.onPrimary }}>{initial}</AppText>
          </View>
        )}
        <View style={styles.rowCopy}>
          <View style={styles.rowTitle}>
            <AppText variant="label" numberOfLines={1}>{collector.displayName}</AppText>
            <View style={[styles.rank, { backgroundColor: theme.colors.primarySoft }]}>
              <AppText variant="caption" style={{ color: theme.colors.primary }}>#{collector.rank}</AppText>
            </View>
          </View>
          <AppText variant="caption" style={{ color: theme.colors.muted }}>
            {collector.uniqueProducts} piezas distintas · {collector.totalUnits} unidades
          </AppText>
        </View>
        <Ionicons name="chevron-forward" size={20} color={theme.colors.muted} />
      </Card>
    </Pressable>
  );
}

function CommunityDirectorySkeleton() {
  const theme = useAppTheme();
  return (
    <View style={styles.list} accessibilityRole="progressbar" accessibilityLabel="Cargando colecciones públicas">
      {[0, 1, 2, 3].map((index) => (
        <Card key={index} style={styles.row}>
          <View style={[styles.avatar, { backgroundColor: theme.colors.primarySoft }]} />
          <View style={styles.rowCopy}>
            <SkeletonBlock width="48%" height={16} />
            <SkeletonBlock width="78%" height={12} />
          </View>
        </Card>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  copy: { marginTop: spacing.md, gap: 4 },
  search: { height: 52, marginTop: spacing.lg, borderWidth: 1, borderRadius: radius.lg, paddingHorizontal: spacing.md, flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  searchInput: { flex: 1, fontSize: 15 },
  total: { marginTop: spacing.sm },
  list: { marginTop: spacing.md, gap: spacing.sm },
  row: { minHeight: 84, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.sm },
  avatar: { width: 52, height: 52, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  rowCopy: { flex: 1, gap: 4 },
  rowTitle: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  rank: { paddingHorizontal: spacing.sm, paddingVertical: 3, borderRadius: radius.pill },
});
