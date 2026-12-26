/**
 * 🔒 Dec 9 2026 21:45 (owner MD YOUSUF KHAN: "বলে ছেড়ে দিচ্ছি কিন্তু কিছুই হয় না — পার্মানেন্ট সমাধান"):
 * on the PC, when ROSE SAYS she is doing a job ("…ছেড়ে দিচ্ছি", "…খুলে দিচ্ছি") but no PC step ran within 15 seconds,
 * she says honestly that it did not happen and asks once more — never a silent broken promise. Every such miss is
 * saved in rose_misses (his own rows only) so the next update fixes that exact sentence (scripts/voice-phrases.json).
 * Own file; clientApi.ts (Live voice) calls watchPromise after each turn. LOCKED.
 */
import { supabase } from './supabase';
import { promisesJob } from './voiceRules';

const lastRun = () => (window as unknown as { __rosePcLastRunAt?: number }).__rosePcLastRunAt || 0;

export function watchPromise(heard: string, said: string, sayBack: (text: string) => void): void {
  if (!(window as unknown as { __TAURI__?: unknown }).__TAURI__ && !/পিসি|ল্যাপটপ|কম্পিউটার|laptop|computer/i.test(heard)) return; // the PC app, and (Dec 27 2026) a PC job said on the phone
  if (!heard || !promisesJob(said)) return;
  const from = Date.now() - 6000; // the job may have started while she was still talking
  setTimeout(() => {
    if (lastRun() >= from) return; // a PC step really ran
    sayBack(`[App check, not his words] You said you were doing it, but NOTHING ran on his computer for "${heard}". Say honestly in one short Bangla line that it did not happen yet and ask him to say it once more. Do not claim it worked.`);
    void supabase.from('rose_misses').insert({ heard: heard.slice(0, 300), said: said.slice(0, 300) }).then(() => undefined, () => undefined);
  }, 15000);
}
