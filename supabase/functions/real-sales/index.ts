// 🔒 Dec 13 2026 19:15 (owner MD YOUSUF KHAN OK, mockup meta-real-sales-exclude-mockup · ARIN's lane): REAL SALES → META.
// 🔒 Dec 30 2026 09:16 (owner: every shop, by itself, Google + Facebook + TikTok, and a cancelled order too). Every 10 minutes (cron real-sales-run), for EVERY shop
// that has put in a Pixel / Measurement ID with its token: CONFIRMED (confirmed / packed / shipped), DELIVERED, CANCELLED and RETURNED orders go to that shop's own
// Meta, TikTok and Google Analytics, once each per platform (_shared/adEvents.ts). In Ads Manager the shop optimises for ConfirmedPurchase and can leave out CancelledOrder.
// Cancelled / returned goes only for an order these platforms were told about when it was placed (store_tracking_log): an order written in by hand never was.
// Only orders changed in the last 6 days (Meta takes at most 7). Phone only as a SHA-256 hash. Tokens never leave the server. Log: store_real_sales
// (Meta events by their name as before; "tiktok:…" and "ga4:…" for the others). Runs in Singapore: TikTok refuses calls from India. Cron key only.
import { createClient } from "npm:@supabase/supabase-js@2";
import { newsOf, type Row, toGoogle, toMeta, toTikTok, type Told } from "../_shared/adEvents.ts";
import { fromOurTimer } from "../_shared/jobGuard.ts";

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
  if (!(await fromOurTimer(req, db))) return json({ error: "Not allowed" }, 401);
  const body = await req.json().catch(() => ({}));
  const bd = await sha("bd"), region = Deno.env.get("SB_REGION") || "";

  const { data: secs } = await db.from("store_tracking_secrets").select("store_id,meta_token,tiktok_token,ga4_secret");
  const out: unknown[] = [];
  for (const s of (secs || []) as Array<{ store_id: string; meta_token: string | null; tiktok_token: string | null; ga4_secret: string | null }>) {
    const { data: st } = await db.from("stores").select("id,pixels,suspended").eq("id", s.store_id).maybeSingle();
    const px = (st?.pixels || {}) as Record<string, string>;
    if (!st || st.suspended || String(px.server ?? "on") === "off") continue;
    const meta = /^\d{10,20}$/.test(String(px.fb || "").trim()) && String(s.meta_token || "").length >= 20, tt = Boolean(px.tiktok && s.tiktok_token), ga = Boolean(px.ga4 && s.ga4_secret);
    if (!meta && !tt && !ga) continue;

    // {"probe":true}: does each platform take the news? Test codes and Google's checking door: nothing is counted anywhere
    if (body.probe) {
      const x: Row = { order_no: 1, total: 100, items: [{ id: "test", name: "test", price: 100, q: 1 }], news: "CancelledOrder", at: Math.floor(Date.now() / 1000), phone: await sha("8801700000000"), marks: null };
      out.push({ store: st.id, region, meta: meta && await toMeta(px.fb.trim(), s.meta_token!, [x], bd, "TEST12345"), tiktok: tt && await toTikTok(px.tiktok, s.tiktok_token!, [x], "TEST12345"), ga4: ga && await toGoogle(px.ga4, s.ga4_secret!, x, true) });
      continue;
    }

    const since = new Date(Date.now() - 6 * 86400000).toISOString();
    const { data: orders } = await db.from("store_orders").select("id,order_no,phone,total,items,status,updated_at,created_at")
      .eq("store_id", st.id).in("status", ["confirmed", "packed", "shipped", "delivered", "cancelled", "returned"]).gt("updated_at", since).order("updated_at").limit(200);
    if (!orders?.length) continue;
    const nos = orders.map((o) => o.order_no);
    const [{ data: done }, { data: placed }, { data: marks }] = await Promise.all([
      db.from("store_real_sales").select("order_id,event").eq("store_id", st.id).eq("ok", true).in("order_id", orders.map((o) => o.id)),
      db.from("store_tracking_log").select("order_no").eq("store_id", st.id).in("order_no", nos),
      db.from("store_order_marks").select("order_no,cid,fbp,fbc,ttp,ttclid").eq("store_id", st.id).in("order_no", nos),
    ]);
    const has = new Set((done || []).map((d) => `${d.order_id}|${d.event}`)), told = new Set((placed || []).map((p) => Number(p.order_no)));
    const all: Array<{ oid: string; x: Row }> = [];
    for (const o of orders) for (const news of newsOf(o.status)) {
      if ((news === "CancelledOrder" || news === "ReturnedOrder") && !told.has(Number(o.order_no))) continue;
      const ph = phone880(o.phone);
      all.push({ oid: o.id, x: { order_no: Number(o.order_no), total: Number(o.total) || 0, items: o.items, news, at: Math.min(Math.floor(Date.now() / 1000), Math.floor(Date.parse(o.updated_at || o.created_at) / 1000)), phone: ph ? await sha(ph) : "", marks: (marks || []).find((m) => Number(m.order_no) === Number(o.order_no)) || null } });
    }
    const note = (l: typeof all, pre: string, r: Told) => db.from("store_real_sales").upsert(l.map(({ oid, x }) => ({ store_id: st.id, order_id: oid, order_no: x.order_no, event: pre + x.news, ok: r.ok, detail: r.ok ? null : r.detail.slice(0, 200) })), { onConflict: "order_id,event" });
    const left = (pre: string) => all.filter(({ oid, x }) => !has.has(`${oid}|${pre}${x.news}`));
    const sum: Record<string, string> = {};
    await Promise.all([
      (async () => { const l = meta ? left("") : []; if (!l.length) return; const r = await toMeta(px.fb.trim(), s.meta_token!, l.map((y) => y.x), bd, px.fb_test || ""); await note(l, "", r); sum.meta = `${l.length} ${r.ok ? "ok" : "failed"}`; })(),
      (async () => { const l = tt ? left("tiktok:") : []; if (!l.length) return; const r = await toTikTok(px.tiktok, s.tiktok_token!, l.map((y) => y.x), px.tt_test || ""); await note(l, "tiktok:", r); sum.tiktok = `${l.length} ${r.ok ? "ok" : "failed"}`; })(),
      (async () => { const l = ga ? left("ga4:") : []; for (const y of l) await note([y], "ga4:", await toGoogle(px.ga4, s.ga4_secret!, y.x)); if (l.length) sum.ga4 = String(l.length); })(),
    ]);
    if (Object.keys(sum).length) out.push({ store: st.id, ...sum });
  }
  // the browser marks of an order are not kept longer than 30 days
  await db.from("store_order_marks").update({ cid: null, fbp: null, fbc: null, ttp: null, ttclid: null }).lt("created_at", new Date(Date.now() - 30 * 86400000).toISOString()).or("cid.not.is.null,fbp.not.is.null,fbc.not.is.null,ttp.not.is.null,ttclid.not.is.null");
  return json({ ok: true, region, shops: out });
});
