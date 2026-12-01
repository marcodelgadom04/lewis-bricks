import { useRouter } from 'expo-router';
import { ScrollView, View } from 'react-native';
import type { Item } from '@/api/types';
import { useT } from '@/lib/i18n';
import { displayName, GridTile, T } from './ui';

/** "Pertenece a": sets donde viene la minifigura, con su imagen; se desliza de lado y abre el set al tocarlo. */
export function FigureSets({ sets }: { sets?: Item[] }) {
  const router = useRouter();
  const { t } = useT();
  if (!sets?.length) return null;
  return (
    <View style={{ gap: 8, marginVertical: 8 }}>
      <T v="label">{sets.length === 1 ? t('item.inSets1') : t('item.inSetsN', { n: sets.length })}</T>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -16 }} contentContainerStyle={{ gap: 10, paddingHorizontal: 16 }}>
        {sets.map((set) => <View key={set.id} style={{ width: 132 }}>
          <GridTile item={set} title={displayName(set)} sub={set.year ? `${set.code} · ${set.year}` : set.code} hideCode onPress={() => router.push({ pathname: '/item/[id]', params: { id: set.id } })} />
        </View>)}
      </ScrollView>
    </View>
  );
}
