// LOCKED (owner, Nov 29 2026 10:10 PM): PAGE VIDEO · REELS — his Facebook Pages through Meta's OFFICIAL API (no phone, no
// tapping). login_url → Meta's own permission page → connect (code → long-lived Page tokens, kept only on the server)
// → reel (upload from ROSE storage, post now or schedule, Reel). Page tokens never go to the app. App secret: Supabase
// secret FB_APP_SECRET (he sets it himself); App ID / login configuration ID are public.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { agentKeys, noKeyLine } from "../_shared/agentKeys.ts"; // 🔒 Dec 15 2026: Business only · Premium tokens or own key
import { nairaProblem } from "../_shared/nairaCheck.ts"; // 🔒 Dec 15 2026: NAIRA checks ZAYAN's caption

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
const G = "https://graph.facebook.com/v25.0";
const APP_ID = Deno.env.get("FB_APP_ID") || "3645208175637025";
// Dec 4 2026 (owner): + pages_messaging (MIRA answers Messenger, incl. click-to-Messenger ads) + ads_read (ROSE reads his ad results)
const SCOPES = "pages_show_list,pages_read_engagement,pages_manage_posts,pages_manage_engagement,pages_read_user_content,publish_video,pages_messaging,ads_read,ads_management,business_management";
// Dec 5 2026 (owner OK): + ads_management — NEW VIDEO AD (fb-ad-create) builds his ad PAUSED and starts it only after his YES

async function gget(path: string, params: Record<string, string>) {
  const r = await fetch(`${G}/${path}?${new URLSearchParams(params)}`, { signal: AbortSignal.timeout(30000) }).catch(() => null);
  const d = r ? await r.json().catch(() => null) : null;
  return { ok: !!r?.ok, d };
}
async function gpost(path: string, params: Record<string, string>) {
  const r = await fetch(`${G}/${path}`, { method: "POST", body: new URLSearchParams(params), signal: AbortSignal.timeout(60000) }).catch(() => null);
  const d = r ? await r.json().catch(() => null) : null;
  return { ok: !!r?.ok, d };
}
const err = (d: any) => String(d?.error?.error_user_msg || d?.error?.message || "Facebook did not answer").replace(/access_token=[^&\s]+/g, "");

