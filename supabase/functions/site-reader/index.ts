// LOCKED (owner MD YOUSUF KHAN, Dec 2 2026): READ MY WEBSITE. Own function; nothing else changes when it changes.
// Reads a connected outside website (BUSINESS › CONNECT MY WEBSITE) the way a visitor sees it and keeps what it found
// in ext_site_reads, so ROSE can answer customers from it.
//   {action:"read", site_id}  → the site owner's login; reads now, returns {ok, data}
//   {action:"cron"}           → daily: reads again every site saved for ROSE (rose_use) that is older than 20 h
// Found: products + prices + stock (Shopify /products.json, WooCommerce Store API, or JSON-LD on the page), phone,
// email, address, About / return / delivery / FAQ pages, Facebook / YouTube / Instagram / TikTok / WhatsApp links.
// Only public pages. Orders and customers are never read here (they need the site's API key — a later step).
import { fromOurTimer, refuse } from "../_shared/jobGuard.ts"; // 🔒 Dec 24 2026: strangers cannot start this job
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36 ROSE-SiteReader/1.0";

type Product = { name: string; price: number | null; stock: string | null; url?: string };
type Read = {
  title: string; about: string; products: Product[]; product_count: number; product_source: string; product_busy?: boolean;
  phones: string[]; emails: string[]; address: string;
  pages: Record<"about" | "return" | "delivery" | "faq", string>;
  social: Record<string, string>;
};

const clip = (s: unknown, n: number) => String(s ?? "").replace(/\s+/g, " ").trim().slice(0, n);
const decode = (s: string) => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ").replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n))).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16))).replace(/&ndash;/g, "–").replace(/&mdash;/g, "—");
const textOf = (html: string) => decode(html.replace(/<(script|style|noscript|svg|template)[\s\S]*?<\/\1>/gi, " ").replace(/<br\s*\/?>|<\/(p|div|li|h\d|tr)>/gi, "\n").replace(/<(?:"[^"]*"|'[^']*'|[^'">])*>/g, " ")).replace(/[ \t]+/g, " ").replace(/\n\s*\n+/g, "\n").trim();

function safeUrl(u: string): URL | null {
  try {
    const x = new URL(/^https?:\/\//i.test(u) ? u : `https://${u}`);
    if (!/^https?:$/.test(x.protocol)) return null;
    const h = x.hostname.toLowerCase();
    if (!h.includes(".") || h === "localhost" || h.endsWith(".local") || h.endsWith(".internal")) return null;
    if (/^\d+\.\d+\.\d+\.\d+$/.test(h) || h.includes(":")) return null; // no raw IPs
    return x;
  } catch { return null; }
}

async function get(u: string, ms = 9000): Promise<{ ok: boolean; status: number; text: string; type: string; url: string }> {
  try {
    const r = await fetch(u, { headers: { "User-Agent": UA, Accept: "text/html,application/json;q=0.9,*/*;q=0.5" }, redirect: "follow", signal: AbortSignal.timeout(ms) });
    const fin = safeUrl(r.url);
    if (!fin) return { ok: false, status: 0, text: "", type: "", url: u };
    const buf = await r.arrayBuffer();
    const text = new TextDecoder().decode(buf.byteLength > 3_000_000 ? buf.slice(0, 3_000_000) : buf);
    return { ok: r.ok, status: r.status, text, type: r.headers.get("content-type") || "", url: r.url };
  } catch { return { ok: false, status: 0, text: "", type: "", url: u }; }
}

let busy = false; // a shop said "too many requests" (Shopify limits shared servers): tell the owner to read again later
async function shopify(origin: string): Promise<Product[] | null> {
  for (const path of ["/products.json?limit=250", "/collections/all/products.json?limit=250"]) {
    let r = await get(origin + path);
    if (r.status === 429) { await new Promise((ok) => setTimeout(ok, 2500)); r = await get(origin + path); }
    if (r.status === 429) { busy = true; return null; }
    if (!r.ok || !r.text.trim().startsWith("{")) continue;
    let d: any;
    try { d = JSON.parse(r.text); } catch { continue; }
    if (!Array.isArray(d?.products) || !d.products.length) continue;
    return d.products.map((p: any) => {
      const v = p.variants?.[0] || {};
      const avail = (p.variants || []).some((x: any) => x.available);
      return { name: clip(p.title, 100), price: v.price != null ? Number(v.price) : null, stock: avail ? "in stock" : "out of stock", url: `${origin}/products/${p.handle}` };
    });
  }
  return null;
}

async function woo(origin: string): Promise<Product[] | null> {
  const out: Product[] = [];
  for (let page = 1; page <= 3; page++) {
    const r = await get(`${origin}/wp-json/wc/store/v1/products?per_page=100&page=${page}`);
    if (!r.ok || !r.type.includes("json")) return page === 1 ? null : out;
    let d: any;
    try { d = JSON.parse(r.text); } catch { return page === 1 ? null : out; }
    if (!Array.isArray(d)) return page === 1 ? null : out;
    for (const p of d) {
      const minor = Number(p.prices?.currency_minor_unit ?? 0);
      const raw = p.prices?.price;
      out.push({ name: clip(decode(String(p.name || "")), 100), price: raw != null && raw !== "" ? Number(raw) / 10 ** minor : null, stock: p.is_in_stock === false ? "out of stock" : "in stock", url: p.permalink });
    }
    if (d.length < 100) break;
  }
  return out;
}

function jsonLd(html: string): any[] {
  const out: any[] = [];
  for (const m of html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const d = JSON.parse(m[1].trim());
      const walk = (x: any) => { if (!x) return; if (Array.isArray(x)) x.forEach(walk); else if (typeof x === "object") { out.push(x); if (x["@graph"]) walk(x["@graph"]); } };
      walk(d);
    } catch { /* bad block */ }
  }
  return out;
}
const isType = (x: any, t: string) => [].concat(x?.["@type"] || []).some((y: string) => String(y).toLowerCase().includes(t));

