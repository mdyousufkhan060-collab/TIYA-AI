// 🔒 LOCKED (owner MD YOUSUF KHAN OK, Dec 4 2026 12:36, tracking_demo): SERVER-SIDE TRACKING for every shop.
// The shop page calls action "purchase" right after an order is placed (with the browser's fbp / fbc / ttp / ttclid / GA
// client id). This server checks the order is real and new, then sends the SAME order to:
//   Meta Conversions API (Purchase), TikTok Events API (CompletePayment), Google Analytics 4 Measurement Protocol (purchase)
// — only for the platforms that shop has set; the event id "order_<no>" matches the browser Pixel, so nothing counts twice.
// The phone is sent only as a SHA-256 hash. Tokens never leave the server. Every send is written to store_tracking_log.
// action "verify" (shop owner): checks the Meta token against the Pixel and saves meta_ok.
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

async function sha(s: string): Promise<string> {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
/** 01711… / +8801711… → 8801711… (Meta and TikTok want country code, digits only) */
function phoneE164(p: string): string {
  const d = String(p || "").replace(/\D/g, "");
  if (!d) return "";
  if (d.startsWith("880")) return d;
  if (d.startsWith("0")) return "88" + d;
  return d;
}
const str = (v: unknown, n = 300) => String(v ?? "").slice(0, n);

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const db = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "");
    const body = await req.json().catch(() => ({}));
    const action = str(body?.action, 20);

    if (action === "verify") {
      const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
      const { data: u } = await db.auth.getUser(token);
      const storeId = str(body?.store_id, 60);
      if (!u?.user || !storeId) return json({ ok: false }, 401);
      const { data: st } = await db.from("stores").select("owner_id,pixels").eq("id", storeId).maybeSingle();
      const { data: adm } = await db.from("admins").select("email").eq("email", String(u.user.email || "").toLowerCase()).maybeSingle();
      if (!st || (st.owner_id !== u.user.id && !adm)) return json({ ok: false }, 403);
      const { data: sec } = await db.from("store_tracking_secrets").select("meta_token").eq("store_id", storeId).maybeSingle();
      const pixel = String((st.pixels as Record<string, string> | null)?.fb || "");
      let metaOk: boolean | null = null;
      if (pixel && sec?.meta_token) {
        const r = await fetch(`https://graph.facebook.com/v21.0/${encodeURIComponent(pixel)}?fields=id,name&access_token=${encodeURIComponent(sec.meta_token)}`, { signal: AbortSignal.timeout(8000) }).catch(() => null);
        const d = r ? await r.json().catch(() => null) : null;
        metaOk = Boolean(r?.ok && d?.id);
        await db.from("store_tracking_secrets").update({ meta_ok: metaOk, meta_checked_at: new Date().toISOString() }).eq("store_id", storeId);
      }
      return json({ ok: true, meta_ok: metaOk });
    }

    if (action !== "purchase") return json({ ok: false, reason: "unknown" }, 400);
    const slug = str(body?.slug, 80);
    const no = Math.round(Number(body?.order_no) || 0);
    if (!slug || !no) return json({ ok: false, reason: "missing" }, 400);
    const { data: st } = await db.from("stores").select("id,pixels,custom_domain,slug").eq("slug", slug).maybeSingle();
    if (!st) return json({ ok: false, reason: "no_store" }, 404);
    const px = (st.pixels || {}) as Record<string, string>;
    if (String(px.server ?? "on") === "off") return json({ ok: true, skipped: "server_off" });
    const { data: o } = await db.from("store_orders").select("order_no,total,phone,items,created_at,customer_name").eq("store_id", st.id).eq("order_no", no).maybeSingle();
    if (!o) return json({ ok: false, reason: "no_order" }, 404);
    if (Date.now() - new Date(o.created_at).getTime() > 2 * 3600 * 1000) return json({ ok: false, reason: "old" }, 400);
    const { count } = await db.from("store_tracking_log").select("id", { count: "exact", head: true }).eq("store_id", st.id).eq("order_no", no).eq("ok", true);
    if ((count || 0) > 0) return json({ ok: true, skipped: "already_sent" });
    const { data: sec } = await db.from("store_tracking_secrets").select("meta_token,tiktok_token,ga4_secret").eq("store_id", st.id).maybeSingle();

    // 🔒 Dec 30 2026 09:16: kept (server only, 30 days) so that confirmed / delivered / cancelled reach the same visitor later (real-sales)
    await db.from("store_order_marks").upsert({ store_id: st.id, order_no: no, cid: str(body?.cid, 100) || null, fbp: str(body?.fbp, 200) || null, fbc: str(body?.fbc, 300) || null, ttp: str(body?.ttp, 200) || null, ttclid: str(body?.ttclid, 300) || null }, { onConflict: "store_id,order_no" }).then(() => {}, () => {});
    const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim();
    const ua = str(body?.ua || req.headers.get("user-agent"), 400);
    const url = str(body?.url, 500);
    const value = Number(o.total) || 0;
    const items = (Array.isArray(o.items) ? o.items : []) as Array<{ id?: string; name?: string; price?: number; q?: number }>;
    const ph = phoneE164(o.phone);
    const phHash = ph ? await sha(ph) : "";
    const eventId = `order_${no}`;
    const now = Math.floor(Date.now() / 1000);
    const log: Array<{ platform: string; event: string; ok: boolean; detail: string }> = [];

    const jobs: Promise<void>[] = [];
    if (px.fb && sec?.meta_token) jobs.push((async () => {
      const r = await fetch(`https://graph.facebook.com/v21.0/${encodeURIComponent(px.fb)}/events?access_token=${encodeURIComponent(sec.meta_token)}`, {
        method: "POST", headers: { "Content-Type": "application/json" }, signal: AbortSignal.timeout(10000),
        body: JSON.stringify({
          data: [{
            event_name: "Purchase", event_time: now, event_id: eventId, action_source: "website", event_source_url: url || undefined,
            user_data: { ph: phHash ? [phHash] : undefined, external_id: phHash ? [phHash] : undefined, client_ip_address: ip || undefined, client_user_agent: ua || undefined, fbp: str(body?.fbp, 200) || undefined, fbc: str(body?.fbc, 300) || undefined },
            custom_data: { currency: "BDT", value, order_id: String(no), content_type: "product", content_ids: items.map((i) => String(i.id || "")), contents: items.map((i) => ({ id: String(i.id || ""), quantity: Number(i.q) || 1, item_price: Number(i.price) || 0 })) },
          }],
          ...(px.fb_test ? { test_event_code: px.fb_test } : {}),
        }),
      }).catch((e) => ({ ok: false, status: 0, text: async () => String(e) }) as unknown as Response);
      const t = await r.text().catch(() => "");
      log.push({ platform: "meta", event: "Purchase", ok: r.ok, detail: t.slice(0, 200) });
    })());
    if (px.tiktok && sec?.tiktok_token) jobs.push((async () => {
      const r = await fetch("https://business-api.tiktok.com/open_api/v1.3/event/track/", {
        method: "POST", headers: { "Content-Type": "application/json", "Access-Token": sec.tiktok_token }, signal: AbortSignal.timeout(10000),
        body: JSON.stringify({
          event_source: "web", event_source_id: px.tiktok, ...(px.tt_test ? { test_event_code: px.tt_test } : {}),
          data: [{
            event: "CompletePayment", event_time: now, event_id: eventId,
            user: { phone: phHash || undefined, external_id: phHash || undefined, ttp: str(body?.ttp, 200) || undefined, ttclid: str(body?.ttclid, 300) || undefined, ip: ip || undefined, user_agent: ua || undefined },
            page: { url: url || undefined },
            properties: { currency: "BDT", value, order_id: String(no), content_type: "product", contents: items.map((i) => ({ content_id: String(i.id || ""), content_name: str(i.name, 100), quantity: Number(i.q) || 1, price: Number(i.price) || 0 })) },
          }],
        }),
      }).catch((e) => ({ ok: false, status: 0, text: async () => String(e) }) as unknown as Response);
      const t = await r.text().catch(() => "");
      let ok = r.ok;
      try { ok = ok && JSON.parse(t)?.code === 0; } catch { /* keep http status */ }
      log.push({ platform: "tiktok", event: "CompletePayment", ok, detail: t.slice(0, 200) });
    })());
    if (px.ga4 && sec?.ga4_secret) jobs.push((async () => {
      const cid = str(body?.cid, 100) || `${Math.floor(Math.random() * 1e9)}.${now}`;
      const r = await fetch(`https://www.google-analytics.com/mp/collect?measurement_id=${encodeURIComponent(px.ga4)}&api_secret=${encodeURIComponent(sec.ga4_secret)}`, {
        method: "POST", signal: AbortSignal.timeout(10000),
        body: JSON.stringify({
          client_id: cid,
          events: [{ name: "purchase", params: { transaction_id: String(no), currency: "BDT", value, items: items.map((i) => ({ item_id: String(i.id || ""), item_name: str(i.name, 100), price: Number(i.price) || 0, quantity: Number(i.q) || 1 })) } }],
        }),
      }).catch(() => null);
      log.push({ platform: "ga4", event: "purchase", ok: Boolean(r && r.status < 300), detail: r ? String(r.status) : "network" });
    })());
    await Promise.all(jobs);
    if (log.length) await db.from("store_tracking_log").insert(log.map((l) => ({ store_id: st.id, order_no: no, ...l })));
    return json({ ok: true, sent: log.map((l) => `${l.platform}:${l.ok ? "ok" : "fail"}`) });
  } catch (e) {
    return json({ ok: false, reason: "server_error", detail: String((e as Error)?.message || e).slice(0, 200) }, 500);
  }
});
