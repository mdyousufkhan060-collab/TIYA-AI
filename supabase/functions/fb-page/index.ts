// LOCKED (owner, Nov 29 2026 10:10 PM): PAGE VIDEO · REELS — his Facebook Pages through Meta's OFFICIAL API (no phone, no
// tapping). login_url → Meta's own permission page → connect (code → long-lived Page tokens, kept only on the server)
// → reel (upload from ROSE storage, post now or schedule, Reel). Page tokens never go to the app. App secret: Supabase
// secret FB_APP_SECRET (he sets it himself); App ID / login configuration ID are public.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
const G = "https://graph.facebook.com/v25.0";
const APP_ID = Deno.env.get("FB_APP_ID") || "3645208175637025";
const SCOPES = "pages_show_list,pages_read_engagement,pages_manage_posts,pages_manage_engagement,pages_read_user_content,publish_video";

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

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const db = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "");
    const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    const { data: u } = await db.auth.getUser(token);
    if (!u?.user) return json({ ok: false, message: "লগইন করা নেই।" }, 401);
    const uid = u.user.id;
    const body = await req.json().catch(() => ({}));
    const action = String(body?.action || "");
    const secret = Deno.env.get("FB_APP_SECRET") || "";
    const configId = Deno.env.get("FB_CONFIG_ID") || "1687092599434046";

    if (action === "status") return json({ ok: true, ready: !!secret, config: !!configId });

    if (action === "login_url") {
      const redirect = String(body?.redirect || "");
      if (!/^https:\/\/(www\.)?myrosebd\.com\//.test(redirect)) return json({ ok: false, message: "ভুল ঠিকানা।" }, 400);
      const p: Record<string, string> = { client_id: APP_ID, redirect_uri: redirect, response_type: "code", state: uid.slice(0, 8) };
      if (configId) p.config_id = configId; else p.scope = SCOPES;
      return json({ ok: true, url: `https://www.facebook.com/v25.0/dialog/oauth?${new URLSearchParams(p)}` });
    }

    if (action === "connect") {
      if (!secret) return json({ ok: false, message: "সার্ভারে FB_APP_SECRET বসানো নেই। Supabase → Edge Functions → Secrets-এ বসাতে হবে।" }, 400);
      const code = String(body?.code || ""), redirect = String(body?.redirect || "");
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
      const listening = subs.filter((s) => s.ok && s.d?.success).length;
      return json({ ok: true, pages: list.map((p: any) => ({ page_id: p.id, name: p.name })), listening });
    }

    if (action === "disconnect") {
      await db.from("fb_pages").delete().eq("user_id", uid);
      return json({ ok: true });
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
