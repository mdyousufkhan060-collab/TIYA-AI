/**
 * 🔒 WORD AND EXCEL JOBS (owner MD YOUSUF KHAN, Dec 30 2026 18:19). One order → one finished file, no clicking inside Word or Excel: the AI writes the content (docRules / sheetRules), docx.ts / xlsx.ts
 * build the real file, save.ts puts it in Downloads\ROSE and opens it. She keeps the last file's content for this session, so "এটা আরেকটু গর্জিয়াস করো" or "আরেকটা ঘর যোগ করো" changes THAT
 * file and gives a new one; the old file stays. Own file; pcDocs.ts and pcRoute / pcAgent call it.
 */
import { thinkLong } from '../longThink';
import { lastReply } from '../lastReply';
import { brainContext } from '../brain';
import { DOC_SYS } from './docRules';
import { SHEET_SYS } from './sheetRules';
import { fileName, parseJson, saveOnPc } from './save';
import type { DocSpec } from './docx';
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
  if (RE('এক্সেল|\\bexcel\\b|স্প্রেডশিট|স্প্রেড শিট|spreadsheet|\\.xlsx').test(t) && !OLD_FILE.test(t) && !ONLY_OPEN.test(t) && !ELSE.test(t) && (MAKE.test(t) || CHANGE.test(t))) return true;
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

export async function makeWord(task: string): Promise<Out> {
  const old = CHANGE.test(n(task)) ? fresh('doc') : null, own = await notes(task), lr = old ? '' : lastReply().slice(0, 2500);
  const raw = await thinkLong(DOC_SYS, `TODAY: ${today()}\nREQUEST: ${task}\n${old ? `OLD DOCUMENT (change this one):\n${JSON.stringify(old).slice(0, 9000)}\n` : ''}${own ? `HIS NOTES (facts about him; use only what belongs in this paper):\n${own}\n` : ''}${lr ? `ROSE'S LAST REPLY (only if it holds the content he means):\n${lr}` : ''}`, 7000, (t) => Array.isArray(parseJson(t)?.blocks) && parseJson(t).blocks.length > 0);
  const j = parseJson(raw) as (DocSpec & { file?: string; blanks?: string[]; say?: string }) | null;
  if (!j || !Array.isArray(j.blocks) || !j.blocks.length) return { ok: false, result: 'ডকুমেন্টটা বানাতে পারিনি, আরেকবার বলুন।' };
  const { makeDocx } = await import('./docx');
  const s = await saveOnPc(fileName(j.file || j.title, 'docx'), makeDocx(j), 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
  if (!s.ok) return { ok: false, old: true, result: s.text }; // the older way may still save it
  last = { kind: 'doc', spec: { title: j.title, style: j.style, blocks: j.blocks }, at: Date.now() };
  return { ok: true, result: `${j.say || 'Word ফাইলটা তৈরি করে খুলে দিয়েছি।'}${blanksLine(j.blanks)} Downloads-এর ROSE ফোল্ডারে আছে।` };
}
export async function makeExcel(task: string): Promise<Out> {
  const old = fresh('sheet') && CHANGE.test(n(task)) ? fresh('sheet') : null, lr = old ? '' : lastReply().slice(0, 3500);
  const good = (t: string) => { const x = parseJson(t); return Array.isArray(x?.sheets) && Array.isArray(x.sheets[0]?.cols) && x.sheets[0].cols.length > 0; };
  const raw = await thinkLong(SHEET_SYS, `TODAY: ${new Date().toLocaleDateString('en-CA')}\nREQUEST: ${task}\n${old ? `OLD SHEET (change this one):\n${JSON.stringify(old).slice(0, 9000)}\n` : ''}${lr ? `ROSE'S LAST REPLY (only if it holds the numbers he means):\n${lr}` : ''}`, 7000, good);
  const j = good(raw) ? (parseJson(raw) as Book & { file?: string; blanks?: string[]; say?: string }) : null;
  if (!j) return { ok: false, result: 'Excel শিটটা বানাতে পারিনি, আরেকবার বলুন কী কী ঘর লাগবে।' };
  const { makeXlsx } = await import('./xlsx');
  const s = await saveOnPc(fileName(j.file || j.title, 'xlsx'), makeXlsx(j), 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  if (!s.ok) return { ok: false, result: s.text };
  last = { kind: 'sheet', spec: { title: j.title, sheets: j.sheets }, at: Date.now() };
  return { ok: true, result: `${j.say || 'Excel শিটটা তৈরি করে খুলে দিয়েছি।'}${blanksLine(j.blanks)} Downloads-এর ROSE ফোল্ডারে আছে।` };
}
