// 🔒 Dec 30 2026 09:16 (owner: "ক্যান্সেল করলে অটোমেটিক গুগল ফেসবুক টিকটকে যাবে … সবাই ক্ষেত্রে"): what an order's later news looks like for each platform. Own file; real-sales uses it.
// Facebook and TikTok have no "take back" (their lists hold no refund event), so a cancelled / returned order goes as its own custom event: it can be counted and those
// people left out of the ads. Google Analytics has a real one: "refund" with the same transaction_id as the sale takes the money out of the report.
// Phone only as a SHA-256 hash. Tokens never leave the server.
// deno-lint-ignore-file no-explicit-any
export type News = "ConfirmedPurchase" | "DeliveredPurchase" | "CancelledOrder" | "ReturnedOrder";
export type Told = { ok: boolean; detail: string };
export type Row = { order_no: number; total: number; items: any; news: News; at: number; phone: string; marks: any }; // phone = hash, at = seconds

/** which news belong to this state of an order */
export const newsOf = (status: string): News[] => status === "delivered" ? ["ConfirmedPurchase", "DeliveredPurchase"] : ["confirmed", "packed", "shipped"].includes(status) ? ["ConfirmedPurchase"] : status === "cancelled" ? ["CancelledOrder"] : status === "returned" ? ["ReturnedOrder"] : [];
const SHORT: Record<News, string> = { ConfirmedPurchase: "confirm", DeliveredPurchase: "deliver", CancelledOrder: "cancel", ReturnedOrder: "return" };
const GA: Record<News, string> = { ConfirmedPurchase: "order_confirmed", DeliveredPurchase: "order_delivered", CancelledOrder: "refund", ReturnedOrder: "refund" };
const goods = (r: Row) => (Array.isArray(r.items) ? r.items : []).slice(0, 30) as Array<{ id?: string; name?: string; price?: number; q?: number }>;
const id = (r: Row) => `${SHORT[r.news]}_${r.order_no}`;
async function send(url: string, headers: Record<string, string>, body: unknown): Promise<{ ok: boolean; t: string }> {
  try { const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", ...headers }, body: JSON.stringify(body), signal: AbortSignal.timeout(15000) }); return { ok: r.ok, t: (await r.text()).slice(0, 600) }; } catch (e) { return { ok: false, t: String((e as Error)?.message || e).slice(0, 200) }; }
}

export async function toMeta(pixel: string, token: string, rows: Row[], country: string, test = ""): Promise<Told> {
  const r = await send(`https://graph.facebook.com/v21.0/${encodeURIComponent(pixel)}/events?access_token=${encodeURIComponent(token)}`, {}, {
    data: rows.map((x) => ({
      event_name: x.news, event_time: x.at, event_id: id(x), action_source: "system_generated",
      user_data: { ...(x.phone ? { ph: [x.phone], external_id: [x.phone] } : {}), country: [country], ...(x.marks?.fbp ? { fbp: x.marks.fbp } : {}), ...(x.marks?.fbc ? { fbc: x.marks.fbc } : {}) },
      custom_data: { currency: "BDT", value: x.total, order_id: String(x.order_no), content_type: "product", content_ids: goods(x).map((g) => String(g.id || "")).filter(Boolean) },
    })), ...(test ? { test_event_code: test } : {}),
  });
  return { ok: r.ok, detail: r.t };
}

export async function toTikTok(pixel: string, token: string, rows: Row[], test = ""): Promise<Told> {
  const r = await send("https://business-api.tiktok.com/open_api/v1.3/event/track/", { "Access-Token": token }, {
    event_source: "web", event_source_id: pixel, ...(test ? { test_event_code: test } : {}),
    data: rows.map((x) => ({
      event: x.news, event_time: x.at, event_id: id(x),
      user: { ...(x.phone ? { phone: x.phone, external_id: x.phone } : {}), ...(x.marks?.ttp ? { ttp: x.marks.ttp } : {}), ...(x.marks?.ttclid ? { ttclid: x.marks.ttclid } : {}) },
      properties: { currency: "BDT", value: x.total, order_id: String(x.order_no), content_type: "product", contents: goods(x).map((g) => ({ content_id: String(g.id || ""), content_name: String(g.name || "").slice(0, 100), quantity: Number(g.q) || 1, price: Number(g.price) || 0 })) },
    })),
  });
  let ok = r.ok; try { ok = ok && JSON.parse(r.t)?.code === 0; } catch { ok = ok && /"code":\s*0\b/.test(r.t); }
  return { ok, detail: r.t };
}

/** debug = Google's own checking door: says what is wrong, nothing is counted */
export async function toGoogle(ga4: string, secret: string, x: Row, debug = false): Promise<Told> {
  const r = await send(`https://www.google-analytics.com/${debug ? "debug/" : ""}mp/collect?measurement_id=${encodeURIComponent(ga4)}&api_secret=${encodeURIComponent(secret)}`, {}, {
    client_id: x.marks?.cid || `${x.order_no}.${x.at}`,
    events: [{ name: GA[x.news], params: { transaction_id: String(x.order_no), currency: "BDT", value: x.total, ...(GA[x.news] === "refund" ? { reason: x.news === "ReturnedOrder" ? "returned" : "cancelled" } : {}), items: goods(x).map((g) => ({ item_id: String(g.id || ""), item_name: String(g.name || "").slice(0, 100), price: Number(g.price) || 0, quantity: Number(g.q) || 1 })) } }],
  });
  return { ok: r.ok, detail: r.t };
}