const FB_RETURN = "https://www.myrosebd.com/app/fb-connect";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const db = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "");
    const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    const body = await req.json().catch(() => ({}));
    const action = String(body?.action || "");
    // 🔒 Dec 18 2026 (owner: "কানেক্ট হয় না"): Facebook's page may open OUTSIDE ROSE (phone app → Chrome / Facebook app,
    // PC app → browser), where nobody is signed in. login_url keeps a one-time random state for the signed-in user;
    // connect with that state (≤15 min, used once) finishes for HIM. Without a state the old sign-in rule stays.
    let uid = "", email = "";
    const fbState = String(body?.state || "");
    if (action === "connect" && /^[a-f0-9]{48}$/.test(fbState)) {
      const { data: st } = await db.from("fb_connect_states").delete().eq("state", fbState).select("user_id,created_at").maybeSingle();
      if (!st || Date.now() - new Date(st.created_at).getTime() > 15 * 60 * 1000) return json({ ok: false, message: "লিংকের সময় শেষ। ROSE থেকে আবার CONNECT চাপুন।" }, 400);
      uid = st.user_id;
    } else {
      const { data: u } = await db.auth.getUser(token);
      if (!u?.user) return json({ ok: false, message: "লগইন করা নেই।" }, 401);
      uid = u.user.id; email = String(u.user.email || "");
    }
    const secret = Deno.env.get("FB_APP_SECRET") || "";
    const configId = Deno.env.get("FB_CONFIG_ID") || "1687092599434046";

    if (action === "status") return json({ ok: true, ready: !!secret, config: !!configId });

    if (action === "login_url") {
      // Dec 18 2026: always OUR return page (the PC app / phone app may not be on myrosebd.com)
      const redirect = FB_RETURN;
      const stArr = new Uint8Array(24); crypto.getRandomValues(stArr);
      const state = [...stArr].map((b) => b.toString(16).padStart(2, "0")).join("");
      await db.from("fb_connect_states").delete().lt("created_at", new Date(Date.now() - 3600000).toISOString());
      await db.from("fb_connect_states").insert({ state, user_id: uid });
      const p: Record<string, string> = { client_id: APP_ID, redirect_uri: redirect, response_type: "code", state };
      if (configId) p.config_id = configId; else p.scope = SCOPES;
      return json({ ok: true, url: `https://www.facebook.com/v25.0/dialog/oauth?${new URLSearchParams(p)}` });
    }

    if (action === "connect") {
      if (!secret) return json({ ok: false, message: "সার্ভারে FB_APP_SECRET বসানো নেই। Supabase → Edge Functions → Secrets-এ বসাতে হবে।" }, 400);
      const code = String(body?.code || ""), redirect = fbState ? FB_RETURN : String(body?.redirect || "");
      const t1 = await gget("oauth/access_token", { client_id: APP_ID, client_secret: secret, redirect_uri: redirect, code });
      if (!t1.ok || !t1.d?.access_token) return json({ ok: false, message: "Facebook অনুমতি নিতে পারিনি: " + err(t1.d) }, 400);
      const t2 = await gget("oauth/access_token", { grant_type: "fb_exchange_token", client_id: APP_ID, client_secret: secret, fb_exchange_token: t1.d.access_token });
      const userToken = t2.d?.access_token || t1.d.access_token;
      const pages = await gget("me/accounts", { fields: "id,name,access_token,picture{url}", limit: "100", access_token: userToken });
      const list = (pages.d?.data || []).filter((p: any) => p?.id && p?.access_token);
      // Pages kept in a Business portfolio may not come in me/accounts: read the Page IDs he granted from the
      // token's granular scopes and fetch each one directly with his token.
      const dbg = await gget("debug_token", { input_token: userToken, access_token: `${APP_ID}|${secret}` });
      const granted = new Set<string>();
      for (const g of dbg.d?.data?.granular_scopes || []) {
        if (/^pages_/.test(String(g?.scope || ""))) for (const id of g?.target_ids || []) granted.add(String(id));
      }
      for (const id of granted) {
        if (list.some((p: any) => String(p.id) === id)) continue;
        const one = await gget(id, { fields: "id,name,access_token,picture{url}", access_token: userToken });
        if (one.d?.id && one.d?.access_token) list.push(one.d);
      }
      if (!list.length) return json({ ok: false, message: "কোনো পেজ পাওয়া যায়নি। অনুমতির পাতায় পেজগুলো বেছে নিয়েছিলেন তো?" }, 400);
      await db.from("fb_pages").delete().eq("user_id", uid);
      await db.from("fb_pages").insert(list.map((p: any) => ({ user_id: uid, page_id: p.id, name: p.name, picture: p.picture?.data?.url || null, token: p.access_token })));
      // PAGE INBOX: the app's webhook (set here with the app token, so nobody has to fill it in Meta's dashboard),
      // then ask Facebook to tell ROSE (fb-webhook) about new posts and comments on these Pages
      await gpost(`${APP_ID}/subscriptions`, {
        object: "page", fields: "feed", include_values: "true",
        callback_url: `${Deno.env.get("SUPABASE_URL")}/functions/v1/fb-webhook`,
        verify_token: Deno.env.get("FB_VERIFY_TOKEN") || "rose_myrosebd_inbox",
        access_token: `${APP_ID}|${secret}`,
      });
      const subs = await Promise.all(list.map((p: any) => gpost(`${p.id}/subscribed_apps`, { subscribed_fields: "feed", access_token: p.access_token })));
      // Messenger too (its own call: a Page without pages_messaging must not lose the comment feed)
      await gpost(`${APP_ID}/subscriptions`, {
        object: "page", fields: "messages", include_values: "true",
        callback_url: `${Deno.env.get("SUPABASE_URL")}/functions/v1/fb-webhook`,
        verify_token: Deno.env.get("FB_VERIFY_TOKEN") || "rose_myrosebd_inbox",
        access_token: `${APP_ID}|${secret}`,
      });
      const msgSubs = await Promise.all(list.map((p: any) => gpost(`${p.id}/subscribed_apps`, { subscribed_fields: "feed,messages", access_token: p.access_token })));
      const listening = subs.filter((s) => s.ok && s.d?.success).length;
      // ADS (ads_read granted): keep his long-lived user token on the server and the list of his ad accounts
      const acc = await gget("me/adaccounts", { fields: "id,name,account_status,currency,business{id,name}", limit: "50", access_token: userToken });
      if (acc.ok && Array.isArray(acc.d?.data)) {
        const accounts = acc.d.data.map((a: any) => ({ id: a.id, name: a.name, status: a.account_status, currency: a.currency, business_id: a.business?.id || null, business: a.business?.name || null }));
        const { data: old } = await db.from("fb_ads").select("ad_account_id").eq("user_id", uid).maybeSingle();
        const pick = old?.ad_account_id && accounts.some((a: any) => a.id === old.ad_account_id) ? old.ad_account_id : accounts[0]?.id || null;
        await db.from("fb_ads").upsert({ user_id: uid, user_token: userToken, ad_accounts: accounts, ad_account_id: pick, business_id: accounts.find((a: any) => a.id === pick)?.business_id || null, updated_at: new Date().toISOString() });
      }
      return json({ ok: true, pages: list.map((p: any) => ({ page_id: p.id, name: p.name })), listening, messenger: msgSubs.filter((s) => s.ok && s.d?.success).length });
    }

    // ---- ADS (Dec 4 2026, owner): read-only ad reports. Starting / changing an ad spends money -> never done here.
    if (action === "ads_status") {
      const { data: f } = await db.from("fb_ads").select("ad_accounts,ad_account_id,business_id,updated_at,user_token").eq("user_id", uid).maybeSingle();
      return json({ ok: true, connected: Boolean(f?.user_token), accounts: f?.ad_accounts || [], ad_account_id: f?.ad_account_id || null, business_id: f?.business_id || null });
    }
    if (action === "ads_pick") {
      const id = String(body?.ad_account_id || "").trim();
      const { data: f } = await db.from("fb_ads").select("ad_accounts").eq("user_id", uid).maybeSingle();
      const hit = (f?.ad_accounts || []).find((a: any) => a.id === id || a.id === `act_${id}`);
      if (!hit) return json({ ok: false, message: "এই Ad Account আপনার Facebook-এ পাওয়া যায়নি। আগে CONNECT ADS চাপুন।" });
      await db.from("fb_ads").update({ ad_account_id: hit.id, business_id: String(body?.business_id || hit.business_id || "") || null, updated_at: new Date().toISOString() }).eq("user_id", uid);
      return json({ ok: true });
    }
    if (action === "ads_report") {
      // Dec 5 2026 21:40 (owner): ROSE sees the FULL analysis — every ad account he connected (IYABD, MY ROSE BD Ads, …),
      // each campaign's results, plus every ad's delivery / review state and why Facebook rejected it. Read only.
      const { data: f } = await db.from("fb_ads").select("user_token,ad_account_id,ad_accounts").eq("user_id", uid).maybeSingle();
      if (!f?.user_token || !f.ad_account_id) return json({ ok: false, message: "বিজ্ঞাপনের অ্যাকাউন্ট যুক্ত নেই। Pixels › META BUSINESS & ADS › CONNECT ADS চাপুন।" });
      const days = Math.min(90, Math.max(1, Number(body?.days) || 7));
      // Dec 6 2026 (owner check): Meta's "last_7d" leaves out TODAY, so ads that started today showed "খরচ হয়নি" while
      // $0.94 was already spent. The range now ends today (Dhaka date): today = 1 day, 7 days = today + 6 before.
      const dk = (ms: number) => new Date(ms + 6 * 3600e3).toISOString().slice(0, 10);
      const range = JSON.stringify({ since: dk(Date.now() - (days - 1) * 864e5), until: dk(Date.now()) });
      const accs: any[] = (f.ad_accounts || []) as any[];
      const only = String(body?.ad_account_id || "");
      const pick = only ? accs.filter((a) => a.id === only) : accs.filter((a) => a.id === f.ad_account_id || Number(a.status) === 1).slice(0, 6);
      if (!pick.length) pick.push({ id: f.ad_account_id, name: "", currency: "" });
      const act = (list: any[], k: RegExp) => (list || []).filter((a: any) => k.test(String(a.action_type))).reduce((n: number, a: any) => Math.max(n, Number(a.value || 0)), 0); // 🔒 Dec 31 2026 12:10: Meta names one message / purchase under many names; adding them made 31 out of 5
      const out = await Promise.all(pick.map(async (A: any) => {
        // Dec 6 2026 18:38 (owner: "আমি তো ৭ দিন অ্যাড চালাই না"): every ad's OWN numbers — since it started (maximum)
        // and today — at ad level, so each ad is told by itself with its own dates
        const today = JSON.stringify({ since: dk(Date.now()), until: dk(Date.now()) });
        const adF = "ad_id,ad_name,spend,impressions,reach,clicks,ctr,cpc,actions";
        const [camp, ins, ads, adLife, adToday] = await Promise.all([
          gget(`${A.id}/campaigns`, { fields: "id,name,status,effective_status,objective,daily_budget,lifetime_budget,start_time,stop_time", limit: "50", access_token: f.user_token }),
          gget(`${A.id}/insights`, { level: "campaign", time_range: range, fields: "campaign_id,campaign_name,spend,impressions,reach,clicks,ctr,cpc,cpm,frequency,actions,cost_per_action_type", limit: "50", access_token: f.user_token }),
          gget(`${A.id}/ads`, { fields: "id,name,effective_status,created_time,campaign{name},adset{name,daily_budget,start_time,end_time},ad_review_feedback,issues_info", limit: "50", access_token: f.user_token }),
          gget(`${A.id}/insights`, { level: "ad", date_preset: "maximum", fields: adF, limit: "100", access_token: f.user_token }),
          gget(`${A.id}/insights`, { level: "ad", time_range: today, fields: adF, limit: "100", access_token: f.user_token }),
        ]);
        const sumUp = (r: any) => r ? ({ spend: Number(r.spend || 0), impressions: Number(r.impressions || 0), reach: Number(r.reach || 0), clicks: Number(r.clicks || 0), ctr: Number(r.ctr || 0), cpc: Number(r.cpc || 0),
          landing_views: act(r.actions, /landing_page_view/), messages: act(r.actions, /messaging_conversation_started_7d$/), purchases: act(r.actions, /purchase/), link_clicks: act(r.actions, /^link_click$/) }) : null;
        const lifeBy = new Map((adLife.d?.data || []).map((r: any) => [String(r.ad_id), sumUp(r)]));
        const todayBy = new Map((adToday.d?.data || []).map((r: any) => [String(r.ad_id), sumUp(r)]));
        if (!camp.ok && !ins.ok) return { id: A.id, name: A.name, currency: A.currency, error: err(camp.d || ins.d) };
        const results = (ins.d?.data || []).map((r: any) => ({
          campaign: r.campaign_name, spend: Number(r.spend || 0), impressions: Number(r.impressions || 0), reach: Number(r.reach || 0), clicks: Number(r.clicks || 0),
          ctr: Number(r.ctr || 0), cpc: Number(r.cpc || 0), cpm: Number(r.cpm || 0), frequency: Number(r.frequency || 0),
          messages: act(r.actions, /messaging_conversation_started_7d$/), purchases: act(r.actions, /purchase/), add_to_cart: act(r.actions, /add_to_cart/),
          link_clicks: act(r.actions, /^link_click$/), landing_views: act(r.actions, /landing_page_view/), video_views: act(r.actions, /video_view/),
        }));
        const campaigns = (camp.d?.data || []).map((c: any) => ({ name: c.name, status: c.effective_status || c.status, objective: c.objective, daily_budget: c.daily_budget ? Number(c.daily_budget) / 100 : null, start: c.start_time || null, stop: c.stop_time || null }));
        const adList = (ads.d?.data || []).map((a: any) => ({
          id: String(a.id || ""), created: a.created_time || null, life: lifeBy.get(String(a.id)) || null, today: todayBy.get(String(a.id)) || null,
          name: a.name, campaign: a.campaign?.name, status: a.effective_status,
          budget: a.adset?.daily_budget ? Number(a.adset.daily_budget) / 100 : null, start: a.adset?.start_time || null, end: a.adset?.end_time || null,
          rejected: a.ad_review_feedback?.global ? Object.values(a.ad_review_feedback.global).join(" ").slice(0, 300) : "",
          issues: (a.issues_info || []).map((i: any) => String(i.error_summary || i.error_message || "")).filter(Boolean).join("; ").slice(0, 300),
        }));
        return { id: A.id, name: A.name, currency: A.currency, campaigns, results, ads: adList };
      }));
      const main = out.find((o: any) => o.id === f.ad_account_id) || out[0];
      if (out.every((o: any) => o.error)) return json({ ok: false, message: out[0].error });
      return json({ ok: true, days, accounts: out, campaigns: main?.campaigns || [], results: main?.results || [] });
    }

    // Dec 6 2026 (owner: "ভিডিওটা ROSE দিয়ে সিডিউল দাও"): ZAYAN writes the Page video caption (Bengali + hashtags)
    if (action === "reel_caption") {
      // Dec 6 2026 20:42 (owner: "লিখতে পারে না কেন… শিখাইলা না কেন"): ZAYAN now WATCHES the video (Gemini reads the
      // file from ROSE storage when it is under ~19 MB) and writes in the owner's own caption style
      const brief = String(body?.brief || "").slice(0, 1200), page = String(body?.page || "").slice(0, 80), path = String(body?.path || "");
      // 🔒 Dec 15 2026 (owner OK): Business only · Premium → our server key from his tokens · else his own key (agentKeys.ts)
      const ak = await agentKeys(db, uid, email);
      if (!ak.keys.length) return json({ ok: false, message: noKeyLine(ak.why) });
      const keys = ak.keys;
      let video: { mime: string; b64: string } | null = null;
      if (path.startsWith(uid + "/")) {
        const { data: sg } = await db.storage.from("reel-uploads").createSignedUrl(path, 600);
        const vr = sg?.signedUrl ? await fetch(sg.signedUrl, { signal: AbortSignal.timeout(60000) }).catch(() => null) : null;
        const buf = vr?.ok ? new Uint8Array(await vr.arrayBuffer()) : null;
        if (buf && buf.length < 19 * 1048576) {
          let s = ""; for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode(...buf.subarray(i, i + 0x8000));
          video = { mime: /\.mov$/i.test(path) ? "video/quicktime" : /\.webm$/i.test(path) ? "video/webm" : "video/mp4", b64: btoa(s) };
        }
      }
      const sys = `You are ZAYAN, the marketing writer of ROSE (MY ROSE BD, Bangladesh). Write ONE Facebook Page caption in Bengali for the video${video ? " you are watching: first understand what it really says and shows (its spoken words, on-screen text, the offer at the end)" : ""}.
THE OWNER'S STYLE (follow it exactly):
- Line 1: a hook that matches the video's first line or main problem, ending with a fitting emoji (🤔 😓 🔥).
- Line 2: one short line that turns the problem into the answer.
- Then 3–5 lines, each starting with ✅, each one real thing the video shows (short, no full stops).
- Then 🌹 one line with the main promise of the video, 🎁 the offer ONLY if the video or brief says it (e.g. "প্রথম ১৫ দিন সম্পূর্ণ ফ্রি"), 👉 the website if given.
- Blank line, then 6–8 hashtags: #MyRoseBD #ROSEAI + Bengali and English ones that fit (#অনলাইনব্যবসা #fcommerce …).
- Max 900 characters. Real line breaks. Simple Bangla words people use. English only for brand / tool names (Google, Facebook Pixel, SEO).
- Never invent features, numbers, prices or promises that are not in the video or the brief. No phone numbers.
Reply ONLY JSON {"caption":"..."}.`;
      const parts: any[] = [];
      if (video) parts.push({ inlineData: { mimeType: video.mime, data: video.b64 } });
      parts.push({ text: `Page: ${page}. ${brief}` });
      for (const k of keys.slice(0, 4)) for (const model of ["gemini-3.5-flash", "gemini-3.5-flash-lite", "gemini-2.5-flash"]) {
        const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, { method: "POST", headers: { "x-goog-api-key": k, "Content-Type": "application/json" }, signal: AbortSignal.timeout(90000),
          body: JSON.stringify({ systemInstruction: { parts: [{ text: sys }] }, contents: [{ role: "user", parts }], generationConfig: { temperature: 0.6, maxOutputTokens: 2000, responseMimeType: "application/json" } }) }).catch(() => null);
        const dd = r ? await r.json().catch(() => null) : null;
        const t = dd?.candidates?.[0]?.content?.parts?.map((x: any) => x.text || "").join("") || "";
        try { const j = JSON.parse(t.match(/\{[\s\S]*\}/)?.[0] || "null"); if (j?.caption && !nairaProblem(String(j.caption), brief, !video)) return json({ ok: true, caption: String(j.caption).slice(0, 2000), watched: Boolean(video) }); /* NAIRA check (nairaCheck.ts) */ } catch { /* next */ }
      }
      return json({ ok: false, message: "ক্যাপশন লেখা গেল না।" });
    }
    // Dec 6 2026: the Page's scheduled / recent videos, so ROSE can check a schedule is really set
    if (action === "reel_list") {
      const { data: rows } = await db.from("fb_reels").select("page_name,caption,schedule_at,status,note,created_at,video_id").eq("user_id", uid).order("created_at", { ascending: false }).limit(10);
      return json({ ok: true, reels: rows || [] });
    }

    if (action === "disconnect") {
      await db.from("fb_pages").delete().eq("user_id", uid);
      return json({ ok: true });
    }

    // 🔒 Dec 14 2026 (owner OK, mockup zayan_new_product_facebook_post_mockup): a NEW PRODUCT photo post on his Page.
    // Called only after his "YES, POST" on the exact text. The photo must be his own shop's product photo in ROSE
    // storage (store-media); the Page must be one he connected (fb_pages of this user). Nothing else is posted.
    if (action === "photo_post") {
      const pageId = String(body?.page_id || ""), image = String(body?.image_url || ""), message = String(body?.message || "").slice(0, 2000);
      const store = String(body?.store_id || "");
      if (!message.trim()) return json({ ok: false, message: "লেখা খালি।" }, 400);
      const base = `${Deno.env.get("SUPABASE_URL")}/storage/v1/object/public/store-media/${store}/`;
      if (!store || !image.startsWith(base)) return json({ ok: false, message: "এই ছবিটা আপনার দোকানের নয়।" }, 400);
      const { data: owns } = await db.from("stores").select("id").eq("id", store).eq("owner_id", uid).maybeSingle();
      if (!owns) return json({ ok: false, message: "শুধু দোকানের মালিক পোস্ট দিতে পারেন।" }, 403);
      const { data: pg } = await db.from("fb_pages").select("name,token").eq("user_id", uid).eq("page_id", pageId).maybeSingle();
      if (!pg) return json({ ok: false, message: "এই পেজটা ROSE-এ যুক্ত করা নেই। আগে CONNECT FACEBOOK চাপুন।" }, 400);
      const r = await gpost(`${pageId}/photos`, { url: image, message, published: "true", access_token: pg.token });
      if (!r.ok || !(r.d?.post_id || r.d?.id)) return json({ ok: false, message: "Facebook পোস্ট করতে দেয়নি: " + err(r.d) }, 400);
      return json({ ok: true, post_id: String(r.d.post_id || r.d.id), page: pg.name });
    }

    if (action === "reel") {
      const pageId = String(body?.page_id || ""), path = String(body?.path || "");
      const caption = String(body?.caption || "").slice(0, 2200);
      const ai = Boolean(body?.ai);
      const when = body?.schedule_at ? new Date(String(body.schedule_at)) : null;
      if (when && (isNaN(+when) || +when < Date.now() + 15 * 60000 || +when > Date.now() + 29 * 864e5))
        return json({ ok: false, message: "সিডিউলের সময় এখন থেকে কমপক্ষে ১৫ মিনিট পরে আর ২৯ দিনের মধ্যে হতে হবে।" }, 400);
      if (!path.startsWith(uid + "/")) return json({ ok: false, message: "ভিডিও পাওয়া যায়নি।" }, 400);
      const { data: pg } = await db.from("fb_pages").select("name,token").eq("user_id", uid).eq("page_id", pageId).maybeSingle();
      if (!pg) return json({ ok: false, message: "এই পেজটা ROSE-এ যুক্ত করা নেই। আগে CONNECT FACEBOOK চাপুন।" }, 400);
      const { data: signed } = await db.storage.from("reel-uploads").createSignedUrl(path, 3600);
      if (!signed?.signedUrl) return json({ ok: false, message: "ভিডিওটা সার্ভারে পাওয়া যায়নি।" }, 400);
      const { data: row } = await db.from("fb_reels").insert({ user_id: uid, page_id: pageId, page_name: pg.name, caption, ai_label: ai, schedule_at: when ? when.toISOString() : null, status: "uploading" }).select().single();
      const fail = async (m: string) => {
        await db.from("fb_reels").update({ status: "failed", note: m.slice(0, 300) }).eq("id", row.id);
        return json({ ok: false, message: m }, 400);
      };
      // 1. start an upload session
      const s1 = await gpost(`${pageId}/video_reels`, { upload_phase: "start", access_token: pg.token });
      const videoId = s1.d?.video_id;
      if (!videoId) return await fail("Facebook আপলোড শুরু করতে দেয়নি: " + err(s1.d));
      await db.from("fb_reels").update({ video_id: String(videoId) }).eq("id", row.id);
      // 2. Facebook takes the video straight from ROSE's storage (no phone upload)
      const up = await fetch(String(s1.d?.upload_url || `https://rupload.facebook.com/video-upload/v25.0/${videoId}`), {
        method: "POST",
        headers: { Authorization: `OAuth ${pg.token}`, file_url: signed.signedUrl },
        signal: AbortSignal.timeout(120000),
      }).catch(() => null);
      const upd = up ? await up.json().catch(() => null) : null;
      if (!up?.ok || upd?.success === false) return await fail("ভিডিও Facebook-এ যায়নি: " + err(upd));
      // 3. publish now, or schedule
      const fin: Record<string, string> = { upload_phase: "finish", video_id: String(videoId), video_state: when ? "SCHEDULED" : "PUBLISHED", description: caption, access_token: pg.token };
      if (when) fin.scheduled_publish_time = String(Math.floor(+when / 1000));
      let note = "";
      let s3 = ai ? await gpost(`${pageId}/video_reels`, { ...fin, video_labels: JSON.stringify(["LABELED_AI_GENERATED"]) }) : null;
      if (ai && !(s3?.ok && s3.d?.success)) {
        // the AI label may not be accepted by the API: publish without it and say so (he can add it in Facebook)
        s3 = await gpost(`${pageId}/video_reels`, fin);
        note = "AI label API দিয়ে বসানো যায়নি, Facebook-এ গিয়ে নিজে দিন।";
      }
      if (!s3) s3 = await gpost(`${pageId}/video_reels`, fin);
      if (!s3.ok || !s3.d?.success) return await fail("Facebook পোস্ট করতে দেয়নি: " + err(s3.d));
      await db.from("fb_reels").update({ status: when ? "scheduled" : "posted", note: note || null }).eq("id", row.id);
      return json({ ok: true, status: when ? "scheduled" : "posted", note });
    }

    return json({ ok: false, message: "unknown action" }, 400);
  } catch (e) {
    return json({ ok: false, message: String((e as Error)?.message || e).slice(0, 300) }, 500);
  }
});
