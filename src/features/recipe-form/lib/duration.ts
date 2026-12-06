/**
 * "2 год 30 хв", "2h 30m", "1:30" and a bare number (minutes) -> total minutes.
 * Returns null when the text cannot be understood.
 */
export function parseDuration(input: string): number | null {
  const text = input.trim().toLowerCase().replace(',', '.');
  if (!text) return 0;

  const clock = text.match(/^(\d+):(\d{1,2})$/);
  if (clock) return Number(clock[1]) * 60 + Number(clock[2]);
  if (/^\d+$/.test(text)) return Number(text);

  let total = 0;
  const rest = text.replace(/(\d+(?:\.\d+)?)\s*([a-zа-яіїєґ]+)\.?/g, (_m, amount: string, unit: string) => {
    if (/^(год|г|h)/.test(unit)) total += Number(amount) * 60;
    else if (/^(хв|х|м|min|m)/.test(unit)) total += Number(amount);
    else return _m; // unknown unit: leave it so the input is rejected below
    return '';
  });
  return rest.trim() === '' ? Math.round(total) : null;
}

/** "a, b ; c" -> ["a", "b", "c"]; trims, drops duplicates, keeps the backend limits (10 tags, 30 characters). */
export function parseTags(input: string): string[] {
  const seen = new Set<string>();
  const tags: string[] = [];
  for (const part of input.split(/[,;]/)) {
    const name = part.trim().slice(0, 30);
    if (name && !seen.has(name.toLowerCase())) {
      seen.add(name.toLowerCase());
      tags.push(name);
    }
  }
  return tags.slice(0, 10);
}
