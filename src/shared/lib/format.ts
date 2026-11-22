/** 250 -> "250", 0.5 -> "0.5", 1.3333 -> "1.33" (locale-aware decimal separator). */
export function formatNumber(value: number, locale: string): string {
  return new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(value);
}

/** Parses "1,5" and "1.5" alike; returns null for empty/invalid input. */
export function parseDecimal(input: string): number | null {
  const normalised = input.trim().replace(',', '.');
  if (!normalised) return null;
  const n = Number(normalised);
  return Number.isFinite(n) ? n : null;
}
