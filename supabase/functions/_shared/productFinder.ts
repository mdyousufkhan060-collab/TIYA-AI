// 🔒 Dec 26 2026 10:23 (owner: "ওয়েবসাইটের লিংকটা দিলে প্রোডাক্টগুলো অটোমেটিক"): finds the products of a public shop website from its link.
// Shopify and WooCommerce give their public product list; other shops are read from the product data (JSON-LD) that they put on their pages for
// Google, found through their sitemap. One product link = that product only. Only public pages, the same way a visitor sees them; a website whose
// robots.txt closes everything is left alone. Own file, stock: a number only when the website tells it,
// 0 = sold out there, null = in stock but it does not say how many. No secrets, no database: `get` is given from outside, so it can be tested.
import { isMohasagor, mohasagorProduct } from "./finderMohasagor.ts"; // Dec 28 2026: shops made by Mohasagor IT (own file)
import { isSixValley, sixMoney, sixValleyLinks, sixValleyProduct } from "./finder6valley.ts"; // Dec 30 2026: shops made with 6Valley (own file)
export type Found = { name: string; price: number; old: number | null; stock: number | null; sku: string; short: string; desc: string; cat: string; images: string[]; label: string; options: string[]; optPrices: Record<string, number>; specs: Record<string, string>; url: string };
export type Page = { ok: boolean; status: number; text: string; type: string; url: string };
export type Get = (u: string, ms?: number) => Promise<Page>;
export type Result = { kind: string; currency: string; products: Found[]; more: boolean; next?: number }; // next = where to go on (shops read page by page)
export const MAX = 300, MAX_PAGES = 60, MAX_PHOTOS = 6;
// deno-lint-ignore no-explicit-any
type Any = any;

