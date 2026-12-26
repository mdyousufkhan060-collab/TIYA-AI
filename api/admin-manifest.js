// LOCKED (owner, Dec 1 2026 10:19 AM): change only when MD YOUSUF KHAN asks.
// SHOP ADMIN APP — the install file for one shop's admin app (/api/admin-manifest?s=<slug>).
// Icon = ROSE's logo, name under the icon = the shop's name, read fresh from the shop every time, so when the owner
// changes the shop name, the phone picks up the new name on its next app check. Opens the shop admin directly.
// 🔒 Dec 17 2026 (owner OK, ROSE-logo-plan.jpg): icon = MY ROSE BD's main logo (black rose on white), the name under the
// icon = "MY ROSE BD" for every shop (was the shop's name); the app still opens straight into that owner's own shop admin.
// 🔒 Dec 26 2026 11:59 (owner): the name under the icon = the shop's own name again; the icon stays MY ROSE BD's black rose.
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
  const shopName = String(shop?.name || 'Shop Admin').trim().slice(0, 45);
  const name = shopName;
  const icons = [
    { src: '/icons/shop-admin-192.png?v=1', sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: '/icons/shop-admin-512.png?v=1', sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: '/icons/shop-admin-maskable-192.png?v=1', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
    { src: '/icons/shop-admin-maskable-512.png?v=1', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ];
  const manifest = {
    id: `/shop-admin/${slug || 'none'}`,
    name,
    short_name: name,
    description: `${shopName} — website admin (MY ROSE BD)`,
    start_url: shop ? `/app?open=store&store=${shop.id}&from=adminapp` : '/app?open=store',
    // 🔒 Dec 20 2026 (owner: typing myrosebd.com opened the app): the installed app owns only /app — the website stays the website
    scope: '/app',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#ffffff',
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
