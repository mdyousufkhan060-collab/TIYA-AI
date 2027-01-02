/**
 * 🔒 WORD AND EXCEL JOBS (owner MD YOUSUF KHAN, Dec 30 2026 18:19). One order → one finished file, no clicking inside Word or Excel: the AI writes the content (docRules / sheetRules), docx.ts / xlsx.ts
 * build the real file, save.ts puts it in Downloads\ROSE and opens it. She keeps the last file's content for this session, so "এটা আরেকটু গর্জিয়াস করো" or "আরেকটা ঘর যোগ করো" changes THAT
 * file and gives a new one; the old file stays. Own file; pcDocs.ts and pcRoute / pcAgent call it.
 */
import { writeLong } from './writer';
import { lastReply } from '../lastReply';
import { marked } from '../teamMark'; // 🔒 Dec 30 2026
import { spellAll } from '../../../supabase/functions/_shared/spellRight'; // 🔒 Jan 2 2027 17:06
import { brainContext } from '../brain';
import { DOC_SYS } from './docRules';
import { SHEET_SYS } from './sheetRules';
import { fileName, parseJson, saveOnPc } from './save';
import type { DocSpec } from './docx';
import { cvFaults, ownPaper, whoIsHe } from './owner'; // 🔒 Jan 1 2027 23:12: his full name on his own CV
import type { Book } from './xlsx';

export type Out = { ok: boolean; result: string; needs_yes?: boolean; question?: string; old?: boolean };
const RE = (s: string, f = 'i') => new RegExp(s.normalize('NFC'), f), n = (t: string) => String(t || '').normalize('NFC');
let last: { kind: 'doc' | 'sheet'; spec: unknown; at: number } | null = null;
const fresh = (k: 'doc' | 'sheet') => (last && last.kind === k && Date.now() - last.at < 45 * 60_000 ? last.spec : null);

const MAKE = RE('বানাও|বানা|বানিয়ে|তৈরি|লিখ|লেখ|সাজা|হিসাব|তালিকা|লিস্ট|যোগ কর|বসাও|বসিয়ে|create|make|write|draft|generate|prepare');
const ONLY_OPEN = RE('^(?:(?!বানা|তৈরি|লিখ|লেখ|হিসাব|তালিকা|লিস্ট).)*(খোল|খুল|ওপেন|open|বন্ধ|close|সরা)(?:(?!বানা|তৈরি|লিখ|লেখ|হিসাব|তালিকা|লিস্ট).)*$');
const OLD_FILE = RE('পড়|পড়ে|কী আছে|কি আছে|read|দেখে বল|summary|সারাংশ');
const ELSE = RE('ইউটিউব|youtube|ফেসবুক|facebook|পাঠাও|সেন্ড|ইমেইল কর|email it');
const CHANGE = RE('গর্জিয়াস|প্রিমিয়াম|সুন্দর|বড় কর|ছোট কর|লম্বা|আরও|আরো|আরেকটু|আরেকটা|বদলা|পরিবর্তন|ঠিক কর|যোগ কর|বাদ দাও|বাদ দে|ভালো লাগে না|ভাল লাগে না|পছন্দ হয় না|ইংরেজিতে|বাংলায়|আবার লেখ|নতুন করে|redo|improve|change|longer|shorter');
const THAT = RE('এটা|ওটা|এইটা|ওইটা|লেখাটা|ফাইলটা|আগেরটা|আবেদন|সিভি|চিঠি|লেটার|দরখাস্ত|\\bcv\\b|letter|application|শিট|এক্সেল|excel|sheet|টেবিল|হিসাব');

