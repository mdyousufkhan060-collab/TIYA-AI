// (served by api/sitemap.js for /google-products.xml — the plan allows no new function)
// Dec 13 2026 (owner "1" — Google Shopping free listings; Bangladesh / BDT is a supported Merchant Center country):
// /google-products.xml on every shop's address = the shop's products in Google Merchant Center's feed format
// (RSS 2.0 + g: fields). The shop owner (or ROSE for him) adds this ONE link in Merchant Center once; Google then reads
// it by itself every day, so new products, prices and stock follow automatically. Only true shop data: products with no
// photo or no price are left out (Google would refuse them). Own file; vercel.json one rewrite.
import { esc, loadShopFull, shopUrl, whichShop } from './_store.js';
import { productHead, productUrl } from './_product_seo.js';

const img = (u) => (u && /^https?:\/\//.test(u) ? u : '');
const money = (n) => `${Number(n).toFixed(2)} BDT`;

export default async function googleFeed(req, res) {
  const w = whichShop(req);
  const full = w.slug || w.domain ? await loadShopFull(w).catch(() => null) : null;
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  if (!full) {
    res.statusCode = 404;
    return res.end('<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:g="http://base.google.com/ns/1.0"><channel></channel></rss>');
  }
  const s = full.r;
  const base = shopUrl(s);
  const brand = (s.seo && s.seo.brand) || s.name || s.slug;
  const catName = (id) => { const c = (full.cats || []).find((x) => x && x.id === id); return c ? String(c.name || c.name_bn || '') : ''; };
  const items = (full.prods || []).slice(0, 5000).map((p) => {
    const price = Number(p.price);
    const pics = (p.images || []).map(img).filter(Boolean);
    if (!(price > 0) || !pics.length || !p.name) return '';
    const old = Number(p.old_price);
    const sale = old > price;
    const h = productHead(s, p, base); // same title / description Google sees on the page (price in the text kept current)
    const cat = catName(p.category_id);
    return [
      '<item>',
      `<g:id>${esc(String(p.sku || p.id).slice(0, 50))}</g:id>`,
      `<g:title>${esc(String(p.name).slice(0, 150))}</g:title>`,
      `<g:description>${esc(String(p.description || p.short_description || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 5000) || h.desc)}</g:description>`,
      `<g:link>${esc(productUrl(base, p))}</g:link>`,
      `<g:image_link>${esc(pics[0])}</g:image_link>`,
      ...pics.slice(1, 10).map((u) => `<g:additional_image_link>${esc(u)}</g:additional_image_link>`),
      `<g:availability>${Number(p.stock) > 0 ? 'in_stock' : 'out_of_stock'}</g:availability>`,
      `<g:price>${money(sale ? old : price)}</g:price>`,
      sale ? `<g:sale_price>${money(price)}</g:sale_price>` : '',
      `<g:brand>${esc(String(brand).slice(0, 70))}</g:brand>`,
      '<g:condition>new</g:condition>',
      '<g:identifier_exists>no</g:identifier_exists>',
      cat ? `<g:product_type>${esc(cat.slice(0, 750))}</g:product_type>` : '',
      '</item>',
    ].filter(Boolean).join('');
  }).filter(Boolean);
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
<channel>
<title>${esc(s.name || s.slug)}</title>
<link>${esc(base)}</link>
<description>${esc(`${s.name || s.slug} — products`)}</description>
${items.join('\n')}
</channel>
</rss>`;
  res.setHeader('Cache-Control', 'public, s-maxage=900, stale-while-revalidate=86400');
  res.statusCode = 200;
  res.end(xml);
}
