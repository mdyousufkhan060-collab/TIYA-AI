// 🔒 Dec 30 2026 19:51 (owner). READS, for signalRules.ts, what the shop had and what Meta got (used by ads-care; the free Supabase plan holds no more functions).
//  · Meta is asked with the person's own connected Facebook. A shop without CONNECT ADS (before Meta's permission for others) is judged by what our server knows: is all set up, and what Meta answered to
//    the last orders sent; its own token is tried too, but most such tokens may only send. No token leaves the server.
//  · only shops he owns, runs as FULL, or our admin; the timer tells a shop's owner once per trouble, again after 7 days. Nothing is changed by the timer.
//  · two small things can be done after his yes to the exact question (ask → do, once, within 15 minutes): Server-side tracking ON, and his account's only Pixel into a shop that has none.
import { domainCode, domainShop } from "./domainCode.ts";
import { type Signal, signalLine, signalTroubles, type Trouble } from "./signalRules.ts";
// deno-lint-ignore-file no-explicit-any
const G = "https://graph.facebook.com/v25.0";
const get = async (T: string, path: string, params: Record<string, string>) => {
  const r = await fetch(`${G}/${path}?${new URLSearchParams(params)}`, { headers: { Authorization: `Bearer ${T}` }, signal: AbortSignal.timeout(20000) }).catch(() => null);
  const d = r ? await r.json().catch(() => null) : null;
  return { ok: Boolean(r?.ok && d && !d.error), d, code: Number(d?.error?.code || 0) };
};
const PX = /^\d{6,25}$/;
export type Shop = { store_id: string; shop: string; line: string; troubles: Trouble[] };

