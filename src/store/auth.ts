import { create } from 'zustand';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

const KEY = 'lb.token';
// El token vive en el llavero (iOS) / Keystore (Android). En web solo para desarrollo.
const storage = {
  get: async () => (Platform.OS === 'web' ? globalThis.localStorage?.getItem(KEY) ?? null : SecureStore.getItemAsync(KEY)),
  set: async (v: string) => (Platform.OS === 'web' ? globalThis.localStorage?.setItem(KEY, v) : SecureStore.setItemAsync(KEY, v)),
  del: async () => (Platform.OS === 'web' ? globalThis.localStorage?.removeItem(KEY) : SecureStore.deleteItemAsync(KEY)),
};

type AuthState = { token: string | null; ready: boolean; load: () => Promise<void>; setToken: (t: string) => Promise<void>; logout: () => Promise<void> };
export const useAuth = create<AuthState>((set) => ({
  token: null, ready: false,
  load: async () => { try { set({ token: await storage.get(), ready: true }); } catch { set({ ready: true }); } },
  setToken: async (t) => { await storage.set(t); set({ token: t }); },
  logout: async () => { await storage.del(); set({ token: null }); },
}));
