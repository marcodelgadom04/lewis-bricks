import {
  api,
  getAuthenticatedAccessToken,
  refreshAuthenticatedAccessToken,
} from '@/services/api-client';
import { appEnv } from '@/constants/env';
import { File } from 'expo-file-system';
import type { Page, Product, ProductType } from '@/types/api';

export type CatalogSearchFilters = {
  type?: ProductType;
  theme?: string;
  releaseYear?: number;
  lifecycleStatus?: 'AVAILABLE' | 'RETIRED';
  sortBy?: 'itemNumber' | 'name' | 'releaseYear' | 'updatedAt';
  order?: 'asc' | 'desc';
};

export function searchCatalog(query: string, filters: CatalogSearchFilters = {}, page = 1, signal?: AbortSignal) {
  const params = new URLSearchParams({ q: query, page: String(page), pageSize: '20' });
  if (filters.type) params.set('type', filters.type);
  if (filters.theme?.trim()) params.set('theme', filters.theme.trim());
  if (filters.releaseYear) params.set('releaseYear', String(filters.releaseYear));
  if (filters.lifecycleStatus) params.set('lifecycleStatus', filters.lifecycleStatus);
  if (filters.sortBy) params.set('sortBy', filters.sortBy);
  if (filters.order) params.set('order', filters.order);
  return api<Page<Product>>(`/catalog/search?${params}`, {}, true, signal);
}

export function exploreCatalog(type: ProductType, page = 1, signal?: AbortSignal) {
  const params = new URLSearchParams({ type, page: String(page), pageSize: '10' });
  return api<Page<Product>>(`/catalog/explore?${params}`, {}, true, signal);
}

export function getProduct(id: string) { return api<Product>(`/catalog/products/${id}`); }

export function getSetMinifigures(itemNumber: string) {
  return api<Page<Product>>(`/catalog/sets/${encodeURIComponent(itemNumber)}/minifigures`);
}

export function getMinifigureSets(itemNumber: string) {
  return api<Page<Product>>(`/catalog/minifigures/${encodeURIComponent(itemNumber)}/sets`);
}

export type BarcodeCatalogMatch = {
  product: Product;
  query: string;
  type: ProductType;
  source: string;
};

export function resolveCatalogBarcode(code: string) {
  return api<BarcodeCatalogMatch>(`/catalog/barcodes/${encodeURIComponent(code)}`);
}

export type CatalogPhotoIdentification = {
  query: string;
  queries: string[];
  type?: ProductType;
  confidence: "HIGH" | "MEDIUM" | "LOW";
  brickEconomyItemNumber?: string;
  note?: string;
  matches: Product[];
  providersUnavailable?: string[];
};

type PhotoUploadResponse = {
  success?: boolean;
  data?: CatalogPhotoIdentification;
  message?: string | string[];
};

function responseMessage(body: PhotoUploadResponse | null, fallback: string) {
  const message = body?.message;
  return Array.isArray(message)
    ? message[0] ?? fallback
    : typeof message === 'string'
      ? message
      : fallback;
}

type PhotoUploadResult = {
  status: number;
  body: string;
};

async function uploadCatalogPhoto(uri: string, accessToken: string): Promise<PhotoUploadResult> {
  // Expo 57's native FormData bridge rejects file URI parts on some devices
  // before the request reaches the API. Send the camera JPEG as base64 instead
  // so photo identification works consistently for sets and minifigures.
  const photo = new File(uri);
  const imageBase64 = await photo.base64();
  if (!imageBase64) {
    throw new Error('No pudimos leer la foto tomada.');
  }

  const response = await fetch(
    `${appEnv.apiUrl.replace(/\/$/, '')}/catalog/identify-image`,
    {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ imageBase64, mimeType: 'image/jpeg' }),
    },
  );
  return { status: response.status, body: await response.text() };
}

/**
 * Uses fetch so the request is visible in Expo's network inspector.
 */
export async function identifyCatalogPhoto(uri: string) {
  let accessToken = await getAuthenticatedAccessToken();
  if (!accessToken) {
    throw new Error('Tu sesión venció. Inicia sesión nuevamente.');
  }

  let response;
  try {
    if (__DEV__) {
      console.info("[catalog-scan] Enviando foto al endpoint", {
        endpoint: `${appEnv.apiUrl.replace(/\/$/, "")}/catalog/identify-image`,
      });
    }
    response = await uploadCatalogPhoto(uri, accessToken);
    if (response.status === 401) {
      accessToken = await refreshAuthenticatedAccessToken();
      if (!accessToken) {
        throw new Error('Tu sesión venció. Inicia sesión nuevamente.');
      }
      response = await uploadCatalogPhoto(uri, accessToken);
    }
  } catch (error) {
    if (__DEV__) {
      console.warn('[catalog-scan] No se pudo subir la foto', {
        error: error instanceof Error ? error.message : 'Error de red desconocido',
      });
    }
    if (error instanceof Error && error.message.includes('sesión venció')) {
      throw error;
    }
    throw new Error('No pudimos subir la foto. Revisa tu conexión e inténtalo de nuevo.');
  }

  const body = (() => {
    try {
      return JSON.parse(response.body) as PhotoUploadResponse;
    } catch {
      return null;
    }
  })();

  if (response.status < 200 || response.status >= 300 || !body?.data) {
    if (__DEV__) {
      console.warn('[catalog-scan] El servidor rechazó la identificación', {
        status: response.status,
        message: responseMessage(body, 'Respuesta sin detalle'),
      });
    }
    throw new Error(
      responseMessage(
        body,
        response.status === 401
          ? 'Tu sesión venció. Inicia sesión nuevamente.'
          : 'No pudimos identificar la foto. Intenta con mejor luz.',
      ),
    );
  }

  if (__DEV__) {
    console.info("[catalog-scan] Respuesta de identificación", {
      status: response.status,
      matches: body.data.matches.length,
      query: body.data.query,
    });
  }
  return body.data;
}

export function linkBrickEconomyReference(productId: string, brickEconomyItemNumber: string) {
  return api<Product>(
    `/catalog/products/${encodeURIComponent(productId)}/brickeconomy-reference`,
    {
      method: "POST",
      body: JSON.stringify({ brickEconomyItemNumber }),
    },
  );
}
