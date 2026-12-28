/**
 * 🔒 Dec 27 2026 (owner 02:17: "পুরো পিসি যেন মোবাইল থেকে নিয়ন্ত্রণ করা যায়, ১০০% ঠিক করো"). THE SAME BRAIN FROM THE PHONE.
 * Before, a PC job spoken on the phone went to the plain agent (slow, word for word: "ল্যাপটপে একটা ভিডিও অন করো" was searched on YouTube as a
 * name) and the good way (fast orders, the PC brain, files, documents, WhatsApp, his yes) ran only when he sat at the PC. Now pc_task and
 * pc_control from the phone first go through pcRoute.ts exactly like words said at the PC; the old agent is the fallback. Own file;
 * clientApi.ts and usePremiumVoice.ts call runPcJob instead of runPcAgent / runPcTool.
 */
import { inRoseDesktop } from '../components/desktop/DesktopAllow';
import { runPcAgent } from './pcAgent';
import { runPcTool } from './pcTool';
import { routePcMessage, pcAsked } from './pcRoute';
import { PC_WORDS, plainAsk } from './oneRose';
import { lastWords } from './freshAsk';
import { laterWaits, parseLater } from './pcLater';
import { closeAllWaits, parseCloseAll } from './pcCloseAll';
import { manyRuns, manyWaits, maybeMany } from './pcMany';

type Args = { task?: unknown; command?: unknown; confirmed?: unknown; profile?: unknown };
const old = (tool: string, args: Args) => (tool === 'pc_task' ? runPcAgent(args) : runPcTool(args));
const wordsOf = (a: Args | undefined) => String(a?.task || a?.command || '').trim();

/** a timed job is not run now, so the "was it a clear yes" gate is not for it (pcLater.ts asks by itself) */
export const isTimedPc = (a: unknown): boolean => !!parseLater(`${wordsOf(a as Args)} ${lastWords(30000)}`.trim()) || !!parseLater(lastWords(30000));

function answer(said: string): Record<string, unknown> {
  if (pcAsked()) return { ok: false, needs_yes: true, question: said, instruction: `NOTHING is done yet. Ask him exactly this in one short line: "${said}". When he says yes, call pc_task again with the same task and confirmed=true.` };
  const ok = /✅|:\n/.test(said) || /^(🖥|📄|🌐)/.test(said);
  return { ok, result: said, instruction: ok ? 'It is really done on his PC. Tell him this result in one short natural Bangla line (a question of his: answer it from this).' : 'Tell him this honestly in one short Bangla line. Do not say it is done.' };
}

export async function runPcJob(tool: 'pc_task' | 'pc_control', args: Args | undefined): Promise<Record<string, unknown>> {
  const a = args || {};
  // a timed job: his own words decide (time, "অনুমতি লাগবে না"), on the phone and on the PC alike
  const his = lastWords(30000);
  if (a.confirmed === true && laterWaits() && !parseLater(his)) { const said = await routePcMessage('হ্যাঁ'); if (said) return answer(said); }
  if (parseLater(his) || parseLater(wordsOf(a))) {
    const said = await routePcMessage(parseLater(his) ? his : wordsOf(a));
    if (said) return answer(said);
  }
  // 🔒 Dec 28 2026 11:23 (owner): "সব অ্যাপ বন্ধ করো" and several jobs in one sentence go by his own words, at the PC too; the row runs once
  if (a.confirmed === true && (closeAllWaits() || manyWaits())) { const said = await routePcMessage('হ্যাঁ'); if (said) return answer(said); }
  if (manyRuns()) return { ok: true, result: 'running', scheduling: 'SILENT', instruction: 'The jobs of his sentence are already running one after another. Say nothing, call nothing; the result comes by itself.' };
  if (parseCloseAll(his) || maybeMany(his)) { const said = await routePcMessage(his); if (said) return answer(said); }
  if (inRoseDesktop() || a.profile) return old(tool, a);
  if (a.confirmed === true) {
    if (!pcAsked()) return old(tool, a);
    const said = await routePcMessage('হ্যাঁ');
    return said ? answer(said) : old(tool, a);
  }
  const w = plainAsk(wordsOf(a));
  if (!w) return { ok: false, instruction: 'He only called you, there is no job yet. Ask warmly in a few words what to do on the PC.' };
  const said = await routePcMessage(PC_WORDS.test(w) ? w : `পিসিতে ${w}`);
  return said ? answer(said) : old('pc_task', { task: w });
}
