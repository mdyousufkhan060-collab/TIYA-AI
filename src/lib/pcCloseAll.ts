/**
 * 🔒 "সব অ্যাপ বন্ধ করো" (owner MD YOUSUF KHAN, Dec 28 2026 11:23, idea from the Mac assistant video he sent). Every open window on the PC is closed one
 * after another, after ONE yes. How: bring a window in front → read its title → Alt+F4 → read again. So nothing is claimed that was not seen:
 *  - unsaved work: the program asks to save → ESC, it stays open (made small) and he is told its name; nothing is ever lost or saved for him;
 *  - ROSE stays; bank / password windows are not touched (the helper hides them); on the bare desktop Alt+F4 is never pressed (it would switch off the PC).
 * "ক্রোম ছাড়া সব বন্ধ করো" keeps Chrome. "যেগুলো খুলছ ওগুলো বন্ধ করো" closes only what pcMany.ts opened. Works with the ROSE for Windows he has. Own file;
 * pcRoute.ts asks it first.
 */
import { pcStep, markPcBusy } from './pcAgent';
import { pcAllowed } from './bizAccess';
import { inRoseDesktop } from '../components/desktop/DesktopAllow';
import { pcModeOn } from './pcMode'; // Jan 1 2027

const R = (re: RegExp) => new RegExp(re.source.normalize('NFC'), re.flags); // ড় / য় are written two ways
const nfc = (s: string) => String(s || '').normalize('NFC').replace(/[।!?.,]+/g, ' ').replace(/\s+/g, ' ').trim();
const PC = R(/পিসি|কম্পিউটার|ল্যাপটপ|\bpc\b|computer|laptop/i);
const SHUT = R(/(বন্ধ|ক্লোজ|কেটে|কাট)( করো| কর| করে| দাও|$| )|\bclose\b|\bquit\b|turn off/i);
const ALL = R(/(সব|সবগুলো|সমস্ত|যা যা|যত|প্রত্যেক|all)( খোলা| গুলো|গুলি|গুলা| the| my)* ?(অ্যাপ|এপ|app|প্রোগ্রাম|সফটওয়্যার|উইন্ডো|জানালা|window|ব্রাউজার|browser|কিছু)/i);
const OPENED = R(/(যেগুলো|যেগুলা|যা যা|যে কয়টা|যে ?কয়টা).{0,14}(খুল|ওপেন|চালু)|(ওগুলো|এগুলো|ওগুলা|এগুলা|ওই গুলো|সবগুলো|সবগুলা)/i);
const YES = /^((হ্যাঁ|হ্যা|জি|জ্বি|ঠিক আছে|ওকে|ok|okay|yes)( .{0,40})?|হা|হুম|করো|কর|দাও|বন্ধ করো|বন্ধ করে দাও|করে দাও|শুরু করো)$/i;
const NO = /^(না|নাহ|no|থাক|লাগবে না|করো না|এখন না)( .{0,30})?$/i;

/** names he may say after "ছাড়া" → a piece of the window's title */
const NAMES: Array<[RegExp, string, string]> = [
  [R(/ক্রোম|chrome/i), 'google chrome', 'Chrome'], [/এজ|\bedge\b/i, 'edge', 'Edge'], [R(/ওয়ার্ড|\bword\b/i), ' - word', 'Word'], [/এক্সেল|excel/i, 'excel', 'Excel'],
  [R(/পাওয়ার ?পয়েন্ট|powerpoint/i), 'powerpoint', 'PowerPoint'], [/নোট ?প্যাড|notepad/i, 'notepad', 'Notepad'], [/ক্যালকুলে|calculator/i, 'calculator', 'Calculator'],
  [/ফাইল|explorer|ফোল্ডার/i, 'file explorer', 'File Explorer'], [R(/হো?য়াটস|whatsapp/i), 'whatsapp', 'WhatsApp'], [/ক্যাপ ?কাট|capcut/i, 'capcut', 'CapCut'],
  [/ফটোশপ|photoshop/i, 'photoshop', 'Photoshop'], [/ভিএলসি|vlc/i, 'vlc', 'VLC'], [/অ্যান্ড্রয়েড|android studio/i, 'android studio', 'Android Studio'], [/ক্লড|claude/i, 'claude', 'Claude'],
];
/** windows without " - " in the title are looked for by name */
const PLAIN = ['calculator', 'whatsapp', 'capcut', 'spotify', 'photos', 'media player', 'photoshop', 'illustrator', 'premiere', 'telegram', 'settings', 'paint', 'vlc', 'android studio', 'google chrome', 'edge'];

