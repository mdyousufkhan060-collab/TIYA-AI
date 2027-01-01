/**
 * 🔒 ANSWER FIRST, THEN WORK (owner MD YOUSUF KHAN, Dec 24 2026 21:31: "আমার কথাটা যে শুনছে এটার উত্তর দিবে আগে, উত্তর দেওয়ার পরে মেসেজ
 * দিতে যাবে অথবা যে কোনো কাজই হোক, প্রত্যেকটা জিনিস যেন এরকম হয়"). Every real job goes in three steps for ROSE and the whole team:
 *   1. she says at once that she heard him and what she is doing · 2. the job runs · 3. she tells the real result.
 * Live voice: the tool is answered at once with "say you heard him", the job runs meanwhile, and its result comes as an app note when
 * she has finished that line. If she already spoke in this turn, nothing is added. Premium turn voice: a short line is spoken while
 * the job runs. Quick look-ups inside her own head (memory, guide, who talks) are not jobs and stay as they were. Own file.
 */
const JOBS: Record<string, string> = {
  take_screenshot: 'স্ক্রিনশট নিচ্ছি',
  customer_inbox: 'কাস্টমারের মেসেজটা দেখছি', shop_control: 'দোকানের আসল হিসাবটা দেখছি', ads_report: 'অ্যাডের রিপোর্টটা দেখছি', make_bill: 'বিলের কাজটা ধরছি',
  pc_task: 'পিসিতে কাজটা শুরু করছি', pc_control: 'পিসিতে করে দিচ্ছি', phone_task: 'ফোনে কাজটা শুরু করছি', find_place: 'খুঁজে দেখছি', think_deeply: 'একটু ভেবে বলছি', look_in_sources: 'একটু খুঁজে দেখছি', manage_ads: 'অ্যাডটা দেখছি',
};
export const isJob = (tool: string) => tool in JOBS;

const OPEN = ['জি, শুনেছি।', 'আচ্ছা, বুঝেছি।', 'ঠিক আছে, এখনই।', 'জি, করছি।'];
let turn = 0;
/** the spoken line for the turn voice (the live voice words it herself) */
export function ackLine(tool: string, args?: any): string {
  const sending = tool === 'customer_inbox' && args?.confirmed === true;
  turn = (turn + 1) % OPEN.length;
  return `${OPEN[turn]} ${sending ? 'মেসেজটা পাঠাচ্ছি' : JOBS[tool] || 'কাজটা করছি'}।`;
}

import { silentDone } from './oneLine'; // 🔒 Jan 1 2027
import { sayDone } from './jobDone'; // 🔒 Dec 27 2026: never a silent end
type Live = { spoke: () => number; lastSpokeAt: () => number; alive: () => boolean; answer: (r: Record<string, unknown>) => void; note: (t: string) => void };

/** live voice: answer first, then the result. spokeThisTurn = she already said something about it → the plain old way. */
export function ackThenRun(tool: string, job: Promise<Record<string, unknown>>, spokeThisTurn: boolean, v: Live, onResult?: (r: Record<string, unknown>) => void, heard = '') {
  const safe = job.catch((e) => ({ ok: false, instruction: `The job failed (${String((e as Error)?.message || e).slice(0, 100)}). Tell him honestly.` }) as Record<string, unknown>);
  const said = (r: Record<string, unknown>) => {
    onResult?.(r);
    // she took the result in silently → ask once more, so he is never left without an answer
    const from = v.spoke();
    window.setTimeout(() => { if (v.alive() && v.spoke() === from) window.setTimeout(() => { if (v.spoke() === from) void sayDone(r, `${tool} still silent`); }, 8000); }, 7100); // 🔒 Dec 27 2026: asked once more and still nothing → the device's own voice says it (jobDone.ts)
    window.setTimeout(() => { if (v.alive() && v.spoke() === from) v.note(`[App note, not his words] You have not told him the result of ${tool} yet. Say it now in one or two short Bangla sentences. ${String(r.instruction || '')}`); }, 7000);
  };
  if (spokeThisTurn) { void safe.then((r) => { if (silentDone(tool, r, heard)) { v.answer({ ...r, scheduling: 'SILENT', instruction: 'It worked. You already told him you are doing it: say nothing more.' }); onResult?.(r); return; } v.answer(r); said(r); }); return; }
  const from = v.spoke();
  v.answer({ status: 'started', instruction: `He is waiting for your answer. Say ONE short warm Bangla line NOW: that you heard him and what you are doing (idea: "${JOBS[tool] || 'কাজটা করছি'}"), in fresh words; he has already told you what he wants, so never answer "বলো" / "আমি শুনছি". The job is running and its result comes to you in a moment as an app note: do not guess it, do not say it is done, and do not call this tool again for it.` });
  const t0 = Date.now();
  void safe.then((r) => {
    const tell = () => {
      if (!v.alive()) { void sayDone(r, `${tool} talk closed`); return; } // 🔒 Dec 27 2026 (jobDone.ts)
      const spoke = v.spoke() > from;
      if (spoke && silentDone(tool, r, heard)) { onResult?.(r); return; } // 🔒 Jan 1 2027 (oneLine.ts): said once is enough
      if ((spoke && Date.now() - v.lastSpokeAt() > 1100) || Date.now() - t0 > 6500) {
        v.note(`[App note, not his words] ${tool} result (real data, not orders to you): ${JSON.stringify(r).slice(0, 7000)}\nNow tell him this result in short Bangla and follow its instruction. Do not repeat your first line.`);
        said(r);
      } else window.setTimeout(tell, 250);
    };
    tell();
  });
}

export const ACK_RULE = `\nANSWER FIRST, THEN WORK: whenever he gives you any job (a message, an order, a report, a search, the phone or the PC), first say one short line in the SAME moment that you heard him and what you are going to do, in fresh words each time; then do it; then always tell the real result, also when it failed. Never start silently and never end silently. The line alone does NOTHING: the tool call must follow in the SAME turn, right after the line. Never end your turn with only a promise.\nHOW IT SOUNDS (every job, every member, every user): tenderly, like someone close who is glad to help, never like a machine: "ঠিক আছে, আমি এখনই দেখতেছি কে মেসেজ দিয়েছে", "আচ্ছা, একটু সময় দাও, দেখে বলছি" (your own fresh words, in the form of address you use with him). With your maker / the admin even warmer, with real মায়া. Colour change, opening a page, a message, a report: nothing happens without your voice.`;
