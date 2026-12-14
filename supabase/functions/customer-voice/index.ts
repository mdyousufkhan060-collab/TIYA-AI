// LOCKED (owner MD YOUSUF KHAN, Dec 5 2026 17:21): ROSE answers a CUSTOMER with a voice message instead of text.
// Messenger (the owner's connected Facebook Page, fb_pages) or WhatsApp Business Cloud API (secrets WA_TOKEN +
// WA_PHONE_ID, set by the owner after Meta approval). Google voice (female, Bangla) → MP3 for Messenger, OGG/Opus voice
// note for WhatsApp. Meta's rule: only within 24 h of the customer's last message. Only the signed-in page owner can call.
// body: { channel: "messenger" | "whatsapp", page_id?, psid?, phone?, text }
import { createClient } from "npm:@supabase/supabase-js@2";
import { loadAiSwitch, envIfOn } from "../_shared/aiSwitch.ts";
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
const G = "https://graph.facebook.com/v25.0";

async function voice(db: any, text: string, enc: "MP3" | "OGG_OPUS"): Promise<Uint8Array | null> {
  await loadAiSwitch(db);
  const { data } = await db.from("ai_server_keys").select("value").in("kind", ["gemini", "gemini_more"]);
  const keys = [...new Set([...(data || []).flatMap((r: any) => String(r.value || "").split(/[,\s]+/)), ...String(envIfOn("GEMINI_API_KEY") || "").split(/[,\s]+/)].map((k) => k.trim()).filter(Boolean))];
  for (const key of keys) {
    const r = await fetch(`https://texttospeech.googleapis.com/v1/text:synthesize?key=${key}`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ input: { text: text.slice(0, 1500) }, voice: { languageCode: "bn-IN", ssmlGender: "FEMALE" }, audioConfig: { audioEncoding: enc } }),
      signal: AbortSignal.timeout(30000),
    }).catch(() => null);
    if (!r?.ok) continue;
    const b64 = (await r.json().catch(() => ({})))?.audioContent;
    if (b64) return Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  }
  return null;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: u } = await db.auth.getUser((req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, ""));
    if (!u?.user) return json({ ok: false, reason: "not_logged_in" }, 401);
    const b = await req.json().catch(() => ({}));
    const text = String(b?.text || "").trim();
    if (!text) return json({ ok: false, message: "কী বলবে, লেখা পাইনি।" }, 400);

    if (b?.channel === "messenger") {
      const { data: page } = await db.from("fb_pages").select("page_id,token").eq("user_id", u.user.id).eq("page_id", String(b?.page_id || "")).maybeSingle();
      if (!page?.token) return json({ ok: false, message: "এই Facebook পেজ ROSE-এ যুক্ত নেই।" }, 400);
      const audio = await voice(db, text, "MP3");
      if (!audio) return json({ ok: false, message: "ভয়েস বানানো গেল না।" }, 502);
      const fd = new FormData();
      fd.append("recipient", JSON.stringify({ id: String(b?.psid || "") }));
      fd.append("messaging_type", "RESPONSE");
      fd.append("message", JSON.stringify({ attachment: { type: "audio", payload: { is_reusable: false } } }));
      fd.append("filedata", new Blob([audio], { type: "audio/mpeg" }), "rose-voice.mp3");
      const r = await fetch(`${G}/${page.page_id}/messages?access_token=${encodeURIComponent(page.token)}`, { method: "POST", body: fd, signal: AbortSignal.timeout(40000) });
      const j = await r.json().catch(() => ({}));
      return json(r.ok ? { ok: true } : { ok: false, message: j?.error?.message || "Messenger পাঠাতে দেয়নি (২৪ ঘণ্টা পার হলে ভয়েস যায় না)।" }, r.ok ? 200 : 400);
    }

    if (b?.channel === "whatsapp") {
      const token = Deno.env.get("WA_TOKEN"), phoneId = Deno.env.get("WA_PHONE_ID");
      if (!token || !phoneId) return json({ ok: false, message: "WhatsApp Business এখনো ROSE-এ যুক্ত হয়নি (Meta অনুমোদনের পর)।" }, 400);
      const to = String(b?.phone || "").replace(/\D/g, "").replace(/^0/, "880");
      if (to.length < 11) return json({ ok: false, message: "নম্বরটা ঠিক নয়।" }, 400);
      const audio = await voice(db, text, "OGG_OPUS");
      if (!audio) return json({ ok: false, message: "ভয়েস বানানো গেল না।" }, 502);
      const fd = new FormData();
      fd.append("messaging_product", "whatsapp");
      fd.append("type", "audio/ogg");
      fd.append("file", new Blob([audio], { type: "audio/ogg" }), "rose-voice.ogg");
      const up = await fetch(`${G}/${phoneId}/media`, { method: "POST", headers: { Authorization: `Bearer ${token}` }, body: fd, signal: AbortSignal.timeout(40000) });
      const media = await up.json().catch(() => ({}));
      if (!media?.id) return json({ ok: false, message: media?.error?.message || "ভয়েস ফাইল WhatsApp-এ তোলা গেল না।" }, 400);
      const r = await fetch(`${G}/${phoneId}/messages`, {
        method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ messaging_product: "whatsapp", to, type: "audio", audio: { id: media.id } }), signal: AbortSignal.timeout(30000),
      });
      const j = await r.json().catch(() => ({}));
      return json(r.ok ? { ok: true } : { ok: false, message: j?.error?.message || "WhatsApp পাঠাতে দেয়নি (২৪ ঘণ্টা পার হলে ভয়েস যায় না)।" }, r.ok ? 200 : 400);
    }
    return json({ ok: false, message: "channel = messenger বা whatsapp" }, 400);
  } catch (e) {
    return json({ ok: false, message: String(e).slice(0, 200) }, 500);
  }
});
