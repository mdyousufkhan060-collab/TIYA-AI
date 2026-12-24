// LOCKED (owner MD YOUSUF KHAN, Dec 7 2026 08:38): CONNECT STORE ADMIN. Own function; nothing else changes when it changes.
// A business with its OWN other website (MY WEBSITE bar) gives ROSE a read-only key of its store admin — never a password.
// ROSE then brings orders and customers into business_orders / business_customers (BUSINESS › Orders & customers).
//   {action:"connect", platform, store_url, key1, key2}  → owner's login; tests the key, saves it (keys never go back out)
//   {action:"sync", id}                                   → owner's login; brings the newest orders now
//   {action:"cron"}                                       → every 15 min: syncs every active link older than 14 min
//   POST ?hook=<hook_token>  {order}                       → "Other" sites: the site's developer sends each new order here
// Platforms: woocommerce (Consumer key + secret, Read), shopify (shop.myshopify.com + Admin API token, read_orders/read_customers),
// wix (API key + Site ID). Only reads. Orders keep their courier fields — ROSE never overwrites what the owner set.
import { fromOurTimer, refuse } from "../_shared/jobGuard.ts"; // 🔒 Dec 24 2026: strangers cannot start this job
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

type Link = { id: string; owner_id: string; business_id: string | null; platform: string; store_url: string | null; key1: string | null; key2: string | null };
type Ord = { ref: string; created: string; name: string; phone: string; email: string; address: string; items: { name: string; qty: number; price: number }[]; subtotal: number; discount: number; total: number; status: string; paid: boolean; cod: boolean; cust: string };

const num = (v: unknown) => { const n = Number(v); return Number.isFinite(n) ? n : 0; };
const s = (v: unknown, n = 300) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, n);

