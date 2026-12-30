// 🔒 Dec 30 2026 (owner 18:50: "মানুষ দেখতেছে না কেন, অর্ডার হচ্ছে না কেন … ওরা যেন রিসার্চ করে, ভেবে, পরিবর্তন করতে পারে"). EVERYTHING ARIN NEEDS TO THINK about his ads, in one reading: each ad's whole
// road (shown → stopped to watch → clicked → came to the site → cart → order, or wrote a message), who and where, the words and the button, Meta's own quality marks, what was changed before and what
// happened after it, and what those people did later in HIS chats and HIS shop. Only facts, no verdict: the thinking is hers (src/lib/adThink.ts). Reads only; no name, phone or private message leaves:
// chats are counted, and only sentences written the same way by three or more people (the ready buttons) are shown. Shop numbers only for a shop he owns, runs as FULL, or as our admin. Own file.
import { signalsForMe } from "./signalRun.ts";
// deno-lint-ignore-file no-explicit-any
const G = "https://graph.facebook.com/v25.0";
const get = async (T: string, path: string, params: Record<string, string>) => {
  const r = await fetch(`${G}/${path}?${new URLSearchParams(params)}`, { headers: { Authorization: `Bearer ${T}` }, signal: AbortSignal.timeout(28000) }).catch(() => null);
  const d = r ? await r.json().catch(() => null) : null;
  return r?.ok && d && !d.error ? d : null;
};
const N = (x: unknown) => Math.round((Number(x) || 0) * 100) / 100;
const pct = (a: number, b: number) => (b > 0 ? Math.round((1000 * a) / b) / 10 : null);
const act = (row: any, re: RegExp, key = "actions") => Math.max(0, ...((row?.[key] || []) as any[]).filter((a) => re.test(String(a.action_type))).map((a) => Number(a.value || 0)));
const vid = (row: any, key: string) => Number(row?.[key]?.[0]?.value || 0);

/** one ad's numbers as a road; null where it does not apply */
export function road(i: any) {
  if (!i) return null;
  const shown = N(i.impressions), people = N(i.reach), spend = N(i.spend), look3 = act(i, /^video_view$/), clicks = act(i, /^link_click$/), came = act(i, /^(landing_page_view|omni_landing_page_view)$/),
    wrote = act(i, /messaging_conversation_started_7d$/), replied = act(i, /messaging_user_depth_2_message_send$/), seen = act(i, /^(omni_view_content|view_content)$/), cart = act(i, /^(omni_add_to_cart|add_to_cart)$/), begin = act(i, /^(omni_initiated_checkout|initiate_checkout)$/), order = act(i, /^(omni_purchase|purchase)$/);
  return { spend, shown, people, same_person_saw: N(i.frequency), cost_of_1000_views: N(i.cpm), stopped_to_watch_3s: look3 || null, stopped_percent: look3 ? pct(look3, shown) : null, watched_half: vid(i, "video_p50_watched_actions") || null, watched_whole: vid(i, "video_p100_watched_actions") || null,
    clicked_link: clicks, click_percent: pct(clicks, shown), came_to_site: came || null, wrote_message: wrote || null, wrote_again: replied || null, one_message_costs: wrote ? N(spend / wrote) : null, saw_product: seen || null, put_in_cart: cart || null, began_order: begin || null, ordered: order || null, one_order_costs: order ? N(spend / order) : null,
    meta_marks: Object.fromEntries(["quality_ranking", "engagement_rate_ranking", "conversion_rate_ranking"].filter((k) => i[k] && !/unknown/i.test(i[k])).map((k) => [k, i[k]])) };
}
const F = "impressions,reach,frequency,spend,cpm,actions,video_p50_watched_actions,video_p100_watched_actions,quality_ranking,engagement_rate_ranking,conversion_rate_ranking";
const day = (ms: number) => new Date(ms + 6 * 3600e3).toISOString().slice(0, 10);

