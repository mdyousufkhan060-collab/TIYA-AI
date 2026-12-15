// 🔒 Dec 15 2026 (owner MD YOUSUF KHAN: "আসার পরে ওর কোন হাসি নেই, কোন কথা নাই"): IRIS's own voice. Owner only.
//  {action:"laugh"}           → a deep, scary monster laugh (made once, kept in the private bucket "iris")
//  {action:"speak", id}       → IRIS (a young man, soft sweet voice "Algieba") greets the boss and reads that report's
//                               summary (made once per report, kept in the bucket)
// Answer: {ok, b64, type}. Key: the owner's own Gemini key first, then MY ROSE BD's server keys.
// deno-lint-ignore-file no-explicit-any
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const GEMINI = "https://generativelanguage.googleapis.com/v1beta";
const MODELS = ["gemini-3.8-flash-tts", "gemini-3.5-flash-tts", "gemini-2.5-pro-preview-tts", "gemini-2.5-flash-preview-tts", "gemini-3.8-flash-lite-tts"];

function wav(pcm: Uint8Array, rate = 24000): Uint8Array {
  const h = new DataView(new ArrayBuffer(44));
  const w = (o: number, t: string) => [...t].forEach((c, i) => h.setUint8(o + i, c.charCodeAt(0)));
  w(0, "RIFF"); h.setUint32(4, 36 + pcm.length, true); w(8, "WAVE"); w(12, "fmt "); h.setUint32(16, 16, true);
  h.setUint16(20, 1, true); h.setUint16(22, 1, true); h.setUint32(24, rate, true); h.setUint32(28, rate * 2, true);
  h.setUint16(32, 2, true); h.setUint16(34, 16, true); w(36, "data"); h.setUint32(40, pcm.length, true);
  const out = new Uint8Array(44 + pcm.length); out.set(new Uint8Array(h.buffer), 0); out.set(pcm, 44); return out;
}
const fromB64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
function toB64(u: Uint8Array): string { let s = ""; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(s); }

async function tts(text: string, voice: string, keys: string[]): Promise<Uint8Array | null> {
  for (const m of MODELS) {
    for (const key of keys) {
      const r = await fetch(`${GEMINI}/models/${m}:generateContent`, {
        method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({ contents: [{ parts: [{ text }] }], generationConfig: { responseModalities: ["AUDIO"], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } } } }),
        signal: AbortSignal.timeout(60000),
      }).catch(() => null);
      const d = r ? await r.json().catch(() => null) : null;
      const raw = d?.candidates?.[0]?.content?.parts?.find((p: any) => p?.inlineData)?.inlineData?.data;
      if (r?.ok && raw) return wav(fromB64(raw));
      console.error("iris tts", m, r?.status, String(d?.error?.message || "").slice(0, 100));
      if (r?.status === 404) break;
    }
  }
  return null;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const { data: cfg } = await db.from("iris_config").select("owner_uid").eq("id", 1).maybeSingle();
  const tok = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  const { data: u } = tok ? await db.auth.getUser(tok) : { data: null as any };
  if (!cfg?.owner_uid || u?.user?.id !== cfg.owner_uid) return json({ ok: false, message: "not allowed" }, 401);
  const b = await req.json().catch(() => ({} as any));

  let path = "", text = "", voice = "Algieba";
  if (b.action === "laugh") {
    path = "laugh-v1.wav"; voice = "Algenib";
    text = "Perform this as a huge ancient monster waking up: a very deep, slow, rumbling, menacing evil laugh that grows louder, with breath between each laugh. Laugh only, no words: Hhhh… হা… হা… হা… হা হা হা হাআআআ!";
  } else if (b.action === "speak" && /^[0-9a-f-]{36}$/.test(String(b.id || ""))) {
    const { data: rep } = await db.from("iris_reports").select("id,summary").eq("id", b.id).maybeSingle();
    if (!rep) return json({ ok: false, message: "no report" }, 404);
    path = `say-${rep.id}.wav`;
    const s = String(rep.summary || "").replace(/^বস,\s*/, "");
    text = `Speak in Bangla as a young Bangladeshi man with a soft, sweet, calm, confident voice, warmly greeting his boss: আসসালামু আলাইকুম বস। আমি আইরিস, জেগে উঠেছি। ${s} বাকিটা নিচে লিখে রেখেছি।`;
  } else return json({ ok: false, message: "unknown" }, 400);

  const { data: have } = await db.storage.from("iris").download(path).catch(() => ({ data: null } as any));
  if (have) return json({ ok: true, type: "audio/wav", b64: toB64(new Uint8Array(await have.arrayBuffer())) });

  const keys: string[] = [];
  const { data: own } = await db.rpc("_user_agent_keys", { p_user: cfg.owner_uid });
  const row = Array.isArray(own) ? own[0] : own;
  if (row?.gem) keys.push(String(row.gem));
  const { data: sk } = await db.from("ai_server_keys").select("kind,value").in("kind", ["gemini", "gemini_more"]);
  for (const r of sk || []) for (const k of String(r.value || "").split(/[,\s]+/)) if (k.trim()) keys.push(k.trim());
  const audio = await tts(text, voice, [...new Set(keys)]);
  if (!audio) return json({ ok: false, message: "no voice now" }, 503);
  await db.storage.from("iris").upload(path, audio, { contentType: "audio/wav", upsert: true });
  return json({ ok: true, type: "audio/wav", b64: toB64(audio) });
});
