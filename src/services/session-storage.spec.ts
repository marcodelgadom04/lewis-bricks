import * as SecureStore from 'expo-secure-store';
import type { Session } from '@/types/api';
import { clearSession, loadSession, saveSession } from './session-storage';

jest.mock('expo-secure-store', () => ({ getItemAsync: jest.fn(), setItemAsync: jest.fn(), deleteItemAsync: jest.fn() }));

const session: Session = {
  user: { id: 'u1', email: 'collector@example.com', preferredCurrency: 'MXN', preferredLanguage: 'es-MX', preferredValuationSources: ['BRICKECONOMY', 'BRICKLINK'], notificationsEnabled: true, isCollectionPublic: false, theme: 'SYSTEM', role: 'USER', status: 'ACTIVE', identities: [{ provider: 'GOOGLE' }] },
  tokens: { accessToken: 'access', refreshToken: 'refresh' },
};

describe('session storage', () => {
  it('persiste y recupera la sesion en SecureStore', async () => {
    (SecureStore.getItemAsync as jest.Mock).mockResolvedValue(JSON.stringify(session));
    await saveSession(session);
    expect(SecureStore.setItemAsync).toHaveBeenCalledWith('bricks.session.v1', JSON.stringify(session));
    await expect(loadSession()).resolves.toEqual(session);
  });

  it('elimina por completo la sesion', async () => {
    await clearSession();
    expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith('bricks.session.v1');
  });
});
