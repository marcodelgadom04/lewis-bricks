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
