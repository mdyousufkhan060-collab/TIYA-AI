// Dec 29 2026 22:45 (owner: "ভয়েসে বললে উল্টাপাল্টা ওঠে … রিসার্চ"). TEST ONLY, called from mira-test with {"hear":{…}} (cron key), own free key, nothing saved.
// Says each line with Google's voice, adds noise if asked, and lets several ways of listening write it down.
// deno-lint-ignore-file no-explicit-any
const G = "https://generativelanguage.googleapis.com/v1beta";
const b64 = (u: Uint8Array) => { let s = ""; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(s); };
function wav(pcm: Int16Array, rate = 24000): Uint8Array {
  const o = new Uint8Array(44 + pcm.length * 2), v = new DataView(o.buffer), t = (p: number, s: string) => [...s].forEach((c, i) => v.setUint8(p + i, c.charCodeAt(0)));
  t(0, "RIFF"); v.setUint32(4, 36 + pcm.length * 2, true); t(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); t(36, "data"); v.setUint32(40, pcm.length * 2, true);
  pcm.forEach((x, i) => v.setInt16(44 + i * 2, x, true)); return o;
}
function noisy(p: Int16Array, db: number): Int16Array {
  let e = 0; for (const x of p) e += x * x; const rms = Math.sqrt(e / p.length), k = rms / Math.pow(10, db / 20); let a = 0; const out = new Int16Array(p.length);
  for (let i = 0; i < p.length; i++) { a = 0.96 * a + (Math.random() * 2 - 1); out[i] = Math.max(-32768, Math.min(32767, p[i] + a * k * 0.48 * (1 + 0.6 * Math.sin(i / 9000)))); } // street rumble that swells
  return out;
}
export async function hearLab(key: string, h: any) {
  const call = async (path: string, body: unknown, ms = 40000) => { const r = await fetch(`${G}/${path}`, { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key }, body: JSON.stringify(body), signal: AbortSignal.timeout(ms) }).catch((e) => ({ ok: false, status: String(e).slice(0, 40), json: () => null }) as any); return { s: r.status, d: await r.json?.()?.catch?.(() => null) }; };
  const words: string[] = (h.words || []).map(String).slice(0, 100), ask = "Transcribe only the main speaker, Bangla speech in Bangla letters (বাংলা অক্ষর), never Hindi letters. Output only the words.";
  const one = async (line: string, i: number) => {
    const say = { contents: [{ role: "user", parts: [{ text: line }] }], generationConfig: { responseModalities: ["AUDIO"], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: i % 2 ? "Kore" : "Puck" } } } } };
    let v: any = null; for (const m of ["gemini-3.8-flash-tts", "gemini-2.5-flash-preview-tts"]) { v = await call(`models/${m}:generateContent`, say); if (v.d?.candidates) break; } // each voice has its own free limit
    const a = v.d?.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data; if (!a) return { line, voice: v.s, err: String(v.d?.error?.message || "").slice(0, 120) };
    const raw = Uint8Array.from(atob(a), (c) => c.charCodeAt(0)), pcm = new Int16Array(raw.buffer, 0, raw.length >> 1), data = b64(wav(h.db != null ? noisy(pcm, Number(h.db)) : pcm));
    const old = async (m: string) => { const r = await call(`models/${m}:generateContent`, { contents: [{ role: "user", parts: [{ inlineData: { mimeType: "audio/wav", data } }, { text: ask }] }], generationConfig: { temperature: 0, maxOutputTokens: 300 } }); return (r.d?.candidates?.[0]?.content?.parts || []).map((p: any) => p.text || "").join("").trim() || `(${r.s} ${String(r.d?.error?.message || "").slice(0, 90)})`; };
    const neu = async (m: string, vocab: boolean) => { const r = await call("interactions", { model: `models/${m}`, input: [{ type: "audio", mime_type: "audio/wav", data }], generation_config: { transcription_config: { language_codes: ["bn-BD"], ...(vocab ? { custom_vocabulary: words } : {}) } } });
      const t = r.d?.output_text || (r.d?.steps || r.d?.outputs || []).flatMap((s: any) => s?.content || [s]).map((c: any) => c?.text || "").join(""); return String(t || "").trim() || `(${r.s} ${String(r.d?.error?.message || JSON.stringify(r.d || "")).slice(0, 160)})`; };
    // Dec 30 2026: the same through generateContent, as our own listening asks
    const gen = async (m: string) => { const r = await call(`models/${m}:generateContent`, { contents: [{ role: "user", parts: [{ inlineData: { mimeType: "audio/wav", data } }, { text: ask }] }], generationConfig: { temperature: 0, maxOutputTokens: 300, audioTranscriptionConfig: { languageCodes: ["bn-BD", "en-US"], customVocabulary: words } } }); return (r.d?.candidates?.[0]?.content?.parts || []).map((p: any) => p.text || "").join("").trim() || `(${r.s} ${String(r.d?.error?.message || "").slice(0, 160)})`; };
    if (h.gen) { const [a1, b1] = await Promise.all([gen("gemini-transcribe-1"), gen("gemini-3.5-transcribe")]); return { line, gen_new: a1, gen_35: b1 }; }
    const [o, n35, n35v, t1, t1v] = await Promise.all([old("gemini-3.5-transcribe"), neu("gemini-3.5-transcribe", false), neu("gemini-3.5-transcribe", true), neu("gemini-transcribe-1", false), neu("gemini-transcribe-1", true)]);
    return { line, now: o, hint: n35, hint_words: n35v, new_model: t1, new_model_words: t1v };
  };
  const out: unknown[] = []; for (const [i, l] of (h.lines || []).map(String).slice(0, 10).entries()) out.push(await one(l, i));
  return { hear: out };
}
