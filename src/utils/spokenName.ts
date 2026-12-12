/**
 * 🔒 Dec 12 2026 (owner: the agent's hello showed "YOUSUF, বলো…"): a name typed in English capitals becomes a natural
 * Bangla name for spoken / Bangla lines. Known names map to Bangla; others become Title Case. Own file. LOCKED.
 */
const MAP: Array<[RegExp, string]> = [
  [/^(md\.?\s*)?y(o)?usuf(\s+khan)?$/i, 'ইউসুফ'],
  [/^(md\.?\s*)?imtiaz(\s+khan)?$/i, 'ইমতিয়াজ'],
];
export function spokenName(n: string | undefined | null, fallback = 'ইউসুফ'): string {
  const s = String(n || '').trim();
  if (!s) return fallback;
  if (!/[A-Za-z]/.test(s)) return s;
  for (const [re, bn] of MAP) if (re.test(s)) return bn;
  return s.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
}
