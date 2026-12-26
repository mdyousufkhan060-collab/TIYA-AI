/**
 * 🔒 SHE IS ALWAYS HEARD AFTER A JOB (owner MD YOUSUF KHAN, Dec 26 2026 07:49: "ওদেরকে কালার চেঞ্জ করতে বলি … কোন কথা বলে না, খালি চেঞ্জ করে").
 * Measured with real sound (live-lab): Google sends  his words → JOB → TURN_END → her voice.  Her voice after a job is a NEW turn in which he said
 * nothing, and the noise rule of Dec 22 (voiceFragment: "no words = do not answer") dropped it: her voice and her words, after EVERY job and
 * every app note, for every member. So: a turn that comes from a job or an app note is hers to say and is never judged by the noise rules.
 * Also here: an old "he talked over her" mark never swallows the next answer, and what was dropped is written in the voice log with its reason.
 * Own file; clientApi.ts only calls it.
 */
let at = 0;
/** the app has just handed her something to say (a job's answer or an app note) */
export function appSpoke(): void { at = Date.now(); }
/** no words of his in this turn and the app handed her something in the last 25 s → her own turn */
export const appTurn = (heard: string): boolean => !String(heard || '').trim() && Date.now() - at < 25_000;
let quiet = false;
/** a tool answer marked SILENT: the model then sends an empty "<no speech>" turn; that one is not shown or played */
export function quietNext(): void { quiet = true; }
/** asked once, when a new answer begins */
export function isQuietTurn(heard: string): boolean { const q = quiet && !String(heard || '').trim(); quiet = false; return q; }
/** no words of his yet: they may come a moment after her voice, so nothing is decided on an empty line */
export const noWordsYet = (heard: string): boolean => !String(heard || '').trim();

type Live = { spoke: () => number; busy: () => boolean; alive: () => boolean; heard: () => string; note: (t: string) => void; trace: (ev: string, info: string) => void };
/** after a job she is still silent 5 s later → asked once to say it (jobs of ackFirst.ts have their own) */
export function sureVoice(tool: string, response: Record<string, unknown>, v: Live): void {
  const say = String(response.instruction || '');
  if (!say || response.scheduling === 'SILENT' || /say nothing|do not say|not for you/i.test(say)) return;
  const from = v.spoke();
  window.setTimeout(() => {
    if (!v.alive() || v.spoke() !== from || v.busy() || v.heard().trim()) return;
    v.trace('silent_nudge', tool);
    v.note(`[App note, not his words] ${tool} is done but he has heard nothing from you yet. ${say}`);
  }, 5000);
}
