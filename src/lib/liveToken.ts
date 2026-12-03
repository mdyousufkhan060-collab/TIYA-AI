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

/** one voice credit for each minute of fast voice; false = no credit left (stop the voice) */
export async function payLiveMinute(): Promise<boolean> {
  try {
    const { data, error } = await supabase.functions.invoke('rose-live-token', { body: { action: 'minute' } });
    if (data?.ok) return true;
    const ctx = (error as any)?.context;
    if (ctx?.status === 402) return false;
    return true; // network trouble: keep talking, count again next minute
  } catch {
    return true;
  }
}

/** PC / browser first (the Android app keeps its own phone listening until ROSE 31); off switch: localStorage */
export function fastVoiceAllowed(): boolean {
  try {
    if ((window as any).TiyaNative) return false;
    return localStorage.getItem('rose_fast_voice') !== 'off';
  } catch {
    return false;
  }
}
