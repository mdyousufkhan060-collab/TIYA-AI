/**
 * 🔒 "আজ কয়টা কাজ বাকি, কয়টা শেষ?" (owner MD YOUSUF KHAN, Dec 28 2026 11:23, from the Mac assistant video: "how many tasks are left, how many did we finish"). His own
 * tasks (user_tasks, his rows only) told in three heaps: time is over · still to come today · finished; and by voice they are ticked off or moved to another
 * day at the same clock time, with "ফিরিয়ে দাও" to undo the last change. Nothing is deleted. One tool my_tasks for the live voice, the step voice and the typed
 * chat, whoever of the team is talking. New tasks are still kept by save_item. Own file.
 */
import { supabase } from './supabase';
import { niceWhen } from './remindOnce';
import { syncAlarms } from './phoneAlarms';

export type Task = { id: string; title: string; due_at: string | null; remind_at: string | null; reminded_at: string | null; done: boolean };
const DAY = 864e5, BD = 6 * 3600e3;
const bn = (n: number | string) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[+d]);
/** midnight in Bangladesh */
export const dayOf = (t: number): number => Math.floor((t + BD) / DAY) * DAY - BD;
const whenOf = (t: Task) => (t.due_at || t.remind_at ? +new Date((t.due_at || t.remind_at)!) : NaN);

export type Heaps = { late: Task[]; today: Task[]; done: Task[]; open: Task[]; tomorrow: Task[] };
export function heaps(rows: Task[], now = Date.now()): Heaps {
  const d0 = dayOf(now), d1 = d0 + DAY, h: Heaps = { late: [], today: [], done: [], open: [], tomorrow: [] };
  for (const t of rows) {
    const w = whenOf(t);
    if (t.done) { if (w >= d0 && w < d1) h.done.push(t); continue; }
    if (Number.isNaN(w)) h.open.push(t); else if (w < now) h.late.push(t); else if (w < d1) h.today.push(t); else if (w < d1 + DAY) h.tomorrow.push(t);
  }
  return h;
}

async function uid(): Promise<string> { const { data } = await supabase.auth.getUser(); return data?.user?.id || ''; }
/** his open tasks, and what was finished of today's */
export async function loadTasks(): Promise<Task[] | null> {
  const me = await uid();
  if (!me) return null;
  const c = 'id,title,due_at,remind_at,reminded_at,done', d0 = new Date(dayOf(Date.now())).toISOString();
  const [a, b] = await Promise.all([
    supabase.from('user_tasks').select(c).eq('user_id', me).eq('done', false).order('due_at', { ascending: true, nullsFirst: false }).limit(60),
    supabase.from('user_tasks').select(c).eq('user_id', me).eq('done', true).gte('due_at', d0).order('due_at').limit(40),
  ]);
  if (a.error) return null;
  return [...((a.data as Task[]) || []), ...((b.data as Task[]) || [])];
}

