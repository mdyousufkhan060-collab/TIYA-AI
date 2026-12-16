// /store-sitemap.xml on a shop's address: the list Google reads for that shop
import { esc, loadShop, loadShopFull, shopUrl, whichShop } from './_store.js';
import { productUrl } from './_product_seo.js';
import { catUrl, liveCats } from './_category_seo.js'; // Dec 16 2026: category pages
import shopLlms from './_shop_llms.js'; // Dec 14 2026
import bingAuth from './_bing_auth.js'; // Dec 14 2026
import googleFeed from './_google_feed.js'; // Dec 13 2026 // 🔒 Dec 9 2026 (owner): every product listed for Google

export default async function handler(req, res) {
  // Dec 13 2026 (owner "1"): /google-products.xml (Google Shopping feed) comes through here — own file _google_feed.js
  if (/[?&]feed=google/.test(String(req.url || ''))) return googleFeed(req, res);
  // 🔒 Dec 14 2026 (owner OK, idea 5): /llms.txt on a shop's address — own file _shop_llms.js
  if (/[?&]feed=llms/.test(String(req.url || ''))) return shopLlms(req, res);
  if (/[?&]feed=bingauth/.test(String(req.url || ''))) return bingAuth(req, res); // 🔒 Dec 14 2026: /BingSiteAuth.xml (_bing_auth.js)
  const w = whichShop(req);
  const data = w.slug || w.domain ? await loadShop(w).catch(() => null) : null;
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  if (!data) {
    res.statusCode = 404;
    return res.end('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>');
  }
  const { s, prods } = data;
  const last = [s.updated_at, ...prods.map((p) => p.updated_at)].filter(Boolean).sort().pop();
  const pics = prods.flatMap((p) => (p.images || []).slice(0, 1)).filter((u) => /^https?:\/\//.test(u)).slice(0, 100);
  // 🔒 Dec 9 2026 (owner): each product's own page (?p=<slug or id>) with its photos, so Google finds every product
  const full = await loadShopFull(w).catch(() => null);
  const day = (d) => (d ? `<lastmod>${new Date(d).toISOString().slice(0, 10)}</lastmod>` : '');
  const items = (full ? full.prods : []).slice(0, 5000).map((p) => {
    const ims = (p.images || []).filter((u) => /^https?:\/\//.test(u)).slice(0, 5);
    return `  <url><loc>${esc(productUrl(shopUrl(s), p))}</loc>${day(p.updated_at)}<changefreq>weekly</changefreq><priority>0.8</priority>${ims.map((u) => `<image:image><image:loc>${esc(u)}</image:loc></image:image>`).join('')}</url>`;
  }).join('\n');
  // 🔒 Dec 12 2026 (owner: SEO "6"): the shop's list pages (24 products each; the home is page 1)
  const base = shopUrl(s);
  const nPages = Math.ceil((full ? full.prods.length : 0) / 24);
  const pageLocs = Array.from({ length: Math.max(0, Math.min(nPages, 200) - 1) }, (_, i) => `  <url><loc>${esc(`${base}${base.includes('?') ? '&' : '?'}page=${i + 2}`)}</loc><changefreq>weekly</changefreq><priority>0.5</priority></url>`).join('\n');
  const catLocs = (full ? liveCats(full.cats, full.prods) : []).slice(0, 300).map((c) => `  <url><loc>${esc(catUrl(base, c))}</loc><changefreq>weekly</changefreq><priority>0.7</priority></url>`).join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url><loc>${esc(shopUrl(s))}</loc>${last ? `<lastmod>${new Date(last).toISOString().slice(0, 10)}</lastmod>` : ''}<changefreq>daily</changefreq><priority>1.0</priority>${pics.map((u) => `<image:image><image:loc>${esc(u)}</image:loc></image:image>`).join('')}</url>
${items}
  <url><loc>${esc(base.replace(/\/?$/, '/about'))}</loc><changefreq>monthly</changefreq><priority>0.5</priority></url>
${pageLocs}
${catLocs}
</urlset>`;
  res.setHeader('Cache-Control', 'public, s-maxage=600, stale-while-revalidate=86400');
  res.statusCode = 200;
  res.end(xml);
}
