// 🔒 Dec 13 2026 19:15 (owner MD YOUSUF KHAN OK, mockup meta-real-sales-exclude-mockup · ARIN's lane): REAL SALES → META.
// Every 10 minutes (cron real-sales-run): orders a shop CONFIRMED (confirmed / packed / shipped) or DELIVERED go to that
// shop's own Meta Pixel by the Conversions API as "ConfirmedPurchase" / "DeliveredPurchase" — once each. Fake, cancelled
// and returned orders never go. In Ads Manager the shop optimises for ConfirmedPurchase, so Meta learns from real buyers.
// Meta takes events at most 7 days old → only orders changed in the last 6 days. Phone goes only as a SHA-256 hash.
// The shop's token never leaves the server. Log: store_real_sales (owner / marketing staff read). Cron key only.
import { createClient } from "npm:@supabase/supabase-js@2";

const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { "Content-Type": "application/json" } });
async function sha(s: string): Promise<string> {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
const phone880 = (p: string) => {
  const d = String(p || "").replace(/[০-৯]/g, (c) => String("০১২৩৪৫৬৭৮৯".indexOf(c))).replace(/\D/g, "");
  return d.startsWith("880") ? d : d.startsWith("0") ? "88" + d : d ? "880" + d : "";
};

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ error: "POST only" }, 405);
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const ck = req.headers.get("x-cron-key") || "";
  const { data: k } = await db.from("cron_keys").select("value").eq("name", "jobs").maybeSingle();
  if (!ck || !k?.value || k.value !== ck) return json({ error: "Not allowed" }, 401);

  const { data: secs } = await db.from("store_tracking_secrets").select("store_id,meta_token").not("meta_token", "is", null);
  const out: Array<{ store: string; sent: number; failed: number }> = [];
  for (const s of (secs || []) as Array<{ store_id: string; meta_token: string }>) {
    if (!s.meta_token || s.meta_token.length < 20) continue;
    const { data: st } = await db.from("stores").select("id,pixels,suspended").eq("id", s.store_id).maybeSingle();
    const pixel = String((st?.pixels as Record<string, string> | null)?.fb || "").trim();
    if (!st || st.suspended || !/^\d{10,20}$/.test(pixel)) continue;
    const since = new Date(Date.now() - 6 * 86400000).toISOString();
    const { data: orders } = await db.from("store_orders").select("id,order_no,phone,total,status,updated_at,created_at")
      .eq("store_id", st.id).in("status", ["confirmed", "packed", "shipped", "delivered"]).gt("updated_at", since).order("updated_at").limit(200);
    if (!orders?.length) continue;
    const { data: done } = await db.from("store_real_sales").select("order_id,event").eq("store_id", st.id).eq("ok", true).in("order_id", orders.map((o) => o.id));
    const has = new Set((done || []).map((d) => `${d.order_id}|${d.event}`));
    const events: Array<{ o: typeof orders[number]; ev: string }> = [];
    for (const o of orders) {
      if (!has.has(`${o.id}|ConfirmedPurchase`)) events.push({ o, ev: "ConfirmedPurchase" });
      if (o.status === "delivered" && !has.has(`${o.id}|DeliveredPurchase`)) events.push({ o, ev: "DeliveredPurchase" });
    }
    if (!events.length) continue;
    const bd = await sha("bd");
    const data = await Promise.all(events.map(async ({ o, ev }) => {
      const ph = phone880(o.phone);
      const h = ph ? await sha(ph) : "";
      const t = Math.min(Math.floor(Date.now() / 1000), Math.floor(Date.parse(o.updated_at || o.created_at) / 1000));
      return {
        event_name: ev, event_time: t, event_id: `${ev === "ConfirmedPurchase" ? "confirm" : "deliver"}_${o.order_no}`, action_source: "system_generated",
        user_data: { ...(h ? { ph: [h], external_id: [h] } : {}), country: [bd] },
        custom_data: { currency: "BDT", value: Number(o.total) || 0, order_id: String(o.order_no) },
      };
    }));
    let ok = false, detail = "";
    try {
      const r = await fetch(`https://graph.facebook.com/v21.0/${encodeURIComponent(pixel)}/events?access_token=${encodeURIComponent(s.meta_token)}`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ data }), signal: AbortSignal.timeout(15000),
      });
      detail = (await r.text()).slice(0, 200);
      ok = r.ok;
    } catch (e) { detail = String((e as Error)?.message || e).slice(0, 200); }
    await db.from("store_real_sales").upsert(events.map(({ o, ev }) => ({ store_id: st.id, order_id: o.id, order_no: o.order_no, event: ev, ok, detail: ok ? null : detail })), { onConflict: "order_id,event" });
    out.push({ store: st.id, sent: ok ? events.length : 0, failed: ok ? 0 : events.length });
  }
  return json({ ok: true, shops: out });
});
