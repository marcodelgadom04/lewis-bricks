import type { Session } from '@/types/api';
import { useAuthStore } from '@/stores/auth-store';
import { api } from './api-client';

const initialSession: Session = {
  user: { id: 'u1', email: 'collector@example.com', preferredCurrency: 'MXN', preferredLanguage: 'es-MX', preferredValuationSources: ['BRICKECONOMY', 'BRICKLINK'], notificationsEnabled: true, theme: 'SYSTEM', role: 'USER', status: 'ACTIVE', identities: [{ provider: 'GOOGLE' }] },
  tokens: { accessToken: 'old-access', refreshToken: 'refresh' },
};

describe('api client', () => {
  beforeEach(() => {
    globalThis.fetch = jest.fn();
  });

  it('renueva el access token y reintenta la solicitud original una sola vez', async () => {
    useAuthStore.setState({ session: initialSession, hydrated: true });
    const refreshed = { ...initialSession, tokens: { accessToken: 'new-access', refreshToken: 'new-refresh' } };
    (globalThis.fetch as jest.Mock)
      .mockResolvedValueOnce(response(401, { message: 'Expirado' }))
      .mockResolvedValueOnce(response(200, { success: true, data: refreshed }))
      .mockResolvedValueOnce(response(200, { success: true, data: { id: 'ok' } }));
    await expect(api<{ id: string }>('/profile')).resolves.toEqual({ id: 'ok' });
    expect(globalThis.fetch).toHaveBeenCalledTimes(3);
    expect((globalThis.fetch as jest.Mock).mock.calls[2][1].headers.Authorization).toBe('Bearer new-access');
  });

  it('convierte errores del backend en un mensaje legible', async () => {
    useAuthStore.setState({ session: null, hydrated: true });
    (globalThis.fetch as jest.Mock).mockResolvedValue(response(503, { message: 'Proveedor temporalmente no disponible' }));
    await expect(api('/catalog/search?q=x')).rejects.toThrow('Proveedor temporalmente no disponible');
  });
});

function response(status: number, body: unknown) {
  return { ok: status >= 200 && status < 300, status, json: jest.fn().mockResolvedValue(body) } as unknown as Response;
}
