import { useAuth } from '@/store/auth';
import { getCurrency } from '@/lib/currency';

export const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3333/api/v1').replace(/\/$/, '');

export class ApiError extends Error { status: number; constructor(status: number, message: string) { super(message); this.status = status; } }

export async function api<T>(path: string, init: RequestInit & { json?: unknown } = {}): Promise<T> {
  const token = useAuth.getState().token;
  const headers: Record<string, string> = { Accept: 'application/json', ...(init.headers as Record<string, string>) };
  if (init.json !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;
  headers['X-Currency'] = getCurrency(); // el servidor devuelve los importes ya convertidos
  let res: Response;
  try {
    res = await fetch(API_URL + path, { ...init, headers, body: init.json !== undefined ? JSON.stringify(init.json) : init.body });
  } catch {
    throw new ApiError(0, 'Sin conexión con el servidor. Revisa tu internet.');
  }
  if (res.status === 401 && token) { await useAuth.getState().logout(); }
  if (res.status === 204) return undefined as T;
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, body.error ?? 'Algo salió mal');
  return body as T;
}
