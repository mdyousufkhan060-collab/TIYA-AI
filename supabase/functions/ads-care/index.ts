// 🔒 Dec 28 2026 (owner 14:37). ARIN LOOKS AFTER RUNNING ADS, through Meta's official Marketing API (free), with the owner's own connected Facebook. Own function.
//  · timer (own key, fromOurTimer): twice a day every connected person's running ads are judged (_shared/adRules.ts); he gets a note only when something
//    is to be done, and again after 3 days if it is still so. Nothing is ever changed by the timer.
//  · signed-in person: {"action":"review"} = his ads with the advice; {"action":"ask", ad_id, do:"pause|resume|budget", budget} = what would change, returns an id;
//    {"action":"do", id, confirm:"YES"} = that exact change, only after the question, within 15 minutes. So one call alone can never change an ad.
//  · only ads inside his own connected ad accounts; budget at most double at once; every change is written in ad_changes with the old value.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { fromOurTimer, refuse, whoIs } from "../_shared/jobGuard.ts";
import { type Ad, bn, cost, countResults, judge, type Nums, RESULT, say, usualCost, type Verdict } from "../_shared/adRules.ts";
import { adFacts } from "../_shared/adFacts.ts"; // 🔒 Dec 30 2026 (owner 18:50): what she thinks with
import { newTarget } from "../_shared/adTarget.ts"; // 🔒 Dec 30 2026
import { signalAsk, signalDo, signalsForAll, signalsForMe } from "../_shared/signalRun.ts"; // 🔒 Dec 30 2026 19:51: does Meta get the shop's news
import { listsForAll, listsForMe } from "../_shared/adListsRun.ts"; // 🔒 Dec 30 2026 (owner 17:46)
// deno-lint-ignore-file no-explicit-any
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
const G = "https://graph.facebook.com/v25.0";
const call = async (T: string, path: string, params: Record<string, string>, post = false) => {
  const r = await fetch(post ? `${G}/${path}` : `${G}/${path}?${new URLSearchParams(params)}`, { method: post ? "POST" : "GET", headers: { Authorization: `Bearer ${T}` }, ...(post ? { body: new URLSearchParams(params) } : {}), signal: AbortSignal.timeout(30000) }).catch(() => null);
  const d = r ? await r.json().catch(() => null) : null;
  return { ok: Boolean(r?.ok && d && !d.error), d };
};
const err = (d: any) => { const low = String(d?.error?.error_user_msg || "").match(/budget must be (?:more than|at least)\D{0,6}([\d.,]+)/i); return low ? `Facebook বলছে, এই অ্যাডে দিনে ${low[1]}-এর বেশি লাগবে। আগের বাজেটই আছে।` : errRaw(d); };
const errRaw = (d: any) => String(d?.error?.error_user_msg || d?.error?.message || "Facebook উত্তর দেয়নি").replace(/access_token=[^&\s]+/g, "").slice(0, 240);
const day = (ms: number) => new Date(ms + 6 * 3600e3).toISOString().slice(0, 10); // Dhaka
const bnTime = (ms: number) => new Date(ms).toLocaleString("bn-BD", { timeZone: "Asia/Dhaka", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" });
const STOPPED: Record<string, string> = { DISAPPROVED: "Facebook অ্যাডটা বাতিল করেছে।", WITH_ISSUES: "Facebook একটা সমস্যা দেখাচ্ছে।", PENDING_BILLING_INFO: "পেমেন্টের কার্ড ঠিক করতে হবে, না হলে অ্যাড চলবে না।" };

type Row = { ad_id: string; adset_id: string; name: string; account: string; account_id: string; currency: string; goal: string; unit: string; status: string; budget: number; start: string | null; end: string | null; life: Nums; d3: Nums; usual: number | null; verdict: Verdict; say: string };

async function review(db: any, uid: string, f: any, all = false): Promise<{ rows: Row[]; error?: string; gone?: boolean }> {
  const T = f.user_token, now = Date.now();
  const accs = ((f.ad_accounts || []) as any[]).filter((a) => a.id === f.ad_account_id || Number(a.status) === 1).slice(0, 8);
  const recent = JSON.stringify({ since: day(now - 3 * 864e5), until: day(now) });
  const F = "spend,frequency,ctr,actions,video_thruplay_watched_actions";
  const { data: ch } = await db.from("ad_changes").select("ad_id,done_at").eq("user_id", uid).eq("status", "done").gte("done_at", new Date(now - 10 * 864e5).toISOString());
  const out: Row[] = []; let error = "", gone = false;
  await Promise.all(accs.map(async (A) => {
    const r = await call(T, `${A.id}/ads`, { limit: "60", fields: `id,name,status,effective_status,adset{id,status,daily_budget,start_time,end_time,optimization_goal},campaign{status,daily_budget},ad_review_feedback,issues_info,insights.date_preset(maximum).as(life){${F}},insights.time_range(${recent}).as(recent){${F}}` });
    if (!r.ok) { error = err(r.d); if (Number(r.d?.error?.code) === 190) gone = true; return; }
    const list = (r.d.data || []).map((a: any) => {
      const goal = String(a.adset?.optimization_goal || "LINK_CLICKS");
      const nums = (x: any): Nums => ({ spend: Number(x?.data?.[0]?.spend || 0), results: countResults(goal, x?.data?.[0]), freq: Number(x?.data?.[0]?.frequency || 0), ctr: Number(x?.data?.[0]?.ctr || 0) });
      return { a, goal, life: nums(a.life), d3: nums(a.recent) };
    });
    for (const x of list) {
      const a = x.a, st = String(a.effective_status || "");
      const on = a.status === "ACTIVE" && a.adset?.status === "ACTIVE" && a.campaign?.status === "ACTIVE"; // 🔒 Dec 28 2026 (test): a new ad in Facebook's review is switched on too, so he can stop it or change its budget
      if (/ARCHIVED|DELETED/.test(st) || (!all && !on && !/^(ACTIVE|DISAPPROVED|WITH_ISSUES|PENDING_BILLING_INFO)$/.test(st))) continue;
      if (a.adset?.end_time && Date.parse(a.adset.end_time) < now) continue;
      const start = a.adset?.start_time ? Date.parse(a.adset.start_time) : now;
      const why = [st === "DISAPPROVED" ? Object.values(a.ad_review_feedback?.global || {}).join(" ") : "", ...(a.issues_info || []).map((i: any) => String(i.error_summary || ""))].filter(Boolean).join(" ").slice(0, 200);
      const done = (ch || []).filter((c: any) => c.ad_id === String(a.id)).map((c: any) => (now - Date.parse(c.done_at)) / 864e5);
      const ad: Ad = { status: st, hours: (now - start) / 36e5, budget: Number(a.adset?.daily_budget || a.campaign?.daily_budget || 0) / 100, endsIn: a.adset?.end_time ? (Date.parse(a.adset.end_time) - now) / 36e5 : null,
        life: x.life, d3: x.d3, usual: usualCost(list.filter((o: any) => o.a.id !== a.id && o.goal === x.goal).map((o: any) => o.life)), changedDaysAgo: done.length ? Math.min(...done) : null, note: !on || STOPPED[st] ? undefined : /IN_PROCESS|PENDING_REVIEW|PREAPPROVED/.test(st) ? `চালু করা আছে, Facebook এখন দেখছে (রিভিউ)।${start > now ? ` শুরু হবে ${bnTime(start)}, তার আগে খরচ নেই।` : ""}` : start > now ? `তৈরি, শুরু হবে ${bnTime(start)}। তার আগে খরচ নেই।` : undefined, problem: STOPPED[st] ? `${STOPPED[st]}${why ? ` কারণ: ${why}` : ""}` : undefined };
      const v = judge(ad), unit = (RESULT[x.goal] || RESULT.LINK_CLICKS)[1], cur = String(A.currency || "BDT");
      out.push({ ad_id: String(a.id), adset_id: String(a.adset?.id || ""), name: String(a.name || ""), account: String(A.name || ""), account_id: A.id, currency: cur, goal: x.goal, unit, status: st, budget: ad.budget, start: a.adset?.start_time || null, end: a.adset?.end_time || null, life: x.life, d3: x.d3, usual: ad.usual, verdict: v, say: say(String(a.name || ""), unit, cur, ad, v) });
    }
  }));
  out.sort((p, q) => (Date.parse(p.start || "") || 0) - (Date.parse(q.start || "") || 0));
  return { rows: out, error: error || undefined, gone };
}

async function watchAll(db: any) {
  const { data: all } = await db.from("fb_ads").select("user_id,user_token,ad_account_id,ad_accounts").not("user_token", "is", null).limit(300);
  let told = 0, seen = 0;
  for (const f of all || []) {
    const r = await review(db, f.user_id, f).catch(() => null);
    if (!r) continue;
    if (r.gone) r.rows = [{ ad_id: "login", name: "Facebook", verdict: { v: "fix", why: "" }, say: "Facebook-এর সংযোগ শেষ হয়ে গেছে, তাই আপনার অ্যাড দেখতে পারছি না। দোকানের admin › TRACKING & PIXELS › META BUSINESS & ADS › RECONNECT একবার চাপুন।" } as any];
    for (const x of r.rows) {
      seen++;
      const { data: old } = await db.from("ad_watch").select("verdict,told_at").eq("user_id", f.user_id).eq("ad_id", x.ad_id).maybeSingle();
      const act = !["wait", "hold", "off"].includes(x.verdict.v);
      const tell = act && (!old || old.verdict !== x.verdict.v || !old.told_at || Date.now() - Date.parse(old.told_at) > 3 * 864e5);
      if (tell) { await db.from("notifications").insert({ user_id: f.user_id, title: "ARIN · আপনার অ্যাড", body: `${x.say}${x.verdict.budget || x.verdict.v === "stop" ? " রাজি থাকলে ROSE-কে বলুন, আপনার হ্যাঁ ছাড়া কিছু বদলাব না।" : ""}`.slice(0, 600) }); told++; }
      await db.from("ad_watch").upsert({ user_id: f.user_id, ad_id: x.ad_id, name: x.name, verdict: x.verdict.v, say: x.say, told_at: tell ? new Date().toISOString() : old?.told_at || null, updated_at: new Date().toISOString() });
    }
  }
  return { people: (all || []).length, seen, told };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const db = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "");
    if (await fromOurTimer(req, db)) { const p = await req.clone().json().catch(() => ({})); if (p?.facts_for) { const { data: x } = await db.from("fb_ads").select("user_token,ad_accounts").eq("user_id", String(p.facts_for)).maybeSingle(), { data: w } = await db.auth.admin.getUserById(String(p.facts_for)); return json({ ok: true, facts: x ? await adFacts(db, { id: String(p.facts_for), email: String(w?.user?.email || "").toLowerCase() }, x) : null }); } } // our own test of the reading, own key only
    if (await fromOurTimer(req, db)) return json({ ok: true, ...(await watchAll(db)), two_lists: await listsForAll(db).catch((e) => String(e?.message || e).slice(0, 160)), signals: await signalsForAll(db).catch((e) => String(e?.message || e).slice(0, 160)) });
    const me = await whoIs(req, db);
    if (!me) return refuse();
    const body = await req.json().catch(() => ({})), action = String(body?.action || "");
    const { data: f } = await db.from("fb_ads").select("user_token,ad_account_id,ad_accounts").eq("user_id", me.id).maybeSingle();
    if (action === "signals") return json({ ok: true, connected: Boolean(f?.user_token), shops: await signalsForMe(db, me, f) }); // 🔒 Dec 30 2026: reads; works with the shop's own token too
    if (action === "signal_ask") return json(await signalAsk(db, me, f, String(body?.store_id || ""), String(body?.fix || ""), String(body?.code || "").slice(0, 600), String(body?.shop || "").slice(0, 200)));
    if (!f?.user_token && action !== "do") return json({ ok: false, connect: true, message: "Facebook যুক্ত নেই। দোকানের admin › TRACKING & PIXELS › META BUSINESS & ADS › CONNECT ADS একবার চাপুন।" });
    const T = f?.user_token;
    if (action === "review") {
      const r = await review(db, me.id, f, body?.all === true);
      if (r.gone) return json({ ok: false, connect: true, message: "Facebook-এর সংযোগ শেষ হয়ে গেছে। META BUSINESS & ADS › RECONNECT একবার চাপুন।" });
      if (r.error && !r.rows.length) return json({ ok: false, message: r.error });
      return json({ ok: true, ads: r.rows.map((x, i) => ({ no: i + 1, ad_id: x.ad_id, name: x.name, account: x.account, currency: x.currency, budget_a_day: x.budget, start: x.start, end: x.end, brings: x.unit, since_start: { ...x.life, one_costs: cost(x.life) }, last_3_days: { ...x.d3, one_costs: cost(x.d3) }, his_usual_cost: x.usual, advice: x.verdict.v, new_budget: x.verdict.budget, say: x.say })) });
    }
    if (action === "facts") return json({ ok: true, facts: await adFacts(db, me, f) }); // 🔒 Dec 30 2026: reads only
    if (action === "lists") return json(await listsForMe(db, me.id, f)); // 🔒 Dec 30 2026: makes lists only, no ad is touched
    if (action === "ask") {
      const id = String(body?.ad_id || ""), what = String(body?.do || "");
      if (!/^\d{6,25}$/.test(id) || !["pause", "resume", "budget", "target", "end", "undo"].includes(what)) return json({ ok: false, message: "কোন অ্যাড আর কী বদলাতে হবে বুঝিনি।" }, 400);
      const a = await call(T, id, { fields: "id,name,status,effective_status,account_id,adset{id,status,daily_budget,start_time,end_time,targeting},campaign{id,status,daily_budget}" });
      if (!a.ok) return json({ ok: false, message: err(a.d) });
      const A = ((f.ad_accounts || []) as any[]).find((x) => x.id === `act_${a.d.account_id}`);
      if (!A) return json({ ok: false, message: "এই অ্যাডটা আপনার যুক্ত করা অ্যাকাউন্টের না।" }, 403);
      const m = A.currency === "BDT" ? "টাকা" : A.currency === "USD" ? "ডলার" : String(A.currency), old = Number(a.d.adset?.daily_budget || a.d.campaign?.daily_budget || 0) / 100;
      const end = a.d.adset?.end_time ? Date.parse(a.d.adset.end_time) : 0, from = Math.max(Date.now(), Date.parse(a.d.adset?.start_time || "") || 0), days = end > from ? Math.max(1, Math.ceil((end - from) / 864e5)) : 0; // counted from the day it begins
      let after: any = {}, q = "";
      const isOn = a.d.status === "ACTIVE" && a.d.adset?.status === "ACTIVE" && a.d.campaign?.status === "ACTIVE";
      if (what === "pause" && !isOn) return json({ ok: false, message: `“${a.d.name}” অ্যাডটা আগে থেকেই বন্ধ আছে।` });
      if (what === "resume" && isOn) return json({ ok: false, message: `“${a.d.name}” অ্যাডটা আগে থেকেই চালু আছে।` });
      if (what === "pause") { after = { status: "PAUSED" }; q = `“${a.d.name}” অ্যাডটা বন্ধ করব? সাথে সাথে খরচ থামবে, পরে আবার চালু করা যাবে।`; }
      if (what === "resume") {
        if (end && end < Date.now()) return json({ ok: false, message: "এই অ্যাডের সময় শেষ হয়ে গেছে। চালাতে হলে নতুন অ্যাড বানাতে হবে।" });
        // switching a closed campaign or ad set on would also start the other ads waiting inside it: never by surprise
        const box = a.d.campaign?.status !== "ACTIVE" ? a.d.campaign?.id : a.d.adset?.status !== "ACTIVE" ? a.d.adset?.id : "";
        if (box) {
          const sib = await call(T, `${box}/ads`, { fields: "id,status,adset{status}", limit: "60" });
          const others = (sib.d?.data || []).filter((x: any) => String(x.id) !== id && x.status === "ACTIVE" && x.adset?.status === "ACTIVE").length;
          if (!sib.ok || others) return json({ ok: false, message: sib.ok ? `এটা চালু করলে একই ক্যাম্পেইনের আরও ${bn(others, 0)}টা অ্যাডও চালু হয়ে যাবে। তাই এখান থেকে চালু করছি না, Ads Manager-এ দেখে নিন।` : err(sib.d) });
        }
        after = { status: "ACTIVE" }; q = `“${a.d.name}” অ্যাডটা চালু করব? দিনে ${bn(old)} ${m} খরচ হবে${days ? `, আর ${bn(days, 0)} দিন, মোট সর্বোচ্চ প্রায় ${bn(old * days)} ${m}` : ", শেষের তারিখ নেই"}।`;
      }
      if (what === "budget") {
        const b = Math.round(Number(body?.budget) * 100) / 100;
        if (!(b > 0)) return json({ ok: false, message: "দিনে কত টাকা, সেটা বলুন।" });
        const acc = await call(T, A.id, { fields: "min_daily_budget" }), min = Number(acc.d?.min_daily_budget || 0) / 100;
        if (min && b < min) return json({ ok: false, message: `Facebook-এ এই অ্যাকাউন্টে দিনে কমপক্ষে ${bn(min)} ${m} লাগে।` });
        if (!old) return json({ ok: false, message: "এই অ্যাডে দিনের বাজেট বসানো নেই, তাই এখান থেকে বদলানো যায় না।" });
        if (b > old * 2) return json({ ok: false, message: `একবারে দ্বিগুণের বেশি বাড়াই না। দিনে ${bn(old)} থেকে সর্বোচ্চ ${bn(old * 2)} ${m} করা যাবে।` });
        after = { daily_budget: b }; q = `“${a.d.name}” অ্যাডের বাজেট দিনে ${bn(old)} থেকে ${bn(b)} ${m} করব?${days ? ` আর ${bn(days, 0)} দিন চলবে, মোট প্রায় ${bn(b * days)} ${m}।` : ""}${a.d.adset?.daily_budget ? "" : " এই বাজেট পুরো ক্যাম্পেইনের, ভেতরের সব অ্যাড মিলে।"}${b > old * 1.2 ? " একবারে ২০%-এর বেশি বাড়ালে Facebook আবার নতুন করে শিখতে শুরু করতে পারে।" : ""}`;
      }
      let keep: any = null; // 🔒 Dec 30 2026: the whole old setting, for "আগের মতো করে দাও"
      if (what === "target") {
        const { data: ls } = await db.from("ad_lists").select("kind,list_id,people").eq("user_id", me.id).eq("account_id", A.id).not("list_id", "is", null);
        const ids = (k: string, min: number) => (ls || []).filter((x: any) => x.kind === k && Number(x.people || 0) >= min).map((x: any) => String(x.list_id));
        const w = body?.want || {}, n = newTarget(a.d.adset?.targeting, { age_min: Number(w.age_min) || undefined, age_max: Number(w.age_max) || undefined, gender: ["men", "women", "all"].includes(w.gender) ? w.gender : undefined, leave_out_cancelled: w.leave_out_cancelled === true, only_looked: w.only_looked === true, everywhere: w.everywhere === true }, { cancelled: ids("cancelled", 0), looked: ids("looked", 100) });
        if (n.problem) return json({ ok: false, message: n.problem });
        keep = { targeting: a.d.adset?.targeting }; after = { targeting: n.target, shown_to: n.said.join(", ") }; q = `“${a.d.name}” অ্যাডটা কারা দেখবে বদলাব: ${n.said.join(", ")}। বাজেট একই থাকবে। এতে Facebook আবার ২-৩ দিন নতুন করে শিখবে, তাই তখন দাম একটু ওঠানামা করতে পারে। করব?`;
      }
      if (what === "end") {
        const t = Date.parse(`${String(body?.end_day || "")}T23:59:00+06:00`), max = Date.now() + 60 * 864e5;
        if (!t || t < Date.now() + 3600e3 || t > max) return json({ ok: false, message: "শেষের তারিখটা বুঝিনি। কোন তারিখ পর্যন্ত চলবে বলুন (৬০ দিনের মধ্যে)।" });
        const d2 = Math.max(1, Math.ceil((t - from) / 864e5));
        keep = { end_time: a.d.adset?.end_time || null }; after = { end_time: new Date(t).toISOString() }; q = `“${a.d.name}” অ্যাডটা ${bnTime(t)} পর্যন্ত চালাব? দিনে ${bn(old)} ${m} করে এখান থেকে মোট সর্বোচ্চ প্রায় ${bn(old * d2)} ${m} খরচ হবে।`;
      }
      if (what === "undo") {
        const { data: c } = await db.from("ad_changes").select("what,before,name").eq("user_id", me.id).eq("ad_id", id).eq("status", "done").in("what", ["target", "end", "budget"]).order("done_at", { ascending: false }).limit(1).maybeSingle();
        if (!c) return json({ ok: false, message: "এই অ্যাডে ফেরানোর মতো কোনো বদল নেই।" });
        if (c.what === "budget") { if (Number(c.before.daily_budget) > old * 2) return json({ ok: false, message: "আগের বাজেট এখনকার দ্বিগুণের বেশি, তাই ধাপে ধাপে বাড়াতে হবে।" }); after = { daily_budget: Number(c.before.daily_budget), undo: "budget" }; q = `“${a.d.name}” অ্যাডের বাজেট আবার দিনে ${bn(Number(c.before.daily_budget))} ${m} করব?`; }
        else if (c.what === "end") { if (!c.before.end_time || Date.parse(c.before.end_time) < Date.now()) return json({ ok: false, message: "আগের শেষ তারিখ পার হয়ে গেছে, তাই ফেরানো যাচ্ছে না।" }); after = { end_time: c.before.end_time, undo: "end" }; q = `“${a.d.name}” অ্যাডের শেষ আবার ${bnTime(Date.parse(c.before.end_time))} করব?`; }
        else { after = { targeting: c.before.targeting, undo: "target" }; q = `“${a.d.name}” অ্যাডটা যাদের আগে দেখাত, আবার তাদেরই দেখাব?`; }
        keep = { targeting: a.d.adset?.targeting, end_time: a.d.adset?.end_time || null };
      }
      const { data: row, error } = await db.from("ad_changes").insert({ user_id: me.id, ad_id: id, name: String(a.d.name || "").slice(0, 200), what, before: { status: a.d.status, daily_budget: old, at: a.d.adset?.daily_budget ? a.d.adset.id : a.d.campaign?.id, adset: a.d.adset?.id, campaign: a.d.campaign?.id, adset_status: a.d.adset?.status, campaign_status: a.d.campaign?.status, ...(keep || {}) }, after }).select("id").single();
      if (error || !row) return json({ ok: false, message: "এখন করা গেল না, একটু পরে বলুন।" });
      return json({ ok: true, id: row.id, question: q });
    }
    if (action === "do") {
      if (String(body?.confirm || "") !== "YES") return json({ ok: false, message: "মালিকের হ্যাঁ ছাড়া অ্যাড বদলানো হয় না।" }, 400);
      const { data: c } = await db.from("ad_changes").select("*").eq("id", String(body?.id || "")).eq("user_id", me.id).eq("status", "asked").maybeSingle();
      const age = c ? Date.now() - Date.parse(c.created_at) : 0;
      if (!c || age > 15 * 60e3) return json({ ok: false, message: "এই প্রশ্নটা পুরনো হয়ে গেছে, আবার বলুন কী বদলাব।" });
      if (age < 2500) return json({ ok: false, message: "আগে মালিককে জিজ্ঞেস করতে হবে।" }, 400);
      const { data: mine } = await db.from("ad_changes").update({ status: "doing" }).eq("id", c.id).eq("status", "asked").select("id").maybeSingle(); // once only
      if (!mine) return json({ ok: false, message: "এটা আগেই করা হয়েছে।" });
      if (c.what === "signal") return json(await signalDo(db, me, c));
      const jobs: Array<[string, Record<string, string>]> = c.after?.targeting ? [[c.before.adset, { targeting: JSON.stringify(c.after.targeting) }]] : c.after?.end_time ? [[c.before.adset, { end_time: c.after.end_time }]]
        : c.what === "budget" || c.after?.undo === "budget" ? [[c.before.at, { daily_budget: String(Math.round(Number(c.after.daily_budget) * 100)) }]]
        : c.what === "pause" ? [[c.ad_id, { status: "PAUSED" }]]
        : [...(c.before.campaign_status !== "ACTIVE" ? [[c.before.campaign, { status: "ACTIVE" }] as [string, Record<string, string>]] : []), ...(c.before.adset_status !== "ACTIVE" ? [[c.before.adset, { status: "ACTIVE" }] as [string, Record<string, string>]] : []), [c.ad_id, { status: "ACTIVE" }]];
      for (const [id, p] of jobs) {
        const r = await call(T, id, p, true);
        if (!r.ok) { await db.from("ad_changes").update({ status: "failed", done_at: new Date().toISOString() }).eq("id", c.id); return json({ ok: false, message: err(r.d) }); }
      }
      const back = await call(T, c.ad_id, { fields: "status,effective_status,adset{daily_budget,end_time,targeting{age_min,age_max,genders}},campaign{daily_budget}" }); // read back from Facebook, not from hope
      const nowB = Number(back.d?.adset?.daily_budget || back.d?.campaign?.daily_budget || 0) / 100;
      if (c.after?.targeting || c.after?.end_time) { // 🔒 Dec 30 2026: read back too
        const g = back.d?.adset || {}, fine = c.after.end_time ? Math.abs(Date.parse(g.end_time || "") - Date.parse(c.after.end_time)) < 120000 : Number(g.targeting?.age_min || 18) === Number(c.after.targeting.age_min || 18) && Number(g.targeting?.age_max || 65) === Number(c.after.targeting.age_max || 65);
        await db.from("ad_changes").update({ status: fine ? "done" : "failed", done_at: new Date().toISOString() }).eq("id", c.id);
        await db.from("team_log").insert({ user_id: me.id, from_who: "ARIN", to_who: "ROSE", text: `মালিকের হ্যাঁ পেয়ে “${c.name}”: ${c.after.end_time ? "শেষের তারিখ" : "কারা দেখবে"} বদলেছি` }).then(() => null, () => null);
        return json({ ok: fine, status: back.d?.effective_status, message: fine ? `“${c.name}” অ্যাডে বদলটা হয়েছে। Facebook-এ মিলিয়ে দেখেছি। ৩ দিন পর ফল মিলিয়ে দেখা ভালো।` : "Facebook কাজটা নিয়েছে বলেনি। Ads Manager-এ একবার দেখুন।" });
      }
      const ok = c.what === "budget" || c.after?.undo === "budget" ? Math.abs(nowB - Number(c.after.daily_budget)) < 0.02 : back.d?.status === c.after.status;
      await db.from("ad_changes").update({ status: ok ? "done" : "failed", done_at: new Date().toISOString() }).eq("id", c.id);
      await db.from("team_log").insert({ user_id: me.id, from_who: "ARIN", to_who: "ROSE", text: `মালিকের হ্যাঁ পেয়ে “${c.name}”: ${c.what === "budget" ? `বাজেট ${c.before.daily_budget} → ${c.after.daily_budget}` : c.what === "pause" ? "বন্ধ করেছি" : "চালু করেছি"}` }).then(() => null, () => null);
      return json({ ok, status: back.d?.effective_status, budget: nowB, message: ok ? `“${c.name}” ${c.what === "budget" ? `অ্যাডের বাজেট এখন দিনে ${bn(nowB)}।` : c.what === "pause" ? "অ্যাডটা বন্ধ হয়েছে, আর খরচ হবে না।" : "অ্যাডটা চালু হয়েছে।"} Facebook-এ মিলিয়ে দেখেছি।` : "Facebook কাজটা নিয়েছে বলেনি। Ads Manager-এ একবার দেখুন।" });
    }
    return json({ ok: false, message: "unknown action" }, 400);
  } catch (e) { return json({ ok: false, message: String((e as Error)?.message || e).slice(0, 200) }, 500); }
});
