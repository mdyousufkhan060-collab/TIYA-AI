/**
 * LOCKED (owner, Nov 29 2026 1:20 PM): FREE users get the SAME ROSE as Premium — the same voice engine, the same
 * Facebook jobs (Pages, "N নম্বর ভিডিও", replies, next video…), the same everything. The only difference: the AI runs
 * on the user's OWN free keys (Settings → 02 CONNECTIONS) straight from the phone, instead of the ROSE PREMIUM server.
 * - talk (chat + phone tools): Gemini with his key (Groq when he has only Groq)
 * - listening: Groq Whisper with his Groq key (Gemini when he has no Groq key)
 * - ROSE's voice: Gemini LIVE with his key (no daily limit), read in the chosen woman's voice
 * premium.ts sends every call here while own keys are set (App sets them only when Premium is OFF for this Gmail).
 * Its own file, so nothing else changes it.
 */
import type { PremiumChatMessage, PremiumChatResult } from './premium';

// 🔒 Dec 20 2026 12:59 (owner OK: typed "Hi" waited 49 s — one model stayed silent for the full 25 s): a normal chat
// reply (up to 1024 tokens) waits 12 s per model, then the next model answers; voice keeps 7 s, long writing keeps 25 s
const waitMs = (o: { forVoice?: boolean; maxTokens?: number }) => (o.forVoice ? 7000 : (o.maxTokens || 1024) <= 1024 ? 12000 : 25000);

type Keys = { gemini: string; groq: string };
let keys: Keys | null = null;

/** App: Premium OFF + own keys → set them; Premium ON (or no keys) → null (the server is used) */
export function setOwnKeys(k: Keys | null): void {
  keys = k && (k.gemini.trim() || k.groq.trim()) ? { gemini: k.gemini.trim(), groq: k.groq.trim() } : null;
}
export function ownKeys(): Keys | null {
  return keys || spareNow(); // 🔒 Dec 27 2026: the free key stands in when Premium cannot answer (freeTakesOver.ts)
}

import { explainKeyFail, worstFail, type KeyFail } from './ownKeyErrors';
import { spareNow } from './freeTakesOver';
import { noteFreeFail, noteFreeWorks } from './whichKey'; // 🔒 Dec 27 2026: ROSE knows when today's free limit is over
import { cleanStt, sttExtra, STT_MODELS, sttPrompt } from './sttChoice';
import { hearWords } from './hearWords'; // 🔒 Dec 30 2026
import { modelFailed, modelsNow, modelWorked, refuseThinking, refuseTools, thinkingRefused, toolsRefused } from './ownKeyModels';

const GEMINI = 'https://generativelanguage.googleapis.com/v1beta';
// Dec 1: the free text models and their resting are in ownKeyModels.ts

async function postJson(url: string, headers: Record<string, string>, body: unknown, ms: number) {
  try {
    const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body), signal: AbortSignal.timeout(ms) });
    const d = await r.json().catch(() => null);
    return { ok: r.ok, status: r.status, d };
  } catch {
    return { ok: false, status: 0, d: null as any };
  }
}

