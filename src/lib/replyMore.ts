/**
 * 🔒 REPLIES TO THE VERY LAST ONE (owner MD YOUSUF KHAN, Dec 30 2026 16:15: "রিপ্লাই কমেন্ট বাকি রেখে … চুপচাপ হয়ে থাকে … বলল সবগুলো হয়ে গেছে"). His log 16:12-16:13:
 * 1. ROSE 68-70 give one person at most TWO replies in a job, so three comments of the same person stayed without an answer, and Facebook closed the list;
 *    the phone still said "সব কমপ্লিট".  → the app now looks into the phone's own report and runs the job again (the phone remembers whom it answered) until
 *    nothing is left, at most five rounds. Works with the APK people have; ROSE 71 has no such limit.
 * 2. "আরও আছে, ওগুলোও শেষ করো" → the AI went back to ROSE in the middle of the job.  → while she works or stays on Facebook only HIS words bring her back.
 * 3. She said nothing at the end.  → no word within 7 s = she is told once more.
 * Own file; App.tsx only calls it.
 */
export type Out = { success: boolean; messageBn: string };
const TR = /TRACE<<([\s\S]*?)>>TRACE/;
export const traceOf = (m: string): string => (TR.exec(String(m || '')) || ['', ''])[1];
const sentIn = (t: string): string[] => [...t.matchAll(/^• result sent:(.+)$/gm)].map((x) => x[1].trim());
const stopped = (r: Out): boolean => /he came back to ROSE|USER_BACK/.test(r.messageBn || '') || /result (unconfirmed|no_send|no_text|no_box)/.test(traceOf(r.messageBn));

/** waiting comments that the phone passed over in this round */
export const leftBehind = (m: string): number => (traceOf(m).match(/not a waiting comment \(two replies already\)/g) || []).length;
/** another round: somebody was passed over, or the list closed by itself after she had sent something */
export const needsMore = (r: Out): boolean => !stopped(r) && (leftBehind(r.messageBn) > 0 || (sentIn(traceOf(r.messageBn)).length > 0 && /Facebook closed the list after scrolling/.test(traceOf(r.messageBn))));

/** first = the report of the job that just ended; run = one phone step. Gives back one report for all rounds. */
export async function toTheLast(first: Out, run: (app: string) => Promise<Out>, wait: (ms: number) => Promise<void> = (ms) => new Promise((r) => setTimeout(r, ms)), rounds = 5): Promise<Out> {
  let r = first; const traces = [traceOf(first.messageBn)], names = sentIn(traces[0]); let left = leftBehind(first.messageBn), n = 0;
  if (!needsMore(first)) return first;
  while (n < rounds && needsMore(r)) {
    n += 1;
    await wait(1500);
    if (/Facebook closed the list|comment list closed/.test(traceOf(r.messageBn))) { const o = await run('open comments here'); traces.push(`— round ${n + 1}: open comments here · ${o.success ? 'ok' : 'failed'}`); if (!o.success) break; await wait(800); }
    const next = await run('reply all comments'), t = traceOf(next.messageBn), got = sentIn(t);
    traces.push(`— round ${n + 1}\n${t || String(next.messageBn || '').slice(0, 300)}`);
    names.push(...got); left = leftBehind(next.messageBn); r = next;
    if (!next.success || stopped(next) || (!got.length && !left)) break;
    if (!got.length && /two replies already/.test(t)) break; // nothing moves any more
  }
  const who = [...new Set(names)].join(', '), c = names.length, tr = `TRACE<<${traces.join('\n')}>>TRACE`;
  if (stopped(r)) return { success: r.success, messageBn: `${tr}${String(r.messageBn || '').replace(TR, '').trim()}` };
  if (left > 0) return { success: c > 0, messageBn: `${tr}${c}টা কমেন্টে রিপ্লাই দিয়েছি (${who})। আরও ${left}টা বাকি আছে। Tell him honestly how many are left.` };
  return { success: true, messageBn: `${tr}সব রিপ্লাই কমপ্লিট: ${c}টা কমেন্টে রিপ্লাই দিয়েছি (${who})।` };
}

/** his own words ask to leave Facebook */
export const asksBack = (said: string): boolean => /ফিরে|ফেরত|হোম|বের হ|বেরো|বেরিয়ে|বাইর|ব্যাক|বন্ধ কর|কেটে দ|চলে আস|চলে এস|রোজে আস|রোজের কাছে|এখানে আস|থামো|থাম|স্টপ|\b(back|home|close|stop|exit)\b/i.test(String(said || '').normalize('NFC'));
/** may this "come back" run now? working = a comment job runs or she holds the screen of one */
export const mayLeave = (action: string, working: boolean, said: string): boolean => !working || !/^(close_opened|go_home)$/.test(action) || asksBack(said);
export const STAY_HERE = 'Action result: NOT DONE. He did not ask to come back: you stay on Facebook and finish the comments. If replies are left, call open_app with app "open comments here" now. Never say that all is finished before the app reports it.';
