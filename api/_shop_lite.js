// 🔒 Dec 18 2026 (owner: "দোকানে ১০০–১০০০+ পণ্য হলেও যেন লোডিং না হয়"): what goes INTO the shop page for the phone.
//  1. Private columns never leave the server: the shop's buying price (cost_price) and other admin-only fields.
//  2. A big shop stays light: the first FULL products keep every detail; the rest keep only what a card, search,
//     category and cart need (name, price, photos, stock, options, short line). The long description, specs, videos
//     and SEO text of those are fetched only when a visitor opens that product (store-app.js, "lite" rows).
// Server-side SEO (Google's view in api/shop.js) still uses the full rows; only the copy sent to the phone is slimmed.

export const PRIVATE_COLS = ['cost_price'];
const DROP_ALWAYS = ['cost_price', 'seo_title', 'seo_description', 'created_at', 'updated_at', 'store_id'];
const DROP_LITE = ['description', 'specs', 'videos', 'return_note'];
export const FULL = 60;

export function liteProd(p, lite) {
  const o = {};
  for (const k in p) {
    if (DROP_ALWAYS.includes(k)) continue;
    if (lite && DROP_LITE.includes(k)) continue;
    o[k] = p[k];
  }
  if (lite) {
    // keep only the product's address name, so ?p=<slug> links still find it
    const slug = p.seo && p.seo.slug;
    o.seo = slug ? { slug } : null;
    o.lite = 1;
    // 🔒 Jan 1 2027: the minimum order of a product must be known in the cart too (public/demos/minorder.js)
    if (p.specs && Number(p.specs._min) > 1) { o.specs = {}; for (const k of ['_min', '_minUnit', '_minFor', '_minMix']) if (p.specs[k]) o.specs[k] = p.specs[k]; }
  }
  return o;
}

/** The shop rows written into the page: no private columns, and a light list for big shops. */
export function liteShop(full) {
  const prods = Array.isArray(full.prods) ? full.prods : [];
  const big = prods.length > FULL;
  return { ...full, prods: prods.map((p, i) => liteProd(p, big && i >= FULL)) };
}
