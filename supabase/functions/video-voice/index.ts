// LOCKED (owner MD YOUSUF KHAN, Dec 9 2026): ROSE's voice for the promo / how-to VIDEOS (not the /guide pages).
// Same voice and storage as guide-voice ("Leda", public bucket "guide/<name>/<n>.mp3"); a scene already made is kept.
// Own function so guide-voice stays untouched. {action:"make", guide:"fraud1"}.
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const json = (b: unknown) => new Response(JSON.stringify(b), { headers: { ...cors, "Content-Type": "application/json" } });
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

const GUIDES: Record<string, string[]> = {
  // Dec 9 2026 00:10 (owner): ORDERS video — check every buyer's courier record at once (fraud check)
  fraud1: ["আসসালামু আলাইকুম, আমি রোজ। ভুয়া অর্ডারে কুরিয়ার খরচ আর সময় নষ্ট হচ্ছে? আজ দেখাবো, এক জায়গা থেকে সব কাস্টমারের ফ্রড চেক কীভাবে করবেন।", "এই হলো মাই রোজ বিডি ডট কম। কোনো কোড ছাড়াই নিজের অনলাইন দোকান। সুন্দর ডিজাইন, অর্ডার, কুরিয়ার, আর আমার ভয়েস, সব এক জায়গায়।", "দোকানের অ্যাডমিনে ঢুকে অর্ডারস বারে চাপুন। উপরে দিনের কার্ড, আজ, গতকাল আর পুরো সপ্তাহে কোন দিন কয়টা অর্ডার এলো।", "এবার আসল কাজ। প্রতিটা নতুন অর্ডারের নিচে আমি নিজে থেকেই কুরিয়ার রেকর্ড দেখাই। এই নাম্বার আগে কয়টা পার্সেল নিয়েছে, আর কত শতাংশ ডেলিভারি হয়েছে।", "সবুজ মানে ভালো কাস্টমার, হলুদ মানে সাবধান, আর লাল মানে ঝুঁকি। আলাদা করে কোথাও নাম্বার বসাতে হয় না, সব অর্ডার একসাথে চেক হয়ে যায়।", "কোনো কাস্টমারের পুরো হিসাব দেখতে তার অর্ডারের শিল্ড বাটনে চাপুন। স্টেডফাস্ট, পাঠাও, রেডএক্স, প্রতিটা কুরিয়ারের আলাদা হিসাব, অর্ডার কোথা থেকে এসেছে, আর অন্য দোকানের রিপোর্ট।", "ভালো কাস্টমারদের অর্ডারে টিক দিন, অথবা সিলেক্ট অল চাপুন। তারপর কুরিয়ার বাটন। এক চাপে সব পার্সেল কুরিয়ারে চলে যাবে।", "ভুয়া অর্ডার আটকান, খরচ বাঁচান। আজই শুরু করুন, মাই রোজ বিডি ডট কম। পনেরো দিন একদম ফ্রি।"],
};

async function keys(): Promise<string[]> {
  const split = (v?: string) => String(v || "").split(/[,\s]+/).map((k) => k.trim()).filter(Boolean);
  const { data } = await db.from("ai_server_keys").select("kind,value");
  return [...new Set([...split(Deno.env.get("GEMINI_API_KEY")), ...(data || []).filter((r: any) => r.kind === "gemini" || r.kind === "gemini_more").flatMap((r: any) => split(r.value))])];
}

const GEMINI = "https://generativelanguage.googleapis.com/v1beta";
const MODELS = ["gemini-2.5-pro-preview-tts", "gemini-3.8-flash-tts", "gemini-3.8-flash-lite-tts", "gemini-3.5-flash-tts", "gemini-2.5-flash-preview-tts", "gemini-2.5-pro-preview-tts"];