async function accountPixels(f: any): Promise<Array<{ id: string; name: string }> | null> {
  if (!f?.user_token) return null;
  const out: Array<{ id: string; name: string }> = []; let read = false;
  for (const A of ((f.ad_accounts || []) as any[]).filter((a) => Number(a.status) === 1).slice(0, 8)) { const r = await get(f.user_token, `${A.id}/adspixels`, { fields: "id,name", limit: "50" }); if (r.ok) { read = true; for (const p of r.d.data || []) if (!out.some((o) => o.id === String(p.id))) out.push({ id: String(p.id), name: String(p.name || p.id) }); } }
  return read ? out : null;
}
async function oneShop(db: any, s: any, f: any, mine: Array<{ id: string; name: string }> | null): Promise<Shop> {
  const now = Date.now(), week = new Date(now - 7 * 864e5).toISOString(), px = (s.pixels || {}) as Record<string, string>, pixel = PX.test(String(px.fb || "")) ? String(px.fb) : "";
  const { data: sec } = await db.from("store_tracking_secrets").select("meta_token").eq("store_id", s.id).maybeSingle();
  const [{ data: v }, { count: orders }, { data: log }, { data: ls }] = await Promise.all([
    db.from("store_visits").select("ev,created_at").eq("store_id", s.id).gte("created_at", week).order("created_at", { ascending: false }).limit(5000), db.from("store_orders").select("id", { count: "exact", head: true }).eq("store_id", s.id).gte("created_at", week),
    db.from("store_tracking_log").select("platform,ok,detail").eq("store_id", s.id).gte("created_at", new Date(now - 14 * 864e5).toISOString()).order("created_at", { ascending: false }).limit(40), db.from("ad_lists").select("problem,account_id").eq("store_id", s.id).not("problem", "is", null).limit(5)]);
  let tokenOk: boolean | null = null, info: any = null; const T = (mine?.some((p) => p.id === pixel) && f?.user_token) || "";
  if (pixel && sec?.meta_token) { const r = await get(sec.meta_token, pixel, { fields: "id,name,last_fired_time,is_unavailable" }); tokenOk = r.ok ? true : r.code === 190 ? false : null; /* a Conversions API token may send but not read ("Missing Permission"): that is no fault (IYABD, Dec 30) */ if (r.ok || r.code) await db.from("store_tracking_secrets").update({ meta_ok: tokenOk, meta_checked_at: new Date().toISOString() }).eq("store_id", s.id); if (r.ok) info = r.d; }
  if (pixel && T) { const r = await get(T, pixel, { fields: "id,name,last_fired_time,is_unavailable" }); if (r.ok) info = r.d; }
  const got: Record<string, number> = {}; let readable = false;
  if (info) for (const k of [T, tokenOk ? sec?.meta_token : ""].filter(Boolean)) {
    const r = await get(k as string, `${pixel}/stats`, { aggregation: "event", start_time: String(Math.floor((now - 7 * 864e5) / 1000)) }); if (!r.ok) continue;
    readable = true; for (const h of r.d.data || []) for (const e of h.data || []) got[e.value] = (got[e.value] || 0) + Number(e.count || 0); break;
  }
  const views = (v || []).filter((x: any) => x.ev === "view"), fired = info?.last_fired_time ? Date.parse(info.last_fired_time) : null;
  const why = (p: string) => { const l = (log || []).filter((x: any) => x.platform === p).slice(0, 3); return l.length && l.every((x: any) => !x.ok) ? String(l[0].detail || "").replace(/access_token=[^&\s]+/g, "").slice(0, 140) : ""; };
  const terms = String((ls || []).map((x: any) => String(x.problem).match(/https:\/\/www\.facebook\.com\/customaudiences\/app\/tos\/\?act=\d+/)?.[0]).find(Boolean) || "");
  const x: Signal = { pixel, connected: Boolean(f?.user_token), account_pixels: mine || [], in_account: mine && pixel ? mine.some((p) => p.id === pixel) : null, readable, unavailable: info?.is_unavailable === true, last_fired: fired, got,
    last_view: views[0] ? Date.parse(views[0].created_at) : null, views_since: views.filter((y: any) => !fired || Date.parse(y.created_at) > fired).length, views7: views.length, products7: (v || []).filter((y: any) => y.ev === "product").length, orders7: orders || 0,
    server: String(px.server ?? "on") !== "off", token: Boolean(sec?.meta_token), token_ok: tokenOk, send_error: why("meta"), tiktok_error: px.tiktok ? why("tiktok") : "", terms, now };
  return { store_id: s.id, shop: String(s.name || "দোকান"), line: signalLine(x), troubles: signalTroubles(x) };
}
const F = "id,name,slug,custom_domain,pixels,owner_id";
/** the shops this person may look at */
async function hisShops(db: any, me: { id: string; email: string }): Promise<any[]> {
  const [{ data: own }, { data: full }, { data: adm }] = await Promise.all([db.from("stores").select(F).eq("owner_id", me.id).eq("published", true).limit(8), db.from("store_staff").select("store_id").eq("email", me.email || "-").eq("role", "full").eq("suspended", false).limit(8), db.from("admins").select("email").eq("email", me.email || "-").maybeSingle()]);
  const ids = (full || []).map((x: any) => x.store_id), more = ids.length ? (await db.from("stores").select(F).in("id", ids)).data || [] : [], px = adm ? (await db.from("stores").select(F).not("pixels->>fb", "is", null).neq("pixels->>fb", "").limit(6)).data || [] : [];
  // our admin's own demo shops need no Pixel: for him only shops that have one
  return [...new Map([...(adm ? [] : own || []), ...more, ...px].map((s: any) => [s.id, s])).values()].slice(0, 6);
}
export async function signalsForMe(db: any, me: { id: string; email: string }, f: any): Promise<Shop[]> {
  const mine = await accountPixels(f), out: Shop[] = [];
  for (const s of await hisShops(db, me)) out.push(await oneShop(db, s, f, mine));
  return out;
}
/** the question for one of the two small things; the id is needed to do it */
export async function signalAsk(db: any, me: { id: string; email: string }, f: any, store: string, fix: string, said = "", words = "") {
  const code = fix === "domain_code" ? domainCode(said) : "", shops = await hisShops(db, me), w = fix === "domain_code" ? domainShop(shops, words) : null;
  if (fix === "domain_code" && !code) return { ok: false, message: "কোডটা পেলাম না। Meta-র পাতা থেকে facebook-domain-verification লেখা পুরো লাইনটা কপি করে দিন।" };
  if (w?.problem) return { ok: false, message: w.problem };
  const s = w ? w.shop as any : shops.find((x) => x.id === store); if (!s) return { ok: false, message: "এই দোকানটা আপনার না।" };
  const px = (s.pixels || {}) as Record<string, string>; let set: Record<string, string> = {}, q = "";
  if (fix === "domain_code") {
    if (s.slug === "my-rose-fashion") return { ok: false, message: "SILKZO-র সামনের পাতা আলাদা, তাই কোডটা আমাদের টিম ডোমেইনে বসাবে। কোডটা MY ROSE BD টিমকে দিন।" };
    if (px.fb_verify === code) return { ok: false, message: `কোডটা ${s.custom_domain}-এ আগেই বসানো আছে। এখন Meta-র ওই পাতায় Verify domain চাপুন।` };
    set = { fb_verify: code }; q = `এই কোডটা ${s.custom_domain}-এ বসাব? ${code} (Meta-র পাতার সাথে একবার মিলিয়ে নিন)`;
  } else if (fix === "server_on") { if (String(px.server ?? "on") !== "off") return { ok: false, message: "এটা আগে থেকেই চালু আছে।" }; set = { server: "on" }; q = `${s.name} দোকানের Server-side tracking চালু করব? অর্ডারের খবর তখন সার্ভার থেকেও Meta-তে যাবে। পরে বন্ধ করা যায়।`; }
  else if (fix === "set_pixel") {
    if (px.fb) return { ok: false, message: "দোকানে আগে থেকেই একটা Pixel আছে, ওটা বদলাই না।" };
    const all = await accountPixels(f); if (all?.length !== 1 || !PX.test(all[0].id)) return { ok: false, message: "আপনার অ্যাড অ্যাকাউন্টে ঠিক একটা Pixel পাইনি, তাই নিজে বেছে বসাই না।" };
    set = { fb: all[0].id }; q = `“${all[0].name}” Pixel-টা (${all[0].id}) ${s.name} দোকানে বসাব? তখন থেকে দোকানে কে দেখল, কার্টে দিল, অর্ডার করল, সেটা Meta জানতে পারবে।`;
  } else return { ok: false, message: "এটা আমি নিজে করতে পারি না।" };
  const { data: row } = await db.from("ad_changes").insert({ user_id: me.id, ad_id: `shop:${s.id}`, name: String(s.name || "").slice(0, 200), what: "signal", before: Object.fromEntries(Object.keys(set).map((k) => [k, px[k] ?? null])), after: set }).select("id").single();
  return row ? { ok: true, id: row.id, question: q } : { ok: false, message: "এখন করা গেল না, একটু পরে বলুন।" };
}
export async function signalDo(db: any, me: { id: string; email: string }, c: any) {
  const s = (await hisShops(db, me)).find((x) => `shop:${x.id}` === c.ad_id); if (!s) return { ok: false, message: "এই দোকানটা আপনার না।" };
  if (c.after?.fb && s.pixels?.fb) return { ok: false, message: "এর মধ্যে দোকানে একটা Pixel বসানো হয়েছে, তাই কিছু বদলাইনি।" };
  await db.from("stores").update({ pixels: { ...(s.pixels || {}), ...c.after }, updated_at: new Date().toISOString() }).eq("id", s.id);
  const { data: back } = await db.from("stores").select("pixels").eq("id", s.id).maybeSingle(), ok = Object.entries(c.after || {}).every(([k, v]) => back?.pixels?.[k] === v);
  await db.from("ad_changes").update({ status: ok ? "done" : "failed", done_at: new Date().toISOString() }).eq("id", c.id);
  await db.from("team_log").insert({ user_id: me.id, from_who: "ARIN", to_who: "ROSE", text: `মালিকের হ্যাঁ পেয়ে ${c.name}: ${c.after?.fb_verify ? "Meta-র ডোমেইন কোড বসিয়েছি" : c.after?.fb ? "Pixel বসিয়েছি" : "Server-side tracking চালু করেছি"}` }).then(() => null, () => null);
  if (c.after?.fb_verify) return { ok, clear_store: s.id, message: ok ? `কোডটা ${s.custom_domain}-এ বসানো হয়েছে। ১০ মিনিট পরে Meta-র ওই পাতায় “Add a meta-tag” বাছা রেখে Verify domain চাপুন। না হলে একটু পরে আবার চাপুন, Meta-র কখনো ৭২ ঘণ্টা পর্যন্ত লাগে। পাতাটা: https://business.facebook.com/latest/settings/domains` : "কোডটা বসেনি, একটু পরে আবার বলুন।" };
  return { ok, message: ok ? `${c.name} দোকানে ${c.after?.fb ? "Pixel বসানো হয়েছে" : "Server-side tracking চালু হয়েছে"}। দোকানটা একবার খুলে দেখুন, তারপর আমি কাল মিলিয়ে দেখব Meta পাচ্ছে কিনা।` : "বদলটা থাকেনি, একটু পরে আবার বলুন।" };
}
/** the timer: every shop with a Pixel, and the shops of everybody who connected his Facebook */
export async function signalsForAll(db: any) {
  const { data: conn } = await db.from("fb_ads").select("user_id,user_token,ad_accounts").not("user_token", "is", null).limit(300), by = new Map((conn || []).map((f: any) => [f.user_id, f]));
  const { data: px } = await db.from("stores").select(F).not("pixels->>fb", "is", null).neq("pixels->>fb", "").eq("published", true).limit(200), jobs = new Map<string, any>((px || []).map((s: any) => [s.id, s]));
  const { data: adm } = await db.from("admins").select("email"); const admins = new Set((adm || []).map((a: any) => String(a.email).toLowerCase())), boss: any[] = [];
  for (const f of conn || []) { const { data: u } = await db.auth.admin.getUserById(f.user_id); if (admins.has(String(u?.user?.email || "").toLowerCase())) { boss.push(f); continue; } const { data: own } = await db.from("stores").select(F).eq("owner_id", f.user_id).eq("published", true).limit(8); for (const s of own || []) jobs.set(s.id, s); }
  const r = { shops: 0, fine: 0, told: 0, seen: [] as string[] }, seenPx = new Map<string, any>(), t0 = Date.now();
  const pixelsOf = async (f: any) => { if (!f) return null; if (!seenPx.has(f.user_id)) seenPx.set(f.user_id, await accountPixels(f)); return seenPx.get(f.user_id); };
  for (const s of jobs.values()) {
    if (Date.now() - t0 > 70000) break;
    let f = by.get(s.owner_id) as any, also = "";
    if (!f) for (const b of boss) if ((await pixelsOf(b))?.some((p: any) => p.id === String(s.pixels?.fb || ""))) { f = b; also = b.user_id; } // a shop of our own on another Gmail
    const x = await oneShop(db, s, f, await pixelsOf(f)).catch(() => null); if (!x) continue;
    r.shops++; const big = x.troubles.filter((t) => !t.small); if (!big.length) r.fine++; else r.seen.push(`${big.map((t) => t.code).join("+")}`);
    for (const uid of [...new Set([s.owner_id, also].filter(Boolean))]) for (const t of big) {
      const key = `signal:${s.id}:${t.code}`, { data: old } = await db.from("ad_watch").select("told_at").eq("user_id", uid).eq("ad_id", key).maybeSingle();
      if (old?.told_at && Date.now() - Date.parse(old.told_at) < 7 * 864e5) continue;
      await db.from("notifications").insert({ user_id: uid, title: "ARIN · Meta খবর পাচ্ছে কিনা", body: `${x.shop}: ${t.say} ${t.todo}${t.who === "arin" ? " ROSE-কে বলুন: “Meta ঠিকমতো তথ্য পাচ্ছে?”, আপনার হ্যাঁ পেলে করে দেব।" : ""}`.slice(0, 600) });
      await db.from("ad_watch").upsert({ user_id: uid, ad_id: key, name: x.shop, verdict: t.code, say: t.say, told_at: new Date().toISOString(), updated_at: new Date().toISOString() }); r.told++;
    }
  }
  return r;
}