const clip = (s: unknown, n: number) => String(s ?? "").replace(/\s+/g, " ").trim().slice(0, n);
const chr = (n: number) => { try { return String.fromCodePoint(n); } catch { return ""; } };
export const decode = (s: string) => String(s || "").replace(/&#(\d+);/g, (_, n) => chr(Number(n))).replace(/&#x([0-9a-f]+);/gi, (_, n) => chr(parseInt(n, 16))).replace(/&quot;/g, '"').replace(/&(apos|rsquo|lsquo);/g, "'").replace(/&(ndash|mdash);/g, "-").replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
export const plain = (h: unknown, n = 4000) => decode(String(h ?? "").slice(0, 15000).replace(/<(script|style|noscript|svg|iframe)[\s\S]*?<\/\1>/gi, " ").replace(/<li[^>]*>/gi, "\n• ").replace(/<br\s*\/?>|<\/(p|div|h\d|tr|ul|ol)>/gi, "\n").replace(/<[^>]*>/g, " ")).replace(/[ \t\r]+/g, " ").replace(/ *\n */g, "\n").replace(/\n{3,}/g, "\n\n").trim().slice(0, n);
const num = (v: unknown): number => { const s = String(v ?? "").replace(/[^\d.,]/g, ""); const n = Number(/,\d{1,2}$/.test(s) && !s.includes(".") ? s.replace(",", ".") : s.replace(/,/g, "")); return Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : 0; };
const abs = (u: unknown, base: string) => { try { const x = new URL(decode(String(u || "")), base); return /^https?:$/.test(x.protocol) ? x.toString() : ""; } catch { return ""; } };
const uniq = (l: string[], n: number) => [...new Set(l.filter(Boolean))].slice(0, n);
const make = (p: Partial<Found>): Found => ({ name: "", price: 0, old: null, stock: null, sku: "", short: "", desc: "", cat: "", images: [], label: "", options: [], optPrices: {}, specs: {}, url: "", ...p });
const first = (d: string) => clip(d.split("\n").find((x) => x.trim().length > 12) || d, 160);

export function fromShopify(p: Any, origin: string): Found {
  const vs: Any[] = p.variants || [], v = vs[0] || {}, price = num(v.price), old = num(v.compare_at_price), desc = plain(p.body_html ?? p.description);
  const ops: Any[] = (p.options || []).map((o: Any, i: number) => (typeof o === "string" ? { name: o, values: uniq(vs.map((x) => String(x[`option${i + 1}`] ?? "")), 60) } : o)).filter((o: Any) => !(o.name === "Title" && (o.values || []).length < 2));
  const main = ops.find((o) => /size|সাইজ|weight|ওজন/i.test(o.name)) || ops[0], at = main ? (p.options || []).findIndex((o: Any) => (o.name || o) === main.name) + 1 : 0;
  const options = main ? uniq((main.values || []).map((x: Any) => clip(x, 40)), 60) : [], optPrices: Record<string, number> = {}, specs: Record<string, string> = {};
  for (const o of options) { const x = vs.find((q) => clip(q[`option${at}`], 40) === o); const y = num(x?.price); if (y && y !== price) optPrices[o] = y; }
  for (const o of ops) if (o !== main) specs[clip(o.name, 40)] = clip((o.values || []).join(", "), 200);
  const known = vs.some((x) => typeof x.available === "boolean");
  return make({ name: clip(p.title, 140), price, old: old > price ? old : null, stock: known && !vs.some((x) => x.available) ? 0 : null, sku: clip(v.sku, 60), desc, short: first(desc), cat: clip(p.product_type, 60), images: uniq((p.images || []).map((i: Any) => abs(typeof i === "string" ? i : i.src, origin)), MAX_PHOTOS), label: main ? clip(main.name, 30) : "", options, optPrices, specs, url: `${origin}/products/${p.handle}` });
}
export function fromWoo(p: Any, origin: string): Found {
  const m = 10 ** Number(p.prices?.currency_minor_unit ?? 0), price = Number(p.prices?.price || 0) / m, reg = Number(p.prices?.regular_price || 0) / m, desc = plain(p.description || p.short_description);
  const at: Any[] = (p.attributes || []).filter((a: Any) => (a.terms || []).length), main = at.find((a) => a.has_variations && /size|সাইজ|weight|ওজন/i.test(a.name)) || at.find((a) => a.has_variations), specs: Record<string, string> = {};
  for (const a of at) if (a !== main) specs[clip(decode(a.name), 40)] = clip(decode(a.terms.map((t: Any) => t.name).join(", ")), 200);
  return make({ name: clip(decode(p.name), 140), price: Math.round(price * 100) / 100, old: reg > price ? reg : null, stock: p.is_in_stock === false ? 0 : Number(p.low_stock_remaining) || null, sku: clip(p.sku, 60), desc, short: clip(plain(p.short_description, 400), 160) || first(desc), cat: clip(decode((p.categories || []).map((c: Any) => c.name).find((x: string) => !/uncategori/i.test(x)) || ""), 60), images: uniq((p.images || []).map((i: Any) => abs(i.src, origin)), MAX_PHOTOS), label: main ? clip(decode(main.name), 30) : "", options: main ? uniq(main.terms.map((t: Any) => clip(decode(t.name), 40)), 60) : [], specs, url: abs(p.permalink, origin) });
}
function ldAll(html: string): Any[] {
  const out: Any[] = [];
  for (const m of html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    try { const walk = (x: Any, d = 0) => { if (!x || d > 6) return; if (Array.isArray(x)) x.forEach((y) => walk(y, d + 1)); else if (typeof x === "object") { out.push(x); for (const k of ["@graph", "mainEntity", "itemListElement", "item"]) if (x[k]) walk(x[k], d + 1); } }; walk(JSON.parse(m[1].trim().replace(/[\u0000-\u001f]+/g, " "))); } catch { /* a broken block */ }
  }
  return out;
}
const isT = (x: Any, t: RegExp) => [x?.["@type"]].flat().some((y) => t.test(String(y || "")));
/** the product written in one page: JSON-LD first, then the og / product meta tags */
export function fromPage(html: string, url: string): { p: Found | null; currency: string } {
  const all = ldAll(html), x = all.find((y) => isT(y, /^(Product|ProductGroup)$/i) && y.name);
  const meta = (k: string) => decode(html.match(new RegExp(`<meta[^>]+(?:property|name|itemprop)=["']${k}["'][^>]*content=["']([^"']*)`, "i"))?.[1] || html.match(new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]*(?:property|name|itemprop)=["']${k}["']`, "i"))?.[1] || "");
  if (x) {
    const vs: Any[] = [x.hasVariant || []].flat(), of: Any[] = [x.offers || vs.map((v) => v.offers)].flat(2).filter(Boolean), o = of[0] || {}, spec = [o.priceSpecification || []].flat();
    const price = num(o.price ?? o.lowPrice ?? spec[0]?.price) || num(meta("product:price:amount")), reg = Math.max(0, ...spec.map((s) => num(s.price)), num(meta("product:original_price:amount")));
    const crumb = all.find((y) => isT(y, /BreadcrumbList/i)), cr = (crumb?.itemListElement || []).map((c: Any) => clip(c.name || c.item?.name, 60)).filter(Boolean), desc = plain(x.description);
    const av = of.map((q) => String(q.availability || "")).join(" ");
    return { p: make({ name: clip(decode(x.name), 140), price, old: reg > price ? reg : null, stock: av.trim() && !/InStock|LimitedAvailability|PreOrder|BackOrder/i.test(av) ? 0 : null, sku: clip(x.sku || x.mpn, 60), desc, short: first(desc), cat: clip(decode([x.category || ""].flat().map((c: Any) => c?.name || c)[0] || (cr.length > 2 ? cr[cr.length - 2] : "")).split(/[>/]/).pop(), 60), images: uniq([x.image || vs[0]?.image || meta("og:image")].flat().map((i: Any) => abs(i?.url || i?.contentUrl || i, url)), MAX_PHOTOS), url }), currency: clip(o.priceCurrency || spec[0]?.priceCurrency || meta("product:price:currency"), 5) };
  }
  const price = num(meta("product:price:amount") || meta("og:price:amount"));
  if (price && (meta("og:title") || /product/i.test(meta("og:type")))) { const desc = plain(meta("og:description")); return { p: make({ name: clip(meta("og:title").split(/ [|–-] /)[0], 140), price, desc, short: first(desc), images: uniq([abs(meta("og:image"), url)], 1), url }), currency: clip(meta("product:price:currency") || meta("og:price:currency"), 5) }; }
  return { p: null, currency: "" };
}
const good = (l: (Found | null)[]) => { const seen = new Set<string>(); return (l.filter((p) => p && p.name && p.price > 0) as Found[]).filter((p) => { const k = p.url || p.name; if (seen.has(k)) return false; seen.add(k); return true; }); };

/** big markets that do not allow it (or need a login): said clearly instead of a strange error */
export function closedPlace(host: string): string {
  if (/(^|\.)daraz\./.test(host)) return "daraz";
  if (/(^|\.)(facebook|fb|instagram|tiktok|messenger)\./.test(host)) return "social";
  if (/(^|\.)(amazon|alibaba|aliexpress|1688|ebay|flipkart|shopee|lazada|temu)\./.test(host)) return "market";
  return "";
}
export function robotsClosed(t: string): boolean {
  let mine = false, last = "", closed = false;
  for (const raw of t.split(/\r?\n/)) { const l = raw.replace(/#.*/, "").trim(), m = l.match(/^([a-z-]+)\s*:\s*(.*)$/i); if (!m) continue; const k = m[1].toLowerCase(), v = m[2].trim(); if (k === "user-agent") { mine = v === "*" || (last === "user-agent" && mine); } else if (mine && k === "disallow" && v === "/") closed = true; else if (mine && k === "allow" && v === "/") closed = false; last = k; }
  return closed;
}

export async function findProducts(link: string, get: Get, from = 0, until = Date.now() + 70_000): Promise<Result> {
  const u = new URL(link), left = () => until - Date.now();
  const rob = await get(u.origin + "/robots.txt", 6000);
  if (rob.ok && !/<html/i.test(rob.text) && robotsClosed(rob.text)) throw new Error("closed");
  // ---- one product link ----
  if (/\/(products?|item|p|shop)\/[^/]+/i.test(u.pathname) || /[?&](product|p)=/.test(u.search)) {
    const h = u.pathname.match(/\/products\/([^/?#]+)/)?.[1];
    if (h) { const r = await get(`${u.origin}/products/${h}.json`); if (r.ok && r.text.trim().startsWith("{")) { try { const d = JSON.parse(r.text); if (d.product) return { kind: "Shopify", currency: await shopMoney(u.origin, get), products: good([fromShopify(d.product, u.origin)]), more: false }; } catch { /* read the page */ } } }
    const slug = u.pathname.split("/").filter(Boolean).pop() || "", w = await get(`${u.origin}/wp-json/wc/store/v1/products?slug=${encodeURIComponent(decodeURIComponent(slug))}`);
    if (w.ok && /^\s*\[/.test(w.text)) { try { const d = JSON.parse(w.text); if (d.length) return { kind: "WooCommerce", currency: d[0].prices?.currency_code || "", products: good([fromWoo(d[0], u.origin)]), more: false }; } catch { /* read the page */ } }
    const pg = await get(u.toString(), 12000), r = fromPage(pg.text, pg.url || u.toString());
    if (r.p) return { kind: "page", currency: r.currency, products: good([r.p]), more: false };
    const mp = isMohasagor(pg.text) ? await mohasagorProduct(u.toString(), get, plain) : null;
    if (mp) return { kind: "Mohasagor", currency: "BDT", products: good([mp]), more: false };
    if (isSixValley(pg.text)) { const sv = sixValleyProduct(pg.text, u.toString(), plain); if (sv) return { kind: "6Valley", currency: sixMoney(pg.text), products: good([sv]), more: false }; }
    if (/\/products?\/[^/]+/i.test(u.pathname)) throw new Error("empty"); // that one product could not be read: never the whole shop instead
  }
  const home = await get(u.toString(), 12000);
  if (!home.ok && home.status !== 403 && home.status !== 429) throw new Error(home.status ? "open" : "none");
  const origin = home.url ? new URL(home.url).origin : u.origin;
  // ---- Shopify ----
  const col = u.pathname.match(/^\/collections\/[^/]+/)?.[0] || "";
  let list: Found[] = [];
  for (let pg = 1; pg <= 4 && list.length < MAX && left() > 5000; pg++) {
    const r = await get(`${origin}${col}/products.json?limit=100&page=${pg}`);
    if (r.status === 429) throw new Error("busy");
    if (!r.ok || !/^\s*\{/.test(r.text)) break;
    let d: Any; try { d = JSON.parse(r.text); } catch { break; }
    if (!Array.isArray(d.products) || !d.products.length) break;
    list.push(...d.products.map((p: Any) => fromShopify(p, origin)));
    if (d.products.length < 100) break;
  }
  if (list.length) { const g = good(list); return { kind: "Shopify", currency: await shopMoney(origin, get), products: g.slice(0, MAX), more: g.length > MAX || list.length >= MAX }; }
  // ---- WooCommerce ----
  let money = "";
  for (let pg = 1; pg <= 5 && list.length < MAX && left() > 5000; pg++) {
    const r = await get(`${origin}/wp-json/wc/store/v1/products?per_page=100&page=${pg}`, 15000);
    if (!r.ok || !/^\s*\[/.test(r.text)) break;
    let d: Any[]; try { d = JSON.parse(r.text); } catch { break; }
    money ||= d[0]?.prices?.currency_code || ""; list.push(...d.map((p) => fromWoo(p, origin)));
    if (d.length < 100) break;
  }
  if (list.length) { const g = good(list); return { kind: "WooCommerce", currency: money, products: g.slice(0, MAX), more: g.length > MAX || list.length >= MAX }; }
  // ---- 6Valley ----
  if (isSixValley(home.text)) {
    const all = await sixValleyLinks(home.url || u.toString(), get, left), part = all.slice(from, from + MAX_PAGES), got: (Found | null)[] = []; let i = 0;
    await Promise.all(Array.from({ length: 6 }, async () => { while (i < part.length && left() > 6000) { const at = i++, r = await get(part[at], 12000); got[at] = r.ok ? sixValleyProduct(r.text, part[at], plain) : null; } }));
    const g = good(got), next = all.length > from + part.length ? from + part.length : undefined;
    if (g.length || next) return { kind: "6Valley", currency: sixMoney(home.text), products: g, more: Boolean(next), next };
  }
  // ---- any other shop: product pages from the sitemap and the first page ----
  const host = (x: string) => new URL(x).hostname.replace(/^www\./i, ""); // Dec 28: www.shop.com and shop.com are the same shop
  const same = (x: string) => { try { return host(x) === host(origin); } catch { return false; } }, looks = /\/(products?|item|p|shop|details?)\/[^/?#]+/i, links: string[] = [];
  const maps = uniq([...[...rob.text.matchAll(/^sitemap:\s*(\S+)/gim)].map((m) => m[1]), origin + "/sitemap.xml"], 3).filter(same), done = new Set<string>();
  while (maps.length && done.size < 8 && links.length < 400 && left() > 40_000) {
    const m = maps.shift() as string; if (done.has(m)) continue; done.add(m);
    const r = await get(m, 9000); if (!r.ok) continue;
    const loc = [...r.text.matchAll(/<loc>\s*(?:<!\[CDATA\[)?\s*([^<\]\s]+)/gi)].map((x) => decode(x[1])).filter(same);
    if (/<sitemapindex/i.test(r.text)) maps.push(...loc.sort((a, b) => Number(/product/i.test(b)) - Number(/product/i.test(a))).slice(0, 6)); else links.push(...loc.filter((x) => looks.test(x) || /product/i.test(m)));
  }
  for (const m of home.text.matchAll(/<a[^>]+href=["']([^"'#]+)["']/gi)) { const x = abs(m[1], origin); if (x && same(x) && looks.test(new URL(x).pathname)) links.push(x.split("#")[0]); }
  const todo = uniq(links, 400), pick = todo.slice(from, from + MAX_PAGES), got: (Found | null)[] = []; let i = 0;
  const ms = isMohasagor(home.text); if (ms) money ||= "BDT"; // their pages hold no product data: read their own product data instead
  await Promise.all(Array.from({ length: 6 }, async () => { while (i < pick.length && left() > 6000) { const l = pick[i++]; if (ms) { got.push(await mohasagorProduct(l, get, plain)); continue; } const r = await get(l, 9000); if (!r.ok) continue; const x = fromPage(r.text, l); if (x.currency) money ||= x.currency; got.push(x.p); } }));
  const g = good(got); if (!g.length && !from) { const x = fromPage(home.text, home.url || u.toString()); if (x.p) { money ||= x.currency; g.push(...good([x.p])); } }
  return { kind: "pages", currency: money, products: g, more: todo.length > from + pick.length, next: todo.length > from + pick.length ? from + pick.length : undefined };
}
async function shopMoney(origin: string, get: Get): Promise<string> { const r = await get(origin + "/cart.js", 6000); try { return clip(JSON.parse(r.text).currency, 5); } catch { return ""; } }
