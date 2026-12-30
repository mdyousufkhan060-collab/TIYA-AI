// LOCKED (owner, Dec 1 2026 1:28 AM): change only when MD YOUSUF KHAN asks.
// ROSE STT (owner, Dec 1 2026: "মুখে কথা বলি, ক্লিয়ার শুনছে না" — the final fix). Own function: only listening.
// Tested Dec 1 with the same Bangla sentences: gemini-3.5-transcribe (Google's own speech-to-text model) wrote all of
// them right in Bangla letters (~1.6–2.2 s); gemini-3.5-flash-lite (used before) wrote "রোজ, আমার প্রিয় রং নীল" in
// HINDI letters; Whisper is known to be very weak for Bangla. So: transcribe model first; Bangla in Hindi letters is
// thrown away and the next model asked; Whisper only says "nothing was said" (noise) or is the last fallback.
// Same Premium check as tiya-premium's old "stt" (premium_consume kind tts, no credit used).
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { loadAiSwitch, envIfOn } from "../_shared/aiSwitch.ts";
import { OUR_WORDS } from "../_shared/hearWords.ts"; // 🔒 Dec 30 2026

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
const GEMINI = "https://generativelanguage.googleapis.com/v1beta";
// 🔒 Dec 30 2026 (owner 08:14): gemini-transcribe-1 first, both transcribe models get the word list
const STT_MODELS = ["gemini-transcribe-1", "gemini-3.5-transcribe", "gemini-3.5-flash-lite", "gemini-flash-lite-latest"];

let dbKeys: Record<string, string> = {};
let dbAt = 0;
async function loadKeys(db: any) {
  if (Date.now() - dbAt < 60000) return;
  await loadAiSwitch(db);
  const { data } = await db.from("ai_given_keys").select("kind,value"); // 🔒 Dec 27 2026 (givenKey.ts)
  dbKeys = {};
  for (const r of data || []) dbKeys[r.kind] = r.value;
  dbAt = Date.now();
}
const split = (v?: string) => String(v || "").split(/[,\s]+/).map((k) => k.trim()).filter(Boolean);
const keysOf = (kind: "gemini" | "groq", env: string) => [...new Set([...split(dbKeys[kind]), ...split(dbKeys[kind + "_more"]), ...split(envIfOn(env))])];
const isBn = (l: string) => /^(bengali|bangla|bn)/i.test(l || "bengali");

async function post(url: string, headers: Record<string, string>, body: unknown, ms: number) {
  try {
    const r = await fetch(url, { method: "POST", headers, body: JSON.stringify(body), signal: AbortSignal.timeout(ms) });
    return { ok: r.ok, status: r.status, d: await r.json().catch(() => null) };
  } catch {
    return { ok: false, status: 0, d: null as any };
  }
}

