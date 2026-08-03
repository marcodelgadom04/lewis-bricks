import { useAuthStore } from "../stores/auth-store";
import type { ApiEnvelope, Session } from "../types/api";
import { appEnv } from "../constants/env";

const base = appEnv.apiUrl.replace(/\/$/, "");
let refreshPromise: Promise<string | null> | null = null;

const refresh = async () => {
  const session = useAuthStore.getState().session;
  if (!session) return null;
  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const response = await fetch(`${base}/auth/refresh`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refreshToken: session.tokens.refreshToken }),
        });
        if (!response.ok) throw new Error("Refresh rechazado");
        const body = (await response.json()) as ApiEnvelope<Session>;
        await useAuthStore.getState().setSession(body.data);
        return body.data.tokens.accessToken;
      } catch {
        await useAuthStore.getState().setSession(null);
        return null;
      } finally {
        refreshPromise = null;
      }
    })();
  }
  return refreshPromise;
};

export async function api<T>(
  path: string,
  init: RequestInit = {},
  retry = true,
  signal?: AbortSignal,
): Promise<T> {
  const token = useAuthStore.getState().session?.tokens.accessToken;
  const isFormData =
    typeof FormData !== "undefined" && init.body instanceof FormData;
  const url = `${base}${path}`;
  let response: Response;

  if (__DEV__) {
    console.log(`[api] -> ${init.method ?? "GET"} ${url}`);
  }

  try {
    response = await fetch(url, {
      ...init,
      signal: signal ?? init.signal,
      headers: {
        Accept: "application/json",
        ...(!isFormData ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...init.headers,
      },
    });
  } catch (error) {
    if (__DEV__) {
      console.warn("[api] No se pudo conectar", {
        method: init.method ?? "GET",
        url,
        error:
          error instanceof Error ? error.message : "Error de red desconocido",
      });
    }
    throw new Error("No pudimos conectarnos al servidor. Intenta de nuevo.");
  }

  if (__DEV__) {
    console.log(`[api] <- ${response.status} ${init.method ?? "GET"} ${url}`);
  }

  if (response.status === 401 && retry && (await refresh()))
    return api<T>(path, init, false, signal);
  const body = (await response.json().catch(() => null)) as
    ApiEnvelope<T> | { message?: string } | null;
  if (!response.ok) {
    const message =
      body && "message" in body && typeof body.message === "string"
        ? body.message
        : "No pudimos completar la solicitud";
    if (__DEV__) {
      console.warn("[api] Solicitud rechazada", {
        method: init.method ?? "GET",
        url,
        status: response.status,
        message,
      });
    }
    throw new Error(message);
  }
  return (body as ApiEnvelope<T>).data;
}
