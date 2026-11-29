import { QueryClient } from '@tanstack/react-query';

/** Caché única de la app. Se vacía al cerrar sesión para que nunca se vean datos de otra cuenta. */
export const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: 30_000, retry: 1 } } });
