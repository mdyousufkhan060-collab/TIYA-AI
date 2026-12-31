// LOCKED (owner MD YOUSUF KHAN OK, Dec 5 2026 9:04 PM): NEW VIDEO AD — ROSE makes a whole Facebook / Instagram video ad
// in the SAME ad account he already uses (never a new account), through Meta's official Marketing API (no clicking):
//   ad_plan  → reads the account (currency, minimum budget, payment), ZAYAN writes the text, returns the full plan + total
//   ad_build → video → campaign → ad set → creative → ad, ALL PAUSED (call again until status "ready"); NAIRA checks it
//   ad_start → ACTIVE, only with confirm "YES" after the owner said yes to the exact plan and total
// Never touches payment (Meta does not allow it by API either): when the card / phone / page is missing, ROSE returns
// a fix link + the exact box to fill. Never changes, stops or deletes his other ads. Token: fb_ads.user_token (fb-page).
// Dec 7 2026 16:46 (owner): ads only on a video ALREADY POSTED on his Page (page_videos → plan.post_id → the ad uses that
// post itself, its likes and comments stay). Default budget 1 USD (130 Tk) a day; always built PAUSED; start only after YES.
import { type Orders, ordersButton, ordersGoal, ordersSet } from "../_shared/adOrders.ts";
import { type Audience, audienceNames, audienceSpec, findAudience, howMany } from "../_shared/adAudience.ts"; // 🔒 Dec 31 2026: who sees it
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { agentKeys, noKeyLine } from "../_shared/agentKeys.ts"; // 🔒 Dec 15 2026: Business only · Premium tokens or own key
import { nairaProblem } from "../_shared/nairaCheck.ts"; // 🔒 Dec 15 2026: NAIRA checks ZAYAN's text

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
const G = "https://graph.facebook.com/v25.0";

async function gget(path: string, params: Record<string, string>) {
  const r = await fetch(`${G}/${path}?${new URLSearchParams(params)}`, { signal: AbortSignal.timeout(30000) }).catch(() => null);
  const d = r ? await r.json().catch(() => null) : null;
  return { ok: !!r?.ok && !d?.error, d };
}
async function gpost(path: string, params: Record<string, string>) {
  const r = await fetch(`${G}/${path}`, { method: "POST", body: new URLSearchParams(params), signal: AbortSignal.timeout(90000) }).catch(() => null);
  const d = r ? await r.json().catch(() => null) : null;
  return { ok: !!r?.ok && !d?.error, d };
}
const emsg = (d: any) => String(d?.error?.error_user_msg || d?.error?.message || "Facebook did not answer").replace(/access_token=[^&\s]+/g, "");

