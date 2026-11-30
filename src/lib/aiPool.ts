// LOCKED (owner, Dec 1 2026 1:28 AM): change only when MD YOUSUF KHAN asks.
/**
 * AI POOL (owner OK, Dec 1 2026 — Phase 3). Own file. When the main Premium server cannot answer (error, empty, busy),
 * the app asks the rose-pool server function, which tries many free AIs one after another (Gemini models, Groq,
 * Cerebras, OpenRouter, Mistral — whichever have keys in Admin) and logs every try for Admin → AI monitor.
 * Credit / Premium refusals are NOT retried here: those are real answers, not failures.
 */
import { supabase } from './supabase';

type Msg = { role: 'system' | 'user' | 'assistant'; content: string };
export type PoolResult = { ok: boolean; text?: string; calls?: Array<{ name: string; args: Record<string, unknown> }>; message?: string; voiceLeft?: number | null; textLeft?: number | null };

const NOT_FAILURES = /^(no_text_credits|no_voice_credits|not_premium|ai_paused|no_profile|blocked|not_logged_in)$/;
export const poolShouldTry = (reason?: string) => !NOT_FAILURES.test(String(reason || ''));

export async function askPool(messages: Msg[], opts: { forVoice?: boolean; maxTokens?: number; tools?: Array<Record<string, unknown>> }): Promise<PoolResult> {
  try {
    const { data, error } = await supabase.functions.invoke('rose-pool', {
      body: { messages, forVoice: Boolean(opts.forVoice), maxTokens: opts.maxTokens || 1024, ...(opts.tools?.length ? { tools: opts.tools } : {}) },
    });
    if (error || !data?.ok) return { ok: false, message: data?.message };
    const calls = Array.isArray(data.calls) ? data.calls : [];
    const text = String(data.text || '').trim();
    if (!text && !calls.length) return { ok: false };
    return { ok: true, text, calls, voiceLeft: data.voice_left ?? null, textLeft: data.text_left ?? null };
  } catch {
    return { ok: false };
  }
}
