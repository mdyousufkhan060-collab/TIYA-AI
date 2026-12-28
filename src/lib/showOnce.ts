/**
 * 🔒 SHOW ONCE (owner OK Dec 28 2026 14:12, ROSE-Show-Once-Design): he does a job once on his phone, ROSE keeps the steps as a taught recipe.
 * Phone part: ShowOnce.kt (ROSE 69, website APK only). This file: start / take, the step lines, finding a taught recipe by his words, and asking for the
 * words of a box before the job starts. What he wrote while showing is never known here: only the name of the box. Own rows only (agent_recipes, RLS).
 */
import { supabase } from './supabase';
import { loadSettings } from '../utils/storage';
import { isPlayApp } from './playApp';

export type Shown = { t: 'open' | 'page' | 'tap' | 'type'; n: string };
type Taught = { name: string; steps: string[] };
const IN_BOX = 'ঘরে লেখা';
export const NAMELESS = 'নাম ছাড়া একটা বাটন চাপা';

export function shownLine(s: Shown): string {
  if (s.t === 'open') return `${s.n} খোলা`;
  if (s.t === 'page') return `“${s.n}” পাতায় যাওয়া`;
  if (s.t === 'tap') return s.n ? `“${s.n}” চাপা` : NAMELESS;
  return s.n ? `“${s.n}” ${IN_BOX}` : IN_BOX;
}
/** app after app with nothing done inside = he was only looking for the way; the same line twice in a row = once */
export function shownLines(l: Shown[]): string[] {
  const kept = l.filter((s, i) => !(s.t === 'open' && l[i + 1]?.t === 'open'));
  while (kept.length && (kept[kept.length - 1].t === 'open' && kept.length > 1)) kept.pop();
  return kept.map(shownLine).filter((s, i, a) => !(s === a[i - 1] && s.includes(IN_BOX)));
}
export const isBox = (line: string) => line.includes(IN_BOX);
export const boxesOf = (steps: string[]) => steps.filter(isBox).map((s) => (s.match(/“(.+?)”/)?.[1] || '').trim()).filter(Boolean);

