/**
 * LOCKED (owner MD YOUSUF KHAN, Dec 3 2026 10:51 PM — "fast voice", step 1): ROSE PREMIUM voice talks straight to
 * Gemini Live. The server (supabase/functions/rose-live-token) gives a short token (never the AI key) and counts
 * the voice credits (1 to start, then 1 a minute). Own file; useTiyaLiveVoice + App use it.
 */
import { supabase } from './supabase';

export async function getLiveToken(): Promise<{ token: string | null; reason?: string }> {
  try {
    const { data, error } = await supabase.functions.invoke('rose-live-token', { body: { action: 'start' } });
    if (data?.ok && data.token) return { token: String(data.token) };
    return { token: null, reason: String(data?.reason || (error as any)?.message || 'token_failed') };
  } catch (e) {
    return { token: null, reason: String((e as Error)?.message || e) };
  }
}

/** why the last minute was refused: no_voice_credits = tokens finished · server_ai_off = the MAIN switch went OFF · ai_paused (🔒 Dec 27 2026) */
let stopWhy = '';
export const liveStopWhy = () => stopWhy;
/** one voice credit for each minute of fast voice; false = no credit left (stop the voice) */
export async function payLiveMinute(): Promise<boolean> {
  try {
    const { data, error } = await supabase.functions.invoke('rose-live-token', { body: { action: 'minute' } });
    if (data?.ok) return true;
    const ctx = (error as any)?.context;
    if (ctx?.status === 402) {
      stopWhy = String((await ctx.json?.().catch(() => null))?.reason || '');
      return false;
    }
    return true; // network trouble: keep talking, count again next minute
  } catch {
    return true;
  }
}

/** Dec 3 2026 11:45 PM (owner: phone must be as fast as the other app): PC, browser AND the Android app (its WebView
 *  already gives the mic to the page); if Live fails, the old voice takes over. Off switch: localStorage */
export function fastVoiceAllowed(): boolean {
  try {
    return localStorage.getItem('rose_fast_voice') !== 'off';
  } catch {
    return false;
  }
}

/** 🔒 Dec 4 2026 12:03 (owner OK): after a fast-voice talk on the server key, tell the server what it really cost
 *  (tokens from Gemini's usageMetadata) — shown in Admin › Money. Fire-and-forget. */
export function reportLiveUsage(tin: number, tout: number, model: string, minutes: number, ta = 0): void {
  if (!(tin + tout > 0)) return;
  // 🔒 Dec 14 2026: ta = the audio part of tin (Google bills text input $0.75, audio $3 per 1M on 3.8 Live)
  void supabase.functions.invoke('rose-live-token', { body: { action: 'usage', tin, ta, tout, model, minutes } }).catch(() => undefined);
}

/** Dec 5 2026 18:25 (owner): wake the voice server when the app opens / comes back, so the FIRST talk starts fast (free, no token) */
let lastPing = 0;
export function warmLiveToken(): void {
  if (Date.now() - lastPing < 4 * 60 * 1000) return;
  lastPing = Date.now();
  void supabase.functions.invoke('rose-live-token', { body: { action: 'ping' } }).catch(() => undefined);
}