function wav(pcm: Uint8Array, rate = 24000): Uint8Array {
  const h = new DataView(new ArrayBuffer(44));
  const w = (o: number, t: string) => [...t].forEach((c, i) => h.setUint8(o + i, c.charCodeAt(0)));
  w(0, "RIFF"); h.setUint32(4, 36 + pcm.length, true); w(8, "WAVE"); w(12, "fmt "); h.setUint32(16, 16, true);
  h.setUint16(20, 1, true); h.setUint16(22, 1, true); h.setUint32(24, rate, true); h.setUint32(28, rate * 2, true);
  h.setUint16(32, 2, true); h.setUint16(34, 16, true); w(36, "data"); h.setUint32(40, pcm.length, true);
  const out = new Uint8Array(44 + pcm.length); out.set(new Uint8Array(h.buffer), 0); out.set(pcm, 44); return out;
}
const b64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

/** ROSE's voice: Google Chirp 3 HD "Leda" (MP3) first, else the Gemini voice models with "Leda" (WAV) */
async function speak(text: string, ks: string[]): Promise<{ data: Uint8Array; ext: string; type: string } | null> {
  for (const key of ks) {
    try {
      const r = await fetch("https://texttospeech.googleapis.com/v1/text:synthesize", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({ input: { text }, voice: { languageCode: "bn-IN", name: "bn-IN-Chirp3-HD-Leda" }, audioConfig: { audioEncoding: "MP3", speakingRate: 0.97 } }),
        signal: AbortSignal.timeout(30000),
      });
      const d = await r.json().catch(() => null);
      if (r.ok && d?.audioContent) return { data: b64(d.audioContent), ext: "mp3", type: "audio/mpeg" };
      console.error("cloud tts", r.status, String(d?.error?.message || "").slice(0, 120));
    } catch (e) { console.error("cloud tts", String(e).slice(0, 120)); }
  }
  for (const m of MODELS) {
    for (const key of ks) {
      try {
        const ask = (t: string) => fetch(`${GEMINI}/models/${m}:generateContent`, {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": key },
          body: JSON.stringify({ contents: [{ parts: [{ text: t }] }], generationConfig: { temperature: 0, responseModalities: ["AUDIO"], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: "Leda" } } } } }),
          signal: AbortSignal.timeout(60000),
        }).then(async (r) => ({ ok: r.ok, status: r.status, d: await r.json().catch(() => null) }));
        let r = await ask(text);
        if (r.status === 400) r = await ask(`Say: ${text}`);
        const raw = r.d?.candidates?.[0]?.content?.parts?.find((p: any) => p?.inlineData)?.inlineData?.data;
        if (r.ok && raw) return { data: wav(b64(raw)), ext: "wav", type: "audio/wav" };
        console.error("gemini tts", m, r.status, String(r.d?.error?.message || "").slice(0, 120));
        if (r.status === 404) break; // this model is not on these keys
      } catch (e) { console.error("gemini tts", m, String(e).slice(0, 120)); }
    }
  }
  return null;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const b = await req.json().catch(() => ({}));
  const name = String(b.guide || "");
  const lines = GUIDES[name];
  if (b.action !== "make" || !lines) return json({ ok: false, message: "unknown guide" });
  const { data: have } = await db.storage.from("guide").list(name);
  const got = new Map((have || []).map((f) => [f.name.replace(/\.\w+$/, ""), f.name]));
  const ks = await keys();
  const done: string[] = [];
  const files: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    const n = String(i + 1);
    if (got.has(n) && n !== "files") { files.push(got.get(n)!); done.push(got.get(n) + " (kept)"); continue; }
    const v = await speak(lines[i], ks);
    if (!v) return json({ ok: false, message: `scene ${n}: no voice`, done });
    const file = `${n}.${v.ext}`;
    const { error } = await db.storage.from("guide").upload(`${name}/${file}`, v.data, { contentType: v.type, upsert: true });
    if (error) return json({ ok: false, message: error.message, done });
    files.push(file);
    done.push(`${file} ${v.data.byteLength}`);
  }
  // the page reads this list to know each scene's sound file
  await db.storage.from("guide").upload(`${name}/files.json`, new TextEncoder().encode(JSON.stringify(files)), { contentType: "application/json", upsert: true, cacheControl: "60" });
  return json({ ok: true, done });
});