const SOCIAL: Array<[string, RegExp]> = [
  ["facebook", /https?:\/\/(www\.|m\.|web\.)?(facebook|fb)\.com\/[^\s"'<>#?]+/i],
  ["youtube", /https?:\/\/(www\.)?(youtube\.com\/(@|c\/|channel\/|user\/)[^\s"'<>#?]+|youtu\.be\/[^\s"'<>#?]+)/i],
  ["instagram", /https?:\/\/(www\.)?instagram\.com\/[^\s"'<>#?]+/i],
  ["tiktok", /https?:\/\/(www\.)?tiktok\.com\/@[^\s"'<>#?]+/i],
  ["whatsapp", /https?:\/\/(wa\.me\/\+?\d{10,}|api\.whatsapp\.com\/send\?phone=\+?\d{10,}|chat\.whatsapp\.com\/[^\s"'<>]+)/i],
];
const PAGES: Array<[keyof Read["pages"], RegExp]> = [
  ["about", /about|who-we-are|our-story|আমাদের[\s-]*সম্পর্কে|পরিচিতি/i],
  ["return", /return|refund|exchange|ফেরত|রিটার্ন/i],
  ["delivery", /delivery|shipping|ডেলিভারি|শিপিং/i],
  ["faq", /faq|questions|প্রশ্ন/i],
];

async function readSite(raw: string): Promise<Read> {
  const base = safeUrl(raw);
  if (!base) throw new Error("bad website address");
  const home = await get(base.toString(), 12000);
  if (!home.ok || !home.text) throw new Error(`could not open the website (${home.status || "no answer"})`);
  const html = home.text;
  const origin = new URL(home.url).origin;
  const ld = jsonLd(html);
  const text = textOf(html);

  const read: Read = { title: "", about: "", products: [], product_count: 0, product_source: "", phones: [], emails: [], address: "", pages: { about: "", return: "", delivery: "", faq: "" }, social: {} };
  read.title = clip(decode(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || ""), 120);
  read.about = clip(decode(html.match(/<meta[^>]+(name|property)=["'](og:)?description["'][^>]*content=["']([^"']*)/i)?.[3] || ""), 400);

  // products
  busy = false;
  let prods = await shopify(origin);
  if (prods && prods.length) read.product_source = "Shopify";
  else { prods = await woo(origin); if (prods && prods.length) read.product_source = "WooCommerce"; }
  if (!prods || !prods.length) {
    prods = ld.filter((x) => isType(x, "product")).map((p) => {
      const o = [].concat(p.offers || [])[0] as any || {};
      return { name: clip(p.name, 100), price: o.price != null ? Number(o.price) : o.lowPrice != null ? Number(o.lowPrice) : null, stock: String(o.availability || "").toLowerCase().includes("outofstock") ? "out of stock" : o.availability ? "in stock" : null, url: p.url };
    }).filter((p) => p.name);
    if (prods.length) read.product_source = "page";
  }
  read.product_count = prods?.length || 0;
  if (!read.product_count && busy) read.product_busy = true;
  read.products = (prods || []).slice(0, 150);

  // contact
  const org = ld.find((x) => isType(x, "organization") || isType(x, "localbusiness") || isType(x, "store")) || {};
  const phones = new Set<string>();
  for (const m of html.matchAll(/href=["']tel:([^"']+)/gi)) phones.add(clip(decode(m[1]), 30));
  if (org.telephone) phones.add(clip(org.telephone, 30));
  for (const m of text.matchAll(/(?:\+?88[\s-]?)?01[3-9][\d\s-]{8,10}/g)) { const d = m[0].replace(/[\s-]/g, ""); if (/^(\+?88)?01[3-9]\d{8}$/.test(d)) phones.add(d); }
  read.phones = [...phones].filter(Boolean).slice(0, 4);
  const emails = new Set<string>();
  for (const m of html.matchAll(/mailto:([^"'?\s>]+)/gi)) emails.add(decode(m[1]).toLowerCase());
  if (org.email) emails.add(String(org.email).replace(/^mailto:/, "").toLowerCase());
  for (const m of text.matchAll(/[\w.+-]+@[\w-]+\.[\w.]{2,}/g)) if (!/\.(png|jpe?g|webp|gif|svg)$/i.test(m[0])) emails.add(m[0].toLowerCase());
  read.emails = [...emails].filter((e) => !/sentry|example|wixpress|domain\.com/.test(e)).slice(0, 3);
  const a = org.address;
  if (a) read.address = clip(typeof a === "string" ? a : [a.streetAddress, a.addressLocality, a.addressRegion, a.postalCode, a.addressCountry?.name || a.addressCountry].filter(Boolean).join(", "), 200);
  if (!read.address) {
    const m = text.match(/(?:address|ঠিকানা)\s*[:：-]\s*([^\n]{8,160})/i);
    if (m) read.address = clip(m[1], 160);
  }

  // social links (page links first, then sameAs)
  const hrefs = [...html.matchAll(/href=["']([^"']+)["']/gi)].map((m) => decode(m[1]));
  for (const [k, re] of SOCIAL) {
    const hit = hrefs.find((h) => re.test(h) && !/sharer|share\.php|intent|\/plugins\//i.test(h)) || [].concat(org.sameAs || []).find((h: string) => re.test(h));
    if (hit) read.social[k] = clip(hit, 160);
  }

  // policy pages (same site only)
  const links = [...html.matchAll(/<a[^>]+href=["']([^"'#]+)["'][^>]*>([\s\S]*?)<\/a>/gi)].map((m) => ({ href: decode(m[1]), label: clip(textOf(m[2]), 60) }));
  for (const [k, re] of PAGES) {
    const l = links.find((x) => re.test(x.label) || re.test(x.href.split("?")[0]));
    if (!l) continue;
    let u: URL;
    try { u = new URL(l.href, origin); } catch { continue; }
    if (u.origin !== origin) continue;
    const p = await get(u.toString());
    if (!p.ok || !p.text) continue;
    const main = p.text.match(/<main[\s\S]*?<\/main>/i)?.[0] || p.text.match(/<article[\s\S]*?<\/article>/i)?.[0] || p.text;
    read.pages[k] = clip(textOf(main), 1500);
  }
  if (!read.about && read.pages.about) read.about = clip(read.pages.about, 400);
  return read;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const db = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "");
  const body = await req.json().catch(() => ({}));
  const save = async (site: { id: string; owner_id: string; url: string }) => {
    try {
      const data = await readSite(site.url);
      await db.from("ext_site_reads").upsert({ site_id: site.id, owner_id: site.owner_id, data, read_at: new Date().toISOString(), error: null }, { onConflict: "site_id" });
      return { ok: true, data, read_at: new Date().toISOString() };
    } catch (e) {
      const msg = clip((e as Error).message, 200);
      await db.from("ext_site_reads").upsert({ site_id: site.id, owner_id: site.owner_id, read_at: new Date().toISOString(), error: msg }, { onConflict: "site_id" });
      return { ok: false, message: msg };
    }
  };

  if (body.action === "cron") {
    if (!(await fromOurTimer(req, db))) return refuse();
    const { data: due } = await db.from("ext_site_reads").select("site_id").eq("rose_use", true).lt("read_at", new Date(Date.now() - 20 * 3600e3).toISOString()).limit(20);
    let n = 0;
    for (const r of due || []) {
      const { data: s } = await db.from("ext_sites").select("id,owner_id,url").eq("id", r.site_id).maybeSingle();
      if (s) { await save(s); n++; }
    }
    return json({ ok: true, read: n });
  }

  if (body.action === "read") {
    const tok = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    const { data: u } = await db.auth.getUser(tok);
    if (!u?.user) return json({ ok: false, message: "Please log in" }, 401);
    const { data: s } = await db.from("ext_sites").select("id,owner_id,url").eq("id", String(body.site_id || "")).maybeSingle();
    if (!s || s.owner_id !== u.user.id) return json({ ok: false, message: "Not your website" }, 403);
    const { data: last } = await db.from("ext_site_reads").select("read_at").eq("site_id", s.id).maybeSingle();
    if (last?.read_at && Date.now() - new Date(last.read_at).getTime() < 30000) return json({ ok: false, message: "Just read — try again in a minute" });
    return json(await save(s));
  }
  return json({ ok: false, message: "unknown action" }, 400);
});
