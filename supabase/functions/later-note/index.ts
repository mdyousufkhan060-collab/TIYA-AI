// 🔒 LOCKED (owner MD YOUSUF KHAN, Dec 9 2026 — ORDERS › LATER): a database trigger calls this ONLY when a customer's
// new message (website chat: rose_chat · Messenger: business_messages) has "later" words (পরে নেব, বেতন পেলে, ভেবে দেখি…).
// It reads that chat and notes the customer in store_later_buyers (../_shared/laterBuyer.ts). Works even when the shop's
// AI replies are off. It only reads a real message of the last 10 minutes by its id. Own function.
import { fromOurTimer, refuse } from "../_shared/jobGuard.ts"; // 🔒 Dec 24 2026: strangers cannot start this job
import { createClient } from "npm:@supabase/supabase-js@2";
import { noteLaterBuyer } from "../_shared/laterBuyer.ts";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const ok = (b: unknown) => new Response(JSON.stringify(b), { headers: { "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (!(await fromOurTimer(req, db))) return refuse();
  const b = await req.json().catch(() => ({}));
  const fresh = (iso: string) => Date.now() - new Date(iso).getTime() < 10 * 60000; // only a message from the last 10 minutes
  if (b.kind === "web") {
    const { data: m } = await db.from("rose_chat").select("store_id,visitor,body,created_at").eq("id", b.id).maybeSingle();
    if (!m?.store_id || !fresh(m.created_at)) return ok({ ok: false });
    const [{ data: st }, { data: pr }, { data: h }] = await Promise.all([
      db.from("stores").select("id,name").eq("id", m.store_id).maybeSingle(),
      db.from("store_products").select("name,price,options").eq("store_id", m.store_id).eq("active", true).limit(120),
      db.from("rose_chat").select("sender,body").eq("store_id", m.store_id).eq("visitor", m.visitor).lt("created_at", m.created_at).order("created_at", { ascending: false }).limit(10),
    ]);
    if (!st) return ok({ ok: false });
    await noteLaterBuyer(db, { storeId: st.id, shopName: st.name, source: "web", visitor: m.visitor, text: m.body, thread: (h || []).reverse().map((x: any) => `${x.sender === "customer" ? "CUSTOMER" : "SHOP"}: ${String(x.body).slice(0, 300)}`), prods: (pr || []).map((p: any) => ({ name: p.name, price: Number(p.price) || 0, options: p.options })) });
    return ok({ ok: true });
  }
  if (b.kind === "messenger") {
    const { data: m } = await db.from("business_messages").select("business_id,sender_id,page_id,customer_name,body,created_at").eq("id", b.id).maybeSingle();
    if (!m?.sender_id || !fresh(m.created_at)) return ok({ ok: false });
    const { data: biz } = await db.from("businesses").select("owner_id").eq("id", m.business_id).maybeSingle();
    const { data: st } = biz ? await db.from("stores").select("id,name").eq("owner_id", biz.owner_id).order("created_at").limit(1).maybeSingle() : { data: null };
    if (!st) return ok({ ok: false, message: "no shop" });
    const [{ data: pr }, { data: h }] = await Promise.all([
      db.from("store_products").select("name,price,options").eq("store_id", st.id).eq("active", true).limit(120),
      db.from("business_messages").select("direction,body").eq("business_id", m.business_id).eq("channel", "messenger").eq("sender_id", m.sender_id).lt("created_at", m.created_at).order("created_at", { ascending: false }).limit(10),
    ]);
    await noteLaterBuyer(db, { storeId: st.id, shopName: st.name, source: "messenger", psid: m.sender_id, pageId: m.page_id, customerName: m.customer_name, text: m.body, thread: (h || []).reverse().map((x: any) => `${x.direction === "in" ? "CUSTOMER" : "SHOP"}: ${String(x.body).slice(0, 300)}`), prods: (pr || []).map((p: any) => ({ name: p.name, price: Number(p.price) || 0, options: p.options })) });
    return ok({ ok: true });
  }
  return ok({ ok: false });
});