// ----------------------------------------------------------------- talk
export async function ownChat(
  messages: PremiumChatMessage[],
  opts: { forVoice?: boolean; maxTokens?: number; tools?: Array<Record<string, unknown>>; live?: boolean },
): Promise<PremiumChatResult> {
  const k = ownKeys();
  if (!k) return { ok: false, reason: 'no_key', message: 'আপনার কোনো AI key দেওয়া নেই। Settings → CONNECTIONS-এ ফ্রি Gemini বা Groq key দিন (GET KEY চাপলেই পাবেন), অথবা ROSE Premium নিন।' };
  const system = messages.filter((m) => m.role === 'system').map((m) => m.content).join('\n\n');
  const fails: Array<KeyFail | null> = []; // Dec 1: the real reason of each failed try (ownKeyErrors.ts)
  if (k.gemini) {
    const contents = messages.filter((m) => m.role !== 'system').map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] }));
    let toolsSaidNo = false;
    for (const model of modelsNow()) {
      if (opts.tools?.length && !opts.live && toolsRefused(model)) {
        toolsSaidNo = true;
        continue;
      }
      const body: Record<string, unknown> = {
        ...(system ? { systemInstruction: { parts: [{ text: system }] } } : {}),
        contents,
        ...(opts.live ? { tools: [{ google_search: {} }] } : opts.tools?.length ? { tools: [{ functionDeclarations: opts.tools }] } : {}),
        generationConfig: { maxOutputTokens: opts.maxTokens || 1024, temperature: 0.7, ...(opts.forVoice && !thinkingRefused(model) ? { thinkingConfig: { thinkingLevel: 'minimal' } } : {}) },
      };
      let r = await postJson(`${GEMINI}/models/${model}:generateContent`, { 'x-goog-api-key': k.gemini }, body, waitMs(opts));
      // a model that refuses the "no thinking" setting: ask again without it
      // Dec 1: Google now answers a wrong thinking setting with only "invalid argument" — always retry once without it
      if (r.status === 400 && (body.generationConfig as Record<string, unknown>).thinkingConfig && !/api_key_invalid|api key not valid/i.test(JSON.stringify(r.d || ''))) {
        (body.generationConfig as Record<string, unknown>).thinkingConfig = undefined;
        r = await postJson(`${GEMINI}/models/${model}:generateContent`, { 'x-goog-api-key': k.gemini }, body, waitMs(opts));
        if (r.ok) refuseThinking(model); // next time: straight without it
      }
      const parts = r.d?.candidates?.[0]?.content?.parts || [];
      const text = parts.filter((p: any) => !p?.thought).map((p: any) => p?.text || '').join('').trim();
      const calls = parts.filter((p: any) => p?.functionCall?.name).map((p: any) => ({ name: p.functionCall.name, args: p.functionCall.args || {} }));
      if (r.ok && (text || calls.length)) {
        modelWorked(model);
        noteFreeWorks();
        return { ok: true, text, calls, voiceLeft: null, textLeft: null };
      }
      fails.push(explainKeyFail('gemini', r.ok ? 500 : r.status, r.d));
      if (!r.ok) modelFailed(model, r.status, r.d); // Dec 1: rest this model, the next one answers now (ownKeyModels.ts)
      // Dec 1 2:44 PM: a model that refuses the phone tools is skipped for phone talk; the next model keeps the tools
      // (before, ROSE dropped the tools at once and answered "ইউটিউব খোলো" with words only)
      if (r.status === 400 && opts.tools?.length && !/api_key_invalid|api key not valid/i.test(JSON.stringify(r.d || ''))) {
        refuseTools(model);
        toolsSaidNo = true;
        continue;
      }
      if (r.status === 400 && /api_key_invalid|api key not valid/i.test(JSON.stringify(r.d || ''))) break;
      if (r.status === 401 || r.status === 403) break;
    }
    // no model took the phone tools: answer in words (as before) rather than not at all
    if (toolsSaidNo && opts.tools?.length) return ownChat(messages, { ...opts, tools: [] });
  }
  if (k.groq) {
    // Groq retired llama-3.3 (Nov 30 2026): gpt-oss-120b first, qwen as backup
    for (const model of ['openai/gpt-oss-120b', 'qwen/qwen3.8-27b']) {
      const r = await postJson(
        'https://api.groq.com/openai/v1/chat/completions',
        { Authorization: `Bearer ${k.groq}` },
        { model, messages, max_tokens: Math.max(opts.maxTokens || 1024, 1500), temperature: 0.7 },
        opts.forVoice ? 9000 : 25000,
      );
      const text = String(r.d?.choices?.[0]?.message?.content || '').replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
      if (r.ok && text) { noteFreeWorks(); return { ok: true, text, calls: [], voiceLeft: null, textLeft: null }; }
      fails.push(explainKeyFail('groq', r.ok ? 500 : r.status, r.d));
      if (r.status === 401) break;
    }
  }
  const why = worstFail(fails);
  noteFreeFail(why?.code);
  return { ok: false, reason: why ? `own_key_${why.code}` : 'own_key', message: why?.bn || 'আপনার ফ্রি key এখন উত্তর দিচ্ছে না। একটু পরে চেষ্টা করুন বা Settings → CONNECTIONS দেখুন। না থামাতে চাইলে ROSE Premium নিন।' };
}

