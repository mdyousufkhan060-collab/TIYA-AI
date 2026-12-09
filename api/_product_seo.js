// 🔒 LOCKED (owner MD YOUSUF KHAN, Dec 9 2026 — "যারা আমাদের কাছ থেকে দোকান নেবে, তাদেরটাও যেন র‍্যাঙ্কিংয়ে আসে"):
// every product of a shop gets its own page that Google, Facebook and WhatsApp can read: shop.com/?p=<product slug or id>
// (the shop app already opens these links). Before, Google saw only the shop's home page — products were behind "#/p/…",
// which search engines ignore. This file only builds the words in <head>; the page looks exactly the same. Own file.
import { esc } from './_store.js';

const img = (u) => (u && /^https?:\/\//.test(u) ? u : '');
const plain = (t, n) => String(t || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);

/** The product's address key: its SEO slug if the shop set one, else its id. */
export const productKey = (p) => (p && p.seo && p.seo.slug) || (p && p.id) || '';

/** The product's own link on the shop's address. */
export const productUrl = (shopUrl, p) => `${shopUrl}${shopUrl.includes('?') ? '&' : '?'}p=${encodeURIComponent(productKey(p))}`;

/** Finds the product for ?p= among the shop's products (slug or id). */
export function findProduct(prods, key) {
  const k = String(key || '').trim();
  if (!k) return null;
  return (prods || []).find((p) => p && ((p.seo && p.seo.slug) === k || String(p.id) === k)) || null;
}

/** <head> lines for one product: title, description, canonical, Open Graph (Facebook / WhatsApp previews) and Product schema. */
export function productHead(s, p, shopUrl) {
  const sd = p.seo || {};
  const shopName = s.name || s.slug;
  const url = productUrl(shopUrl, p);
  const title = plain(sd.title || `${p.name} | ${shopName}`, 70);
  const price = Number(p.price || 0);
  const desc = plain(
    sd.description || p.short_description || p.description || `${p.name} · ৳${price.toLocaleString('en-IN')} · ${shopName}. Home delivery all over Bangladesh, cash on delivery.`,
    180,
  );
  const pics = (p.images || []).map(img).filter(Boolean).slice(0, 6);
  const inStock = Number(p.stock) > 0;
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.name,
    sku: p.sku || undefined,
    image: pics.length ? pics : undefined,
    description: desc,
    brand: { '@type': 'Brand', name: sd.brand || shopName },
    offers: {
      '@type': 'Offer',
      url,
      priceCurrency: 'BDT',
      price,
      availability: inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
      seller: { '@type': 'Organization', name: shopName },
    },
  };
  const head = [
    `<title>${esc(title)}</title>`,
    '<meta name="robots" content="index, follow, max-image-preview:large" />',
    `<meta name="description" content="${esc(desc)}" />`,
    `<link rel="canonical" href="${esc(url)}" />`,
    '<meta property="og:type" content="product" />',
    `<meta property="og:site_name" content="${esc(shopName)}" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(desc)}" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    pics[0] ? `<meta property="og:image" content="${esc(pics[0])}" />` : '',
    `<meta property="product:price:amount" content="${price}" />`,
    '<meta property="product:price:currency" content="BDT" />',
    `<meta property="product:availability" content="${inStock ? 'in stock' : 'out of stock'}" />`,
    `<meta name="twitter:card" content="${pics[0] ? 'summary_large_image' : 'summary'}" />`,
    `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`,
  ].filter(Boolean).join('\n');
  return { head, title, desc, url };
}
