/**
 * 🔒 SEVERAL PC JOBS IN ONE SENTENCE (owner MD YOUSUF KHAN, Dec 28 2026 11:23, from the Mac assistant video: "minimize this, open CapCut and DaVinci and make a new
 * project in both"). "ক্রোম আর নোটপ্যাড খোলো, তারপর আওয়াজ কমাও" → the sentence is cut into its jobs (simple ones by words, free and at once; the others by his own AI
 * key), each runs the same way as if he had said it alone (pcRoute.ts, with all its yes-rules), one after another, and she tells the real result of each.
 * A job that needs his yes stops the row; after the yes the rest goes on. "থামো" stops. At most 5 jobs. Own file; pcRoute.ts and phonePc.ts ask it.
 */
import { think, pcStep, markPcBusy } from './pcAgent';
import { inRoseDesktop } from '../components/desktop/DesktopAllow';
import { pcModeOn } from './pcMode'; // Jan 1 2027
import { parsePcCommand } from '../components/desktop/pcCommands';
import { asksTasks } from './tasksAsk'; // 🔒 Dec 28 2026 16:40: a question about his tasks may stand in the row
import { mayClose, noteOpened, parseCloseAll } from './pcCloseAll';

const R = (re: RegExp) => new RegExp(re.source.normalize('NFC'), re.flags);
const nfc = (s: string) => String(s || '').normalize('NFC').replace(/\s+/g, ' ').trim();
const PC = R(/পিসি(তে|র)?|কম্পিউটার(ে|ের)?|ল্যাপটপ(ে|ের)?|\bpc\b|computer|laptop/i);
const NOT_PC = R(/ফোনে|মোবাইলে|কল দাও|কল কর/i);
const VERB = R(/(খোলো|খোল(?!া)|খুলো|খুলে|ওপেন|চালাও|চালু|ছাড়ো|বাজাও|বন্ধ|কেটে|ছোট কর|বড় কর|মিনিমাইজ|লেখো|লিখে|লিখো|পাঠাও|সার্চ|খোঁজো|খুঁজে|বাড়াও|কমাও|স্ক্রিনশট|বানাও|তৈরি কর|সরাও|যাও|দেখাও|পড়ো|open|close|play|type|write|search|minimi[sz]e)/gi);
const JOIN = R(/\s+(আর|এবং|ও|তারপরে?|এরপরে?|তার পরে?|সাথে|সেই সাথে|and|then)\s+|\s*[,;।]\s+/i);
const APPS = R(/ক্রোম|chrome|নোট ?প্যাড|notepad|ক্যালকুলে\S*|calculator|ওয়ার্ড|\bword\b|এক্সেল|excel|পাওয়ার ?পয়েন্ট|powerpoint|ক্যাপ ?কাট|capcut|ফটোশপ|photoshop|পেইন্ট|paint|সেটিং\S*|settings|হো?য়াটস ?অ্যাপ|whatsapp|ইউটিউব|youtube|ফেসবুক|facebook|জিমেইল|gmail|গুগল|google|ভিএলসি|vlc/gi);
/** the words before a text he dictates ("লেখো: …") — what he dictates is never cut */
const head = (t: string) => t.split(/[:：]/)[0];

/** cheap look: may this be more than one PC job? */
export function maybeMany(text: string, atPc = inRoseDesktop() || pcModeOn()): boolean {
  const t = nfc(text), h = head(t);
  if (t.length < 12 || t.length > 400 || NOT_PC.test(h) || !(atPc || PC.test(t)) || !JOIN.test(h)) return false;
  if (parseCloseAll(t, atPc) && (h.match(VERB) || []).length < 2) return false; // "সব অ্যাপ আর ব্রাউজার বন্ধ করো" is one job
  return (h.match(VERB) || []).length >= 2 || ((h.match(VERB) || []).length === 1 && new Set((h.match(APPS) || []).map((x) => x.toLowerCase())).size >= 2);
}

