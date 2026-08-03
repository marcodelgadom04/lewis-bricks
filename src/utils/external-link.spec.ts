import * as WebBrowser from 'expo-web-browser';
import { Alert } from 'react-native';
import { confirmExternalLink, validateExternalUrl } from './external-link';

jest.mock('expo-web-browser', () => ({ openBrowserAsync: jest.fn() }));
jest.spyOn(Alert, 'alert');

describe('external links', () => {
  it('permite marketplaces conocidos y bloquea protocolos inseguros', () => {
    expect(validateExternalUrl('https://www.bricklink.com/item.asp?id=1').hostname).toBe('www.bricklink.com');
    expect(() => validateExternalUrl('javascript:alert(1)')).toThrow('Enlace externo no permitido');
    expect(() => validateExternalUrl('https://evil.example/item')).toThrow('Dominio externo no permitido');
  });

  it('muestra dominio y requiere confirmacion antes de abrir', () => {
    confirmExternalLink('https://www.ebay.com/item/1', 'eBay');
    const buttons = (Alert.alert as jest.Mock).mock.calls[0][2];
    expect(Alert.alert).toHaveBeenCalledWith('Abrir eBay', expect.stringContaining('www.ebay.com'), expect.any(Array));
    buttons[1].onPress();
    expect(WebBrowser.openBrowserAsync).toHaveBeenCalledWith('https://www.ebay.com/item/1');
  });
});
