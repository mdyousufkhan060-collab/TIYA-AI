// 🔒 WA SHOP (owner MD YOUSUF KHAN, Dec 10 2026 08:25: "WhatsApp-এ চ্যাট করলে পুরো প্রোডাক্টের লিস্ট চলে আসে, কোনটা অর্ডার
// দিয়েছে"). READY BUT NOT LIVE: it works only after Meta Business verification + a WhatsApp Cloud API number, and after
// the owner himself sets the secrets WA_TOKEN, WA_PHONE_ID (already used by customer-voice) and the store's catalog id.
// Never deployed or switched on without his YES. Own file. LOCKED.
//
// actions (POST, signed-in store owner or ROSE staff):
//   sync      { store_id }                     → every active product goes into the store's Meta catalog (price in BDT,
//                                                 stock → in stock / out of stock, first image, shop link). Batch API.
//   products  { store_id, phone, query? }      → WhatsApp picture cards (up to 10, Dec 17 2026: carousel, waCards.ts)
//                                                 with the products that match what the customer asked ("শাড়ি দেখাও").
//   order     (called by fb-webhook for a WhatsApp "order" message) → saved in wa_orders as WAITING; the shop owner
//                                                 confirms it in the admin (ROSE never confirms an order alone).
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";
import { waProductCards } from "../_shared/waCards.ts"; // 🔒 Dec 17 2026

const G = "https://graph.facebook.com/v25.0";
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, content-type, apikey", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "content-type": "application/json" } });
const db = () => createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

type P = { id: string; name: string; description: string | null; short_description: string | null; price: number; old_price: number | null; stock: number | null; images: string[] | null; active: boolean; category_id: string | null };

async function ownerOf(req: Request, storeId: string) {
  const auth = req.headers.get("authorization") || "";
  const u = await createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: auth } } }).auth.getUser();
  const uid = u.data.user?.id;
  if (!uid) return null;
  const { data: s } = await db().from("stores").select("id, owner_id, slug, name, custom_domain, domain_ready, wa_catalog_id").eq("id", storeId).maybeSingle();
  return s && s.owner_id === uid ? s : null;
}

function shopUrl(s: { slug: string; custom_domain?: string | null; domain_ready?: boolean | null }, pid: string) {
  const host = s.custom_domain && s.domain_ready ? s.custom_domain : `${s.slug}.myrosebd.com`;
  return `https://${host}/#p/${pid}`;
}

async function sync(s: Record<string, any>, token: string) {
  if (!s.wa_catalog_id) return { ok: false, message: "এই দোকানের Meta catalog id এখনো বসানো হয়নি।" };
  const { data: prods } = await db().from("store_products").select("id,name,description,short_description,price,old_price,stock,images,active,category_id").eq("store_id", s.id).limit(1000);
  const items = ((prods || []) as P[]).filter((p) => p.images?.[0]).map((p) => ({
    method: "UPDATE", retailer_id: p.id,
    data: {
      name: p.name.slice(0, 150), description: (p.short_description || p.description || p.name).slice(0, 5000),
      price: Math.round(Number(p.old_price && p.old_price > p.price ? p.old_price : p.price) * 100), currency: "BDT",
      ...(p.old_price && p.old_price > p.price ? { sale_price: Math.round(Number(p.price) * 100) } : {}),
      availability: p.active && (p.stock ?? 1) > 0 ? "in stock" : "out of stock", condition: "new",
      image_url: p.images![0], url: shopUrl(s as any, p.id), brand: String(s.name).slice(0, 100),
    },
  }));
  let sent = 0;
  for (let i = 0; i < items.length; i += 500) {
    const r = await fetch(`${G}/${s.wa_catalog_id}/items_batch`, {
      method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
      body: JSON.stringify({ item_type: "PRODUCT_ITEM", requests: items.slice(i, i + 500) }), signal: AbortSignal.timeout(60000),
    });
    if (!r.ok) return { ok: false, message: `Meta catalog: ${(await r.text()).slice(0, 200)}`, sent };
    sent += items.slice(i, i + 500).length;
  }
  return { ok: true, sent, skipped: (prods?.length || 0) - items.length, message: `${sent}টা প্রোডাক্ট WhatsApp ক্যাটালগে গেছে।` };
}

// 🔒 Dec 17 2026 (owner: "হোয়াটসঅ্যাপে … মেসেঞ্জারে যেরকম দেখতে পারে ওরকম"): picture cards (interactive media carousel,
// _shared/waCards.ts) instead of the "+ / View items" catalog list — no Meta catalog needed for this any more.
async function products(s: Record<string, any>, token: string, phoneId: string, to: string, query: string) {
  const msg = await waProductCards(db(), s, to, query);
  if (!msg) return { ok: false, message: "মিলে যাওয়া প্রোডাক্ট পাইনি।" };
  const r = await fetch(`${G}/${phoneId}/messages`, {
    method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
    body: JSON.stringify(msg), signal: AbortSignal.timeout(30000),
  });
  return r.ok ? { ok: true, count: msg.interactive.action.cards.length } : { ok: false, message: (await r.text()).slice(0, 200) };
}

/** a WhatsApp "order" message (cart sent by the customer) → wa_orders, WAITING for the shop owner */
export async function saveOrder(storeId: string, from: string, order: { catalog_id: string; product_items: { product_retailer_id: string; quantity: number; item_price: number; currency: string }[]; text?: string }) {
  const items = (order.product_items || []).slice(0, 50).map((i) => ({ product_id: i.product_retailer_id, qty: Number(i.quantity) || 1, price: Number(i.item_price) || 0 }));
  await db().from("wa_orders").insert({ store_id: storeId, customer_phone: from.slice(0, 20), items, note: String(order.text || "").slice(0, 500), status: "waiting" });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const token = Deno.env.get("WA_TOKEN"), phoneId = Deno.env.get("WA_PHONE_ID");
  if (!token || !phoneId) return json({ ok: false, message: "WhatsApp এখনো চালু হয়নি (Meta অনুমোদনের পর WA_TOKEN ও WA_PHONE_ID বসাতে হবে)।" }, 503);
  let b: any; try { b = await req.json(); } catch { return json({ ok: false, message: "bad json" }, 400); }
  const s = await ownerOf(req, String(b?.store_id || ""));
  if (!s) return json({ ok: false, message: "এই দোকানের মালিক না।" }, 403);
  if (b.action === "sync") return json(await sync(s, token));
  if (b.action === "products") {
    const to = String(b.phone || "").replace(/\D/g, "");
    if (!/^8801\d{9}$/.test(to)) return json({ ok: false, message: "ফোন নম্বর 8801XXXXXXXXX আকারে দিন।" }, 400);
    return json(await products(s, token, phoneId, to, String(b.query || "").slice(0, 60)));
  }
  return json({ ok: false, message: "action = sync | products" }, 400);
});