/** "Downloads - File Explorer" → "File Explorer" */
export const appOf = (title: string): string => (String(title || '').split(/ [-–—] /).pop() || title).replace(/^\*/, '').trim().slice(0, 40) || 'জানালা';
/** the title is a real program's window that may be closed */
export const mayClose = (title: string): boolean => {
  const t = String(title || '').trim();
  if (!t || /^(program manager|desktop|taskbar|start|search|task switching|windows input experience|\(hidden)/i.test(t)) return false;
  return !(/^rose\b/i.test(t) && !/chrome|edge|firefox|opera/i.test(t));
};

export type CloseAsk = { only: string[] | null; except: string[]; exceptBn: string[] };
let opened: string[] = [];
/** pcMany.ts: what ROSE herself opened in the last job ("ওগুলো বন্ধ করো") */
export function noteOpened(titles: string[]): void { opened = titles.filter(mayClose).map(appOf).filter((x, i, a) => a.indexOf(x) === i); }

/** his words ask to close everything (or everything she opened); null = something else */
export function parseCloseAll(text: string, atPc = inRoseDesktop() || pcModeOn()): CloseAsk | null {
  const t = nfc(text);
  if (!t || t.length > 160 || !SHUT.test(`${t} `) || /(কোরো|করো|কর) না( |$)/.test(t)) return null;
  if (/ট্যাব|\btab|নোটিফিকেশন|গান|ভিডিও|মেসেজ|অর্ডার|দোকান/i.test(t)) return null;
  const pc = PC.test(t) || atPc;
  if (ALL.test(t) && pc) {
    const ex = t.match(R(/^(.*?)(ছাড়া|বাদে|বাদ দিয়ে|except)/i))?.[1] || '';
    const keep = ex ? NAMES.filter(([re]) => re.test(ex)) : [];
    return { only: null, except: keep.map((x) => x[1].trim()), exceptBn: keep.map((x) => x[2]) };
  }
  if (OPENED.test(t) && opened.length && t.split(' ').length <= 12 && (pc || !atPc)) return { only: opened, except: [], exceptBn: [] };
  return null;
}

let waiting: { ask: CloseAsk; at: number } | null = null;
export const closeAllWaits = (): boolean => !!waiting && Date.now() - waiting.at < 120000;
let stop = false;
if (typeof window !== 'undefined') window.addEventListener('rose-pc-stop', () => { stop = true; });
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
type Screen = { title: string; blocked: boolean; saves: boolean };
type Step = (type: string, payload: Record<string, unknown>, yes?: boolean) => Promise<{ status: string; result: any; text: string } | null>;
async function look(step: Step): Promise<Screen | null> {
  const r = await step('read_screen', {});
  if (!r || r.status !== 'done') return null;
  const els = (r.result?.elements as Array<{ name?: string; type?: string }>) || [];
  return { title: String(r.result?.title || ''), blocked: !!r.result?.blocked, saves: els.some((e) => /^(don'?t save|do not save|discard|leave|সেভ করবেন না)/i.test(String(e.name || '')) && /button/i.test(String(e.type || ''))) };
}

/** closes them; the real result in one line */
export async function runCloseAll(a: CloseAsk, step: Step = pcStep): Promise<string> {
  stop = false; markPcBusy(120000);
  let closed: string[] = []; const kept: string[] = [], seen = new Set<string>(), again: Record<string, number> = {}, end = Date.now() + 110000;
  const skip = (t: string) => a.except.some((x) => t.toLowerCase().includes(x));
  const names = a.only ? a.only.map((x) => x.toLowerCase()) : [' - ', ...PLAIN];
  let bank = false, first = true;
  const keep = async (t: string) => { seen.add(t); kept.push(appOf(t)); await step('window', { action: 'min' }); };
  for (const name of names) {
    for (let k = 0; k < 20 && !stop && Date.now() < end; k++) {
      const f = await step('focus_app', { name });
      if (!f) return first ? 'পিসিতে ROSE এখন চালু নেই। পিসিতে ROSE অ্যাপ খুলুন।' : `পিসির সংযোগ কেটে গেছে। বন্ধ হয়েছে: ${closed.join(', ') || 'কিছু না'}।`;
      first = false;
      if (f.status !== 'done') break;
      const s = await look(step);
      if (!s) break;
      if (s.blocked) { bank = true; break; }
      if (!mayClose(s.title) || !s.title.toLowerCase().includes(name.trim()) || seen.has(s.title)) break; // it did not really come in front, or it was here already
      if (skip(s.title)) { seen.add(s.title); await step('window', { action: 'min' }); continue; }
      const r = await step('key', { keys: '%{F4}' }, true); // his yes was given for all of them
      if (r?.status !== 'done') break;
      await wait(700);
      const n = await look(step);
      // it asks about saving (in the same window or in a box of its own) → never answered for him: ESC, it stays open
      if (n && (n.saves || (n.title === s.title && /^\*/.test(s.title)))) { await step('key', { keys: '{ESC}' }); await keep(s.title); continue; }
      if (n && n.title === s.title) { // a second window with the same name, or one that does not close
        again[s.title] = (again[s.title] || 0) + 1;
        if (again[s.title] >= 5) { closed = closed.filter((x) => x !== appOf(s.title)); await keep(s.title); continue; }
      }
      closed.push(appOf(s.title));
    }
    if (stop || Date.now() >= end) break;
  }
  markPcBusy(0);
  const uniq = (l: string[]) => l.filter((x, i) => l.indexOf(x) === i);
  const parts = [closed.length ? `${uniq(closed).join(', ')} বন্ধ করেছি ✅` : 'বন্ধ করার মতো খোলা কিছু পাইনি।',
    kept.length ? `${uniq(kept).join(', ')} খোলা রেখেছি, ওখানে সেভ না করা কাজ থাকতে পারে, নিজে দেখে নিন।` : '',
    a.exceptBn.length ? `${a.exceptBn.join(', ')} আপনার কথামতো খোলা আছে।` : '', bank ? 'একটা ব্যাংক বা পাসওয়ার্ডের জানালায় হাত দিইনি।' : '',
    stop ? 'আপনি থামতে বলেছেন, তাই বাকিগুলো করিনি।' : ''];
  if (!a.only) opened = [];
  return parts.filter(Boolean).join(' ');
}

/** her answer when his words were this job (or its yes / no); null = something else */
export async function pcCloseAll(text: string): Promise<string | null> {
  const t = nfc(text);
  if (closeAllWaits()) {
    if (YES.test(t)) { const j = waiting!.ask; waiting = null; return runCloseAll(j); }
    if (NO.test(t)) { waiting = null; return 'ঠিক আছে, কিছু বন্ধ করলাম না।'; }
  }
  const a = parseCloseAll(t);
  if (!a || !(await pcAllowed())) return null;
  waiting = { ask: a, at: Date.now() };
  return a.only ? `পিসিতে ${a.only.join(', ')} বন্ধ করব? হ্যাঁ বললে করছি।`
    : `পিসির সব খোলা অ্যাপ আর ব্রাউজার বন্ধ করব${a.exceptBn.length ? `, শুধু ${a.exceptBn.join(', ')} খোলা থাকবে` : ''}? সেভ না করা কাজ থাকলে ওটা খোলা রাখব। হ্যাঁ বললে শুরু করছি।`;
}