/** "ফেসবুক খোলো", "ক্যাপকাট খোলো": one name and "open" is a plain job too; which program or site it is, her own ways find out */
const OPEN_ONE = R(/^\S+(\s\S+)?\s+(খোলো|খুলো|খুলে দাও|ওপেন করো)$/i);
/** "ক্রোম আর নোটপ্যাড খোলো, আওয়াজ কমাও" → its jobs, only when every piece is a plain one-step order; else null (the AI cuts it) */
export function cutByWords(text: string): string[] | null {
  const t = nfc(text).replace(PC, ' ').replace(/^(রোজ|রোজা|rose)[, ]+/i, '').replace(/[।.!]+$/, '').replace(/\s+/g, ' ').trim();
  if (/[:："“]/.test(t)) return null;
  const bits = t.split(new RegExp(JOIN.source, 'gi')).filter((x): x is string => !!x && !/^(আর|এবং|ও|তারপরে?|এরপরে?|তার পরে?|সাথে|সেই সাথে|and|then)$/i.test(x.trim())).map((x) => x.trim().replace(/^(আর|এবং|তারপরে?|এরপরে?|তার পরে?|সেই সাথে|and|then)\s+/i, '')); // "খোলো, তারপর …": comma and word together
  if (bits.length < 2 || bits.length > 5) return null;
  const verbOf = (x: string) => x.match(R(/(খোলো|খুলো|খুলে দাও|ওপেন করো|বন্ধ করো|open|close)\s*$/i))?.[1] || '';
  for (let i = bits.length - 2; i >= 0; i--) { // "ক্রোম আর নোটপ্যাড খোলো": the first one has no verb of its own → it takes the next one's
    if (!(bits[i].match(VERB) || []).length) { const v = verbOf(bits[i + 1]); if (!v) return null; bits[i] = `${bits[i]} ${v}`; }
  }
  return bits.every((b) => asksTasks(b) || (b.length <= 40 && (parsePcCommand(b) || OPEN_ONE.test(b))) && !/খুলে (?!দাও)/.test(b)) ? bits : null;
}

const CUT = `Cut one spoken Bangla sentence into the separate jobs he wants on his Windows PC. Reply ONLY JSON {"jobs":["...", "..."]}.
Rules: each job is a full order in his own words that can be done alone and in this order; give every job its own app name and verb ("দুইটাতেই নতুন প্রজেক্ট নাও" with CapCut and Photoshop = two jobs, one for each app). Never add a job, a word or a detail he did not say.
Steps inside ONE app that belong together are ONE job ("ক্রোম খুলে আতিফের গান চালাও", "নোটপ্যাড খুলে লেখো বাজার করতে হবে" = one). A text he dictates is never cut. A question about his own tasks of today ("আজ কয়টা কাজ বাকি") beside a PC job is a job of its own, in his words. If it is only one job, or not a PC job, reply {"jobs":[]}. At most 5.`;
export async function cutJobs(text: string): Promise<string[]> {
  const w = cutByWords(text);
  if (w) return w;
  try {
    const t = await Promise.race([think(CUT, nfc(text), 300), new Promise<string>((r) => setTimeout(() => r(''), 9000))]);
    const j = JSON.parse((t.match(/\{[\s\S]*\}/) || [''])[0]) as { jobs?: unknown };
    const l = (Array.isArray(j.jobs) ? j.jobs : []).map((x) => nfc(String(x)).slice(0, 220)).filter((x) => x.length > 3);
    return l.length >= 2 ? l.slice(0, 5) : [];
  } catch { return []; }
}

export type OneJob = (job: string) => Promise<string>;
type Row = { jobs: string[]; at: number; done: string[]; titles: string[]; asked: number };
let row: Row | null = null, running = false, stop = false;
let last = { words: '', at: 0, said: '' };
if (typeof window !== 'undefined') window.addEventListener('rose-pc-stop', () => { stop = true; });
/** a job of the row waits for his yes */
export const manyWaits = (): boolean => !!row && Date.now() - row.at < 180000;
export const manyRuns = (): boolean => running;
const bn = (n: number) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[+d]);
const good = (s: string) => /✅|^(🖥|📄|🌐)|:\n/.test(s);

async function go(r: Row, one: OneJob, asked: () => boolean): Promise<string> {
  running = true; stop = false; row = null;
  try {
    while (r.done.length < r.jobs.length) {
      if (stop) { r.done.push(...r.jobs.slice(r.done.length).map(() => 'করিনি, আপনি থামতে বলেছেন')); break; }
      const i = r.done.length;
      markPcBusy(60000);
      const said = (await one(r.jobs[i]).catch(() => '')) || 'কাজটা হয়নি';
      if (asked()) { row = { ...r, at: Date.now(), asked: i }; return `${report(r)}${r.done.length ? '\n' : ''}${bn(i + 1)} নম্বর কাজ: ${said}`; }
      r.done.push(said);
      if (/খোল|খুল|ওপেন|চালু|open/i.test(r.jobs[i]) && good(said)) { const s = await pcStep('read_screen', {}); const t = String(s?.result?.title || ''); if (mayClose(t)) r.titles.push(t); }
    }
    noteOpened(r.titles);
    const ok = r.done.filter(good).length;
    return `${bn(r.jobs.length)}টা কাজের ${ok === r.jobs.length ? 'সবগুলোই করেছি ✅' : `${bn(ok)}টা করেছি`}\n${report(r)}`;
  } finally { running = false; }
}
const report = (r: Row) => r.done.map((d, i) => `${bn(i + 1)}. ${r.jobs[i]}: ${d.replace(/^পিসিতে কাজটা হয়নি:?\s*/, 'হয়নি, ').split('\n')[0].slice(0, 160)}`).join('\n');

/** her answer when his words were several PC jobs (or the yes / no one of them waits for); null = one job or none */
export async function pcMany(text: string, one: OneJob, asked: () => boolean): Promise<string | null> {
  const t = nfc(text);
  if (running) return maybeMany(t) || t === last.words ? 'কাজগুলো একটা একটা করে করছি…' : null;
  if (manyWaits() && asked() && t.length <= 60 && /^(হ্যাঁ|হা|হ্যা|হুম|জি|জ্বি|ঠিক আছে|ওকে|ok|yes|করো|কর|দাও|পাঠাও|না|নাহ|no|থাক)/i.test(t)) {
    const r = row!; row = null;
    const said = (await one(t).catch(() => '')) || 'কাজটা হয়নি';
    r.done.push(said);
    return go(r, one, asked);
  }
  if (!maybeMany(t)) return null;
  if (t === last.words && Date.now() - last.at < 25000) return last.said; // the voice and her own tool may both bring the same sentence
  running = true;
  const jobs = await cutJobs(t).finally(() => { running = false; });
  if (jobs.length < 2) return null;
  const said = await go({ jobs, at: Date.now(), done: [], titles: [], asked: -1 }, one, asked);
  last = { words: t, at: Date.now(), said };
  return said;
}
