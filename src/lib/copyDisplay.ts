export function registeredDate(iso: string) {
  const date = new Date(iso);
  if (!Number.isFinite(date.getTime())) return '—';
  const local = iso.length > 10;
  const day = local ? date.getDate() : date.getUTCDate();
  const month = 1 + (local ? date.getMonth() : date.getUTCMonth());
  return [String(day).padStart(2, '0'), String(month).padStart(2, '0'), local ? date.getFullYear() : date.getUTCFullYear()].join('/');
}

// An empty field means unknown. A zero is a valid purchase price (e.g. a gift).
export function purchaseAmount(input: string): number | null | undefined {
  const text = input.trim();
  if (!text) return null;
  if (!/^\d+(?:[.,]\d{1,2})?$/.test(text)) return undefined;
  const amount = Number(text.replace(',', '.'));
  return amount <= 10_000_000 ? amount : undefined;
}

/** Mes de compra escrito como "MM/AAAA" → "AAAA-MM". Vacío = null (no lo sabe). undefined = inválido o futuro. */
export function purchaseMonth(input: string): string | null | undefined {
  const text = input.trim();
  if (!text) return null;
  const m = /^(\d{1,2})\s*\/\s*(\d{4})$/.exec(text);
  if (!m) return undefined;
  const month = Number(m[1]); const year = Number(m[2]);
  if (month < 1 || month > 12 || year < 1949) return undefined;
  const ym = `${year}-${String(month).padStart(2, '0')}`;
  return ym <= new Date().toISOString().slice(0, 7) ? ym : undefined;
}
/** "AAAA-MM" → "MM/AAAA". */
export const monthText = (ym?: string | null) => (ym ? `${ym.slice(5, 7)}/${ym.slice(0, 4)}` : '');
/** Mientras escribe: solo dígitos y la diagonal después del mes ("0120" → "01/20"). */
export const maskMonth = (s: string) => { const d = s.replace(/\D/g, '').slice(0, 6); return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d; };