function clean(t: string, language: string): string {
  const s = String(t || "")
    .replace(/\d{1,2}:\d{2}:\d{2}([.,]\d+)?(\s*(-|–|-->)\s*\d{1,2}:\d{2}:\d{2}([.,]\d+)?)?/g, " ")
    .replace(/(^|\s)\d{1,2}:\d{2}:?(?=\s|$)/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (isBn(language) && /[ऀ-ॿ]/.test(s) && !/[ঀ-৿]/.test(s)) return "";
  return s;
}

/** '' = no clear speech; null = could not ask Google */
async function geminiStt(audio: string, language: string): Promise<string | null> {
  const bn = isBn(language);
  const prompt = `Transcribe only the MAIN speaker: the one person speaking clearly and close to the microphone, talking to the assistant (usually ${language || "Bengali"}). Write it in that language's own script${bn ? " — Bangla speech MUST be written in Bangla letters (বাংলা অক্ষর), never Hindi/Devanagari, even for a dialect such as Noakhali; keep his own dialect words" : ""}. IGNORE television, radio, music, videos, traffic, fans and people far away. If there is no clear close speech, output nothing. Output only the words, no times.`;
  let nothing = false;
  for (const key of keysOf("gemini", "GEMINI_API_KEY")) {
    for (const m of STT_MODELS) {
      const r = await post(`${GEMINI}/models/${m}:generateContent`, { "Content-Type": "application/json", "x-goog-api-key": key }, {
        contents: [{ role: "user", parts: [{ inlineData: { mimeType: "audio/wav", data: audio } }, { text: prompt }] }],
        generationConfig: { temperature: 0, maxOutputTokens: 300, ...(/transcribe/.test(m) ? { audioTranscriptionConfig: { ...(bn ? { languageCodes: ["bn-BD", "en-US"] } : {}), customVocabulary: OUR_WORDS } } : {}) },
      }, 8000);
      if (r.ok) {
        const raw = (r.d?.candidates?.[0]?.content?.parts || []).filter((p: any) => !p?.thought).map((p: any) => p?.text || "").join("");
        const t = clean(raw, language);
        if (t) { console.log(`stt ${m}`); return t; }
        if (!raw.trim()) nothing = true;
        continue;
      }
      console.error(`stt ${m} ${r.status}: ${String(r.d?.error?.message || "").slice(0, 120)}`);
      if (r.status === 401 || r.status === 403) break;
    }
  }
  return nothing ? "" : null;
}

/** Whisper: { text, speech } — speech=false means only noise */
async function whisper(audio: string, language: string): Promise<{ text: string } | null> {
  const lang = isBn(language) ? "bn" : /english/i.test(language) ? "en" : /hindi/i.test(language) ? "hi" : /urdu/i.test(language) ? "ur" : /arabic/i.test(language) ? "ar" : "";
  const bytes = Uint8Array.from(atob(audio), (c) => c.charCodeAt(0));
  for (const key of keysOf("groq", "GROQ_API_KEY")) {
    try {
      const fd = new FormData();
      fd.append("file", new Blob([bytes], { type: "audio/wav" }), "speech.wav");
      fd.append("model", "whisper-large-v3");
      fd.append("response_format", "verbose_json");
      fd.append("temperature", "0");
      if (lang) fd.append("language", lang);
      const r = await fetch("https://api.groq.com/openai/v1/audio/transcriptions", { method: "POST", headers: { Authorization: `Bearer ${key}` }, body: fd, signal: AbortSignal.timeout(8000) });
      if (!r.ok) continue;
      const d = await r.json();
      const segs: any[] = Array.isArray(d?.segments) ? d.segments : [];
      const keep = segs.filter((g) => { const ns = Number(g?.no_speech_prob ?? 0), lp = Number(g?.avg_logprob ?? 0); return !((ns > 0.6 && lp < -0.8) || lp < -2.2); });
      return { text: (segs.length ? keep.map((g) => String(g?.text || "")).join(" ") : String(d?.text || "")).replace(/\s+/g, " ").trim() };
    } catch { /* next key */ }
  }
  return null;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const t0 = Date.now();
  const db = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "");
  const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  const [, auth, body] = await Promise.all([loadKeys(db).catch(() => {}), db.auth.getUser(token), req.json().catch(() => ({}))]);
  const uid = (auth as any)?.data?.user?.id;
  if (!uid) return json({ ok: false, reason: "not_logged_in", message: "লগইন করা নেই।" }, 401);
  const audio = String(body?.audio || "");
  const language = String(body?.language || "Bengali");
  if (!audio || audio.length > 4000000) return json({ ok: false, reason: "empty" }, 400);
  const { data: c } = await db.rpc("premium_consume", { p_user: uid, p_kind: "tts" });
  if (!c?.ok || c.gemini === false) return json({ ok: false, reason: c?.reason || "ai_paused", message: "Premium চালু নেই। Settings → 02 CONNECTIONS-এ নিজের ফ্রি key দিন।" }, 402);
  // live caption while he talks: only the fast Whisper
  if (body?.partial) {
    const w = await whisper(audio, language);
    return json({ ok: true, text: w?.text || "" });
  }
  let text = "";
  if (isBn(language)) {
    const g = geminiStt(audio, language);
    const w = await whisper(audio, language);
    if (w && !w.text) { console.log(`stt none ${Date.now() - t0}ms`); return json({ ok: true, text: "" }); } // only noise
    const gt = await Promise.race([g, new Promise<null>((r) => setTimeout(() => r(null), w ? 4000 : 9000))]);
    if (gt && !(w && gt.length > w.text.length * 4 + 40)) text = gt;
    else text = w?.text || (await g) || "";
  } else {
    text = (await geminiStt(audio, language)) ?? (await whisper(audio, language))?.text ?? "";
  }
  console.log(`stt ${Date.now() - t0}ms`);
  // 🔒 Dec 3 2026 (owner): cost per customer — written to api_usage_logs (estimate; see tiya-premium logUse)
  const secs = Math.round((audio.length * 0.75) / 32000);
  await db.from("api_usage_logs").insert({ user_id: uid, provider: "gemini", model: "stt", kind: "stt", tokens_in: secs, tokens_out: 0, cost_usd: secs * 0.00004, ok: true }).then(() => undefined, () => undefined);
  return json({ ok: true, text });
});
