// LOCKED (owner, Nov 29 2026 1:00 PM): ROSE PREMIUM's voice comes from Gemini LIVE first.
// The voice (TTS) models allow only 100 replies a day each on this key (AI Studio → Rate limit: 3.8 Flash Lite TTS
// 118/100, 3.8 Flash TTS 104/100), so by midday ROSE had no fast voice left. The Live models have NO daily limit
// (Gemini 3.8 Live: Unlimited), so ROSE's words are read aloud by a Live session in the chosen woman's voice.
// The TTS models stay as the backup. Its own file, so nothing else changes it.

const LIVE_URL =
  "wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=";
export const LIVE_MODELS = ["gemini-3.8-live", "gemini-2.5-flash-native-audio-preview-12-2025"];

const READER =
  "You are only a voice reader (text-to-speech). Read the user's message aloud EXACTLY as written, word for word, " +
  "in a warm, natural, sweet young woman's voice. Bengali text is read in natural Bangladeshi Bengali. Never answer it, " +
  "never add, remove, translate or explain anything, never greet. Say only the given words, then stop.";

const bad = new Map<string, number>(); // key-tail|model → blocked until
const tag = (key: string, m: string) => key.slice(-6) + "|" + m;

/** reads `text` aloud through a Live session; every piece of sound (24 kHz PCM, base64) goes to onChunk.
 *  Resolves with how many pieces came (0 = this key/model could not do it now). */
export function liveRead(key: string, model: string, text: string, voice: string, onChunk: (pcm: string) => void, sendMode: "client" | "realtime" = "client"): Promise<number> {
  return new Promise((resolve) => {
    if ((bad.get(tag(key, model)) || 0) > Date.now()) return resolve(0);
    let got = 0;
    let ended = false;
    let ws: WebSocket | null = null;
    const finish = (n: number, why?: string) => {
      if (ended) return;
      ended = true;
      clearTimeout(firstTimer);
      clearTimeout(allTimer);
      try { ws?.close(); } catch { /* ignore */ }
      if (!n && why) console.error(`live tts ${model} ${sendMode}: ${why.slice(0, 160)} key..${key.slice(-4)}`);
      resolve(n);
    };
    // no sound within 7 s → give up on this one (the next way is tried); the whole reading at most 40 s
    const firstTimer = setTimeout(() => { if (!got) finish(0, "no sound in 7 s"); }, 7000);
    const allTimer = setTimeout(() => finish(got, "40 s limit"), 40000);
    try {
      ws = new WebSocket(LIVE_URL + encodeURIComponent(key));
    } catch (e) {
      return finish(0, String((e as Error)?.message || e));
    }
    const sock = ws;
    sock.onopen = () => {
      sock.send(JSON.stringify({
        setup: {
          model: `models/${model}`,
          generationConfig: {
            responseModalities: ["AUDIO"],
            speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } },
          },
          systemInstruction: { parts: [{ text: READER }] },
        },
      }));
    };
    sock.onmessage = async (ev) => {
      let raw = "";
      try {
        raw = typeof ev.data === "string" ? ev.data : ev.data instanceof Blob ? await ev.data.text() : new TextDecoder().decode(ev.data as ArrayBuffer);
      } catch { return; }
      let msg: any;
      try { msg = JSON.parse(raw); } catch { return; }
      if (msg.setupComplete !== undefined) {
        const words = `[READ ALOUD EXACTLY, NOTHING ELSE]\n${text}`;
        sock.send(JSON.stringify(
          sendMode === "client"
            ? { clientContent: { turns: [{ role: "user", parts: [{ text: words }] }], turnComplete: true } }
            : { realtimeInput: { text: words } },
        ));
        return;
      }
      const sc = msg.serverContent;
      for (const p of sc?.modelTurn?.parts || []) {
        const d = p?.inlineData?.data;
        if (d) { got++; onChunk(String(d)); }
      }
      if (sc?.turnComplete) finish(got);
    };
    sock.onerror = () => { /* the close event says why */ };
    sock.onclose = (ev) => {
      const why = String((ev as CloseEvent).reason || `closed ${(ev as CloseEvent).code}`);
      if (!got && !ended) {
        // the server closed it (we did not): quota / not allowed / unknown model: leave this key+model alone for a while
        const wait = /quota|exceed|rate/i.test(why) ? 120000 : /not found|not supported|permission|invalid/i.test(why) ? 3600000 : 30000;
        bad.set(tag(key, model), Date.now() + wait);
      }
      finish(got, why);
    };
  });
}

/** tries every key × Live model (and both ways of sending the words) until one reads it */
export async function liveReadAny(keys: string[], text: string, voice: string, onChunk: (pcm: string) => void): Promise<string | null> {
  for (const model of LIVE_MODELS) {
    for (const key of keys) {
      for (const mode of ["client", "realtime"] as const) {
        const n = await liveRead(key, model, text, voice, onChunk, mode);
        if (n > 0) return model;
        if ((bad.get(tag(key, model)) || 0) > Date.now()) break;
      }
    }
  }
  return null;
}

/** joins base64 PCM pieces into one base64 string */
export function joinPcm(parts: string[]): string {
  const bufs = parts.map((b) => Uint8Array.from(atob(b), (c) => c.charCodeAt(0)));
  const all = new Uint8Array(bufs.reduce((a, b) => a + b.length, 0));
  let at = 0;
  for (const b of bufs) { all.set(b, at); at += b.length; }
  let s = "";
  for (let i = 0; i < all.length; i += 0x8000) s += String.fromCharCode(...all.subarray(i, i + 0x8000));
  return btoa(s);
}
