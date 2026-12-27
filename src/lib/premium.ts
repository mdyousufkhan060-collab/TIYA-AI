import { supabase, SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from './supabase';
// LOCKED (Nov 29 1:20 PM): free users (Premium OFF, own keys) get the same engine through their own keys
import { ownChat, ownKeys, ownStt, ownTts, ownTtsStream } from './ownKeyVoice';
import { lastKeyFail } from './ownKeyErrors';
import { askPool, poolShouldTry } from './aiPool';
import { takeSpare } from './freeTakesOver'; // 🔒 Dec 27 2026: Premium cannot answer → his own free key does

/**
 * LOCKED (owner, Nov 29 2026 5:05 PM): the owner's own ON / OFF decides, nothing else.
 * Premium switched OFF for his Gmail (Admin → 03 USERS → GEMINI / GROQ off or PAUSE on) = ROSE uses ONLY the phone's
 * own free keys. When a free key fails (day's limit used up, bad key) ROSE says so clearly — it does NOT ask the ROSE
 * server any more (that answer was "Premium বন্ধ", which looked as if Premium had switched itself off).
 * Premium ON = the server, as before. App.tsx tells this file which one it is (setServerAllowed).
 */
let serverAllowed = true;
/** 🔒 Dec 4 2026 12:23 (owner OK): one balance — ROSE tokens. The server's old "credit" words are said as tokens. */
export function tokenWords(reason?: string, message?: string): string | undefined {
  if (reason === 'no_voice_credits' || reason === 'no_text_credits') return 'আপনার ROSE টোকেন শেষ। Settings → MY PLAN → ROSE TOKENS থেকে টোকেন কিনুন, অথবা Connections-এ নিজের ফ্রি API key দিন।';
  // Dec 14 2026 (owner OK): SERVER AI master switch is OFF (admin › Prices & AI keys)
  if (reason === 'server_ai_off') return 'দ্রুত ভয়েস এখন বন্ধ আছে। Settings → CONNECTIONS-এ নিজের ফ্রি Gemini key দিয়ে ROSE-এর সব কাজ চালিয়ে যান।';
  if (reason === 'not_premium') return 'আপনার ROSE টোকেন চালু নেই বা মেয়াদ শেষ। Settings → MY PLAN থেকে টোকেন কিনুন, অথবা Connections-এ নিজের ফ্রি API key দিন।';
  return message;
}

export function setServerAllowed(on: boolean) {
  serverAllowed = on;
}
/** Dec 1: for the NOW USING line in 02 CONNECTIONS (is the ROSE server allowed for this Gmail right now?) */
export const isServerAllowed = () => serverAllowed;
const FREE_KEY_FAILED = 'আপনার নিজের ফ্রি key এখন উত্তর দিচ্ছে না। Settings → CONNECTIONS-এ key-টা দেখুন, বা একটু পরে আবার বলুন। না থামাতে চাইলে ROSE Premium নিন।';

export type PremiumChatMessage = { role: 'system' | 'user' | 'assistant'; content: string };

export interface PremiumChatResult {
  ok: boolean;
  text?: string;
  reason?: string;
  message?: string;
  voiceLeft?: number | null;
  textLeft?: number | null;
  calls?: Array<{ name: string; args: Record<string, unknown> }>;
}

/**
 * ROSE PREMIUM: replies come from the admin's keys on the server
 * (Supabase Edge Function "tiya-premium"). Customers never see the keys.
 */
export async function premiumChat(
  messages: PremiumChatMessage[],
  opts: { forVoice?: boolean; maxTokens?: number; tools?: Array<Record<string, unknown>>; live?: boolean } = {},
): Promise<PremiumChatResult> {
  // LOCKED (owner, Nov 29 1:45 PM): own free key slow or failing → the ROSE server is asked once (it lets in only
  // Premium / admin Gmails), so a Premium user is never left stuck on a free key
  if (ownKeys()) {
    const own = await ownChat(messages, opts);
    if (own.ok) return own;
    // Dec 1 (owner): say the REAL reason (ownKeyErrors.ts), not one general line
    if (!serverAllowed) return { ...own, ok: false, reason: own.reason || 'free_key_failed', message: own.message || FREE_KEY_FAILED };
  }
  try {
    const { data, error } = await supabase.functions.invoke('tiya-premium', {
      body: {
        action: 'chat',
        messages,
        forVoice: Boolean(opts.forVoice),
        live: Boolean(opts.live),
        maxTokens: opts.maxTokens || 1024,
        ...(opts.tools?.length ? { tools: opts.tools } : {}),
      },
    });
    if (error) {
      // 402 = no credits / not premium — body carries a Bengali message
      let body: any = null;
      try {
        body = await (error as any)?.context?.json?.();
      } catch {
        body = null;
      }
      if (takeSpare(body?.reason)) return premiumChat(messages, opts); // 🔒 Dec 27 2026
      // Dec 1 Phase 3: a server failure (not a credit / Premium refusal) → the AI pool answers (aiPool.ts)
      if (!opts.live && poolShouldTry(body?.reason || 'server_error')) {
        const pool = await askPool(messages, opts);
        if (pool.ok) return { ok: true, text: pool.text || '', calls: pool.calls || [], voiceLeft: pool.voiceLeft ?? null, textLeft: pool.textLeft ?? null };
      }
      return {
        ok: false,
        reason: body?.reason || 'server_error',
        message: tokenWords(body?.reason, body?.message) || 'Premium সার্ভারে সমস্যা হয়েছে, একটু পরে চেষ্টা করুন।',
        voiceLeft: body?.voice_left ?? null,
        textLeft: body?.text_left ?? null,
      };
    }
    const calls = Array.isArray(data?.calls) ? (data.calls as PremiumChatResult['calls']) : [];
    if (data?.ok && !String(data?.text || '').trim() && calls?.length) {
      return { ok: true, text: '', calls, voiceLeft: data.voice_left ?? null, textLeft: data.text_left ?? null };
    }
    if (!data?.ok || !String(data?.text || '').trim()) {
      if (takeSpare(data?.reason || 'empty')) return premiumChat(messages, opts); // 🔒 Dec 27 2026
      if (!opts.live && poolShouldTry(data?.reason || 'empty')) {
        const pool = await askPool(messages, opts);
        if (pool.ok) return { ok: true, text: pool.text || '', calls: pool.calls || [], voiceLeft: pool.voiceLeft ?? null, textLeft: pool.textLeft ?? null };
      }
      return { ok: false, reason: data?.reason || 'empty', message: data?.message || 'উত্তর পাওয়া যায়নি।' };
    }
    return {
      ok: true,
      text: String(data.text).trim(),
      calls,
      voiceLeft: data.voice_left ?? null,
      textLeft: data.text_left ?? null,
    };
  } catch {
    return { ok: false, reason: 'network', message: 'নেট সংযোগে সমস্যা, আবার চেষ্টা করুন।' };
  }
}

export interface PremiumPayment {
  id: string;
  months: number;
  voice_credits: number;
  text_credits: number;
  amount_bdt: number;
  method: string | null;
  trx_id: string | null;
  note: string | null;
  created_at: string;
}

export async function adminGrantPremium(args: {
  userId: string;
  months: number;
  voice: number;
  text: number;
  amount: number;
  method: string | null;
  trx: string | null;
  note: string | null;
}): Promise<{ ok: boolean; error?: string; paidUntil?: string | null; voiceLeft?: number; textLeft?: number }> {
  const { data, error } = await supabase.rpc('admin_grant_premium', {
    p_user: args.userId,
    p_months: args.months,
    p_voice: args.voice,
    p_text: args.text,
    p_amount: args.amount,
    p_method: args.method,
    p_trx: args.trx,
    p_note: args.note,
  });
  if (error) return { ok: false, error: error.message };
  const row = (data || {}) as any;
  return { ok: true, paidUntil: row.paid_until ?? null, voiceLeft: row.voice_left, textLeft: row.text_left };
}

export async function loadPremiumPayments(userId: string): Promise<PremiumPayment[]> {
  const { data, error } = await supabase
    .from('premium_payments')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(20);
  if (error || !Array.isArray(data)) return [];
  return data as PremiumPayment[];
}

/** ROSE PREMIUM voice: Gemini TTS on the server. Returns base64 16-bit PCM (24 kHz mono). */
export async function premiumTts(
  text: string,
  voiceName: string,
  skipFast = false,
): Promise<{ ok: boolean; audio?: string; message?: string; reason?: string }> {
  if (ownKeys()) {
    const own = await ownTts(text, voiceName);
    if (own.ok) return own; // own key failed → the ROSE server once (Premium / admin only), Nov 29 1:45 PM LOCKED
    if (!serverAllowed) return { ...own, ok: false, reason: 'free_key_failed', message: lastKeyFail()?.bn || FREE_KEY_FAILED };
  }
  try {
    // skipFast (Nov 29, LOCKED): the fast voice models are at their per-minute limit — go straight to the backup ones,
    // so the limit is not used up again by every sentence and comes back sooner
    const { data, error } = await supabase.functions.invoke('tiya-premium', {
      body: { action: 'tts', text: text.slice(0, 3000), voiceName, skipFast },
    });
    if (error) {
      let body: any = null;
      try {
        body = await (error as any)?.context?.json?.();
      } catch {
        body = null;
      }
      if (takeSpare(body?.reason)) return premiumTts(text, voiceName, skipFast); // 🔒 Dec 27 2026
      return { ok: false, reason: body?.reason, message: tokenWords(body?.reason, body?.message) || 'ভয়েস তৈরি করা যায়নি।' };
    }
    if (!data?.ok || !data?.audio) return { ok: false, message: data?.message || 'ভয়েস তৈরি করা যায়নি।' };
    return { ok: true, audio: String(data.audio) };
  } catch {
    return { ok: false, message: 'নেট সংযোগে সমস্যা।' };
  }
}

/**
 * ROSE PREMIUM voice, streamed: each piece of sound (24 kHz PCM, base64) is handed to onChunk as soon as it arrives.
 * ok=false with got=0 means nothing came; the caller then uses premiumTts.
 */
export async function premiumTtsStream(text: string, voiceName: string, onChunk: (pcmB64: string) => void): Promise<{ ok: boolean; got: number }> {
  if (ownKeys()) return ownTtsStream(text, voiceName, onChunk);
  let got = 0;
  try {
    const { data } = await supabase.auth.getSession();
    const token = data?.session?.access_token;
    if (!token) return { ok: false, got };
    const r = await fetch(`${SUPABASE_URL}/functions/v1/tiya-premium`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}`, apikey: SUPABASE_PUBLISHABLE_KEY },
      body: JSON.stringify({ action: 'tts_stream', text: text.slice(0, 3000), voiceName }),
    });
    if (!r.ok || !r.body) return { ok: false, got };
    const reader = r.body.getReader();
    const dec = new TextDecoder();
    let buf = '';
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      let i;
      while ((i = buf.indexOf('\n')) >= 0) {
        const line = buf.slice(0, i).trim();
        buf = buf.slice(i + 1);
        if (!line) continue;
        try {
          const j = JSON.parse(line);
          if (j.a) {
            got++;
            onChunk(String(j.a));
          }
          if (j.error) return { ok: got > 0, got };
        } catch {
          /* half a line */
        }
      }
    }
    return { ok: got > 0, got };
  } catch {
    return { ok: got > 0, got };
  }
}

/** ROSE PREMIUM listening: his words (16 kHz WAV, base64) to text on the server. No credit is used for this. */
export async function premiumStt(wavB64: string, language: string, partial = false): Promise<{ ok: boolean; text?: string; message?: string }> {
  if (ownKeys()) {
    const own = await ownStt(wavB64, language, partial);
    if (own.ok || partial) return own; // own key failed → the ROSE server once (Premium / admin only), Nov 29 1:45 PM LOCKED
    if (!serverAllowed) return { ...own, ok: false, message: lastKeyFail()?.bn || FREE_KEY_FAILED };
  }
  try {
    // Dec 1 (owner): listening has its own server function now (rose-stt: Google's transcribe model first);
    // the old one inside tiya-premium is only the backup
    const own = await supabase.functions.invoke('rose-stt', { body: { audio: wavB64, language, partial } }).catch(() => null);
    if (own && !own.error && own.data?.ok) return { ok: true, text: String(own.data?.text || '').trim() };
    const { data, error } = await supabase.functions.invoke('tiya-premium', { body: { action: 'stt', audio: wavB64, language, partial } });
    if (error && takeSpare('server_error')) return premiumStt(wavB64, language, partial); // 🔒 Dec 27 2026
    if (error) return { ok: false, message: 'শুনতে সমস্যা হলো।' };
    return { ok: Boolean(data?.ok), text: String(data?.text || '').trim(), message: data?.message };
  } catch {
    return { ok: false, message: 'নেট সংযোগে সমস্যা।' };
  }
}
