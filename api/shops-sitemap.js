// /shops-sitemap.xml: every open shop, written fresh each time Google reads it.
// Submit it once in Search Console; new shops join by themselves, paused or closed shops drop out.
import { DEMOS, SB_KEY, SB_URL, esc, shopUrl } from './_store.js';
import { shopsLivePage } from './_shops_live.js'; // Dec 16 2026: myrosebd.com/shops-live

export default async function handler(req, res) {
  if (new URL(req.url, 'https://x').searchParams.get('view') === 'live') return shopsLivePage(req, res);
  let rows = [];
  try {
    const r = await fetch(`${SB_URL}/rest/v1/stores?select=slug,custom_domain,domain_ready,subdomain_ready,updated_at&order=updated_at.desc&limit=5000`, {
      headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` },
    });
    if (r.ok) rows = await r.json();
  } catch {
    rows = [];
  }
  const urls = (Array.isArray(rows) ? rows : [])
    // Dec 7 2026: Search Console said "URL not allowed" — a shop on its own domain (iyabd.com) is not myrosebd.com;
    // it has its own /store-sitemap.xml on its domain, so it is left out here
    .filter((s) => s && s.slug && s.slug !== 'my-rose-fashion' && !DEMOS.includes(s.slug) && !(s.custom_domain && s.domain_ready))
    .map((s) => `  <url><loc>${esc(shopUrl(s))}</loc>${s.updated_at ? `<lastmod>${new Date(s.updated_at).toISOString().slice(0, 10)}</lastmod>` : ''}<changefreq>daily</changefreq></url>`)
    .join('\n');
  // Dec 7 2026: an empty <urlset> is a "Missing XML tag" error in Search Console — the shop designs gallery is always listed
  const gallery = '  <url><loc>https://www.myrosebd.com/demos/</loc><changefreq>weekly</changefreq></url>';
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=600, stale-while-revalidate=86400');
  res.statusCode = 200;
  res.end(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${gallery}${urls ? `\n${urls}` : ''}\n</urlset>`);
}
