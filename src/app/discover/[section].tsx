import { useLocalSearchParams } from 'expo-router';

import {
  DiscoverScreen,
  isDiscoverSection,
} from '@/features/home/screens/DiscoverScreen';

export default function DiscoverRoute() {
  const params = useLocalSearchParams<{ section?: string }>();
  const section = params.section;

  return <DiscoverScreen section={isDiscoverSection(section) ? section : 'trending'} />;
}
