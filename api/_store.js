// Shared helpers for the shop pages Google reads (no secrets: only the public key, and RLS shows only open shops)
export const SB_URL = 'https://ukgwipazzjstjkdfaozg.supabase.co';
export const SB_KEY = 'sb_publishable_CRMgURG899vqIqUIsADWgw_p90ZliES';
export const DEMOS = ['foodbazaar', 'fashionhub', 'sotadari', 'shopshotoi', 'homenest', 'medicare', 'printpack', 'thalabati', 'electrohaat', 'glowbeauty', 'gadgetzone', 'noorislamic', 'boighor', 'cakehouse', 'dapperclub', 'bytebuild', 'powertech'];
// 🔒 Dec 18 2026: product columns a shop page may read — never the shop's buying price (cost_price, owner-only)
export const PCOLS = 'id,store_id,category_id,name,description,price,old_price,stock,sku,emoji,images,options_label,options,rx,active,sort,seo_title,seo_description,created_at,updated_at,short_description,specs,on_offer,weight_kg,seo,videos,size_kg,option_prices,return_days,return_note';
const NOT_SHOPS = ['www', 'app', 'api', 'admin', 'mail', 'webmail'];

export const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

async function sb(path) {
  const r = await fetch(`${SB_URL}/rest/v1/${path}`, { headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` } });
  if (!r.ok) return [];
  return r.json();
}

/** Which shop is this request for? Returns { demo } for the 6 demo designs, { slug } or { domain } for real shops. */
export function whichShop(req) {
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || '').toLowerCase().split(':')[0];
  const q = new URL(req.url, 'https://x').searchParams;
  const raw = q.get('slug') || (req.query && req.query.slug) || (String(req.headers['x-forwarded-uri'] || '').match(/\/shop\/([a-z0-9-]+)/) || [])[1] || '';
  const qs = String(raw).toLowerCase().replace(/[^a-z0-9-]/g, '');
  if (qs) return { slug: qs, host };
  const m = host.match(/^([a-z0-9-]+)\.myrosebd\.com$/);
  if (m) {
    if (NOT_SHOPS.includes(m[1])) return { none: true, host };
    if (DEMOS.includes(m[1])) return { demo: m[1], host };
    return { slug: m[1], host };
  }
  if (host && !/myrosebd\.com$|vercel\.app$|^localhost$/.test(host)) return { domain: host.replace(/^www\./, ''), host };
  return { none: true, host };
}

export async function loadShop(w) {
  const cols = 'id,slug,name,name_bn,tagline,logo_url,banners,seo,city,phone,whatsapp,address,custom_domain,domain_ready,subdomain_ready,updated_at,pixels'; // pixels: Dec 30 2026, Meta's domain code (api/shop.js)
  let rows = [];
  if (w.slug) rows = await sb(`stores?select=${cols}&slug=eq.${encodeURIComponent(w.slug)}`);
  else if (w.domain) rows = await sb(`stores?select=${cols}&custom_domain=eq.${encodeURIComponent(w.domain)}`);
  const s = rows[0];
  if (!s) return null;
  const prods = await sb(`store_products?select=name,price,old_price,images,description,stock,updated_at&store_id=eq.${s.id}&active=eq.true&order=sort&limit=60`);
  return { s, prods: Array.isArray(prods) ? prods : [] };
}

/**
 * Dec 4 2026 (owner: shops must open in 1-2 s, ads bring people): the same rows the shop page asks for itself
 * (store, categories, products), fetched here at once and written into the page, so the visitor's phone does not wait
 * for 2-3 trips to the database. Only the public key (RLS shows only open shops). LOCKED.
 */
export async function loadShopFull(w) {
  // 🔒 Dec 12 2026 08:30 (owner: SEO "5", faster shops): shop + categories + products in ONE trip to the database
  // (was 2 trips one after the other). Same public key and RLS. If this ever fails, the old 2-trip way below runs.
  try {
    const f = w.slug ? `slug=eq.${encodeURIComponent(w.slug)}` : w.domain ? `custom_domain=eq.${encodeURIComponent(w.domain)}` : '';
    if (f) {
      const res = await fetch(`${SB_URL}/rest/v1/stores?select=*,cats:store_categories!store_categories_store_id_fkey(*),prods:store_products!store_products_store_id_fkey(${PCOLS})&${f}&prods.active=eq.true&prods.order=sort&cats.order=sort`, { headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` } });
      const one = res.ok ? await res.json() : null;
      const x = Array.isArray(one) ? one[0] : null;
      if (Array.isArray(one) && !x) return null; // a real "no such shop" answer
      if (x && Array.isArray(x.cats) && Array.isArray(x.prods)) { const { cats, prods, ...r } = x; return { r, cats, prods }; }
    }
  } catch { /* old way below */ }
  let st = [];
  if (w.slug) st = await sb(`stores?select=*&slug=eq.${encodeURIComponent(w.slug)}`);
  else if (w.domain) st = await sb(`stores?select=*&custom_domain=eq.${encodeURIComponent(w.domain)}`);
  const r = Array.isArray(st) ? st[0] : null;
  if (!r) return null;
  const [cats, prods] = await Promise.all([
    sb(`store_categories?select=*&store_id=eq.${r.id}&order=sort`),
    sb(`store_products?select=${PCOLS}&store_id=eq.${r.id}&active=eq.true&order=sort`),
  ]);
  if (!Array.isArray(cats) || !Array.isArray(prods)) return null;
  return { r, cats, prods };
}

/** The one address Google should keep for this shop. */
export function shopUrl(s) {
  if (s.custom_domain && s.domain_ready) return `https://${s.custom_domain}/`;
  if (s.subdomain_ready) return `https://${s.slug}.myrosebd.com/`;
  return `https://www.myrosebd.com/shop/${s.slug}`;
}
