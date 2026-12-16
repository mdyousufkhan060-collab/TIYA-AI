// 🔒 LOCKED (owner MD YOUSUF KHAN, Dec 9 2026 — "যারা আমাদের কাছ থেকে দোকান নেবে, তাদেরটাও যেন র‍্যাঙ্কিংয়ে আসে"):
// every product of a shop gets its own page that Google, Facebook and WhatsApp can read: shop.com/?p=<product slug or id>
// (the shop app already opens these links). Before, Google saw only the shop's home page — products were behind "#/p/…",
// which search engines ignore. This file only builds the words in <head>; the page looks exactly the same. Own file.
import { esc } from './_store.js';
import { breadcrumbLd } from './_breadcrumb.js'; // Dec 14 2026: Shop › Category › Product for Google

const img = (u) => (u && /^https?:\/\//.test(u) ? u : '');
import { cutWords, fitTitle } from './_seo_fit.js'; // Dec 16 2026: 60 / 160 characters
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
/**
 * 🔒 Dec 12 2026 (owner: SEO "3" — show delivery in Google results): the shop's own delivery charges (DELIVERY & COURIER:
 * inside Dhaka / outside Dhaka) as Google's shipping markup, so search results can show the delivery cost next to the
 * product. A return window is added only when the shop has set one (policies.return_days) — nothing is guessed. LOCKED.
 */
export function shipReturn(s, p) {
  const out = {};
  const inD = Number(s && s.delivery_inside);
  const outD = Number(s && s.delivery_outside);
  const rate = (v) => ({ '@type': 'MonetaryAmount', value: v, currency: 'BDT' });
  const ship = [];
  if (outD > 0) ship.push({ '@type': 'OfferShippingDetails', shippingRate: rate(outD), shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'BD' } });
  if (inD > 0) ship.push({ '@type': 'OfferShippingDetails', shippingRate: rate(inD), shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'BD', addressRegion: 'Dhaka' } });
  if (ship.length) out.shippingDetails = ship.length === 1 ? ship[0] : ship;
  // Dec 12 2026: the product's own rule first (store_products.return_days: null = shop rule, 0 = no return)
  const own = p && p.return_days != null ? Number(p.return_days) : null;
  const shopD = s && s.policies && s.policies.return_days != null && s.policies.return_days !== '' ? Number(s.policies.return_days) : null;
  const days = own != null ? own : shopD;
  if (days === 0) {
    out.hasMerchantReturnPolicy = { '@type': 'MerchantReturnPolicy', applicableCountry: 'BD', returnPolicyCategory: 'https://schema.org/MerchantReturnNotPermitted' };
  } else if (days > 0) {
    out.hasMerchantReturnPolicy = { '@type': 'MerchantReturnPolicy', applicableCountry: 'BD', returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow', merchantReturnDays: days };
  } else if (s && s.policies && s.policies.returns === false) {
    out.hasMerchantReturnPolicy = { '@type': 'MerchantReturnPolicy', applicableCountry: 'BD', returnPolicyCategory: 'https://schema.org/MerchantReturnNotPermitted' };
  }
  return out;
}

// Dec 13 2026 (owner): `extra` = real customer star rating from api/_product_rating.js (empty when none)
export function productHead(s, p, shopUrl, extra = {}, offerMore = {}) { // Dec 13 2026: offerMore = strikethrough old price (_product_extra.js)
  const sd = p.seo || {};
  const shopName = s.name || s.slug;
  const url = productUrl(shopUrl, p);
  const title = sd.title ? plain(sd.title, 70) : fitTitle(plain(p.name, 120), shopName);
  const price = Number(p.price || 0);
  // 🔒 Dec 13 2026 (owner: "দাম পরিবর্তন করলে যেন অটোমেটিক আপডেট হয়"; iyabd's saved text said "Price 700 Tk" while the price
  // was 670): a price written inside the saved description always shows TODAY's price
  const fixPrice = (t) => String(t || '').replace(/((?:price|দাম|মূল্য)\s*:?\s*(?:৳|tk\.?|bdt)?\s*)[0-9০-৯][0-9০-৯,]*(\s*(?:tk|taka|টাকা|৳)?)/gi, (m, a, b) => `${a}${/[০-৯]/.test(m) ? String(price).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d]) : price}${b}`);
  const desc = plain(
    fixPrice(sd.description || p.short_description || p.description || `${p.name} · ৳${price.toLocaleString('en-IN')} · ${shopName}. Home delivery all over Bangladesh, cash on delivery.`),
    400,
  );
  const descCut = cutWords(desc, 160);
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
      ...shipReturn(s, p),
      ...(offerMore || {}),
    },
    ...(extra || {}),
  };
  const head = [
    `<title>${esc(title)}</title>`,
    '<meta name="robots" content="index, follow, max-image-preview:large" />',
    `<meta name="description" content="${esc(descCut)}" />`,
    `<link rel="canonical" href="${esc(url)}" />`,
    '<meta property="og:type" content="product" />',
    `<meta property="og:site_name" content="${esc(shopName)}" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(descCut)}" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    pics[0] ? `<meta property="og:image" content="${esc(pics[0])}" />` : '',
    `<meta property="product:price:amount" content="${price}" />`,
    '<meta property="product:price:currency" content="BDT" />',
    `<meta property="product:availability" content="${inStock ? 'in stock' : 'out of stock'}" />`,
    `<meta name="twitter:card" content="${pics[0] ? 'summary_large_image' : 'summary'}" />`,
    `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`,
    breadcrumbLd(shopName, shopUrl, (extra && extra.category) || '', p.name, url),
  ].filter(Boolean).join('\n');
  return { head, title, desc, url };
}
