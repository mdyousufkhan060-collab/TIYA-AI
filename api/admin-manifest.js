// LOCKED (owner, Dec 1 2026 10:19 AM): change only when MD YOUSUF KHAN asks.
// SHOP ADMIN APP — the install file for one shop's admin app (/api/admin-manifest?s=<slug>).
// Icon = ROSE's logo, name under the icon = the shop's name, read fresh from the shop every time, so when the owner
// changes the shop name, the phone picks up the new name on its next app check. Opens the shop admin directly.
import { SB_KEY, SB_URL } from './_store.js';

export default async function handler(req, res) {
  const q = new URL(req.url, 'https://x').searchParams;
  const slug = String(q.get('s') || '').toLowerCase().replace(/[^a-z0-9-]/g, '');
  let shop = null;
  if (slug) {
    try {
      const r = await fetch(`${SB_URL}/rest/v1/stores?select=id,slug,name&slug=eq.${encodeURIComponent(slug)}`, { headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` } });
      if (r.ok) shop = (await r.json())[0] || null;
    } catch {
      shop = null;
    }
  }
  const name = String(shop?.name || 'Shop Admin').trim().slice(0, 45);
  const icons = [
    { src: '/icons/icon-192.png?v=4', sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: '/icons/icon-512.png?v=4', sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: '/icons/maskable-192.png?v=4', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
    { src: '/icons/maskable-512.png?v=4', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ];
  const manifest = {
    id: `/shop-admin/${slug || 'none'}`,
    name,
    short_name: name,
    description: `${name} — website admin (ROSE)`,
    start_url: shop ? `/app?open=store&store=${shop.id}&from=adminapp` : '/app?open=store',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#0f172a',
    theme_color: '#0f172a',
    lang: 'bn',
    icons,
  };
  res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
  // short cache: a new shop name reaches the phone soon
  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
  res.statusCode = 200;
  res.end(JSON.stringify(manifest));
}
