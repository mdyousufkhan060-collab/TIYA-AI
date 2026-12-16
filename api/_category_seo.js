import { cutWords, fitTitle } from './_seo_fit.js'; // Dec 16 2026: 60 / 160 characters
// Dec 16 2026 (owner: "দোকানগুলো যেন র‍্যাঙ্কিং-এ থাকে" — research: category pages rank for searches like
// "hoodie price in Bangladesh"). Every shop category gets its own address Google can read: shop.com/?c=<category>.
// The page looks the same (the shop app opens that category); only <head> and the hidden first-screen list change.
// Own file; api/shop.js and api/sitemap.js only call these helpers.
import { esc } from './_store.js';
import { productUrl } from './_product_seo.js';

const slug = (t) => String(t || '').toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/[\s_]+/g, '-').replace(/-+/g, '-').slice(0, 60);

/** The category's address key: an English slug of its name, else its id. */
export const catKey = (c) => (c && (slug(c.name) || c.id)) || '';

export const catUrl = (shopUrl, c) => `${shopUrl}${shopUrl.includes('?') ? '&' : '?'}c=${encodeURIComponent(catKey(c))}`;

export function findCat(cats, key) {
  const k = String(key || '').trim().toLowerCase();
  if (!k) return null;
  return (cats || []).find((c) => c && (catKey(c) === k || String(c.id) === k)) || null;
}

/** Products of a category (and its sub-categories). */
export function catProducts(c, cats, prods) {
  const ids = new Set([c.id, ...(cats || []).filter((x) => x && x.parent_id === c.id).map((x) => x.id)]);
  return (prods || []).filter((p) => p && ids.has(p.category_id));
}

/** Categories worth a page: at least one product. */
export const liveCats = (cats, prods) => (cats || []).filter((c) => c && catProducts(c, cats, prods).length > 0);

/** <head> for one category page + the hidden list Google reads first. */
export function catHead(s, c, cats, prods, shopUrl) {
  const name = s.name || s.slug;
  const list = catProducts(c, cats, prods);
  const prices = list.map((p) => Number(p.price)).filter((n) => n > 0);
  const from = prices.length ? Math.min(...prices) : 0;
  const url = catUrl(shopUrl, c);
  const title = fitTitle(`${c.name} price in Bangladesh`, name);
  const own = String(c.description || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  const desc = (own || `Buy ${c.name} online from ${name}: ${list.length} item${list.length === 1 ? '' : 's'}${from ? ` from ৳${from.toLocaleString('en-IN')}` : ''}. Home delivery all over Bangladesh, cash on delivery.`); const descCut = cutWords(desc, 160);
  const pic = (list.find((p) => (p.images || [])[0]) || {}).images?.[0] || c.banner_url || '';
  const ld = [
    {
      '@context': 'https://schema.org', '@type': 'CollectionPage', name: `${c.name} · ${name}`, description: desc, url,
      mainEntity: { '@type': 'ItemList', numberOfItems: list.length, itemListElement: list.slice(0, 50).map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: productUrl(shopUrl, p), name: p.name })) },
    },
    {
      '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: [{ '@type': 'ListItem', position: 1, name, item: shopUrl }, { '@type': 'ListItem', position: 2, name: c.name, item: url }],
    },
  ];
  const head = [
    `<title>${esc(title)}</title>`,
    '<meta name="robots" content="index, follow" />',
    `<meta name="description" content="${esc(descCut)}" />`,
    `<link rel="canonical" href="${esc(url)}" />`,
    '<meta property="og:type" content="website" />',
    `<meta property="og:site_name" content="${esc(name)}" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(descCut)}" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    /^https?:\/\//.test(pic) ? `<meta property="og:image" content="${esc(pic)}" />` : '',
    `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`,
  ].filter(Boolean).join('\n');
  return { head, list, title, desc };
}

/** Hidden links to every category (internal links for Google), for the first screen. */
export const catLinks = (cats, prods, shopUrl) => liveCats(cats, prods).filter((c) => !c.parent_id)
  .map((c) => `<li><a href="${esc(catUrl(shopUrl, c))}">${esc(c.name)}</a></li>`).join('');
