// 🔒 Dec 30 2026 20:02 (owner: iyabd.com in IMPORT gave "দামসহ পণ্য পড়া গেলো না"): a shop that stands on MY ROSE BD itself. Its pages are drawn in the browser, so nothing can be read from them; the same
// things a visitor sees (only products that are ON) are read from our own table instead. Cost price and the stock number are never given. Who may: the owner / FULL / our admin of THAT shop, and between
// the owner's own three shops. Nobody can take another customer's shop over with its link. Own file, used by product-import only.
import type { Found, Result } from "./productFinder.ts";
// deno-lint-ignore-file no-explicit-any
const HOUSE = ["iyabd", "my-rose-fashion", "shad-sodai"]; // IYABD, SILKZO, SHAD SODAI: one owner
/** how the link names one of our shops: its own domain, name.myrosebd.com or myrosebd.com/shop/name */
export function ourShopOf(link: string): { slug?: string; domain?: string } | null {
  let u: URL; try { u = new URL(link); } catch { return null; }
  const h = u.hostname.toLowerCase().replace(/^www\./, "");
  if (h === "myrosebd.com") { const s = u.pathname.match(/^\/shop\/([a-z0-9-]+)/i)?.[1] || ""; return s ? { slug: s.toLowerCase() } : null; }
  const sub = h.match(/^([a-z0-9-]+)\.myrosebd\.com$/)?.[1]; return sub ? { slug: sub } : { domain: h };
}
const pic = (x: string) => (/^https?:/.test(x) ? x : x.startsWith("/") ? `https://www.myrosebd.com${x}` : /^photo-/.test(x) ? `https://images.unsplash.com/${x}?w=1200&q=80` : "");
/** null = not one of our shops, the other ways go on */
export async function ourShop(db: any, link: string, target: string, may: (store: string) => Promise<boolean>): Promise<{ code: string } | Result | null> {
  const w = ourShopOf(link); if (!w) return null;
  const { data: s } = await db.from("stores").select("id,slug,published").eq(w.slug ? "slug" : "custom_domain", w.slug || w.domain).maybeSingle();
  if (!s) return null;
  if (s.id === target) return { code: "same_shop" };
  let ok = await may(s.id);
  if (!ok && s.published && HOUSE.includes(s.slug)) { const { data: t } = await db.from("stores").select("slug").eq("id", target).maybeSingle(); ok = HOUSE.includes(t?.slug || ""); }
  if (!ok) return { code: "other_shop" };
  const [{ data: ps }, { data: cs }] = await Promise.all([db.from("store_products").select("name,price,old_price,stock,sku,description,short_description,category_id,images,options_label,options,option_prices,specs,seo").eq("store_id", s.id).eq("active", true).order("sort").limit(300), db.from("store_categories").select("id,name").eq("store_id", s.id)]);
  const cat = new Map((cs || []).map((c: any) => [c.id, String(c.name || "")])), base = w.domain ? `https://${w.domain}` : `https://www.myrosebd.com/shop/${s.slug}`;
  const products: Found[] = (ps || []).filter((p: any) => p.name && Number(p.price) > 0).map((p: any) => ({ name: String(p.name), price: Number(p.price), old: Number(p.old_price) > Number(p.price) ? Number(p.old_price) : null, stock: p.stock !== null && Number(p.stock) <= 0 ? 0 : null, sku: String(p.sku || ""), short: String(p.short_description || "").slice(0, 160), desc: String(p.description || ""),
    cat: String(cat.get(p.category_id) || ""), images: (p.images || []).map((x: any) => pic(String(x))).filter(Boolean).slice(0, 6), label: String(p.options_label || ""), options: p.options || [], optPrices: p.option_prices || {}, specs: p.specs || {}, url: p.seo?.slug ? `${base}/product/${p.seo.slug}` : "" }));
  return { kind: "MY ROSE BD", currency: "BDT", products, more: products.length >= 300 };
}