async function chats(db: any, uid: string, from: number) {
  const { data: biz } = await db.from("businesses").select("id").eq("owner_id", uid).limit(20);
  if (!biz?.length) return null;
  const { data: m } = await db.from("business_messages").select("sender_id,direction,body,created_at").in("business_id", biz.map((b: any) => b.id)).eq("channel", "messenger").gte("created_at", new Date(from).toISOString()).order("created_at", { ascending: true }).limit(6000);
  if (!m?.length) return null;
  const by = new Map<string, any[]>(); for (const x of m) if (x.sender_id) by.set(x.sender_id, [...(by.get(x.sender_id) || []), x]);
  const firsts: Record<string, number> = {}; let price = 0, number = 0, again = 0, wait: number[] = [];
  for (const l of by.values()) {
    const his = l.filter((x) => x.direction === "in"), t = his.map((x) => String(x.body || "")).join(" "); if (!his.length) continue;
    const f = String(his[0].body || "").trim().slice(0, 90); if (f) firsts[f] = (firsts[f] || 0) + 1;
    if (his.length > 1) again++; if (/দাম|কত|price|prize|koto|টাকা|taka/i.test(t)) price++;
    if (/(?:\+?88)?0?1[3-9]\d{8}/.test(t.replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d))).replace(/[\s-]/g, ""))) number++;
    const o = l.find((x) => x.direction === "out" && x.created_at > his[0].created_at); if (o) wait.push((Date.parse(o.created_at) - Date.parse(his[0].created_at)) / 1000);
  }
  wait = wait.sort((a, b) => a - b);
  return { since: day(from), note: "all Messenger chats of his Page in these days, not only from ads", people: by.size, wrote_more_than_once: again, asked_price: price, gave_phone_number: number, first_answer_after_seconds_middle: wait.length ? Math.round(wait[Math.floor(wait.length / 2)]) : null,
    ready_buttons_they_pressed: Object.entries(firsts).filter(([, n]) => n >= 3).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([text, times]) => ({ text, times })) };
}
async function shops(db: any, uid: string, email: string, from: number) {
  const [{ data: own }, { data: staff }, { data: adm }] = await Promise.all([db.from("stores").select("id").eq("owner_id", uid).limit(10), db.from("store_staff").select("store_id").eq("email", email || "-").eq("role", "full").limit(10), db.from("admins").select("email").eq("email", email || "-").maybeSingle()]);
  let ids = [...(own || []).map((x: any) => x.id), ...(staff || []).map((x: any) => x.store_id)];
  if (adm) { const { data: px } = await db.from("stores").select("id").not("pixels->>fb", "is", null).neq("pixels->>fb", "").limit(5); ids = [...ids, ...(px || []).map((x: any) => x.id)]; }
  const out: any[] = [];
  for (const id of [...new Set(ids)].slice(0, 5)) {
    const since = new Date(from).toISOString();
    const [{ data: s }, { data: v }, { data: o }, { data: p }] = await Promise.all([db.from("stores").select("name").eq("id", id).maybeSingle(), db.from("store_visits").select("ev,visitor,ad").eq("store_id", id).gte("created_at", since).limit(20000), db.from("store_orders").select("status,total,created_at").eq("store_id", id).gte("created_at", since).limit(2000), db.from("store_products").select("price,stock").eq("store_id", id).eq("active", true).limit(500)]);
    if (!v?.length && !o?.length) continue;
    const people = (ad: boolean) => Object.fromEntries(["view", "product", "cart", "checkout", "order"].map((e) => [e, new Set((v || []).filter((x: any) => x.ev === e && Boolean(x.ad) === ad).map((x: any) => x.visitor)).size]));
    const st: Record<string, number> = {}; for (const x of o || []) st[x.status] = (st[x.status] || 0) + 1;
    const pr = (p || []).map((x: any) => Number(x.price)).filter((x: number) => x > 0).sort((a: number, b: number) => a - b);
    out.push({ shop: s?.name, since: day(from), people_from_ads: people(true), people_not_from_ads: people(false), orders_by_state: st, middle_price: pr.length ? pr[Math.floor(pr.length / 2)] : null, products: pr.length, products_without_stock: (p || []).filter((x: any) => x.stock !== null && Number(x.stock) <= 0).length });
  }
  return out;
}

