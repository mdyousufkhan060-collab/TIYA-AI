// 🔒 Dec 30 2026 19:31 (owner: IMPORT said "দামসহ পণ্য পড়া গেলো না" for a shop he wanted to bring in): shop websites made with the 6Valley script (many Bangladeshi shops). Their pages carry
// no product data for Google and their sitemap can be empty of products, but name, price, old price, photos, code and description are plainly written on each product page. Read as a visitor
// sees them, from the shop's own list of all products. Sizes only when the page offers them to choose. Stock is not told there: null. Own file, used by productFinder.ts only.
import type { Found, Get } from "./productFinder.ts";
type Plain = (h: unknown, n?: number) => string;
const one = (s: string) => s.replace(/\s+/g, " ").trim();
const num = (s: string) => { const n = Number(s.replace(/[০-৯]/g, (c) => String("০১২৩৪৫৬৭৮৯".indexOf(c))).replace(/[^\d.]/g, "")); return Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : 0; };

/** the page is a 6Valley shop */
export const isSixValley = (html: string) => /sixvalley|\/assets\/front-end\/(vendor|css|js|png)\//i.test(html) && /\/storage\/(app\/public\/)?product\//i.test(html);
export const sixMoney = (html: string) => (/৳|\bBDT\b/.test(html) ? "BDT" : "");

/** every product link of the shop, or of the one list (category, brand) that his link shows */
export async function sixValleyLinks(link: string, get: Get, left: () => number): Promise<string[]> {
  const u = new URL(link), own = /data_from=/.test(u.search), out = new Set<string>();
  for (let n = 1; n <= 20 && out.size < 400 && left() > 30_000; n++) {
    const p = new URL(own ? u.toString() : `${u.origin}/products?data_from=latest`); p.searchParams.set("page", String(n));
    const r = await get(p.toString(), 12000); if (!r.ok) break;
    const was = out.size;
    for (const m of r.text.matchAll(/href=["']([^"'#?]*\/product\/[^"'#?]+)/gi)) { try { const x = new URL(m[1], u.origin); if (x.hostname === u.hostname) out.add(x.toString()); } catch { /* not a link */ } }
    if (out.size === was) break;
  }
  return [...out];
}

/** one product page */
export function sixValleyProduct(html: string, url: string, plain: Plain): Found | null {
  const end = html.search(/id=["']add-to-cart-form/), top = end > 0 ? html.slice(0, end) : ""; if (!top) return null;
  const name = one(plain(html.match(/breadcrumb_item_anchor_last[^>]*>([\s\S]*?)<\/span>/i)?.[1] || top.match(/<(?:h1|span|h2)[^>]*(?:__inline-24|product-title|product__title)[^>]*>([\s\S]*?)<\/(?:h1|span|h2)>/i)?.[1] || html.match(/property=["']og:title["'][^>]*content=["']([^"']*)/i)?.[1] || "", 140));
  const box = [...top.matchAll(/<span[^>]*text-accent[^>]*>([\s\S]*?)<\/span>/gi)].map((m) => m[1]).filter((x) => /\d/.test(x)).pop() || "";
  const price = num(plain(box.replace(/<(del|strike|s)\b[\s\S]*?<\/\1>/gi, " ")).split(/-|–/)[0]), old = num(plain(box.match(/<(?:del|strike|s)\b[^>]*>([\s\S]*?)<\/(?:del|strike|s)>/i)?.[1] || ""));
  if (!name || !price) return null;
  const pics = [...top.matchAll(/<img[^>]+cz-image-zoom[^>]*>/gi)].map((m) => m[0].match(/data-zoom=["']([^"']+)/)?.[1] || m[0].match(/src=["']([^"']+)/)?.[1] || "").map((x) => { try { return x ? new URL(x, url).toString() : ""; } catch { return ""; } });
  const crumbs = [...html.matchAll(/breadcrumb_item_anchor["'][^>]*>\s*<span>([\s\S]*?)<\/span>/gi)].map((m) => one(plain(m[1], 60))).filter((x) => x && !/^home$/i.test(x));
  const at = html.search(/id=["']overview["']/), rest = at > 0 ? html.slice(at) : "", stop = rest.search(/<div[^>]*id=["']reviews?["']/i);
  const long = at > 0 ? plain(rest.slice(rest.indexOf(">") + 1, stop > 0 ? stop : 15000)) : "", few = plain(top.match(/short-description[^>]*>([\s\S]*?)<\/div>/i)?.[1] || "", 600).replace(/^Key Features\s*/i, "");
  const form = html.slice(end, end + 30000).split(/<\/form>/i)[0], size = [...form.matchAll(/<input[^>]+type=["']radio["'][^>]*>/gi)].map((m) => ({ n: m[0].match(/name=["'](choice_[^"']+)/)?.[1], v: one(plain(m[0].match(/value=["']([^"']*)/)?.[1] || "", 40)) })).filter((x) => x.n && x.v);
  const desc = (long || few).replace(/&bull;/gi, "•").replace(/&(deg|hellip|times);/gi, (_, e) => ({ deg: "°", hellip: "…", times: "×" } as Record<string, string>)[e.toLowerCase()]).replace(/•\s*(?=[✅✔])/g, "").replace(/\n\n(?=[•✅✔])/g, "\n");
  return { name, price, old: old > price ? old : null, stock: null, sku: one(plain(top.match(/Product Code:?\s*<\/strong>\s*([^<]+)/i)?.[1] || "", 60)), short: one((few || desc.split("\n").find((x) => x.trim().length > 12) || desc)).slice(0, 160), desc, cat: crumbs[0] || "",
    images: [...new Set(pics.filter(Boolean))].slice(0, 6), label: size.length ? "Size" : "", options: [...new Set(size.filter((x) => x.n === size[0].n).map((x) => x.v))].slice(0, 60), optPrices: {}, specs: {}, url };
}
