import { useEffect, useState } from 'react';

/** Devuelve `value` cuando deja de cambiar durante `ms` (evita una petición por cada letra). */
export function useDebounced<T>(value: T, ms = 250): T {
  const [v, setV] = useState(value);
  useEffect(() => { const t = setTimeout(() => setV(value), ms); return () => clearTimeout(t); }, [value, ms]);
  return v;
}
