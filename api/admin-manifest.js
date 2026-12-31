// LOCKED (owner, Dec 1 2026 10:19 AM): change only when MD YOUSUF KHAN asks.
// SHOP ADMIN APP — the install file for one shop's admin app (/api/admin-manifest?s=<slug>).
// Icon = ROSE's logo, name under the icon = the shop's name, read fresh from the shop every time, so when the owner
// changes the shop name, the phone picks up the new name on its next app check. Opens the shop admin directly.
// 🔒 Dec 17 2026 (owner OK, ROSE-logo-plan.jpg): icon = MY ROSE BD's main logo (black rose on white), the name under the
// icon = "MY ROSE BD" for every shop (was the shop's name); the app still opens straight into that owner's own shop admin.
// 🔒 Dec 26 2026 11:59 (owner): the name under the icon = the shop's own name again; the icon stays MY ROSE BD's black rose.
import { SB_KEY, SB_URL } from './_store.js';
import clearCache from './_clear_cache.js'; // 🔒 Dec 29 2026: /api/clear-cache comes in here, because our plan allows only 12 server files

export default async function handler(req, res) {
  if (req.method === 'POST') return clearCache(req, res);
  const q = new URL(req.url, 'https://x').searchParams;
  const slug = String(q.get('s') || '').toLowerCase().replace(/[^a-z0-9-]/g, '');
  // 🔒 Dec 29 2026 17:43 (owner): the installed app itself asks with i=<shop id> (index.html), so a new shop name reaches an app that is already on the
  // phone. s stays the web name of the install day (the app's identity). No public shop found → 404, so the phone keeps the name it has.
  const sid = /^[0-9a-f-]{36}$/.test(q.get('i') || '') ? q.get('i') : '';
  let shop = null;
  if (slug || sid) {
    try {
      const r = await fetch(`${SB_URL}/rest/v1/stores?select=id,slug,name&${sid ? `id=eq.${sid}` : `slug=eq.${encodeURIComponent(slug)}`}`, { headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` } });
      if (r.ok) shop = (await r.json())[0] || null;
    } catch {
      shop = null;
    }
  }
  if (sid && !shop) { res.statusCode = 404; res.setHeader('Cache-Control', 'no-store'); return res.end('{}'); }
  const shopName = String(shop?.name || 'Shop Admin').trim().slice(0, 45);
  const name = shopName;
  const icons = [
    { src: '/icons/shop-admin-192.png?v=1', sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: '/icons/shop-admin-512.png?v=1', sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: '/icons/shop-admin-maskable-192.png?v=1', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
    { src: '/icons/shop-admin-maskable-512.png?v=1', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ];
  const manifest = {
    id: `/shop-admin/${slug || shop?.slug || 'none'}`,
    name,
    short_name: name,
    description: `${shopName} — website admin (MY ROSE BD)`,
    // 🔒 Dec 31 2026 23:35 (owner: Install did nothing on a phone that has another shop's admin app): Chrome installs only one app per address, and every shop had /app.
    // Each shop's app now has its own address /shop-app/<shop id> (same page as /app; index.html keeps the app inside it).
    start_url: shop ? `/shop-app/${shop.id}?open=store&store=${shop.id}&from=adminapp` : '/app?open=store',
    // 🔒 Dec 20 2026 (owner: typing myrosebd.com opened the app): the installed app owns only /app — the website stays the website
    scope: shop ? `/shop-app/${shop.id}` : '/app',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#ffffff',
    theme_color: '#0f172a',
    lang: 'bn',
    icons,
    // 🔒 Dec 31 2026 (owner: the INSTALL button comes back when the app is deleted): lets the admin page ask Chrome if this very app is on the phone (src/lib/adminAppHere.ts)
    related_applications: [`s=${slug || shop?.slug || ''}`, ...(shop ? [`s=${slug || shop.slug}&i=${shop.id}`, `i=${shop.id}`] : [])].map((x) => ({ platform: 'webapp', url: `https://www.myrosebd.com/api/admin-manifest?${x}` })),
  };
  res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
  // short cache: a new shop name reaches the phone soon
  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
  res.statusCode = 200;
  res.end(JSON.stringify(manifest));
}
