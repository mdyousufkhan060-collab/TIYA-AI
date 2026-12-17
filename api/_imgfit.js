// 🔒 Dec 17 2026 (owner: pictures shrink by themselves, shops never slow). Server copy of public/demos/imgfit.js —
// keep both the same, so the quick page and the shop app ask for the SAME picture address (downloaded once).
const OWN = /(^|\.)(supabase\.co|myrosebd\.com|vercel\.app)$/i;
export function fitImg(u, w, host = '') {
  if (!u || !/^https?:\/\//i.test(u)) return u;
  w = Math.max(80, Math.min(1600, Math.round(w || 600)));
  let x;
  try { x = new URL(u); } catch { return u; }
  const h = x.hostname;
  if (OWN.test(h) || h === host || /^data:|\.svg(\?|$)/i.test(u)) return u;
  if (/(^|\.)unsplash\.com$/i.test(h)) {
    const cur = +x.searchParams.get('w') || 0;
    x.searchParams.set('w', String(cur && cur < w ? cur : w));
    x.searchParams.set('q', '70'); x.searchParams.set('auto', 'format');
    if (!x.searchParams.get('fit')) x.searchParams.set('fit', 'crop');
    return x.toString();
  }
  if (/(^|\.)pexels\.com$/i.test(h)) {
    x.searchParams.set('auto', 'compress'); x.searchParams.set('cs', 'tinysrgb'); x.searchParams.set('w', String(w));
    return x.toString();
  }
  return 'https://wsrv.nl/?url=' + encodeURIComponent(u) + '&w=' + w + '&output=webp&q=75&we&n=-1';
}
