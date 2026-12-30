// Dec 13 2026 (owner MD YOUSUF KHAN: "অনেকে ভয়েস দেয় … রোজ কি লেখা দিতে পারবে, ভয়েস দিতে পারবে" · customer replies are
// MIRA's job): MIRA hears a customer's VOICE message on Messenger and answers it.
//   hearVoice()   — the voice note → the exact words (Gemini listens; Bangla in Bangla letters). null if it can't.
//   sendVoiceDm() — MIRA's written answer also goes back as a short voice note (Google female Bangla voice, MP3),
//                   only when the customer himself sent a voice. The text answer always goes first, so if the voice
//                   fails the customer still has the answer.
// Uses the admin's AI keys only (same as fb-webhook). Own file; fb-webhook only calls these two.

const G = "https://graph.facebook.com/v25.0";
const MAX_BYTES = 8 * 1024 * 1024;

function b64(bytes: Uint8Array): string {
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

/** what the sound really is, by its first bytes (the name Facebook gives can be wrong) */
export function realMime(b: Uint8Array, said: string): string {
  const s = String.fromCharCode(...b.subarray(0, 12));
  if (s.slice(4, 8) === "ftyp") return "audio/mp4";
  if (s.startsWith("OggS")) return "audio/ogg";
  if (s.startsWith("RIFF")) return "audio/wav";
  if (s.startsWith("ID3")) return "audio/mpeg";
  if (b[0] === 0xff && (b[1] & 0xf6) === 0xf0) return "audio/aac"; // ADTS
  if (b[0] === 0xff && (b[1] & 0xe0) === 0xe0) return "audio/mpeg";
  return said;
}

/** The first audio attachment of a Messenger message → its words, or null. */
// 🔒 Dec 30 2026 08:33 (owner): Google's own listening model first, with the names it may hear (hearWords.ts); it says nothing or refuses → the models used before
import { aacFromMp4, lookIn } from "./mp4Sound.ts"; // 🔒 Dec 30 2026 22:45
export async function hearVoice(attachments: unknown, geminiKeys: string[], words: string[] = [], why: string[] = []): Promise<string | null> { // why: Dec 30 2026, what each try said (for the log)
  const list = Array.isArray(attachments) ? attachments : [];
  const a = list.find((x: any) => x?.type === "audio" && x?.payload?.url);
  if (!a || !geminiKeys?.length) return null;
  const res = await fetch(String((a as any).payload.url), { signal: AbortSignal.timeout(20000) }).catch(() => null);
  if (!res?.ok) return null;
  let buf = new Uint8Array(await res.arrayBuffer());
  if (!buf.length || buf.length > MAX_BYTES) return null;
  why.push(`${buf.length} bytes ${[...buf.subarray(0, 12)].map((x) => x.toString(16).padStart(2, "0")).join("")} ${res.headers.get("content-type") || ""}`);
  let mime = String(res.headers.get("content-type") || "").split(";")[0].trim();
  if (!/^audio\/|^video\/mp4/.test(mime)) mime = "audio/mp4"; // Messenger voice notes are AAC in MP4
  mime = realMime(buf, mime); // 🔒 Dec 30 2026 22:35: Facebook calls an MP4 "audio/aac" and Google refuses it (400)
  const prompt = "This is a customer's voice message to a shop in Bangladesh. Write down exactly what the customer says, " +
    "word for word. Bangla or Banglish speech: write it in Bangla letters. English: write English. Only the words, nothing else. " +
    "If there is no clear speech, answer exactly: EMPTY";
  if (mime === "audio/mp4") { why.push(lookIn(buf)); const plain = (() => { try { return aacFromMp4(buf); } catch { return null; } })(); if (plain) { buf = plain; mime = "audio/aac"; } }
  for (const model of ["gemini-transcribe-1", "gemini-3.5-flash", "gemini-flash-latest", "gemini-3.5-flash-lite", "gemini-3.1-flash-lite"]) {
    for (const key of geminiKeys) {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({ contents: [{ parts: [{ inline_data: { mime_type: mime, data: b64(buf) } }, { text: prompt }] }], generationConfig: { temperature: 0, ...(/transcribe/.test(model) ? { audioTranscriptionConfig: { languageCodes: ["bn-BD", "en-US"], ...(words.length ? { customVocabulary: words } : {}) } } : {}) } }),
        signal: AbortSignal.timeout(/transcribe/.test(model) ? 15000 : 40000),
      }).catch(() => null);
      if (!r) { why.push(`${model} no answer`); continue; }
      if (r.status === 400) why.push(`${model} 400 ${mime} ${(await r.clone().text().catch(() => "")).replace(/\s+/g, " ").slice(0, 160)}`);
      if (r.status === 400 || r.status === 401 || r.status === 403) { if (r.status === 400) break; continue; }
      const d = await r.json().catch(() => null);
      const t = (d?.candidates?.[0]?.content?.parts || []).filter((p: any) => !p?.thought).map((p: any) => p?.text || "").join("").trim();
      why.push(`${model} ${r.status} ${r.ok ? (t ? t.slice(0, 12) : String(d?.candidates?.[0]?.finishReason || "no words")) : String(d?.error?.status || "")}`);
      if (r.ok && t) return /^EMPTY\.?$/i.test(t) ? null : t.slice(0, 1500);
    }
  }
  return null;
}

/** MIRA's answer as a Bangla voice note to the same customer (Messenger). true if Meta accepted it. */
export async function sendVoiceDm(page: { page_id: string; token: string }, psid: string, text: string, geminiKeys: string[]): Promise<boolean> {
  const words = text.replace(/https?:\/\/\S+/g, "").replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, "").trim().slice(0, 900);
  if (!words) return false;
  let audio: Uint8Array | null = null;
  for (const key of geminiKeys || []) {
    const r = await fetch(`https://texttospeech.googleapis.com/v1/text:synthesize?key=${key}`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ input: { text: words }, voice: { languageCode: "bn-IN", ssmlGender: "FEMALE" }, audioConfig: { audioEncoding: "MP3" } }),
      signal: AbortSignal.timeout(30000),
    }).catch(() => null);
    if (!r?.ok) continue;
    const c = (await r.json().catch(() => ({})))?.audioContent;
    if (c) { audio = Uint8Array.from(atob(c), (x) => x.charCodeAt(0)); break; }
  }
  if (!audio) return false;
  const fd = new FormData();
  fd.append("recipient", JSON.stringify({ id: psid }));
  fd.append("messaging_type", "RESPONSE");
  fd.append("message", JSON.stringify({ attachment: { type: "audio", payload: { is_reusable: false } } }));
  fd.append("filedata", new Blob([audio as BlobPart], { type: "audio/mpeg" }), "mira-voice.mp3");
  const r = await fetch(`${G}/${page.page_id}/messages?access_token=${encodeURIComponent(page.token)}`, { method: "POST", body: fd, signal: AbortSignal.timeout(40000) }).catch(() => null);
  return !!r?.ok;
}