export function isSheetJob(m: string): boolean {
  const t = n(m);
  if (RE('এক্সেল|\\bexcel\\b|স্প্রেডশিট|স্প্রেড শিট|spreadsheet|\\.xlsx|(বেতন|হাজিরা|খরচ|হিসাব|বিক্রি|স্টক|বাজেট|salary|payroll|attendance).{0,30}(শিট|\\bsheet\\b)').test(t) && !OLD_FILE.test(t) && !ONLY_OPEN.test(t) && !ELSE.test(t) && (MAKE.test(t) || CHANGE.test(t))) return true;
  return Boolean(fresh('sheet')) && t.length < 260 && CHANGE.test(t) && THAT.test(t) && !ELSE.test(t) && !ONLY_OPEN.test(t);
}
/** "Word-এ … লিখে দাও" (an essay, a report, anything) and "ওটা আরেকটু সুন্দর করো" right after a document */
export function isWordJob(m: string): boolean {
  const t = n(m);
  if (ELSE.test(t) || OLD_FILE.test(t) || ONLY_OPEN.test(t)) return false;
  if (RE('(ওয়ার্ড|\\bword\\b)\\s*(ে|এ|-এ|তে|ফাইল|ডকুমেন্ট|পেজে|file|document)').test(t) && RE('লিখ|লেখ|বানা|তৈরি|write|create|make').test(t)) return true;
  return Boolean(fresh('doc')) && t.length < 600 && CHANGE.test(t) && THAT.test(t);
}
const today = () => new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
const blanksLine = (b: unknown) => (Array.isArray(b) && b.length ? ` খালি রেখেছি: ${b.slice(0, 6).map(String).join(', ')}।` : '');
async function notes(task: string): Promise<string> { // his own facts only when the paper is about him
  return RE('সিভি|\\bcv\\b|resume|রিজিউম|বায়োডাটা|biodata|cover letter|কভার লেটার|আমার|আমাকে|আমি|\\bmy\\b|\\bme\\b').test(n(task)) ? String((await brainContext().catch(() => '')) || '').slice(0, 5000) : '';
}

const bodyOf = (d: DocSpec | null) => n((d?.blocks || []).filter((b) => b.t === 'p').map((b) => (b as { text?: string }).text || '').join(' '));
/** plain mistakes a reader would see at once ('' = none) */
export function docFaults(task: string, d: DocSpec | null, old: DocSpec | null = null): string {
  const all = n(JSON.stringify(d?.blocks || [])), t = n(task), body = bodyOf(d), out: string[] = cvFaults(task, d);
  const sub = n((d?.blocks || []).map((b) => (b.t === 'subject' ? b.text : '')).join(' ')).trim();
  if (sub && sub.split(/\s+/).length < 4) out.push('the subject line is too short: it must say who asks what and for which reason');
  if (/কলেজ|college/i.test(t + all) && RE('প্রধান শিক্ষক').test(all) && !RE('স্কুল|প্রধান শিক্ষক').test(t)) out.push('a college has an অধ্যক্ষ (Principal), not a প্রধান শিক্ষক');
  if (RE('ব্রাহ্মণ').test(all) && !RE('ব্রাহ্মণ').test(t)) out.push('"ব্রাহ্মণিক" is a wrong word here; the reason is what he said');
  if (RE('বন্ধ দিছি|বন্ধ দিয়েছি|যাইনি|যেতে পারিনি|অনুপস্থিত ছিলাম').test(t) && RE('অনুষ্ঠিত হবে').test(all)) out.push('the days are already over: past tense (অনুষ্ঠিত হয়, উপস্থিত থাকতে পারিনি)');
  for (const w of ['বড়', 'ছোট', 'মেজ']) if (RE('ভাই|বোন').test(t) && RE(`${w} (ভাই|বোন)`).test(all) && !RE(w).test(t + (old ? n(JSON.stringify(old)) : ''))) out.push(`he did not say "${w}": write only ভাই / বোন`);
  if (RE('জ্যেষ্ঠ').test(all) && !RE('জ্যেষ্ঠ|বড়').test(t)) out.push('"জ্যেষ্ঠ" about himself is not known: leave it out');
  if (/দিছি|লাগব |করমু|হইছে/.test(body)) out.push('spoken words in a formal paper');
  if (old && RE('গর্জিয়াস|আরও|আরো|বড়|লম্বা|বেশি|longer').test(t) && !RE('ছোট').test(t) && body.length < bodyOf(old).length * 1.25) out.push('he asked for a fuller paper: every paragraph anew and at least one third longer than the OLD DOCUMENT');
  return out.join('; ');
}
export function sheetFaults(b: Book | null): string {
  const out: string[] = [];
  for (const s of b?.sheets || []) for (const [i, r] of (s.rows || []).entries()) if (Array.isArray(r) && r.length > s.cols.length) { out.push(`row ${i + 1} of "${s.name}" has more cells than there are columns`); break; }
  const money = (b?.sheets || []).some((s) => s.cols.some((c) => RE('^(মোট|বাকি|ব্যালেন্স|total|due|balance)').test(n(c.h)))), f = JSON.stringify((b?.sheets || []).map((s) => s.rows)).includes('"=');
  if (money && !f) out.push('totals, dues and balances must be formulas, also when the rows are still empty (one row that holds only the formulas)');
  return out.join('; ');
}

