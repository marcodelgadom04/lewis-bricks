import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { NativeTabs } from 'expo-router/unstable-native-tabs';
import { useEffect, useState } from 'react';
import { Keyboard, Platform } from 'react-native';

import { useAppTheme } from '@/theme/use-app-theme';

export default function TabsLayout() {
  const theme = useAppTheme();
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  useEffect(() => {
    if (Platform.OS !== 'android') return undefined;

    const showSubscription = Keyboard.addListener('keyboardDidShow', () => setKeyboardVisible(true));
    const hideSubscription = Keyboard.addListener('keyboardDidHide', () => setKeyboardVisible(false));

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  return (
    <NativeTabs
      backgroundColor={theme.colors.surface}
      backBehavior="history"
      blurEffect={theme.dark ? 'systemUltraThinMaterialDark' : 'systemUltraThinMaterialLight'}
      disableTransparentOnScrollEdge={false}
      hidden={Platform.OS === 'android' && keyboardVisible}
      iconColor={{ default: theme.colors.muted, selected: theme.colors.primary }}
      labelStyle={{
        default: { color: theme.colors.muted, fontSize: 11, fontWeight: '600' },
        selected: { color: theme.colors.primary, fontSize: 11, fontWeight: '700' },
      }}
      shadowColor="transparent"
      tintColor={theme.colors.primary}
    >
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Inicio</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'house', selected: 'house.fill' }}
          src={<NativeTabs.Trigger.VectorIcon family={MaterialCommunityIcons} name="home-variant-outline" />}
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="inventory">
        <NativeTabs.Trigger.Label>Colección</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'shippingbox', selected: 'shippingbox.fill' }}
          src={<NativeTabs.Trigger.VectorIcon family={MaterialCommunityIcons} name="cube-outline" />}
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="add" accessibilityLabel="Explorar catálogo">
        <NativeTabs.Trigger.Label>Explorar</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'magnifyingglass', selected: 'magnifyingglass' }}
          src={<NativeTabs.Trigger.VectorIcon family={MaterialCommunityIcons} name="magnify" />}
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="favorites" role="favorites">
        <NativeTabs.Trigger.Label>Favoritos</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'heart', selected: 'heart.fill' }}
          src={<NativeTabs.Trigger.VectorIcon family={MaterialCommunityIcons} name="heart-outline" />}
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="profile">
        <NativeTabs.Trigger.Label>Perfil</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'person', selected: 'person.fill' }}
          src={<NativeTabs.Trigger.VectorIcon family={MaterialCommunityIcons} name="account-circle-outline" />}
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="search" hidden />
    </NativeTabs>
  );
}
