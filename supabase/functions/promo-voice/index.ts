// LOCKED (owner MD YOUSUF KHAN, Dec 7 2026): ROSE's voice for promo / explainer videos — same voice code as guide-voice,
// own file so the locked guide-voice never changes. {action:"make", guide:"pixel1"} → public bucket guide/pixel1/<n>.mp3
import { fromOurTimer, isAdminPerson, refuse } from "../_shared/jobGuard.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { loadAiSwitch, envIfOn } from "../_shared/aiSwitch.ts";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const json = (b: unknown) => new Response(JSON.stringify(b), { headers: { ...cors, "Content-Type": "application/json" } });
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

const GUIDES: Record<string, string[]> = {
  // Dec 7 2026 15:23 (owner): why every website needs Facebook Pixel, Google Analytics and TikTok Pixel
  pixel1: ["ওয়েবসাইট বানালেন, অ্যাডও চালাচ্ছেন। কিন্তু কে এলো, কে কিনলো, কোন অ্যাড থেকে বিক্রি হলো, কিছুই জানেন না? তাহলে অ্যাডের অর্ধেক টাকাই নষ্ট হচ্ছে।", "আমি রোজ। আজ দেখাবো, আপনার ওয়েবসাইটে তিনটা জিনিস কেন লাগবেই। ফেসবুক পিক্সেল, গুগল অ্যানালিটিক্স, আর টিকটক পিক্সেল।", "প্রথমে ফেসবুক পিক্সেল। এটা বসালে কে আপনার পণ্য দেখলো, কে কার্টে রাখলো, আর কে কিনলো, ফেসবুক সব জানবে। তখন আপনার অ্যাড যাবে তাদের কাছে, যারা সত্যিই কেনে। খরচ কমে, বিক্রি বাড়ে।", "যারা দেখে চলে গেছে, তাদের আবার অ্যাড দেখাতে পারবেন। আর আপনার কাস্টমারের মতো নতুন মানুষও খুঁজে পাবেন।", "পিক্সেল পাবেন বিজনেস ডট ফেসবুক ডট কমে। ইভেন্টস ম্যানেজার, তারপর ডেটা সোর্সেস। আপনার পিক্সেলের নাম্বারটা কপি করুন। সাথে কনভার্শনস এপিআই টোকেনও বানিয়ে নিন।", "এবার গুগল অ্যানালিটিক্স। এটা দেখাবে প্রতিদিন কতজন এলো, কোথা থেকে এলো, কোন পাতায় কতক্ষণ থাকলো, আর গুগলে খুঁজে কারা আপনাকে পাচ্ছে।", "অ্যানালিটিক্স ডট গুগল ডট কমে যান। অ্যাডমিন, তারপর ডেটা স্ট্রিমস, তারপর আপনার ওয়েবসাইট। জি দিয়ে শুরু মেজারমেন্ট আইডি, আর এপিআই সিক্রেট কপি করুন।", "টিকটকে অ্যাড চালালে টিকটক পিক্সেল লাগবেই। টিকটক জানবে কোন ভিডিও থেকে অর্ডার এলো, আর ঠিক সেরকম মানুষের কাছেই আপনার অ্যাড নিয়ে যাবে।", "এডস ডট টিকটক ডট কমে, ইভেন্টস ম্যানেজার থেকে টিকটক পিক্সেল খুলুন। পিক্সেল আইডি আর ইভেন্টস এপিআই টোকেন কপি করুন।", "এবার আপনার দোকানের অ্যাডমিনে পিক্সেল পাতায় আইডিগুলো বসান। সার্ভার সাইড ট্র্যাকিং চালু রাখুন। তখন অ্যাড ব্লকার থাকলেও প্রতিটা অর্ডারের খবর ঠিকঠাক পৌঁছাবে।", "ওয়েবসাইট দিয়ে সত্যিকারের ব্যবসা চালাতে চাইলে, এই তিনটাই বসান। আর মনে রাখবেন, টোকেন আর এপিআই সিক্রেট কাউকে দেবেন না। মাই রোজ বিডি ডট কম।"],
};

async function keys(): Promise<string[]> {
  const split = (v?: string) => String(v || "").split(/[,\s]+/).map((k) => k.trim()).filter(Boolean);
  await loadAiSwitch(db);
  const { data } = await db.from("ai_server_keys").select("kind,value");
  return [...new Set([...split(envIfOn("GEMINI_API_KEY")), ...(data || []).filter((r: any) => r.kind === "gemini" || r.kind === "gemini_more").flatMap((r: any) => split(r.value))])];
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
  if (!(await fromOurTimer(req, db)) && !(await isAdminPerson(req, db))) return refuse(); // Dec 26 2026: only our timer or the admin (it uses the AI quota)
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