const words = (s: string) => String(s || '').normalize('NFC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}\s]/gu, ' ').split(/\s+/).filter((w) => w.length > 1 && !/^(কাজ|কাজটা|কাজগুলো|টা|আমার|একটা|আছে|এর|করা|করতে|হবে|দেওয়া|the|task)$/.test(w));
/** which of his tasks he means by name; [] = none, more than one = ask */
export function pick(rows: Task[], name: string): Task[] {
  const w = words(name);
  if (!w.length) return [];
  const score = (t: Task) => { const x = words(t.title); return w.filter((a) => x.some((b) => b === a || (a.length > 2 && b.startsWith(a)) || (b.length > 2 && a.startsWith(b)))).length; };
  const best = Math.max(0, ...rows.map(score));
  return best >= Math.max(1, Math.ceil(w.length / 2)) ? rows.filter((t) => score(t) === best) : [];
}
/** the same clock time on another day; a task without a time, or one whose new time is over already → 10 in the morning / an hour from now */
export function newTime(t: Task, days: number, now = Date.now()): Date {
  const w = whenOf(t), clock = Number.isNaN(w) ? 10 * 3600e3 : w - dayOf(w), at = dayOf(now) + days * DAY + clock;
  return new Date(at > now ? at : now + 3600e3);
}

let undo: { rows: Task[]; at: number; what: string } | null = null;
const line = (t: Task) => `${t.title}${Number.isNaN(whenOf(t)) ? '' : ` (${niceWhen(new Date(whenOf(t)))})`}`;
const list = (l: Task[], n = 5) => l.slice(0, n).map(line).join(', ') + (l.length > n ? ` আর ${bn(l.length - n)}টা` : '');

export function buildMyTasksTool(): Record<string, unknown> {
  return {
    name: 'my_tasks',
    description: 'HIS OWN TASKS / REMINDERS: how many are left, over their time or finished today ("আজ কয়টা কাজ বাকি", "কয়টা শেষ হইছে", "আমার আজকের কাজ কী কী", "কোন কাজের সময় পার হয়ে গেছে") → action report. "বাকিগুলো কালকে দাও", "এই কাজটা কাল করব" → move. "ওষুধ কেনা শেষ", "ওটা হয়ে গেছে" → done. "ফিরিয়ে দাও / আগের মতো করো" right after → undo. '
      + 'Not for a NEW task (save_item), not for shop orders, not for what the team does.',
    parameters: {
      type: 'OBJECT',
      properties: {
        action: { type: 'STRING', enum: ['report', 'move', 'done', 'undo'] },
        which: { type: 'STRING', description: 'move / done: "all_left" (everything not finished, late ones too), "late" (time is over), "today" (still to come today), or the task in his words, e.g. "ওষুধ কেনা"' },
        days: { type: 'NUMBER', description: 'move: how many days from today: 1 = tomorrow (default), 2 = the day after, 0 = later today' },
      },
      required: ['action'],
    },
  };
}

export async function runMyTasks(args: Record<string, unknown> | undefined): Promise<Record<string, unknown>> {
  try {
    const a = args || {}, act = String(a.action || 'report');
    const rows = await loadTasks();
    if (!rows) return { ok: false, instruction: 'His tasks could not be read just now (not signed in, or no internet). Say so honestly.' };
    const h = heaps(rows);
    if (act === 'undo') {
      if (!undo || Date.now() - undo.at > 15 * 60e3) return { ok: false, instruction: 'There is no change of the last minutes to take back. Say so in one line.' };
      const u = undo; undo = null;
      const me = await uid(); let n = 0;
      for (const t of u.rows) { const { error } = await supabase.from('user_tasks').update({ due_at: t.due_at, remind_at: t.remind_at, reminded_at: t.reminded_at, done: t.done }).eq('id', t.id).eq('user_id', me); if (!error) n++; }
      void syncAlarms();
      return { ok: n > 0, line: `${bn(n)}টা কাজ আগের মতো করে দিয়েছি।`, instruction: 'Say the line.' };
    }
    if (act === 'report') {
      const left = h.late.length + h.today.length;
      const said = [
        left ? `আজ বাকি ${bn(left)}টা কাজ${h.done.length ? `, শেষ হয়েছে ${bn(h.done.length)}টা` : ''}।` : h.done.length ? `আজকের সব কাজ শেষ, মোট ${bn(h.done.length)}টা।` : 'আজকের জন্য কোনো কাজ লেখা নেই।',
        h.late.length ? `সময় পার হয়ে গেছে ${bn(h.late.length)}টার: ${list(h.late)}।` : '', h.today.length ? `সামনে আছে: ${list(h.today)}।` : '',
        h.done.length && left ? `শেষ হয়েছে: ${h.done.slice(0, 4).map((t) => t.title).join(', ')}।` : '', h.open.length ? `তারিখ ছাড়া আছে ${bn(h.open.length)}টা।` : '', !left && h.tomorrow.length ? `কালকের জন্য আছে ${bn(h.tomorrow.length)}টা: ${list(h.tomorrow, 3)}।` : '',
      ].filter(Boolean).join(' ');
      return { ok: true, left, late: h.late.length, coming: h.today.length, finished: h.done.length, line: said, instruction: `Tell him this in short warm Bangla, the numbers exactly: "${said}"${h.late.length ? ' Then ask once whether the late ones should go to tomorrow.' : ''} Move or tick nothing now.` };
    }
    const which = String(a.which || '').trim();
    const open = [...h.late, ...h.today, ...h.open, ...rows.filter((t) => !t.done && !h.late.includes(t) && !h.today.includes(t) && !h.open.includes(t))];
    const hit = /^all/i.test(which) || /^(সব|বাকি|সবগুলো|বাকিগুলো)/.test(which) ? [...h.late, ...h.today] : /^late/i.test(which) ? h.late : /^today/i.test(which) ? h.today : pick(open, which);
    if (!hit.length) return { ok: false, instruction: open.length ? `No open task like "${which}". His open tasks: ${list(open, 6)}. Ask which one he means.` : 'He has no open task. Say so.' };
    if (!/^(all|late|today|সব|বাকি)/i.test(which) && hit.length > 1) return { ok: false, instruction: `More than one fits: ${list(hit, 5)}. Ask which one; change nothing.` };
    const me = await uid(), days = Math.min(60, Math.max(0, Math.round(Number(a.days ?? 1)) || 0)), ok: Task[] = [];
    for (const t of hit) {
      const at = newTime(t, days).toISOString();
      const { error } = await supabase.from('user_tasks').update(act === 'done' ? { done: true } : { due_at: at, remind_at: at, reminded_at: null }).eq('id', t.id).eq('user_id', me);
      if (!error) ok.push(t);
    }
    if (!ok.length) return { ok: false, instruction: 'It could not be changed just now. Say so honestly.' };
    undo = { rows: ok, at: Date.now(), what: act };
    void syncAlarms();
    const said = act === 'done' ? `${ok.length === 1 ? `"${ok[0].title}" শেষ` : `${bn(ok.length)}টা কাজ শেষ`} হিসেবে রেখে দিলাম।`
      : ok.length === 1 ? `"${ok[0].title}" ${niceWhen(newTime(ok[0], days))} করে দিলাম।` : `${bn(ok.length)}টা কাজ ${days === 0 ? 'আজ পরে' : days === 1 ? 'কালকে' : `${bn(days)} দিন পরে`} নিয়ে গেলাম: ${ok.slice(0, 4).map((t) => t.title).join(', ')}।`;
    return { ok: true, changed: ok.length, line: said, instruction: `Done. Say exactly this once: "${said}"` };
  } catch (e) { return { ok: false, instruction: `It did not work (${String((e as Error)?.message || e).slice(0, 80)}). Say so honestly.` }; }
}
/** typed chat, when the second answer does not come */
export const tasksLine = (r: Record<string, unknown>): string => String(r.line || 'কাজগুলো এখন দেখতে পারলাম না, একটু পরে আবার বলুন।');