/** a Facebook error → Bengali words + where to fix it (payment is always done by the owner himself) */
function fix(d: any, act: string) {
  const m = emsg(d), n = act.replace(/^act_/, "");
  const t = `${m} ${d?.error?.error_user_title || ""}`;
  const low = m.match(/budget must be (?:more than|at least)\D{0,6}([\d.,]+)/i); // 🔒 Dec 28 2026 (test on his account): an ad for messages needs more a day than the account's own minimum
  if (low) { const n = Number(low[1].replace(/,/g, "")); return { message: `Facebook বলছে, এই ধরনের অ্যাডে দিনে ${n}-এর বেশি লাগবে।`, fix_url: "", fix_step: "", raw: m, need_budget: n >= 100 ? Math.ceil((n + 1) / 5) * 5 : Math.round((n + 0.1) * 100) / 100 }; }
  if (/payment|funding|billing|card/i.test(t)) return { message: "এই Ad Account-এ পেমেন্ট মেথড নেই। কার্ড আপনাকে নিজে যোগ করতে হবে।", fix_url: `https://business.facebook.com/billing_hub/payment_settings/?asset_id=${n}`, fix_step: "Payment settings পাতায় Add payment method চাপুন → কার্ডের তথ্য দিন → Save। তারপর ROSE-কে বলুন \"আবার চালাও\"।", raw: m };
  if (/phone|verif|security check|confirm your identity/i.test(t)) return { message: "Facebook ফোন নাম্বার যাচাই চাইছে।", fix_url: `https://adsmanager.facebook.com/adsmanager/manage/campaigns?act=${n}`, fix_step: "Ads Manager খুললে উপরে Verify / Add phone number আসবে → নাম্বার দিন → SMS-এর কোড দিন। তারপর ROSE-কে বলুন \"আবার চালাও\"।", raw: m };
  if (/permission|ads_management|\(#200\)|\(#10\)|not authorized/i.test(t)) return { message: "অ্যাড বানানোর অনুমতি (ads_management) ROSE পায়নি।", fix_url: "", fix_step: "Tracking & Pixels › META BUSINESS & ADS › CONNECT ADS আবার চাপুন, অনুমতির পাতায় সব কিছুতে হ্যাঁ দিন।", raw: m };
  if (/page/i.test(t)) return { message: "এই পেজটা দিয়ে এই Ad Account-এ অ্যাড চালানোর অনুমতি নেই।", fix_url: "https://business.facebook.com/settings/pages", fix_step: "Business settings › Pages-এ পেজটা খুলে এই Ad Account-কে যোগ করুন, অথবা অন্য পেজ বাছুন।", raw: m };
  return { message: m, fix_url: "", fix_step: "", raw: m };
}

// 🔒 Dec 15 2026 (owner OK): ZAYAN writes with the RIGHT key (_shared/agentKeys.ts: Business only; Premium → our server key
// from his tokens; else his own key; never ours for free) and NAIRA checks the text (_shared/nairaCheck.ts) before he sees it.
async function zayan(db: any, brief: string, uid: string, email: string): Promise<{ text: string; headline: string } | { error: string } | null> {
  const k = await agentKeys(db, uid, email);
  if (!k.keys.length) return { error: noKeyLine(k.why) };
  const keys = k.keys;
  const sys = `You are ZAYAN, ROSE's marketing writer. Write a Facebook / Instagram video ad in Bengali for Bangladesh. Reply ONLY JSON {"text":"primary text, 2-4 short lines, a hook first, 1-2 fitting emoji, no hashtags spam, max 400 chars","headline":"max 40 chars"}. Never promise things the brief does not say. No prices unless the brief gives them. No phone numbers unless the brief gives them.`;
  for (const k of keys.slice(0, 4)) {
    for (const model of ["gemini-3.5-flash", "gemini-3.5-flash-lite", "gemini-2.5-flash"]) { // Dec 6 2026: old 2.x models gave no text → "এখনই দেখুন" only
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: "POST", headers: { "x-goog-api-key": k, "Content-Type": "application/json" }, signal: AbortSignal.timeout(25000),
        body: JSON.stringify({ systemInstruction: { parts: [{ text: sys }] }, contents: [{ role: "user", parts: [{ text: brief }] }], generationConfig: { temperature: 0.7, maxOutputTokens: 1500, responseMimeType: "application/json" } }),
      }).catch(() => null);
      const d = r ? await r.json().catch(() => null) : null;
      const t = d?.candidates?.[0]?.content?.parts?.map((p: any) => p.text || "").join("") || "";
      try {
        const j = JSON.parse(t.match(/\{[\s\S]*\}/)?.[0] || "null");
        if (j?.text && !nairaProblem(`${j.text} ${j.headline || ""}`, brief)) return { text: String(j.text).slice(0, 600), headline: String(j.headline || "").slice(0, 60) };
      } catch { /* next */ }
    }
  }
  return null;
}