export async function adFacts(db: any, me: { id: string; email: string }, f: any) {
  const T = f.user_token, now = Date.now(), from = now - 30 * 864e5, ads: any[] = [], trouble: string[] = [];
  const accs = ((f.ad_accounts || []) as any[]).slice(0, 8);
  for (const A of accs.filter((a) => Number(a.status) !== 1)) trouble.push(`ad account "${A.name}" is not active (Meta state ${A.status})`);
  await Promise.all(accs.filter((a) => Number(a.status) === 1).map(async (A) => {
    const range = JSON.stringify({ since: day(from), until: day(now) });
    const d = await get(T, `${A.id}/ads`, { limit: "40", fields: `id,name,created_time,effective_status,campaign{objective,daily_budget},adset{id,daily_budget,start_time,end_time,optimization_goal,destination_type,targeting,learning_stage_info},creative{title,body,call_to_action_type,object_type},ad_review_feedback,issues_info,insights.time_range(${range}){${F}}` });
    if (!d) { trouble.push(`the ads of "${A.name}" could not be read`); return; }
    for (const a of d.data || []) {
      const i = a.insights?.data?.[0]; if (!i && !/ACTIVE|PENDING|DISAPPROVED|WITH_ISSUES|IN_PROCESS/.test(String(a.effective_status))) continue;
      const t = a.adset?.targeting || {};
      ads.push({ ad_id: String(a.id), adset_id: String(a.adset?.id || ""), name: a.name, account: A.name, currency: A.currency, state: a.effective_status, made: String(a.created_time || "").slice(0, 10), goal: a.adset?.optimization_goal, objective: a.campaign?.objective, sends_people_to: a.adset?.destination_type, budget_a_day: N(a.adset?.daily_budget || a.campaign?.daily_budget) / 100, starts: a.adset?.start_time, ends: a.adset?.end_time,
        learning: a.adset?.learning_stage_info?.status, words: String(a.creative?.body || "").slice(0, 500), headline: a.creative?.title, button: a.creative?.call_to_action_type,
        shown_to: { ages: `${t.age_min || 18}-${t.age_max || 65}`, gender: t.genders?.length === 1 ? (t.genders[0] === 1 ? "men" : "women") : "all", places: [...(t.geo_locations?.countries || []), ...(t.geo_locations?.regions || []).map((x: any) => x.name), ...(t.geo_locations?.cities || []).map((x: any) => x.name)].slice(0, 10), interests: (t.flexible_spec || []).flatMap((x: any) => Object.values(x).flat()).map((x: any) => x?.name).filter(Boolean).slice(0, 12), leaves_out: (t.excluded_custom_audiences || []).map((x: any) => x.name || x.id), only_list: (t.custom_audiences || []).map((x: any) => x.name || x.id), where_on_facebook: t.publisher_platforms?.length ? [...(t.facebook_positions || t.publisher_platforms), ...(t.instagram_positions || []).map((x: string) => `instagram ${x}`)] : "everywhere (Meta chooses: feed, reels, stories, Instagram)", meta_may_widen: Boolean(t.targeting_automation?.advantage_audience) },
        rejected: Object.keys(a.ad_review_feedback?.global || {}).join(", ") || undefined, issues: (a.issues_info || []).map((x: any) => x.error_summary).filter(Boolean), last_30_days: road(i) });
    }
  }));
  ads.sort((p, q) => (q.last_30_days?.spend || 0) - (p.last_30_days?.spend || 0)); ads.splice(10);
  await Promise.all(ads.slice(0, 4).map(async (a) => { // the four that cost most: who, where, day by day
    if (!a.last_30_days?.spend) return; const time_range = JSON.stringify({ since: day(from), until: day(now) }), few = "impressions,reach,spend,actions";
    const [age, place, area, days] = await Promise.all([get(T, `${a.ad_id}/insights`, { fields: few, breakdowns: "age,gender", time_range, limit: "40" }), get(T, `${a.ad_id}/insights`, { fields: few, breakdowns: "publisher_platform,platform_position", time_range, limit: "30" }), get(T, `${a.ad_id}/insights`, { fields: few, breakdowns: "region", time_range, limit: "20" }), get(T, `${a.ad_id}/insights`, { fields: few, time_increment: "1", time_range, limit: "40" })]);
    const small = (d: any, name: (x: any) => string, keep = 10) => (d?.data || []).map((x: any) => ({ who: name(x), spend: N(x.spend), shown: N(x.impressions), clicks: act(x, /^link_click$/), messages: act(x, /messaging_conversation_started_7d$/), orders: act(x, /^(omni_purchase|purchase)$/) })).sort((p: any, q: any) => q.spend - p.spend).slice(0, keep);
    a.by_age = small(age, (x) => `${x.age} ${x.gender}`); a.by_place_on_facebook = small(place, (x) => `${x.publisher_platform} ${x.platform_position}`, 7); a.by_region = small(area, (x) => x.region, 6).map((x: any) => ({ who: x.who, spend: x.spend, shown: x.shown, clicks: x.clicks })); // Meta gives no messages by region
    a.day_by_day = (days?.data || []).slice(-14).map((x: any) => ({ day: x.date_start, spend: N(x.spend), shown: N(x.impressions), messages: act(x, /messaging_conversation_started_7d$/), orders: act(x, /^(omni_purchase|purchase)$/) }));
  }));
  const { data: ch } = await db.from("ad_changes").select("ad_id,name,what,before,after,done_at").eq("user_id", me.id).eq("status", "done").order("done_at", { ascending: false }).limit(12);
  const [chat, shop, lists] = await Promise.all([chats(db, me.id, now - 14 * 864e5).catch(() => null), shops(db, me.id, me.email, from).catch(() => []), db.from("ad_lists").select("kind,people,list_id,problem,account_id").eq("user_id", me.id).then((r: any) => r.data || [])]);
  const news = await signalsForMe(db, me, f).catch(() => []); // Dec 30 2026 19:51: an ad cannot learn from what Meta never gets
  return { today: day(now), ads, trouble, does_meta_get_the_shops_news: news.map((s) => ({ shop: s.shop, how: s.line, missing: s.troubles.map((t) => t.say) })), changes_made_before: (ch || []).map((c: any) => ({ ad: c.name, what: c.what, from: c.what === "budget" ? c.before?.daily_budget : c.before?.shown_to || c.before?.status, to: c.after?.daily_budget || c.after?.shown_to || c.after?.status || c.after, day: String(c.done_at || "").slice(0, 10) })), chats_14_days: chat, shops: shop, lists: lists.map((l: any) => ({ kind: l.kind, ready: Boolean(l.list_id), people: l.people })) };
}
