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
  if (!/^\d+(?:[.,]\d{0,2})?$/.test(text)) return undefined;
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
  const d = new Date(); const now = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; // hora local
  return ym <= now ? ym : undefined;
}
/** "AAAA-MM" → "MM/AAAA". */
export const monthText = (ym?: string | null) => (ym ? `${ym.slice(5, 7)}/${ym.slice(0, 4)}` : '');
/** Mientras escribe: solo dígitos y la diagonal después del mes ("0120" → "01/20"). */
export const maskMonth = (s: string) => { const d = s.replace(/\D/g, '').slice(0, 6); return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d; };

/**
 * Importe mientras se escribe: solo dígitos y un punto decimal (máx. 2 decimales y 8 enteros).
 * Las comas se ignoran porque son el separador de miles que muestra el campo. Devuelve el valor "crudo" ("16500.5").
 */
export function cleanMoney(input: string): string {
  const s = input.replace(/[^\d.]/g, '');
  const dot = s.indexOf('.');
  let int = (dot < 0 ? s : s.slice(0, dot)).replace(/^0+(?=\d)/, '').slice(0, 8);
  const dec = dot < 0 ? null : s.slice(dot + 1).replace(/\./g, '').slice(0, 2);
  if (dec !== null && !int) int = '0';
  return dec === null ? int : `${int}.${dec}`;
}
/** Valor crudo → texto con separador de miles ("16500.5" → "16,500.5"). MXN y USD usan coma para miles y punto decimal. */
export function formatMoneyInput(raw: string): string {
  if (!raw) return '';
  const [int, dec] = raw.split('.');
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return dec === undefined ? grouped : `${grouped}.${dec}`;
}
