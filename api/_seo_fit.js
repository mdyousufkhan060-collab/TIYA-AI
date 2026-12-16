// 🔒 Dec 16 2026 (owner: "সব দোকানদারের ওয়েবসাইট যেন র‍্যাঙ্কিং-এ থাকে" + 18 SEO laws): Google shows about 60 characters of a
// title and about 160 of a description. Cut at a word end, never in the middle; drop the " | shop" tail first when long.
export function cutWords(t, n) {
  const s = String(t || '').replace(/\s+/g, ' ').trim();
  if (s.length <= n) return s;
  const c = s.slice(0, n);
  const i = c.lastIndexOf(' ');
  return (i > n * 0.6 ? c.slice(0, i) : c).replace(/[\s·|,–-]+$/, '');
}
/** "<main> | <shop>" if it fits in 60, else just <main> (cut at a word end) */
export function fitTitle(main, shop, n = 60) {
  const a = String(main || '').trim(), b = String(shop || '').trim();
  if (b && (a + ' | ' + b).length <= n) return a + ' | ' + b;
  return cutWords(a, n);
}
