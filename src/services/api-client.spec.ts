import type { Session } from '@/types/api';
import { useAuthStore } from '@/stores/auth-store';
import { api } from './api-client';

const initialSession: Session = {
  user: { id: 'u1', email: 'collector@example.com', preferredCurrency: 'MXN', preferredLanguage: 'es-MX', preferredValuationSources: ['BRICKECONOMY', 'BRICKLINK'], notificationsEnabled: true, isCollectionPublic: false, theme: 'SYSTEM', role: 'USER', status: 'ACTIVE', identities: [{ provider: 'GOOGLE' }] },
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

  it('renueva la sesión antes de enviar una solicitud con un access token próximo a vencer', async () => {
    const expiringSession = {
      ...initialSession,
      tokens: { ...initialSession.tokens, accessToken: expiringAccessToken() },
    };
    const refreshed = { ...initialSession, tokens: { accessToken: 'fresh-access', refreshToken: 'new-refresh' } };
    useAuthStore.setState({ session: expiringSession, hydrated: true });
    (globalThis.fetch as jest.Mock)
      .mockResolvedValueOnce(response(200, { success: true, data: refreshed }))
      .mockResolvedValueOnce(response(200, { success: true, data: { id: 'ok' } }));

    await expect(api<{ id: string }>('/profile')).resolves.toEqual({ id: 'ok' });

    expect(globalThis.fetch).toHaveBeenCalledTimes(2);
    expect((globalThis.fetch as jest.Mock).mock.calls[0][0]).toContain('/auth/refresh');
    expect((globalThis.fetch as jest.Mock).mock.calls[1][1].headers.Authorization).toBe('Bearer fresh-access');
  });

  it('convierte errores del backend en un mensaje legible', async () => {
    useAuthStore.setState({ session: null, hydrated: true });
    (globalThis.fetch as jest.Mock).mockResolvedValue(response(503, { message: 'Proveedor temporalmente no disponible' }));
    await expect(api('/catalog/search?q=x')).rejects.toThrow('Proveedor temporalmente no disponible');
  });

  it('muestra el primer mensaje cuando la validación devuelve una lista', async () => {
    useAuthStore.setState({ session: null, hydrated: true });
    (globalThis.fetch as jest.Mock).mockResolvedValue(response(400, { message: ['Correo invalido'] }));
    await expect(api('/auth/login')).rejects.toThrow('Correo invalido');
  });
});

function expiringAccessToken() {
  const payload = globalThis.btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 5 }));
  return `header.${payload}.signature`;
}

function response(status: number, body: unknown) {
  return { ok: status >= 200 && status < 300, status, json: jest.fn().mockResolvedValue(body) } as unknown as Response;
}