// ----------------------------------------------------------------- listening
export async function ownStt(wavB64: string, language: string, partial: boolean): Promise<{ ok: boolean; text?: string; message?: string }> {
  const k = ownKeys();
  if (!k) return { ok: false };
  const bn = /bengali|bangla|বাংলা/i.test(language || 'bengali');
  const whisper = async (): Promise<string | null> => {
    if (!k.groq) return null;
    try {
      const bytes = Uint8Array.from(atob(wavB64), (c) => c.charCodeAt(0));
      const fd = new FormData();
      fd.append('file', new Blob([bytes], { type: 'audio/wav' }), 'speech.wav');
      fd.append('model', 'whisper-large-v3');
      fd.append('response_format', 'verbose_json');
      fd.append('temperature', '0');
      if (bn) {
        fd.append('language', 'bn');
        fd.append('prompt', 'বাংলায় কথা। রোজ, ইউসুফ, ফেসবুক, কমেন্ট, রিপ্লাই, ভিডিও, পোস্ট, ইউটিউব, পেজ।');
      }
      const r = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', { method: 'POST', headers: { Authorization: `Bearer ${k.groq}` }, body: fd, signal: AbortSignal.timeout(8000) });
      if (!r.ok) return null;
      const d = await r.json();
      const segs: any[] = Array.isArray(d?.segments) ? d.segments : [];
      const keep = segs.filter((g) => {
        const ns = Number(g?.no_speech_prob ?? 0), lp = Number(g?.avg_logprob ?? 0);
        return !((ns > 0.6 && lp < -0.8) || lp < -2.2);
      });
      return (segs.length ? keep.map((g) => String(g?.text || '')).join(' ') : String(d?.text || '')).replace(/\s+/g, ' ').trim();
    } catch {
      return null;
    }
  };
  // Dec 1 (owner): Google's own speech-to-text model first; Bangla in Hindi letters is thrown away (sttChoice.ts)
  const gemini = async (): Promise<string | null> => {
    if (!k.gemini) return null;
    let empty: string | null = null;
    for (const model of modelsNow(STT_MODELS)) {
      const r = await postJson(`${GEMINI}/models/${model}:generateContent`, { 'x-goog-api-key': k.gemini }, {
        contents: [{ role: 'user', parts: [
          { inlineData: { mimeType: 'audio/wav', data: wavB64 } },
          { text: sttPrompt(language) },
        ] }],
        generationConfig: { temperature: 0, maxOutputTokens: 300, ...sttExtra(model, language, hearWords()) },
      }, 15000);
      if (r.ok) {
        const raw = (r.d?.candidates?.[0]?.content?.parts || []).filter((p: any) => !p?.thought).map((p: any) => p?.text || '').join('');
        const t = cleanStt(raw, language);
        if (t) return t;
        if (!raw.trim()) empty = '';
        continue;
      }
      modelFailed(model, r.status, r.d);
      if (r.status === 401 || r.status === 403) break;
    }
    return empty;
  };
  // the live caption every 1.4 s only with Groq (fast, free)
  if (partial) {
    const w = await whisper();
    return w === null ? { ok: false } : { ok: true, text: w };
  }
  // LOCKED (owner, Nov 30 2026 8:25 PM: "অন্য মোবাইলে ভয়েস ঠিকমতো শুনছে না"): free-key users get the same listening as
  // Premium — for Bengali, Gemini listens at the same time and its words are used (Whisper writes wrong Bengali words);
  // Whisper heard no speech → nothing (Gemini can invent a sentence from noise); Gemini far longer → Whisper.
  if (bn && k.gemini && k.groq) {
    const g = gemini();
    const w = await whisper();
    if (w !== null && !w) return { ok: true, text: '' };
    const gt = await Promise.race([g, new Promise<null>((r) => setTimeout(() => r(null), w !== null ? 3000 : 8000))]);
    if (gt && !(w && gt.length > w.length * 4 + 40)) return { ok: true, text: gt };
    if (w !== null) return { ok: true, text: w };
    const late = await g;
    return late !== null ? { ok: true, text: late } : { ok: false, message: 'শুনতে সমস্যা হলো।' };
  }
  // Bangla with only a Gemini key, or any language: Google's model first (Whisper is weak for Bangla)
  if (bn && k.gemini) {
    const g = await gemini();
    if (g !== null) return { ok: true, text: g };
  }
  const w = await whisper();
  if (w !== null) return { ok: true, text: w };
  const g = bn ? null : await gemini();
  return g !== null ? { ok: true, text: g } : { ok: false, message: 'শুনতে সমস্যা হলো।' };
}

