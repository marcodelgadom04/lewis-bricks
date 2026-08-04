import { useAuthStore } from "../stores/auth-store";
import type { ApiEnvelope, Session } from "../types/api";
import { appEnv } from "../constants/env";

const base = appEnv.apiUrl.replace(/\/$/, "");
let refreshPromise: Promise<string | null> | null = null;

const publicAuthPaths = new Set([
  "/auth/apple",
  "/auth/bootstrap-admin",
  "/auth/google",
  "/auth/link/confirm",
  "/auth/login",
  "/auth/register",
  "/auth/refresh",
]);

function isTokenExpiringSoon(token: string) {
  try {
    const payload = token.split(".")[1];
    if (!payload) return false;
    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
    const parsed = JSON.parse(globalThis.atob(normalized)) as { exp?: number };
    return typeof parsed.exp === "number" && parsed.exp * 1000 <= Date.now() + 30_000;
  } catch {
    return false;
  }
}

function apiLog(message: string, details?: Record<string, unknown>) {
  if (__DEV__) console.info(`[Lewis Bricks API] ${message}`, details ?? "");
}

async function refresh() {
  const session = useAuthStore.getState().session;
  if (!session) return null;
  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        apiLog("Renovando sesión");
        const response = await fetch(`${base}/auth/refresh`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refreshToken: session.tokens.refreshToken }),
        });
        if (!response.ok) throw new Error("Refresh rechazado");
        const body = (await response.json()) as ApiEnvelope<Session>;
        if (!body?.data?.tokens?.accessToken || !body.data.tokens.refreshToken) {
          throw new Error("Respuesta de refresh incompleta");
        }
        await useAuthStore.getState().setSession(body.data);
        apiLog("Sesión renovada");
        return body.data.tokens.accessToken;
      } catch {
        await useAuthStore.getState().setSession(null);
        apiLog("No se pudo renovar la sesión; se cerró localmente");
        return null;
      } finally {
        refreshPromise = null;
      }
    })();
  }
  return refreshPromise;
}

/**
 * Obtains a usable token for native requests (camera/file uploads) that do not
 * go through fetch. It keeps the same early-refresh behavior as api().
 */
export async function getAuthenticatedAccessToken() {
  const accessToken = useAuthStore.getState().session?.tokens.accessToken;
  if (!accessToken) return null;
  return isTokenExpiringSoon(accessToken) ? refresh() : accessToken;
}

export async function refreshAuthenticatedAccessToken() {
  return refresh();
}

export async function api<T>(
  path: string,
  init: RequestInit = {},
  retry = true,
  signal?: AbortSignal,
): Promise<T> {
  const isPublicAuthPath = publicAuthPaths.has(path);
  const token = isPublicAuthPath
    ? undefined
    : await getAuthenticatedAccessToken();
  const isFormData =
    typeof FormData !== "undefined" && init.body instanceof FormData;
  const url = `${base}${path}`;
  let response: Response;

  apiLog("Solicitud", { method: init.method ?? "GET", url });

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
      console.warn("[Lewis Bricks API] No se pudo conectar", {
        method: init.method ?? "GET",
        url,
        error:
          error instanceof Error ? error.message : "Error de red desconocido",
      });
    }
    throw new Error("No pudimos conectarnos al servidor. Intenta de nuevo.");
  }

  apiLog("Respuesta", {
    method: init.method ?? "GET",
    status: response.status,
    url,
  });

  if (
    response.status === 401 &&
    retry &&
    !isPublicAuthPath &&
    (await refresh())
  ) {
    return api<T>(path, init, false, signal);
  }

  const body = (await response.json().catch(() => null)) as
    | ApiEnvelope<T>
    | { message?: string | string[] }
    | null;
  if (!response.ok) {
    const responseMessage = body && "message" in body ? body.message : undefined;
    const message = Array.isArray(responseMessage)
      ? responseMessage[0]
      : typeof responseMessage === "string"
        ? responseMessage
        : response.status === 401
          ? "Tu sesión venció. Inicia sesión nuevamente."
          : "No pudimos completar la solicitud";
    if (__DEV__) {
      console.warn("[Lewis Bricks API] Solicitud rechazada", {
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
