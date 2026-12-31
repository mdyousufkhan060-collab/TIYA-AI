// Dec 30 2026 (owner 22:26 "ঠিক আছে ওকে তুমি এটা কমপ্লিট কর", 22:39 Ok on the sample): one Messenger message with four pictures of the matching
// sample shop side by side (front page, products, price and size, order) — Messenger's image_grid template.
// If Facebook refuses it, the older swipe cards go out instead, so a customer never gets less than before.
// Pictures: public/demo-shots/<key>-1..4.jpg (real screens of our own demo shops, no people). A new demo shop needs its four pictures and its key in SHOTS.
const SITE = "https://www.myrosebd.com";
export const SHOTS = ["foodbazaar", "fashionhub", "sotadari", "gadgetzone", "homenest", "medicare", "printpack", "glowbeauty", "thalabati", "electrohaat", "boighor", "cakehouse", "tour", "dapperclub", "bytebuild", "powertech"];
type Shop = { key: string; name: string; url: string; start: string };

export function gridMessage(d: Shop, allUrl: string, en = false) {
  if (!SHOTS.includes(d.key)) return null;
  const images = [1, 2, 3, 4].map((n) => ({ url: `${SITE}/demo-shots/${d.key}-${n}.jpg?v=2`, action: { type: "web_url", url: d.url } }));
  return { attachment: { type: "template", payload: { template_type: "image_grid", elements: [{
    title: `${d.name} · ${en ? "sample shop" : "নমুনা দোকান"}`.slice(0, 45),
    subtitle: (en ? "Your shop will look like this, and buyers will see it this way" : "আপনার দোকানও এরকম হবে, মানুষও এভাবেই দেখবে").slice(0, 80),
    images,
    buttons: [
      { type: "web_url", url: d.url, title: en ? "See the shop" : "দোকানটা দেখুন" },
      { type: "web_url", url: d.start, title: en ? "I want this" : "এটা চাই" },
      { type: "web_url", url: allUrl, title: en ? "All designs" : "সব ডিজাইন" },
    ],
  }] } } };
}

/** text first, then the pictures; refused → the swipe cards. ok = pictures or cards went out */
export async function sendShopPictures(graph: string, page: { page_id: string; token: string }, psid: string, o: { intro: string; grid: unknown; cards: unknown; taps?: unknown[] }, get: typeof fetch = fetch) {
  const post = (message: unknown) => get(`${graph}/${page.page_id}/messages?access_token=${encodeURIComponent(page.token)}`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ recipient: { id: psid }, messaging_type: "RESPONSE", message }), signal: AbortSignal.timeout(30000),
  }).catch(() => null);
  const tap = (m: unknown) => o.taps?.length ? { ...(m as Record<string, unknown>), quick_replies: o.taps } : m;
  await post({ text: o.intro });
  if (o.grid) {
    const r = await post(tap(o.grid));
    if (r?.ok) return { ok: true, how: "grid" };
    if (!r) return { ok: true, how: "grid?" }; // no answer in time: it may have gone out, never send it twice
    const e = await r.json().catch(() => null) as { error?: { code?: number; error_subcode?: number; message?: string } } | null;
    console.log("shop pictures refused", r.status, e?.error?.code, e?.error?.error_subcode, String(e?.error?.message || "").slice(0, 160));
  }
  const c = await post(tap(o.cards));
  return { ok: !!c?.ok, how: "cards" };
}