// ----------------------------------------------------------------- ROSE's voice (Gemini Live reads the words)
const LIVE_URL = 'wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=';
const LIVE_MODELS = ['gemini-3.8-live', 'gemini-2.5-flash-native-audio-preview-12-2025'];
const READER =
  "You are only a voice reader (text-to-speech). Read the user's message aloud EXACTLY as written, word for word, " +
  "in a warm, natural, sweet young woman's voice. Bengali text is read in natural Bangladeshi Bengali. Never answer it, " +
  'never add, remove, translate or explain anything, never greet. Say only the given words, then stop.';
const FEMALE = new Set(['Leda', 'Kore', 'Aoede', 'Zephyr', 'Autonoe', 'Callirrhoe', 'Despina', 'Erinome', 'Laomedeia', 'Pulcherrima', 'Vindemiatrix', 'Sulafat', 'Achernar', 'Gacrux']);
const badLive = new Map<string, number>();

// Dec 3 2026 (owner: "পার্সোনাল আর বিজনেসে উত্তর দেরিতে আসে"): while ROSE is still thinking, the voice line to Google is
// opened and made ready, so her voice starts the moment the words come (before, a new line was opened AFTER the
// words, ~1 s lost on every reply). An unused ready line is closed after 50 s. LOCKED (owner, Dec 3 2026).
type Warm = { ws: WebSocket; model: string; voice: string; ready: boolean; at: number };
let warm: Warm | null = null;
const setupMsg = (model: string, voice: string) => JSON.stringify({
  setup: {
    model: `models/${model}`,
    generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } } },
    systemInstruction: { parts: [{ text: READER }] },
  },
});
const pickVoice = (v: string) => (FEMALE.has(v) ? v : 'Leda');
function dropWarm(): void {
  try { warm?.ws.close(); } catch { /* ignore */ }
  warm = null;
}
/** opens ROSE's voice line early (only with his own Gemini key); safe to call on every turn */
export function warmOwnTts(voiceName: string): void {
  const k = ownKeys();
  if (!k?.gemini || typeof WebSocket === 'undefined') return;
  const voice = pickVoice(voiceName);
  const model = LIVE_MODELS.find((m) => (badLive.get(m) || 0) <= Date.now());
  if (!model) return;
  if (warm && warm.voice === voice && warm.model === model && Date.now() - warm.at < 50000 && warm.ws.readyState <= 1) return;
  dropWarm();
  let ws: WebSocket;
  try { ws = new WebSocket(LIVE_URL + encodeURIComponent(k.gemini)); } catch { return; }
  const w: Warm = { ws, model, voice, ready: false, at: Date.now() };
  warm = w;
  ws.onopen = () => ws.send(setupMsg(model, voice));
  ws.onmessage = async (ev) => {
    try {
      const raw = typeof ev.data === 'string' ? ev.data : ev.data instanceof Blob ? await ev.data.text() : new TextDecoder().decode(ev.data);
      if (JSON.parse(raw)?.setupComplete !== undefined) w.ready = true;
    } catch { /* ignore */ }
  };
  ws.onclose = () => { if (warm === w) warm = null; };
  setTimeout(() => { if (warm === w) dropWarm(); }, 50000);
}
function takeWarm(model: string, voice: string): WebSocket | null {
  const w = warm;
  if (!w || w.model !== model || w.voice !== voice || !w.ready || w.ws.readyState !== 1) return null;
  warm = null;
  return w.ws;
}