/** Dhaka time (UTC+6) → ISO with offset */
function dhaka(d: Date) {
  const x = new Date(+d + 6 * 3600e3);
  return x.toISOString().slice(0, 19) + "+0600";
}
function startAt(when: string) {
  if (when === "now") return new Date(Date.now() + 10 * 60e3);
  // next 00:01 in Dhaka
  const now = new Date(Date.now() + 6 * 3600e3);
  const t = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1, 0, 1) - 6 * 3600e3;
  return new Date(t);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const db = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "");
    const tok = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    const { data: u } = await db.auth.getUser(tok);
    if (!u?.user) return json({ ok: false, message: "লগইন করা নেই।" }, 401);
    const uid = u.user.id;
    const body = await req.json().catch(() => ({}));
    const action = String(body?.action || "");
    const { data: f } = await db.from("fb_ads").select("user_token,ad_account_id").eq("user_id", uid).maybeSingle();
    if (!f?.user_token || !f.ad_account_id) return json({ ok: false, message: "Facebook Ad Account যুক্ত নেই।", fix_step: "Tracking & Pixels › META BUSINESS & ADS › CONNECT ADS চাপুন।" });
    const T = f.user_token, ACT = f.ad_account_id;
    const log = (who: string, text: string) => db.from("team_log").insert({ user_id: uid, from_who: who, to_who: "ROSE", text: text.slice(0, 500) });

    // ---------- 0. his Page's posted videos (newest first) ----------
    if (action === "page_videos") {
      const { data: pages } = await db.from("fb_pages").select("page_id,name,token").eq("user_id", uid);
      const page = (pages || []).find((p: any) => p.page_id === body?.page_id) || (pages || [])[0];
      if (!page) return json({ ok: false, message: "কোনো Facebook পেজ যুক্ত নেই।", fix_step: "META BUSINESS & ADS › CONNECT ADS চাপুন, অনুমতির পাতায় পেজটা বাছুন।" });
      const r = await gget(`${page.page_id}/posts`, { fields: "id,message,created_time,permalink_url,full_picture,attachments{media_type,type}", limit: "25", access_token: page.token });
      if (!r.ok) return json({ ok: false, message: emsg(r.d) });
      const vids = (r.d?.data || []).filter((x: any) => (x.attachments?.data || []).some((a: any) => /video/i.test(String(a.media_type || a.type || ""))))
        .slice(0, 10).map((x: any) => ({ post_id: String(x.id), text: String(x.message || "").slice(0, 120), at: x.created_time, link: x.permalink_url, picture: x.full_picture || "" }));
      return json({ ok: true, page: { id: page.page_id, name: page.name }, pages: (pages || []).map((p: any) => ({ page_id: p.page_id, name: p.name })), videos: vids });
    }

    // ---------- 1. PLAN (nothing is made yet) ----------
    if (action === "ad_plan") {
      const a = await gget(ACT, { fields: "name,account_status,currency,min_daily_budget,funding_source_details,disable_reason", access_token: T });
      if (!a.ok) return json({ ok: false, ...fix(a.d, ACT) });
      const cur = String(a.d.currency || "USD");
      const min0 = Number(a.d.min_daily_budget || 0) / 100, min = body?.goal === "messages" && min0 ? (min0 >= 100 ? Math.ceil((min0 * 1.25) / 5) * 5 : Math.ceil(min0 * 125) / 100) : min0; // 🔒 Dec 28 2026: messages need a little more than the account's minimum
      const notes: string[] = [];
      let budget = Number(body?.budget) || (cur === "BDT" ? 130 : 1);
      if (min && budget < min) { budget = Math.ceil(min); notes.push(`Facebook-এ এই অ্যাকাউন্টে দিনে কমপক্ষে ${min} ${cur} লাগে, তাই বাজেট ${budget} ${cur} ধরেছি।`); }
      const days = Math.min(30, Math.max(1, Math.round(Number(body?.days) || 5)));
      const when = body?.start === "now" ? "now" : "00:01";
      const st = startAt(when), en = new Date(+st + days * 864e5 - 60e3);
      const { data: pages } = await db.from("fb_pages").select("page_id,name").eq("user_id", uid);
      const page = (pages || []).find((p: any) => p.page_id === body?.page_id) || (pages || [])[0];
      if (!page) return json({ ok: false, message: "কোনো Facebook পেজ যুক্ত নেই।", fix_step: "META BUSINESS & ADS › CONNECT ADS চাপুন, অনুমতির পাতায় পেজটা বাছুন।" });
      const link = String(body?.link || "").trim();
      const postAd = /^\d+_\d+$/.test(String(body?.post_id || ""));
      if (!postAd && !/^https?:\/\//.test(link)) return json({ ok: false, message: "অ্যাডের লিংক (ওয়েবসাইট) দিন।" });
      let text = String(body?.text || "").trim(), headline = String(body?.headline || "").trim();
      if (postAd && !text) text = "(Page post-এর নিজের লেখাই থাকবে)";
      if (!text) {
        const z = await zayan(db, `Business: ${page.name}. Website: ${link}. What the video shows / owner's words: ${String(body?.brief || "").slice(0, 600) || "(none)"}`, uid, String(u.user.email || ""));
        if (z && "error" in z) return json({ ok: false, message: z.error });
        if (z) { text = z.text; headline = headline || z.headline; void log("ZAYAN", `অ্যাডের লেখা লিখেছি (NAIRA দেখেছে): ${z.headline}`); }
        else text = `${page.name} — এখনই দেখুন 👇`;
      }
      // 🔒 Dec 30 2026 (owner 17:46, adListsRun.ts): ARIN's two lists of THIS ad account: cancelled / returned are left out; "looked" = only people who looked and did not buy
      const { data: ls } = await db.from("ad_lists").select("kind,list_id,people,name").eq("user_id", uid).eq("account_id", ACT).not("list_id", "is", null);
      const lk = (ls || []).filter((x: any) => x.kind === "looked"), cx = (ls || []).filter((x: any) => x.kind === "cancelled");
      if (body?.who === "looked" && !lk.some((x: any) => Number(x.people) >= 100)) return json({ ok: false, message: lk.length ? "যারা দেখে কেনেনি, সেই তালিকায় এখনো যথেষ্ট মানুষ হয়নি। আরও কিছুদিন লাগবে, এখন সবার জন্য অ্যাড চালানো যাবে।" : "এই অ্যাড অ্যাকাউন্টে এখনো “দেখেছে, কেনেনি” তালিকা নেই। আগে তালিকা বানাতে বলুন।" });
      if (body?.who === "looked") notes.push("শুধু তাদের দেখাবে, যারা ৩০ দিনে দোকান দেখেছে কিন্তু কেনেনি।");
      if (cx.length) notes.push("যারা অর্ডার বাতিল বা ফেরত দিয়েছে, তারা বাদ থাকবে।");
      let orders: Orders | null = null; // 🔒 Dec 30 2026 20:05 (_shared/adOrders.ts)
      if (postAd && body?.goal === "orders") { const o = await ordersGoal(db, uid, String(u.user.email || "").toLowerCase(), T, ACT, String(body?.shop || "")); if ("problem" in o) return json({ ok: false, message: o.problem }); orders = o; notes.push(...o.notes); }
      // 🔒 Dec 31 2026 15:25 (owner): ARIN's own choice of people, looked up in Meta's list (_shared/adAudience.ts)
      let aud: Audience | null = null, people = 0;
      const lo = Math.min(64, Math.max(18, Math.round(Number(body?.age_min) || 18))), hi = Math.max(lo + 1, Math.min(65, Math.round(Number(body?.age_max) || 65)));
      if (body?.audience && body?.who !== "looked") {
        aud = await findAudience(body.audience, T);
        if (aud) { people = await howMany(ACT, { ...audienceSpec(aud), age_min: lo, age_max: hi }, T); if (people && people < 100000 && !aud.cities.length) notes.push("এই দলটা ছোট, একই মানুষ বারবার দেখবে। একটু বড় করলে ভালো হয়।"); }
        if (aud?.missing.length) notes.push(`Facebook-এর তালিকায় পাওয়া যায়নি, তাই বাদ: ${aud.missing.join(", ")}`);
        else if (!aud) notes.push("আলাদা কোনো দল Facebook-এর তালিকায় পাওয়া যায়নি, তাই বয়স ধরে সবাইকে দেখাবে।");
      }
      const funded = Boolean(a.d.funding_source_details?.id || a.d.funding_source_details?.display_string);
      if (!funded) notes.push("এই অ্যাকাউন্টে এখনো পেমেন্ট মেথড দেখা যাচ্ছে না। অ্যাড বানানো যাবে, কিন্তু চালু করার আগে কার্ড আপনাকে নিজে যোগ করতে হবে।");
      if (Number(a.d.account_status) !== 1) notes.push("এই Ad Account এখন চালু (Active) নেই।");
      return json({
        ok: true,
        plan: {
          account: { id: ACT, name: a.d.name, currency: cur, funded, status: a.d.account_status },
          page: { id: page.page_id, name: page.name }, pages: pages || [],
          budget, days, total: Math.round(budget * days * 100) / 100, currency: cur, start: when,
          start_at: dhaka(st), end_at: dhaka(en), country: "BD", age_min: Math.min(64, Math.max(18, Math.round(Number(body?.age_min) || 18))), age_max: Math.max(Math.min(64, Math.max(18, Number(body?.age_min) || 18)) + 1, Math.min(65, Math.round(Number(body?.age_max) || 65))),
          orders: orders ? { shop: orders.shop, pixel: orders.pixel, event: orders.event, link: orders.link } : undefined, // 🔒 Dec 30 2026 20:05: orders on the shop website
          goal: postAd && body?.goal === "messages" ? "messages" : undefined, // 🔒 Dec 28 2026 (owner 14:37): an ad that brings Messenger messages
          audience: aud || undefined, who_line: aud ? audienceNames(aud) + (aud.gender ? ` (${aud.gender === "men" ? "পুরুষ" : "নারী"})` : "") : undefined, people: people || undefined,
          only: body?.who === "looked" ? lk.filter((x: any) => Number(x.people) >= 100).map((x: any) => x.list_id) : undefined, leave_out: cx.length ? cx.map((x: any) => x.list_id) : undefined, // Dec 30 2026
          text, headline, link, button: "LEARN_MORE",
          post_id: /^\d+_\d+$/.test(String(body?.post_id || "")) ? String(body.post_id) : undefined,
        },
        notes,
        fix: funded ? null : fix({ error: { message: "payment" } }, ACT),
      });
    }

    // ---------- 2. BUILD everything PAUSED (call again until ready) ----------
    if (action === "ad_build") {
      let job: any = null;
      if (body?.job_id) {
        const { data } = await db.from("fb_ad_jobs").select("*").eq("id", body.job_id).eq("user_id", uid).maybeSingle();
        job = data;
      } else {
        const plan = body?.plan, path = String(body?.video_path || "");
        const fromPost = /^\d+_\d+$/.test(String(plan?.post_id || ""));
        if ((!fromPost && !plan?.link) || (!fromPost && !path.startsWith(uid + "/")) || !plan) return json({ ok: false, message: "ভিডিও বা প্ল্যান পাওয়া যায়নি।" });
        if (plan.account?.id && plan.account.id !== ACT) return json({ ok: false, message: "Ad Account বদলে গেছে, আবার প্ল্যান করুন।" });
        const { data } = await db.from("fb_ad_jobs").insert({ user_id: uid, plan, video_path: fromPost ? null : path, status: "building" }).select().single();
        job = data;
        void log("ZAYAN", "অ্যাড বানানো শুরু করেছি (বন্ধ অবস্থায়)।");
      }
      if (!job) return json({ ok: false, message: "কাজটা পাওয়া যায়নি।" });
      if (job.status === "ready" || job.status === "active") return json({ ok: true, job_id: job.id, status: job.status, check: job.plan?.check || [] });
      if (body?.job_id && Number(body?.budget) > 0 && !job.adset_id && job.status === "failed") { // 🔒 Dec 28 2026: the owner agreed to the budget Facebook asks for → the same job goes on
        const b = Math.round(Number(body.budget) * 100) / 100;
        job.plan = { ...job.plan, budget: b, total: Math.round(b * Number(job.plan.days) * 100) / 100 };
        await db.from("fb_ad_jobs").update({ plan: job.plan, status: "building", note: null }).eq("id", job.id);
      }
      const P = job.plan;
      const upd = (x: Record<string, unknown>) => db.from("fb_ad_jobs").update({ ...x, updated_at: new Date().toISOString() }).eq("id", job.id);
      const fail = async (d: any) => { const x = fix(d, ACT); await upd({ status: "failed", note: x.raw.slice(0, 300) }); return json({ ok: false, job_id: job.id, status: "failed", ...x }); };
      const name = `ROSE ${P.page?.name || "Ad"} ${new Date().toISOString().slice(0, 10)}`;

      // a. video → the ad account's video library (Facebook fetches it from ROSE's storage)
      const POST = /^\d+_\d+$/.test(String(P.post_id || "")) ? String(P.post_id) : "";
      if (!job.video_id && !POST) {
        const { data: s } = await db.storage.from("reel-uploads").createSignedUrl(job.video_path, 7200);
        if (!s?.signedUrl) return await fail({ error: { message: "ভিডিওটা সার্ভারে পাওয়া যায়নি।" } });
        const v = await gpost(`${ACT}/advideos`, { file_url: s.signedUrl, name, access_token: T });
        if (!v.ok || !v.d?.id) return await fail(v.d);
        job.video_id = String(v.d.id);
        await upd({ video_id: job.video_id });
      }
      // b. campaign (Traffic, own ad set budget)
      if (!job.campaign_id) {
        const c = await gpost(`${ACT}/campaigns`, { name, objective: P.orders ? "OUTCOME_SALES" : POST ? "OUTCOME_ENGAGEMENT" : "OUTCOME_TRAFFIC", status: "PAUSED", special_ad_categories: "[]", is_adset_budget_sharing_enabled: "false", access_token: T });
        if (!c.ok || !c.d?.id) return await fail(c.d);
        job.campaign_id = String(c.d.id);
        await upd({ campaign_id: job.campaign_id });
      }
      // c. ad set: budget per day, Bangladesh, age, start / end
      if (!job.adset_id) {
        const s = await gpost(`${ACT}/adsets`, {
          name: `${name} · BD ${P.age_min}+`, campaign_id: job.campaign_id, status: "PAUSED",
          daily_budget: String(Math.round(Number(P.budget) * 100)), billing_event: "IMPRESSIONS", optimization_goal: POST ? (P.goal === "messages" ? "CONVERSATIONS" : "THRUPLAY") : "LINK_CLICKS", ...(POST && P.goal === "messages" ? { promoted_object: JSON.stringify({ page_id: P.page.id }) } : {}),
          bid_strategy: "LOWEST_COST_WITHOUT_CAP", destination_type: POST ? (P.goal === "messages" ? "MESSENGER" : "ON_VIDEO") : "WEBSITE", // a Page video post: more people watch it
          ...(P.orders ? ordersSet(P) : {}),
          targeting: JSON.stringify({ ...audienceSpec(P.audience, P.country || "BD"), age_min: P.age_min || 18, age_max: P.age_max || 65, targeting_automation: { advantage_audience: 0 },
            ...(P.only?.length ? { custom_audiences: P.only.map((x: string) => ({ id: String(x) })) } : {}), ...(P.leave_out?.length ? { excluded_custom_audiences: P.leave_out.map((x: string) => ({ id: String(x) })) } : {}) }),
          start_time: P.start === "now" ? dhaka(new Date(Date.now() + 10 * 60e3)) : P.start_at, end_time: P.end_at, access_token: T,
        });
        if (!s.ok || !s.d?.id) return await fail(s.d);
        job.adset_id = String(s.d.id);
        await upd({ adset_id: job.adset_id });
      }
      // d. wait for Facebook to finish the video (the app calls again)
      if (!job.creative_id && POST) {
        // the ad is the Page post itself (same video, its likes and comments stay)
        const c = await gpost(`${ACT}/adcreatives`, { name: `${name} · post`, object_story_id: POST, ...(P.goal === "messages" ? { call_to_action: JSON.stringify({ type: "MESSAGE_PAGE", value: { app_destination: "MESSENGER" } }) } : P.orders ? { call_to_action: ordersButton(P) } : {}), access_token: T });
        if (!c.ok || !c.d?.id) return await fail(c.d);
        job.creative_id = String(c.d.id);
        await upd({ creative_id: job.creative_id });
      }
      if (!job.creative_id) {
        const v = await gget(job.video_id, { fields: "status,picture", access_token: T });
        const vs = String(v.d?.status?.video_status || "");
        if (vs === "error") return await fail({ error: { message: "Facebook ভিডিওটা নিতে পারেনি (ফরম্যাট ঠিক নেই)। MP4 ভিডিও দিন।" } });
        if (vs !== "ready") return json({ ok: true, job_id: job.id, status: "video", message: "Facebook ভিডিওটা তৈরি করছে…" });
        const th = await gget(`${job.video_id}/thumbnails`, { access_token: T });
        const img = th.d?.data?.find((x: any) => x.is_preferred)?.uri || th.d?.data?.[0]?.uri || v.d?.picture;
        const sep = P.link.includes("?") ? "&" : "?";
        const link = `${P.link}${sep}utm_source=facebook&utm_medium=paid&utm_campaign=rose_video_ad`;
        const spec = { page_id: P.page.id, video_data: { video_id: job.video_id, image_url: img, message: P.text, title: P.headline || undefined, call_to_action: { type: P.button || "LEARN_MORE", value: { link } } } };
        const base = { name: `${name} · creative`, object_story_spec: JSON.stringify(spec), access_token: T };
        let c = await gpost(`${ACT}/adcreatives`, { ...base, degrees_of_freedom_spec: JSON.stringify({ creative_features_spec: { standard_enhancements: { enroll_status: "OPT_OUT" } } }) });
        if (!c.ok) c = await gpost(`${ACT}/adcreatives`, base);
        if (!c.ok || !c.d?.id) return await fail(c.d);
        job.creative_id = String(c.d.id);
        await upd({ creative_id: job.creative_id });
      }
      // e. the ad itself (paused)
      if (!job.ad_id) {
        const a = await gpost(`${ACT}/ads`, { name: `${name} · ad`, adset_id: job.adset_id, creative: JSON.stringify({ creative_id: job.creative_id }), status: "PAUSED", access_token: T });
        if (!a.ok || !a.d?.id) return await fail(a.d);
        job.ad_id = String(a.d.id);
        await upd({ ad_id: job.ad_id });
      }
      // f. NAIRA reads everything back from Facebook and checks it against the plan
      const [cc, ss, aa] = await Promise.all([
        gget(job.campaign_id, { fields: "objective,status", access_token: T }),
        gget(job.adset_id, { fields: "daily_budget,start_time,end_time,targeting,status", access_token: T }),
        gget(job.ad_id, { fields: "status,effective_status,issues_info", access_token: T }),
      ]);
      const check = [
        { k: "Ad account", ok: true, v: `${P.account?.name || ACT} (${P.currency})` },
        { k: "Page", ok: true, v: P.page?.name },
        { k: "Budget", ok: Number(ss.d?.daily_budget) === Math.round(Number(P.budget) * 100), v: `${P.budget} ${P.currency} / day` },
        { k: "Days", ok: Boolean(ss.d?.end_time), v: `${P.days} · total ${P.total} ${P.currency}` },
        { k: "Area · Age", ok: P.audience?.cities?.length ? (ss.d?.targeting?.geo_locations?.cities || []).length === P.audience.cities.length : JSON.stringify(ss.d?.targeting?.geo_locations?.countries || []).includes(P.country || "BD"), v: `${P.audience?.cities?.length ? P.audience.cities.map((c: any) => c.name).join(", ") : "Bangladesh"} · ${P.age_min}+` },
        ...(P.audience ? [{ k: "Who", ok: [...(P.audience.behaviors || []), ...(P.audience.interests || [])].every((x: any) => JSON.stringify(ss.d?.targeting?.flexible_spec || []).includes(`"${x.id}"`)), v: P.who_line }] : []),
        ...(P.goal === "messages" ? [{ k: "Brings", ok: true, v: "Messenger messages" }] : []),
        ...(P.orders ? [{ k: "Brings", ok: cc.d?.objective === "OUTCOME_SALES", v: `orders · ${P.orders.link}` }] : []),
        { k: "Video · Text · Button", ok: Boolean(job.creative_id), v: POST ? "Page post (its own text)" : "Learn more" },
        { k: "Paused until your YES", ok: aa.d?.status === "PAUSED" && cc.d?.status === "PAUSED", v: "PAUSED" },
      ];
      const issues = (aa.d?.issues_info || []).map((i: any) => String(i.error_summary || i.error_message || "")).filter(Boolean);
      const allOk = check.every((c) => c.ok) && !issues.length;
      await upd({ status: "ready", plan: { ...P, check, issues } });
      void log("NAIRA", allOk ? `অ্যাড মিলিয়ে দেখেছি, সব ঠিক আছে। মোট ${P.total} ${P.currency}। মালিকের হ্যাঁ-এর অপেক্ষা।` : `অ্যাডে সমস্যা: ${issues.join(", ") || check.filter((c) => !c.ok).map((c) => c.k).join(", ")}`);
      return json({ ok: true, job_id: job.id, status: "ready", check, issues, all_ok: allOk });
    }

    // ---------- 3. START (only after the owner's YES to the exact plan and total) ----------
    if (action === "ad_start") {
      if (String(body?.confirm || "") !== "YES") return json({ ok: false, message: "মালিকের হ্যাঁ ছাড়া অ্যাড চালু হয় না।" }, 400);
      const { data: job } = await db.from("fb_ad_jobs").select("*").eq("id", body?.job_id).eq("user_id", uid).maybeSingle();
      if (!job?.ad_id) return json({ ok: false, message: "অ্যাডটা এখনো তৈরি হয়নি।" });
      for (const id of [job.campaign_id, job.adset_id, job.ad_id]) {
        const r = await gpost(id, { status: "ACTIVE", access_token: T });
        if (!r.ok) {
          const x = fix(r.d, ACT);
          await db.from("fb_ad_jobs").update({ note: x.raw.slice(0, 300), updated_at: new Date().toISOString() }).eq("id", job.id);
          return json({ ok: false, job_id: job.id, ...x });
        }
      }
      await db.from("fb_ad_jobs").update({ status: "active", updated_at: new Date().toISOString() }).eq("id", job.id);
      void log("ROSE", `মালিকের হ্যাঁ পেয়ে অ্যাড চালু করেছি: ${job.plan?.budget} ${job.plan?.currency} প্রতিদিন, ${job.plan?.days} দিন।`);
      return json({ ok: true, status: "active", ads_manager: `https://adsmanager.facebook.com/adsmanager/manage/ads?act=${ACT.replace(/^act_/, "")}&selected_ad_ids=${job.ad_id}` });
    }

    if (action === "ad_jobs") {
      const { data } = await db.from("fb_ad_jobs").select("id,status,plan,note,created_at").eq("user_id", uid).order("created_at", { ascending: false }).limit(10);
      return json({ ok: true, jobs: data || [] });
    }
    return json({ ok: false, message: "unknown action" }, 400);
  } catch (e) {
    return json({ ok: false, message: String((e as Error)?.message || e).slice(0, 300) }, 500);
  }
});