export const makeWord = (task: string): Promise<Out> => marked('mira', 'Word কাগজ বানানো', wordFile(task)); // 🔒 Dec 30 2026: Team › SCORES
export const makeExcel = (task: string): Promise<Out> => marked('naira', 'Excel হিসাব বানানো', excelFile(task));
async function wordFile(task: string): Promise<Out> {
  const old = CHANGE.test(n(task)) ? fresh('doc') : null, [own, him] = await Promise.all([notes(task), whoIsHe()]), lr = old ? '' : lastReply().slice(0, 2500);
  const raw = await writeLong(DOC_SYS, `TODAY: ${today()}\nREQUEST: ${task}\n${old ? `OLD DOCUMENT (change this one):\n${JSON.stringify(old).slice(0, 9000)}\n` : ''}${him.name ? `HE (the signed-in person): full name ${him.name}${him.email ? `, email ${him.email}` : ''}. A paper in his own name carries this full name; for another person never use it.\n` : ''}${own ? `HIS NOTES (facts about him; use only what belongs in this paper):\n${own}\n` : ''}${lr ? `ROSE'S LAST REPLY (only if it holds the content he means):\n${lr}` : ''}`, (t) => Array.isArray(parseJson(t)?.blocks) && parseJson(t).blocks.length > 0, (t) => docFaults(task, parseJson(t), old as DocSpec | null));
  let j = parseJson(raw) as (DocSpec & { file?: string; blanks?: string[]; say?: string; forHim?: boolean }) | null;
  if (!j || !Array.isArray(j.blocks) || !j.blocks.length) return { ok: false, result: 'ডকুমেন্টটা বানাতে পারিনি, আরেকবার বলুন।' };
  j = { ...j, ...ownPaper(j, j.forHim === true, him, task, `${task}\n${own}\n${lr}\n${old ? JSON.stringify(old) : ''}`) };
  j = spellAll(j, `${task}\n${own}`);
  const { makeDocx } = await import('./docx');
  const s = await saveOnPc(fileName(j.file || j.title, 'docx'), makeDocx(j), 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
  if (!s.ok) return { ok: false, old: true, result: s.text }; // the older way may still save it
  last = { kind: 'doc', spec: { title: j.title, style: j.style, blocks: j.blocks }, at: Date.now() };
  return { ok: true, result: `${j.say || 'Word ফাইলটা তৈরি করে খুলে দিয়েছি।'}${blanksLine(j.blanks)} Downloads-এর ROSE ফোল্ডারে আছে।` };
}
async function excelFile(task: string): Promise<Out> {
  const old = fresh('sheet') && CHANGE.test(n(task)) ? fresh('sheet') : null, lr = old ? '' : lastReply().slice(0, 3500);
  const good = (t: string) => { const x = parseJson(t); return Array.isArray(x?.sheets) && Array.isArray(x.sheets[0]?.cols) && x.sheets[0].cols.length > 0; };
  const raw = await writeLong(SHEET_SYS, `TODAY: ${new Date().toLocaleDateString('en-CA')}\nREQUEST: ${task}\n${old ? `OLD SHEET (change this one):\n${JSON.stringify(old).slice(0, 9000)}\n` : ''}${lr ? `ROSE'S LAST REPLY (only if it holds the numbers he means):\n${lr}` : ''}`, good, (t) => sheetFaults(parseJson(t)));
  const j = good(raw) ? (parseJson(raw) as Book & { file?: string; blanks?: string[]; say?: string }) : null;
  if (!j) return { ok: false, result: 'Excel শিটটা বানাতে পারিনি, আরেকবার বলুন কী কী ঘর লাগবে।' };
  const { makeXlsx } = await import('./xlsx');
  const s = await saveOnPc(fileName(j.file || j.title, 'xlsx'), makeXlsx(j), 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  if (!s.ok) return { ok: false, result: s.text };
  last = { kind: 'sheet', spec: { title: j.title, sheets: j.sheets }, at: Date.now() };
  return { ok: true, result: `${j.say || 'Excel শিটটা তৈরি করে খুলে দিয়েছি।'}${blanksLine(j.blanks)} Downloads-এর ROSE ফোল্ডারে আছে।` };
}