function liveRead(key: string, model: string, text: string, voice: string, onChunk: (pcm: string) => void, mode: 'client' | 'realtime'): Promise<number> {
  return new Promise((resolve) => {
    if ((badLive.get(model) || 0) > Date.now()) return resolve(0);
    let got = 0;
    let ended = false;
    let ws: WebSocket | null = mode === 'client' ? takeWarm(model, voice) : null;
    const ready = !!ws;
    const finish = (n: number) => {
      if (ended) return;
      ended = true;
      clearTimeout(t1);
      clearTimeout(t2);
      try {
        ws?.close();
      } catch {
        /* ignore */
      }
      resolve(n);
    };
    const t1 = setTimeout(() => {
      if (!got) finish(0);
    }, 7000);
    const t2 = setTimeout(() => finish(got), 40000);
    if (!ws) {
      try {
        ws = new WebSocket(LIVE_URL + encodeURIComponent(key));
      } catch {
        finish(0);
        return;
      }
    }
    const sock = ws;
    const sendWords = () => {
      const words = `[READ ALOUD EXACTLY, NOTHING ELSE]\n${text}`;
      sock.send(JSON.stringify(mode === 'client'
        ? { clientContent: { turns: [{ role: 'user', parts: [{ text: words }] }], turnComplete: true } }
        : { realtimeInput: { text: words } }));
    };
    if (ready) sendWords();
    else sock.onopen = () => sock.send(setupMsg(model, voice));
    sock.onmessage = async (ev) => {
      let raw = '';
      try {
        raw = typeof ev.data === 'string' ? ev.data : ev.data instanceof Blob ? await ev.data.text() : new TextDecoder().decode(ev.data);
      } catch {
        return;
      }
      let msg: any;
      try {
        msg = JSON.parse(raw);
      } catch {
        return;
      }
      if (msg.setupComplete !== undefined) {
        if (!ready) sendWords();
        return;
      }
      const sc = msg.serverContent;
      for (const p of sc?.modelTurn?.parts || []) {
        const d = p?.inlineData?.data;
        if (d) {
          got++;
          onChunk(String(d));
        }
      }
      if (sc?.turnComplete) finish(got);
    };
    sock.onclose = (ev) => {
      if (!got && !ended) {
        const why = String(ev.reason || '');
        badLive.set(model, Date.now() + (/not found|not supported|invalid|permission/i.test(why) ? 3600000 : 30000));
      }
      finish(got);
    };
  });
}

/** streams ROSE's words as 24 kHz PCM pieces (base64); got = how many pieces came */
export async function ownTtsStream(text: string, voiceName: string, onChunk: (pcm: string) => void): Promise<{ ok: boolean; got: number }> {
  const k = ownKeys();
  if (!k?.gemini) return { ok: false, got: 0 };
  const voice = pickVoice(voiceName);
  for (const model of LIVE_MODELS) {
    for (const mode of ['client', 'realtime'] as const) {
      let n = 0;
      const got = await liveRead(k.gemini, model, text, voice, (c) => {
        n++;
        onChunk(c);
      }, mode);
      if (got > 0) return { ok: true, got: n };
      if ((badLive.get(model) || 0) > Date.now()) break;
    }
  }
  return { ok: false, got: 0 };
}

/** the whole sound at once (24 kHz PCM, base64) */
export async function ownTts(text: string, voiceName: string): Promise<{ ok: boolean; audio?: string; message?: string }> {
  const parts: string[] = [];
  const r = await ownTtsStream(text, voiceName, (c) => parts.push(c));
  if (!r.ok || !parts.length) return { ok: false, message: 'কণ্ঠ তৈরি হলো না।' };
  const bufs = parts.map((b) => Uint8Array.from(atob(b), (c) => c.charCodeAt(0)));
  const all = new Uint8Array(bufs.reduce((a, b) => a + b.length, 0));
  let at = 0;
  for (const b of bufs) {
    all.set(b, at);
    at += b.length;
  }
  let s = '';
  for (let i = 0; i < all.length; i += 0x8000) s += String.fromCharCode(...all.subarray(i, i + 0x8000));
  return { ok: true, audio: btoa(s) };
}
