// 🔒 Dec 30 2026 20:05 (owner: "হ্যাঁ এটা করতে হবে … প্রত্যেকটা কাজ আমাদের টিম করতে পারে"): AN AD THAT BRINGS ORDERS ON THE SHOP'S OWN WEBSITE. Which shop, which Pixel and what Meta should look for, taken only
// from what Meta itself shows in this ad account and the shop's own setting. Reads only; fb-ad-create builds it PAUSED after a yes, as every other ad. Own file.
// Meta learns from what it often sees: with fewer than 10 orders in 28 days it is told to look for people who begin an order, or put something in the cart; that is said openly in the notes.
// deno-lint-ignore-file no-explicit-any
const G = "https://graph.facebook.com/v25.0";
const get = async (T: string, path: string, params: Record<string, string>) => { const r = await fetch(`${G}/${path}?${new URLSearchParams(params)}`, { headers: { Authorization: `Bearer ${T}` }, signal: AbortSignal.timeout(20000) }).catch(() => null), d = r ? await r.json().catch(() => null) : null; return { ok: Boolean(r?.ok && d && !d.error), d }; };
const bn = (n: number) => String(Math.round(n)).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[+d]);
export type Orders = { shop: string; pixel: string; event: string; link: string; notes: string[] };
export function pickEvent(got: Record<string, number>): { event: string; note: string } {
  const o = got.Purchase || 0, c = got.InitiateCheckout || 0, a = got.AddToCart || 0;
  if (o >= 10) return { event: "PURCHASE", note: "Meta এমন মানুষ খুঁজবে যারা অর্ডার করতে পারে।" };
  const why = `২৮ দিনে Meta মাত্র ${bn(o)}টা অর্ডার দেখেছে, তা দিয়ে শেখা যায় না।`;
  if (c >= 10) return { event: "INITIATED_CHECKOUT", note: `${why} তাই শুরুতে এমন মানুষ খুঁজবে যারা অর্ডার ফর্ম পর্যন্ত যায়। অর্ডার বাড়লে লক্ষ্য বদলাব।` };
  return { event: "ADD_TO_CART", note: `${why} তাই শুরুতে এমন মানুষ খুঁজবে যারা পণ্য কার্টে দেয়।${a < 10 ? " কার্টও কম, তাই প্রথম কদিন দাম বেশি পড়তে পারে।" : ""} অর্ডার বাড়লে লক্ষ্য বদলাব।` };
}
export async function ordersGoal(db: any, uid: string, email: string, T: string, act: string, shopWords = ""): Promise<Orders | { problem: string }> {
  const px = await get(T, `${act}/adspixels`, { fields: "id,name,is_unavailable", limit: "50" });
  const ids = (px.d?.data || []).filter((p: any) => !p.is_unavailable).map((p: any) => String(p.id)).filter((x: string) => /^\d{6,25}$/.test(x));
  if (!px.ok || !ids.length) return { problem: "এই অ্যাড অ্যাকাউন্টে কোনো Pixel নেই, তাই ওয়েবসাইটে অর্ডার আনার অ্যাড বানানো যায় না। আগে Pixel বসাতে হবে। ROSE-কে বলুন: “Meta ঠিকমতো তথ্য পাচ্ছে?”" };
  const [{ data: all }, { data: staff }, { data: adm }] = await Promise.all([db.from("stores").select("id,name,slug,custom_domain,domain_ready,owner_id,published,pixels->>fb").in("pixels->>fb", ids).limit(10), db.from("store_staff").select("store_id").eq("email", email || "-").eq("role", "full").eq("suspended", false), db.from("admins").select("email").eq("email", email || "-").maybeSingle()]);
  const full = new Set((staff || []).map((x: any) => x.store_id)), mine = (all || []).filter((s: any) => s.published && (adm || s.owner_id === uid || full.has(s.id)));
  const w = shopWords.toLowerCase().trim(), s = (w && mine.find((x: any) => String(x.name).toLowerCase().includes(w) || w.includes(String(x.name).toLowerCase()))) || (mine.length === 1 ? mine[0] : null);
  if (!s) return { problem: mine.length ? `কোন দোকানের জন্য? ${mine.map((x: any) => x.name).join(", ")}` : "এই অ্যাড অ্যাকাউন্টের Pixel আপনার কোনো চালু দোকানে বসানো নেই। দোকানের admin › TRACKING & PIXELS-এ Pixel ID বসান।" };
  const pixel = String(s.fb), got: Record<string, number> = {}, r = await get(T, `${pixel}/stats`, { aggregation: "event", start_time: String(Math.floor(Date.now() / 1000) - 28 * 86400) });
  for (const h of r.d?.data || []) for (const e of h.data || []) got[e.value] = (got[e.value] || 0) + Number(e.count || 0);
  if (r.ok && !got.PageView && !got.ViewContent) return { problem: "Meta ২৮ দিনে এই দোকান থেকে কোনো খবরই পায়নি, তাই এই অ্যাড চালালে টাকা নষ্ট হবে। আগে ROSE-কে বলুন: “Meta ঠিকমতো তথ্য পাচ্ছে?”" };
  const e = pickEvent(got);
  return { shop: String(s.name), pixel, event: e.event, link: s.custom_domain && s.domain_ready ? `https://${s.custom_domain}` : `https://www.myrosebd.com/shop/${s.slug}`, notes: [e.note] };
}
/** the ad set's and the ad's own parts for this goal */
export const ordersSet = (P: any) => ({ optimization_goal: "OFFSITE_CONVERSIONS", destination_type: "WEBSITE", promoted_object: JSON.stringify({ pixel_id: String(P.orders.pixel), custom_event_type: String(P.orders.event) }) });
export const ordersButton = (P: any) => JSON.stringify({ type: "SHOP_NOW", value: { link: `${P.orders.link}${P.orders.link.includes("?") ? "&" : "?"}utm_source=facebook&utm_medium=paid&utm_campaign=rose_order_ad` } });