function host(u: string): URL | null {
  try {
    const x = new URL(/^https?:\/\//i.test(u) ? u : `https://${u}`);
    const h = x.hostname.toLowerCase();
    if (x.protocol !== "https:" && x.protocol !== "http:") return null;
    if (!h.includes(".") || h === "localhost" || h.endsWith(".local") || h.endsWith(".internal") || /^\d+\.\d+\.\d+\.\d+$/.test(h) || h.includes(":")) return null;
    return x;
  } catch { return null; }
}

const mapStatus = (v: string) => {
  const t = v.toLowerCase();
  if (/cancel|refund|fail|void/.test(t)) return "cancelled";
  if (/complet|deliver|fulfilled/.test(t)) return "delivered";
  if (/ship|transit|partially_fulfilled/.test(t)) return "shipped";
  if (/process|approved|paid/.test(t)) return "processing";
  return "pending";
};

async function fetchJson(url: string, init: RequestInit): Promise<{ ok: boolean; status: number; data: any }> {
  try {
    const r = await fetch(url, { ...init, signal: AbortSignal.timeout(15000) });
    const t = await r.text();
    let d: any = null; try { d = JSON.parse(t); } catch { d = t.slice(0, 200); }
    return { ok: r.ok, status: r.status, data: d };
  } catch (e) { return { ok: false, status: 0, data: String(e).slice(0, 200) }; }
}

async function pull(l: Link): Promise<{ ok: boolean; orders?: Ord[]; error?: string }> {
  if (l.platform === "woocommerce") {
    const u = host(l.store_url || ""); if (!u) return { ok: false, error: "ওয়েবসাইটের ঠিকানা ঠিক নেই" };
    const r = await fetchJson(`${u.origin}/wp-json/wc/v3/orders?per_page=50&orderby=date&order=desc`, { headers: { Authorization: "Basic " + btoa(`${l.key1}:${l.key2}`), Accept: "application/json" } });
    if (!r.ok || !Array.isArray(r.data)) return { ok: false, error: r.status === 401 || r.status === 403 ? "চাবি ঠিক নেই বা Read অনুমতি নেই" : `সাইট উত্তর দেয়নি (${r.status})` };
    return { ok: true, orders: r.data.map((o: any) => {
      const b = o.billing || {}, sh = o.shipping || {};
      return { ref: `woo:${o.id}`, created: o.date_created_gmt ? o.date_created_gmt + "Z" : new Date().toISOString(), name: s(`${b.first_name || ""} ${b.last_name || ""}`, 120), phone: s(b.phone, 40), email: s(b.email, 120),
        address: s([sh.address_1 || b.address_1, sh.address_2 || b.address_2, sh.city || b.city].filter(Boolean).join(", ")), items: (o.line_items || []).map((i: any) => ({ name: s(i.name, 120), qty: num(i.quantity), price: num(i.price) })),
        subtotal: num(o.total) + num(o.discount_total) - num(o.shipping_total), discount: num(o.discount_total), total: num(o.total), status: mapStatus(String(o.status || "")), paid: !!o.date_paid, cod: o.payment_method === "cod", cust: o.customer_id ? `woo:c${o.customer_id}` : "" } as Ord;
    }) };
  }
  if (l.platform === "shopify") {
    const shop = String(l.store_url || "").replace(/^https?:\/\//, "").replace(/\/.*$/, "").toLowerCase();
    if (!/^[a-z0-9][a-z0-9-]*\.myshopify\.com$/.test(shop)) return { ok: false, error: "দোকানের ঠিকানা লিখুন: yourshop.myshopify.com" };
    const r = await fetchJson(`https://${shop}/admin/api/2024-10/orders.json?status=any&limit=50`, { headers: { "X-Shopify-Access-Token": String(l.key1 || ""), Accept: "application/json" } });
    if (!r.ok || !Array.isArray(r.data?.orders)) return { ok: false, error: r.status === 401 || r.status === 403 ? "টোকেন ঠিক নেই বা read_orders অনুমতি নেই" : `Shopify উত্তর দেয়নি (${r.status})` };
    return { ok: true, orders: r.data.orders.map((o: any) => {
      const a = o.shipping_address || o.billing_address || {}, c = o.customer || {};
      const st = o.cancelled_at ? "cancelled" : mapStatus(String(o.fulfillment_status || o.financial_status || ""));
      return { ref: `shop:${o.id}`, created: o.created_at || new Date().toISOString(), name: s(a.name || `${c.first_name || ""} ${c.last_name || ""}`, 120), phone: s(a.phone || c.phone || o.phone, 40), email: s(o.email || c.email, 120),
        address: s([a.address1, a.address2, a.city].filter(Boolean).join(", ")), items: (o.line_items || []).map((i: any) => ({ name: s(i.name, 120), qty: num(i.quantity), price: num(i.price) })),
        subtotal: num(o.subtotal_price), discount: num(o.total_discounts), total: num(o.total_price), status: st, paid: o.financial_status === "paid", cod: /cash|cod/i.test(String((o.payment_gateway_names || []).join(" "))), cust: c.id ? `shop:c${c.id}` : "" } as Ord;
    }) };
  }
  if (l.platform === "wix") {
    const r = await fetchJson("https://www.wixapis.com/ecom/v1/orders/search", { method: "POST", headers: { Authorization: String(l.key1 || ""), "wix-site-id": String(l.key2 || ""), "Content-Type": "application/json" },
      body: JSON.stringify({ search: { cursorPaging: { limit: 50 }, sort: [{ fieldName: "createdDate", order: "DESC" }] } }) });
    if (!r.ok || !Array.isArray(r.data?.orders)) return { ok: false, error: r.status === 401 || r.status === 403 ? "API key বা Site ID ঠিক নেই" : `Wix উত্তর দেয়নি (${r.status})` };
    return { ok: true, orders: r.data.orders.map((o: any) => {
      const cd = o.billingInfo?.contactDetails || o.shippingInfo?.logistics?.shippingDestination?.contactDetails || {}, ad = o.shippingInfo?.logistics?.shippingDestination?.address || o.billingInfo?.address || {};
      return { ref: `wix:${o.id}`, created: o.createdDate || new Date().toISOString(), name: s(`${cd.firstName || ""} ${cd.lastName || ""}`, 120), phone: s(cd.phone, 40), email: s(o.buyerInfo?.email, 120),
        address: s([ad.addressLine1, ad.addressLine2, ad.city].filter(Boolean).join(", ")), items: (o.lineItems || []).map((i: any) => ({ name: s(i.productName?.original || i.productName?.translated, 120), qty: num(i.quantity), price: num(i.price?.amount) })),
        subtotal: num(o.priceSummary?.subtotal?.amount), discount: num(o.priceSummary?.discount?.amount), total: num(o.priceSummary?.total?.amount), status: String(o.status || "") === "CANCELED" ? "cancelled" : mapStatus(String(o.fulfillmentStatus || "")),
        paid: String(o.paymentStatus || "") === "PAID", cod: false, cust: o.buyerInfo?.contactId ? `wix:c${o.buyerInfo.contactId}` : "" } as Ord;
    }) };
  }
  return { ok: true, orders: [] };
}

async function businessOf(ownerId: string, fallbackName: string): Promise<string | null> {
  const { data } = await db.from("businesses").select("id").eq("owner_id", ownerId).order("created_at").limit(1).maybeSingle();
  if (data?.id) return data.id;
  const { data: n } = await db.from("businesses").insert({ owner_id: ownerId, name: fallbackName || "My business" }).select("id").single();
  return n?.id ?? null;
}

async function save(l: Link, orders: Ord[], source: string): Promise<{ added: number; updated: number }> {
  const biz = l.business_id!;
  let added = 0, updated = 0;
  // customers first (by the platform id, else by phone)
  const custIds = new Map<string, string>();
  for (const o of orders) {
    const key = o.cust || (o.phone ? `ph:${o.phone}` : "");
    if (!key || custIds.has(key)) continue;
    const { data: ex } = await db.from("business_customers").select("id").eq("business_id", biz).eq("ext_ref", key).maybeSingle();
    if (ex?.id) { custIds.set(key, ex.id); continue; }
    const { data: n } = await db.from("business_customers").insert({ business_id: biz, ext_ref: key, name: o.name || null, phone: o.phone || null, email: o.email || null, address: o.address || null, notes: `from ${source}` }).select("id").single();
    if (n?.id) custIds.set(key, n.id);
  }
  for (const o of orders) {
    const note = o.items.map((i) => `${i.qty} x ${i.name}`).join(", ").slice(0, 600) || `Order ${o.ref}`;
    const row = { status: o.status, payment_status: o.paid ? "paid" : "unpaid", total: o.total, subtotal: o.subtotal || o.total, discount: o.discount };
    const { data: ex } = await db.from("business_orders").select("id").eq("business_id", biz).eq("ext_ref", o.ref).maybeSingle();
    if (ex?.id) { await db.from("business_orders").update({ ...row, updated_at: new Date().toISOString() }).eq("id", ex.id); updated++; continue; }
    const cKey = o.cust || (o.phone ? `ph:${o.phone}` : "");
    await db.from("business_orders").insert({ business_id: biz, ext_ref: o.ref, ...row, customer_id: custIds.get(cKey) || null, items: o.items, delivery_address: o.address || null, source, note, payment_mode: o.cod ? "cod" : "online", created_at: o.created });
    added++;
  }
  return { added, updated };
}

async function syncLink(l: Link) {
  const r = await pull(l);
  if (!r.ok) { await db.from("store_admin_links").update({ last_error: r.error, last_sync: new Date().toISOString() }).eq("id", l.id); return { ok: false, error: r.error }; }
  const res = await save(l, r.orders || [], l.platform);
  const [{ count: oc }, { count: cc }] = await Promise.all([
    db.from("business_orders").select("id", { count: "exact", head: true }).eq("business_id", l.business_id!).like("ext_ref", `${l.platform === "woocommerce" ? "woo" : l.platform === "shopify" ? "shop" : l.platform}:%`),
    db.from("business_customers").select("id", { count: "exact", head: true }).eq("business_id", l.business_id!).not("ext_ref", "is", null),
  ]);
  const last = (r.orders || []).map((o) => o.created).sort().pop() || null;
  await db.from("store_admin_links").update({ last_error: null, last_sync: new Date().toISOString(), orders_count: oc || 0, customers_count: cc || 0, ...(last ? { last_order_at: last } : {}) }).eq("id", l.id);
  return { ok: true, ...res, orders: oc || 0, customers: cc || 0 };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const url = new URL(req.url);
  const hook = url.searchParams.get("hook");
  let body: any = {};
  try { body = await req.json(); } catch { /* empty */ }

  // "Other" sites: the developer posts each order here
  if (hook) {
    if (!/^[a-f0-9]{36}$/.test(hook)) return json({ ok: false }, 404);
    const { data: l } = await db.from("store_admin_links").select("id,owner_id,business_id,platform,store_url,key1,key2,active").eq("hook_token", hook).maybeSingle();
    if (!l || !l.active || !l.business_id) return json({ ok: false }, 404);
    const o = body.order || body;
    const items = Array.isArray(o.items) ? o.items.slice(0, 50).map((i: any) => ({ name: s(i.name, 120), qty: num(i.qty ?? i.quantity ?? 1), price: num(i.price) })) : [];
    const ord: Ord = { ref: `other:${s(o.id ?? o.order_id ?? crypto.randomUUID(), 80)}`, created: new Date().toISOString(), name: s(o.name, 120), phone: s(o.phone, 40), email: s(o.email, 120), address: s(o.address),
      items, subtotal: num(o.subtotal ?? o.total), discount: num(o.discount), total: num(o.total), status: mapStatus(String(o.status || "pending")), paid: /paid/i.test(String(o.payment_status || "")), cod: !/paid/i.test(String(o.payment_status || "")), cust: o.phone ? `ph:${s(o.phone, 40)}` : "" };
    const r = await save(l as Link, [ord], "website");
    await db.from("store_admin_links").update({ last_sync: new Date().toISOString(), last_order_at: ord.created, last_error: null }).eq("id", l.id);
    return json({ ok: true, ...r });
  }

  if (body.action === "cron") {
    if (!(await fromOurTimer(req, db))) return refuse();
    const since = new Date(Date.now() - 14 * 60000).toISOString();
    const { data: ls } = await db.from("store_admin_links").select("id,owner_id,business_id,platform,store_url,key1,key2").eq("active", true).neq("platform", "other").or(`last_sync.is.null,last_sync.lt.${since}`).limit(40);
    let n = 0; for (const l of ls || []) { if (l.business_id) { await syncLink(l as Link); n++; } }
    return json({ ok: true, synced: n });
  }

  const auth = req.headers.get("Authorization") || "";
  const { data: u } = await db.auth.getUser(auth.replace(/^Bearer\s+/i, ""));
  const uid = u?.user?.id;
  if (!uid) return json({ ok: false, error: "আগে লগইন করুন" }, 401);

  if (body.action === "connect") {
    const platform = String(body.platform || "");
    if (!["woocommerce", "shopify", "wix", "other"].includes(platform)) return json({ ok: false, error: "প্ল্যাটফর্ম বাছুন" });
    const store_url = s(body.store_url, 200), key1 = s(body.key1, 400), key2 = s(body.key2, 400);
    if (platform !== "other" && (!key1 || (platform !== "shopify" && !key2) || (platform !== "wix" && !store_url))) return json({ ok: false, error: "সব ঘর পূরণ করুন" });
    const biz = await businessOf(uid, (host(store_url)?.hostname || "").replace(/^www\./, ""));
    if (!biz) return json({ ok: false, error: "ব্যবসার প্রোফাইল বানানো যায়নি" });
    const draft: Link = { id: "", owner_id: uid, business_id: biz, platform, store_url, key1, key2 };
    if (platform !== "other") { const t = await pull(draft); if (!t.ok) return json({ ok: false, error: t.error }); }
    await db.from("store_admin_links").delete().eq("owner_id", uid).eq("platform", platform);
    const { data: row, error } = await db.from("store_admin_links").insert({ owner_id: uid, business_id: biz, platform, store_url, key1: key1 || null, key2: key2 || null }).select("id,owner_id,business_id,platform,store_url,key1,key2").single();
    if (error || !row) return json({ ok: false, error: "সেভ হয়নি" });
    const r = platform === "other" ? { ok: true } : await syncLink(row as Link);
    return json({ ok: true, id: row.id, ...r });
  }

  if (body.action === "sync") {
    const { data: l } = await db.from("store_admin_links").select("id,owner_id,business_id,platform,store_url,key1,key2").eq("id", String(body.id || "")).eq("owner_id", uid).maybeSingle();
    if (!l) return json({ ok: false, error: "পাওয়া যায়নি" });
    if (l.platform === "other") return json({ ok: true, added: 0 });
    return json(await syncLink(l as Link));
  }
  return json({ ok: false, error: "unknown action" }, 400);
});
