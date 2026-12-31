// 🔒 Dec 31 2026 (owner 18:58: the two morning cartoons need real voices, women as women, men deep and beautiful). LAB: lines of a film spoken by Google's voice
// models on the owner's OWN free key only. {"own":true,"tts":{"film":"ilish","parts":[{"name":"kader","voice":"Orus","text":"…"}],"models":["…"]}}
// → public bucket guide/film-voice/<film>/<name>.wav. The answer holds sizes and errors, never the key.
// deno-lint-ignore-file no-explicit-any
const b64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
function wav(p: Uint8Array, rate: number) {
  const h = new DataView(new ArrayBuffer(44)), w = (o: number, t: string) => [...t].forEach((c, i) => h.setUint8(o + i, c.charCodeAt(0)));
  w(0, "RIFF"); h.setUint32(4, 36 + p.length, true); w(8, "WAVEfmt "); h.setUint32(16, 16, true); h.setUint16(20, 1, true); h.setUint16(22, 1, true);
  h.setUint32(24, rate, true); h.setUint32(28, rate * 2, true); h.setUint16(32, 2, true); h.setUint16(34, 16, true); w(36, "data"); h.setUint32(40, p.length, true);
  const o = new Uint8Array(44 + p.length); o.set(new Uint8Array(h.buffer)); o.set(p, 44); return o;
}
const ok = (s: unknown) => /^[a-z0-9-]{1,40}$/.test(String(s));
export async function ttsLab(db: any, key: string, t: any) {
  const log: any[] = [];
  if (!ok(t.film)) return { error: "film" };
  for (const p of (t.parts || []).slice(0, 6)) {
    if (!ok(p.name)) { log.push({ error: "name" }); continue; }
    for (const m of (t.models || ["gemini-3.8-flash-tts", "gemini-3.5-flash-tts", "gemini-2.5-flash-preview-tts"]).slice(0, 4)) {
      const speech = p.two ? { multiSpeakerVoiceConfig: { speakerVoiceConfigs: p.two.slice(0, 2).map((s: any) => ({ speaker: String(s.speaker), voiceConfig: { prebuiltVoiceConfig: { voiceName: String(s.voice) } } })) } } : { voiceConfig: { prebuiltVoiceConfig: { voiceName: String(p.voice) } } };
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m)}:generateContent`, { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key }, signal: AbortSignal.timeout(90000),
        body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: String(p.text).slice(0, 4000) }] }], generationConfig: { responseModalities: ["AUDIO"], speechConfig: speech } }) }).catch(() => null);
      const d = r ? await r.json().catch(() => null) : null, i = d?.candidates?.[0]?.content?.parts?.find((x: any) => x?.inlineData)?.inlineData;
      if (r?.ok && i?.data) {
        const pcm = b64(i.data), rate = Number(/rate=(\d+)/.exec(i.mimeType || "")?.[1] || 24000);
        const { error } = await db.storage.from("guide").upload(`film-voice/${t.film}/${p.name}.wav`, wav(pcm, rate), { contentType: "audio/wav", upsert: true });
        log.push({ name: p.name, model: m, seconds: +(pcm.length / 2 / rate).toFixed(1), saved: !error, error: error?.message }); break;
      }
      log.push({ name: p.name, model: m, status: r?.status || "late", why: String(d?.error?.message || d?.candidates?.[0]?.finishReason || "").slice(0, 140) });
    }
  }
  // {"join":["ilish/a","ilish/b"],"film":"all"} = one file to listen to and to keep, 1.5 s of quiet between them
  if (Array.isArray(t.join)) {
    const parts: Uint8Array[] = [];
    for (const n of t.join.slice(0, 12)) {
      if (!String(n).split("/").every(ok)) continue;
      const { data } = await db.storage.from("guide").download(`film-voice/${n}.wav`);
      if (data) { parts.push(new Uint8Array(await data.arrayBuffer()).slice(44), new Uint8Array(72000)); log.push({ joined: n }); }
    }
    const all = new Uint8Array(parts.reduce((a, p) => a + p.length, 0)); let at = 0; for (const p of parts) { all.set(p, at); at += p.length; }
    const { error } = await db.storage.from("guide").upload(`film-voice/${t.film}/listen.wav`, wav(all, 24000), { contentType: "audio/wav", upsert: true, cacheControl: "0" });
    log.push({ all: +(all.length / 48000).toFixed(1), saved: !error });
  }
  return { log };
}
