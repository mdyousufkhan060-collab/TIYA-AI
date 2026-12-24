/**
 * 🔒 Dec 24 2026 (SEO check): the automatic Google title of a product was cut at the 60th letter, in the middle of a word
 * ("… Olive Green Japanes | IYABD"). Now it ends at a whole word, never on a loose sign or a small word, and the shop's name
 * is written once. Used by seoFromProduct in StorePanel.tsx. Own file.
 */
export function productTitle(name: string, shop: string, n = 60): string {
  const tail = ` | ${shop}`;
  let s = String(name || '').replace(/\s+/g, ' ').trim();
  if (s.toLowerCase().endsWith(tail.toLowerCase())) s = s.slice(0, -tail.length).trim();
  const room = n - tail.length;
  if (s.length > room) {
    const c = s.slice(0, room + 1);
    const i = c.lastIndexOf(' ');
    s = i > room * 0.4 ? c.slice(0, i) : s.slice(0, room);
    const parts = s.split(/\s[|–-]\s/); // a last piece of one word ("| Arabic") says nothing: leave it out
    const last = parts[parts.length - 1];
    if (parts.length > 1 && !/\s/.test(last.trim())) s = s.slice(0, s.length - last.length);
    for (let k = 0; k < 4; k++) s = s.replace(/[\s·|,&–-]+$/, '').replace(/\s(for|and|with|of|in|the|a|to)$/i, '');
  }
  return s + tail;
}