// ---- his words find the taught job ("পার্সেলটা তুলে দাও" = "পার্সেল তোলা") ----
const SMALL = /^(রোজ|rose|একটু|প্লিজ|please|তো|দাও|দেন|দিন|করো|করে|কর|করা|দেখি|এখন|আবার|the|a|an|to|on|in|and|do)$/i;
const root = (w: string) => w.normalize('NFC').replace(/[\u0981-\u0983\u09be-\u09cd\u09d7]/g, '');
const roots = (t: string) => Array.from(new Set(String(t || '').toLowerCase().replace(/[“”"'‘’.,!?।:;()-]/g, ' ').split(/\s+/).filter((w) => w.length > 1 && !SMALL.test(w)).map(root).filter((w) => w.length > 1)));
const same = (a: string, b: string) => { const [s, l] = a.length <= b.length ? [a, b] : [b, a]; return s === l || (s.length >= 3 && l.startsWith(s) && l.length - s.length <= 3); };
/** how much of the taught name he said: 0..1 (at least two words) */
export function saidIt(name: string, task: string): number {
  const n = roots(name), t = roots(task);
  const hit = n.filter((x) => t.some((y) => same(x, y))).length;
  return hit >= 2 ? hit / n.length : 0;
}
export async function taughtRecipe(task: string, device: 'phone' | 'pc' = 'phone'): Promise<Taught | null> {
  try {
    const { data } = await supabase.from('agent_recipes').select('name,steps').eq('device', device).eq('taught', true).order('last_used', { ascending: false }).limit(60);
    let best: Taught | null = null, top = 0.66;
    for (const r of (data as Taught[]) || []) { const s = saidIt(r.name, task); if (s >= top && (!best || s > top)) { best = r; top = s; } }
    return best && Array.isArray(best.steps) && best.steps.length ? best : null;
  } catch { return null; }
}
export const taughtHint = (r: Taught) => `RECIPE — he SHOWED or taught you this job, "${r.name}" (follow it when the screen matches; always check the screen first, never click blindly; the YES rules still apply; for "${IN_BOX}" write only what JOB says, never invent a name, number, address or amount):\n${r.steps.slice(0, 30).map((s, i) => `${i + 1}. ${s}`).join('\n')}\n`;

// ---- she knows by name what he taught her (test Dec 28 2026: without this she asked "which courier?" herself and never started). In memory only, gone at sign-out ----
let names: string[] = [];
export async function refreshTaught(): Promise<void> {
  try { const { data } = await supabase.from('agent_recipes').select('name').eq('device', 'phone').eq('taught', true).order('last_used', { ascending: false }).limit(15); names = ((data as Array<{ name: string }>) || []).map((r) => String(r.name).replace(/["\n]/g, ' ').slice(0, 60)); } catch { /* the old list stays */ }
}
export const forgetTaught = () => { names = []; };
export const taughtLine = (l = names) => (l.length ? ` JOBS HE ALREADY TAUGHT YOU: ${l.map((n) => `"${n}"`).join(' · ')}. When he asks for one of these, in any words, call phone_task AT ONCE with everything he said; do not ask for details first and do not say you cannot: the answer tells you what is still missing.` : '');

/** the boxes he has not given the words for yet → she asks before she starts (null = everything is there, or nobody could tell) */
export async function missingWords(task: string, r: Taught | null): Promise<Record<string, unknown> | null> {
  const boxes = r ? boxesOf(r.steps) : [];
  if (!boxes.length) return null;
  try {
    const key = String(loadSettings()?.apiKey || '').split(',')[0].trim();
    if (!key) return null;
    const [{ agentModels }, { quickGemini }, { firstAnswer }] = await Promise.all([import('./agentSkills'), import('./geminiQuick'), import('./hedge')]);
    const ask = `JOB, in his words: ${task}\nBOXES that must be filled: ${boxes.map((b, i) => `${i + 1}. ${b}`).join(' | ')}\nFor which boxes does JOB NOT give the words? A box that can stay empty (note, search, email) is not missing. Answer with JSON only: {"missing":[numbers]}`;
    const t = await firstAnswer(await agentModels(key), (m) => quickGemini(key, m, { contents: [{ role: 'user', parts: [{ text: ask }] }], generationConfig: { temperature: 0 } }, 120));
    return askFor(t, boxes);
  } catch { return null; }
}
export function askFor(answer: string, boxes: string[]): Record<string, unknown> | null {
  try {
    const l = (JSON.parse(String(answer).match(/\{[\s\S]*\}/)?.[0] || '{}').missing || []) as unknown[];
    const miss = Array.from(new Set(l.map(Number))).filter((n) => boxes[n - 1]).map((n) => boxes[n - 1]);
    return miss.length ? { ok: false, needs_words: miss, instruction: `He taught you this job. Before starting, ask him in ONE short Bengali line for: ${miss.join(', ')}. When he tells you, call phone_task again with the whole job AND these words in task. This is not a yes for sending: leave confirmed as it is.` } : null;
  } catch { return null; }
}

// ---- the phone ----
type Native = { run: (json: string) => unknown; info?: () => string };
const native = () => (window as unknown as { TiyaNative?: Native }).TiyaNative;
/** ROSE 69 or newer from the website; Google Play does not allow this */
export function canShowOnce(): boolean {
  try { return !isPlayApp() && Number(JSON.parse(native()?.info?.() || '{}').version || 0) >= 69; } catch { return false; }
}
const call = (what: 'start' | 'take' | 'stop'): any => { try { return JSON.parse(String(native()?.run(JSON.stringify({ action: 'show_once', do: what })) || '{}')); } catch { return {}; } };

let learning = false, wanted = '';
export const showName = () => wanted;
const WHY: Record<string, string> = {
  SHOW_ACCESS: 'এর জন্য ROSE Access চালু থাকতে হবে। PHONE CONTROL পাতা থেকে চালু করে আবার SHOW ME চাপুন।',
  SHOW_BUSY: 'ROSE এখন ফোনে একটা কাজ করছে। কাজটা শেষ হলে আবার চাপুন।',
};
export function showStart(name = ''): { ok: boolean; say: string } {
  if (!canShowOnce()) return { ok: false, say: isPlayApp() ? 'Play Store-এর ROSE-এ এটা করা যায় না, Google অনুমতি দেয় না।' : 'এটা ROSE-এর নতুন Android অ্যাপে (৬৯) করা যায়।' };
  const r = call('start');
  if (r.message !== 'SHOW_ON') return { ok: false, say: WHY[r.message] || 'শেখা শুরু করা গেল না। আবার চেষ্টা করুন।' };
  learning = true; wanted = name;
  return { ok: true, say: 'দেখছি। কাজটা একবার করুন, শেষে উপরের DONE চাপুন।' };
}
export function showStop() { learning = false; call('stop'); }

const ENDED: Record<string, string> = {
  bank: 'ব্যাংক বা টাকার অ্যাপ এসেছিল, তাই শেখা থেমে গেছে।', access: 'ROSE Access বন্ধ হয়ে গিয়েছিল, তাই শেখা থেমে গেছে।',
  time: 'অনেকক্ষণ কিছু হয়নি, তাই শেখা থামিয়েছি।', full: '৩০টা ধাপ হয়ে গেছে, তাই এখানে থামলাম।', strip: 'উপরের গোলাপি দাগটা দেখানো গেল না, তাই শিখিনি।',
};
/** tells the review page when he is back with the steps; also after ROSE's page was loaded again */
export function onShown(cb: (lines: string[], note: string) => void): () => void {
  const look = () => {
    if (document.hidden || !learning) return;
    const r = call('take');
    if (r.message !== 'SHOW_STEPS') { learning = false; return; }
    if (r.on) return;
    learning = false;
    if (r.ended && r.ended !== 'cancel') cb(shownLines((r.steps || []) as Shown[]), ENDED[r.ended] || '');
  };
  if (canShowOnce()) learning = true; // one look after a page load
  const t = window.setInterval(look, 1200);
  document.addEventListener('visibilitychange', look);
  look();
  return () => { window.clearInterval(t); document.removeEventListener('visibilitychange', look); };
}

/** phone_task with task "SHOW ONCE: name" / "SHOW ONCE END" → not a job for her hands */
export function showOnceTask(task: string): Record<string, unknown> | null {
  const m = String(task || '').trim().match(/^show once\b\s*(end|stop)?\s*[:：-]?\s*(.*)$/i);
  if (!m) return null;
  if (m[1]) { return { ok: true, instruction: 'Say in one short Bengali line: press DONE on the pink strip at the top, then look at the steps and press SAVE.' }; }
  const r = showStart(m[2].trim());
  return { ok: r.ok, result: r.say, instruction: 'Say this in one short Bengali line, then stay quiet while he shows it.' };
}
export const SHOW_ONCE_LINE = ' TEACHING BY SHOWING: "আমি দেখাচ্ছি, শিখে নাও" / "দেখে শেখো" → task "SHOW ONCE: <job name if he said it>"; "দেখানো শেষ" → task "SHOW ONCE END". If the answer has needs_words, ask him for those words first.';
