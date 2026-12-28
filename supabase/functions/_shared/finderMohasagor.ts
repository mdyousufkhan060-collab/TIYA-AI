// Dec 28 2026 (owner: "ওনাদের লিংকটা বসালে ওনার ওয়েবসাইটের প্রোডাক্টগুলো সব আসবে কিনা — এটা কমপ্লিট রাখো"): shop websites made by Mohasagor IT
// (e.g. bdbold.com) show their products only after the browser runs their script, so their pages carry no product data. The same public data
// their own page asks for is at /_public/api/product/<slug> (name, prices, sizes) and /_public/api/product/images/<slug> (photos).
// Read the same way a visitor's browser reads it; nothing is written anywhere. Own file, used by productFinder.ts only.
// Stock: their numbers can be below zero, so stock is never taken (null): the shop owner sets it.
import type { Found, Get } from "./productFinder.ts";

// deno-lint-ignore no-explicit-any
type Any = any;
const clip = (s: unknown, n: number) => String(s ?? "").replace(/\s+/g, " ").trim().slice(0, n);
const money = (v: unknown) => { const n = Number(v); return Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : 0; };
const json = (t: string): Any => { try { return /^\s*\{/.test(t) ? JSON.parse(t) : null; } catch { return null; } };

/** the page is a Mohasagor IT shop (their script file is on every page) */
export const isMohasagor = (html: string) => /\/public\/js\/frontend\.js/i.test(html) && /\/public\/storage\//i.test(html);

/** one product of such a shop from its product link (…/product/<slug>), or null */
export async function mohasagorProduct(link: string, get: Get, plain: (h: unknown, n?: number) => string): Promise<Found | null> {
  let u: URL; try { u = new URL(link); } catch { return null; }
  const slug = u.pathname.match(/^\/product\/([^/?#]+)/)?.[1]; if (!slug) return null;
  const r = await get(`${u.origin}/_public/api/product/${slug}`, 9000), d = json(r.text), p = d?.success && d.product;
  if (!r.ok || !p?.name) return null;
  const pic = (x: unknown) => (x ? `${u.origin}/public/storage/${String(x).replace(/^\/+/, "")}` : "");
  const im = json((await get(`${u.origin}/_public/api/product/images/${slug}`, 9000)).text);
  const images = [...new Set([pic(p.thumbnail_img), ...((im?.product_images || []) as Any[]).map((i) => pic(i?.image))].filter(Boolean))].slice(0, 6);
  const reg = money(p.price), sale = money(p.sale_price), price = sale && sale < reg ? sale : reg;
  const vs: Any[] = (p.product_variant || []).filter((v: Any) => v?.status !== 0 && v?.variant?.name);
  const label = clip(vs[0]?.attribute?.name || (vs.length ? "Size" : ""), 30), options = [...new Set(vs.map((v) => clip(v.variant.name, 40)))].slice(0, 60);
  const optPrices: Record<string, number> = {}; for (const v of vs) { const x = money(v.price); if (x && x !== price) optPrices[clip(v.variant.name, 40)] = x; }
  const desc = plain(p.details);
  return {
    name: clip(p.name, 140), price, old: reg > price ? reg : null, stock: null, sku: clip(p.product_code, 60), desc,
    short: clip(desc.split("\n").find((x) => x.trim().length > 12) || desc, 160), cat: clip(p.sub_category?.name || p.category?.name, 60),
    images, label, options, optPrices, specs: {}, url: `${u.origin}/product/${slug}`,
  };
}
