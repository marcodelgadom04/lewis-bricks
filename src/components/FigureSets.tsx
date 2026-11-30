import { useRouter } from 'expo-router';
import { ScrollView, View } from 'react-native';
import type { Item } from '@/api/types';
import { useT } from '@/lib/i18n';
import { Btn, displayName, T } from './ui';

export function FigureSets({ sets }: { sets?: Item[] }) {
  const router = useRouter();
  const { t } = useT();
  if (!sets?.length) return null;
  return (
    <View style={{ gap: 6, marginVertical: 8 }}>
      <T v="label">{t('item.belongsTo')}</T>
      <ScrollView horizontal showsHorizontalScrollIndicator contentContainerStyle={{ gap: 8 }}>
        {sets.map(set => <Btn key={set.id} label={set.code + ' · ' + displayName(set)} icon="set" variant="secondary"
          onPress={() => router.push({ pathname: '/item/[id]', params: { id: set.id } })} />)}
      </ScrollView>
    </View>
  );
}
