/**
 * 🔒 ONE ORDER = ONE JOB, THEN THE RESULT (owner's 4 screenshots, Dec 27 2026 10:08: 8 replies were given, yet ROSE said "রিপ্লাই করে দেওয়ার জন্য অপশনটা খুলে
 * দিচ্ছি" nine times and never told him it was done). Why: each time she said her starting line she also called the same phone job again; the
 * app answered "first say one line that you are starting", so she said it and called it again, round and round, and the real result was lost
 * in between. Now a second call for the same job with NO new words of his does not start anything: while it runs she is told quietly to wait,
 * and when it is over she gets the real result to tell, once. Own file; clientApi.ts and useTiyaLiveVoice.ts only ask it.
 */
import { lastWordsAt } from './freshAsk';

type Row = { key: string; words: number; at: number; again: number; result: string; told: boolean };
let row: Row | null = null;
const WATCH = /^(trigger_phone_action|phone_task|pc_task)$/;
/** steps he may really want twice in a row */
const STEP = /^(scroll|next|previous|back|close|volume|tap|press|type|swipe|pause|play|stop)/i;

export function jobKey(name: string, args: Record<string, unknown> | undefined): string {
  if (!WATCH.test(name)) return '';
  const app = String(args?.app || '');
  if (name === 'trigger_phone_action' && args?.action === 'open_app') {
    if (STEP.test(app)) return '';
    if (/comment|reply/i.test(app) && !/^reply (to )?comment /i.test(app)) return 'comments'; // opening them and answering them is one job
  }
  try { return `${name}|${JSON.stringify(args || {})}`; } catch { return ''; }
}

/** null = a new job, go on; else the answer for her, and nothing is started */
export function sameJobAgain(name: string, args: Record<string, unknown> | undefined, now = Date.now()): Record<string, unknown> | null {
  const key = jobKey(name, args);
  if (!key) return null;
  const words = lastWordsAt();
  if (!row || row.key !== key || row.words !== words || now - row.at > 15 * 60_000) { row = { key, words, at: now, again: 0, result: '', told: false }; return null; }
  row.again++;
  if (row.result && !row.told) { row.told = true; return { status: 'finished', result: row.result, instruction: 'This job is ALREADY FINISHED, nothing was started now. Tell him this result in one short warm Bangla line. Do not say you are starting it. Never call it again unless he asks in new words.' }; }
  return { status: row.result ? 'finished' : 'running', scheduling: 'SILENT', instruction: 'The same job is already done or running. Nothing was started now. Say nothing and do not call it again; when an "Action result" note comes, tell him that result once.' };
}

/** the real result of the job came */
export function jobResult(text: string): void {
  if (row && /^Action result:/i.test(text) && !/ALREADY RUNNING/i.test(text)) { row.result = String(text).slice(0, 900); row.told = false; row.at = Date.now(); }
}
export const resetSameJob = (): void => { row = null; };
