import * as WebBrowser from 'expo-web-browser';
import { Alert } from 'react-native';

const marketplaceDomains = [
  'rebrickable.com',
  'brickeconomy.com',
  'bricklink.com',
  'ebay.com',
  'ebay.com.mx',
  'mercadolibre.com.mx',
  'amazon.com.mx',
];

export function validateExternalUrl(url: string, trustedByBackend = false) {
  const parsed = new URL(url);
  if (parsed.protocol !== 'https:' || parsed.username || parsed.password) throw new Error('Enlace externo no permitido');
  const marketplaceAllowed = marketplaceDomains.some((domain) => parsed.hostname === domain || parsed.hostname.endsWith(`.${domain}`));
  if (!trustedByBackend && !marketplaceAllowed) throw new Error('Dominio externo no permitido');
  return parsed;
}

export function confirmExternalLink(url: string, name: string, trustedByBackend = false) {
  const parsed = validateExternalUrl(url, trustedByBackend);
  Alert.alert(
    `Abrir ${name}`,
    `Saldras de Lewis Bricks para abrir ${parsed.hostname}.`,
    [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Continuar', onPress: () => void WebBrowser.openBrowserAsync(parsed.toString()) },
    ],
  );
}
