/**
 * 🔒 Dec 27 2026 (one ROSE on two devices): while he is talking with her on the PHONE, the "রোজ" he says there must not also wake the PC
 * beside him, or both would answer. The talk itself shows it: a voice line from the phone in the last 25 seconds (his own rows only).
 * No answer from the server in 0.7 s → the PC wakes as before. Own file; roseWakeBridge.ts asks it.
 */
import { supabase } from './supabase';

export async function talkingOnPhone(): Promise<boolean> {
  try {
    const ask = supabase.from('user_chat_messages').select('ts').eq('source', 'voice:phone').gte('ts', Date.now() - 25000).limit(1)
      .then(({ data }) => Boolean((data as unknown[] | null)?.length), () => false);
    return await Promise.race([ask, new Promise<boolean>((r) => setTimeout(() => r(false), 700))]);
  } catch { return false; }
}
