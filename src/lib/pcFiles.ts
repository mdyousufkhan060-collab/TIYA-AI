/**
 * LOCKED (owner MD YOUSUF KHAN OK, Dec 3 2026 12:01 PM): FAST folders & files on the PC. The see-think-click agent
 * read the screen and asked the AI before EVERY step (and once clicked File Explorer 7 times) — "অনেক স্লো".
 * A folder / file job never needs the screen: ONE AI call turns his words into the steps, the ROSE app does them
 * straight away (desktop/src-tauri/src/files.rs). Own file; used by pcRoute.ts.
 */
import { think, pcStep } from './pcAgent';
import { brainContextNow } from './brain';
import { lastReply } from './lastReply';

export const FILE_WORDS = /ফাইল|file|ফোল্ডার|folder|সেভ|save|লিখে রাখ|নোট রাখ/i;
export const FILE_ACT = /সরাও|সরিয়ে|টেনে|\bmove\b|বানাও|বানা|তৈরি|create|make|সেভ|save|লেখো|লিখে|যোগ কর|add|কী কী আছে|কি কি আছে|দেখাও|list|খোলো|খুলো|open|খুঁজ|find|প্রিন্ট|print/i;

const SYS = `You turn a Bangla / English request about folders and files on his Windows PC into steps. Reply ONLY JSON:
{"steps":[ ... ],"say":"one short Bengali line saying what was done"}
Step kinds (use names exactly):
{"type":"make_folder","parent":"desktop|documents|downloads|pictures|music|videos|<folder name>|<full path>","name":"new folder name"}
{"type":"write_file","folder":"<folder name or known name or full path>","name":"file name.txt","text":"the whole text","append":false}
{"type":"write_file", ... ,"append":true}  ← "শেষে যোগ করো / add to the end"
{"type":"open_file","name":"part of the file name"}  ← open a file when he gives its name but no folder (ROSE searches his folders)
{"type":"print_file","name":"part of the file name"}  ← "প্রিন্ট করো / print"
{"type":"move_file","folder":"folder the file is in","name":"file name","to":"folder to move it into"}  ← "সরাও / টেনে দাও / move" a file into another folder (needs ROSE 1.7.1)
{"type":"list_folder","folder":"..."}   {"type":"open_path","folder":"...","name":"optional file name"}   {"type":"find_folder","name":"..."}
Rules: keep the folder / file names exactly as he said them (Bangla or English). A file with no extension gets .txt.
"এটা / this / এই লেখাটা" to save = ROSE'S LAST REPLY (copy it fully as text). "ডেস্কটপে X ফোল্ডার" = make_folder parent desktop.
If a file goes into a folder that he asks to create in the same sentence, make the folder first, then write_file with folder = that new folder name.
A folder inside a known folder ("ডকুমেন্টসের ROSE Test ফোল্ডারে") = folder "ROSE Test" (only the last folder name, never a half path).
GOING INTO a drive or folder (Dec 16 2026, owner): "ঢুকো / যাও / ভিতরে / খোলো" a drive or folder, "মাই কম্পিউটার", "এফ ড্রাইভ / এফ ফোল্ডার / এফ এফ এ" (= F:\\, ডি = D:\\, ই = E:\\) → steps = list_folder, then open_path on the SAME folder (a drive as a full path like F:\\), so ROSE can say what is inside and ask which one to open. A number or half name after such a list ("তিন নম্বরটা", "রোজ স্টুডিও") = the item from ROSE'S LAST REPLY.
Never delete anything.`

type Out = { ok: boolean; result?: string; needs_yes?: boolean; question?: string; items?: string[] };

/** his words → file steps (one AI call); also used by the phone (phoneFiles.ts) */
export async function planFileSteps(task: string, where = ''): Promise<{ steps: Array<Record<string, unknown>>; say?: string }> {
  const lr = lastReply();
  // 🔒 Dec 12 2026 23:15 (owner: "আমার পুরো হিস্ট্রি, কী কী তথ্য তোমার কাছে আছে, সুন্দর করে লেখো"): for a file about HIM, ROSE's
  // own notes about him are given too, so the file holds his real story — never a status line
  const aboutMe = /হিস্ট্রি|history|আমার (সম্পর্কে|তথ্য|ইতিহাস|সব)|কী কী তথ্য|কি কি তথ্য|about me|my info/i.test(task);
  const notes = aboutMe ? (brainContextNow() || '') : '';
  const plan = await think(SYS + where, `REQUEST: ${task}\n${notes ? `WHAT ROSE KNOWS ABOUT HIM (write the file from this, neatly, with headings; never write a status line like "কাজ করছে"):\n${notes.slice(0, 8000)}\n` : ''}${lr && !aboutMe ? `ROSE'S LAST REPLY:\n${lr.slice(0, 6000)}` : ''}`, 3000);
  let j: { steps?: Array<Record<string, unknown>>; say?: string } | null = null;
  try { j = JSON.parse(String(plan).match(/\{[\s\S]*\}/)?.[0] || 'null'); } catch { j = null; }
  return { steps: Array.isArray(j?.steps) ? j!.steps!.slice(0, 6) : [], say: j?.say };
}

export async function runPcFiles(task: string, confirmed = false): Promise<Out> {
  const j = await planFileSteps(task);
  const steps = j.steps;
  if (!steps.length) return { ok: false, result: 'কাজটা বুঝতে পারিনি, আরেকভাবে বলুন।' };
  const said: string[] = [];
  let items: string[] | undefined;
  for (const st of steps) {
    const type = String(st.type || '');
    const { type: _t, ...payload } = st;
    void _t;
    // Dec 7 2026 (owner test: "ডকুমেন্টস\\ROSE Test" was not found): a half path → its last folder name (the ROSE app
    // finds a folder by name inside his folders); full paths like C:\\… stay as they are
    for (const k of ['folder', 'parent', 'path']) {
      const v = String((payload as Record<string, unknown>)[k] ?? '');
      if (v && /[\\/]/.test(v) && !/^[a-z]:[\\/]/i.test(v)) (payload as Record<string, unknown>)[k] = v.split(/[\\/]+/).filter(Boolean).pop() || v;
    }
    const r = await pcStep(type, payload, confirmed);
    if (!r) return { ok: false, result: 'পিসিতে ROSE চালু নেই।' };
    if (r.result?.needs_yes) return { ok: false, needs_yes: true, question: r.text };
    if (r.status !== 'done' && /এখনো জানে না/.test(r.text)) return { ok: false, result: 'এই কাজটা পিসির ROSE-এর নতুন আপডেট (Microsoft Store) এলে চালু হবে।' };
    if (r.status !== 'done') {
      const opts = r.result?.options as string[] | undefined;
      return { ok: false, result: opts ? `${r.text} ${opts.map((o, n) => `${n + 1}. ${o}`).join(', ')}` : r.text };
    }
    if (Array.isArray(r.result?.items)) items = r.result.items as string[];
    said.push(r.text);
  }
  // Dec 16 2026 (owner): folders first, numbered, then ROSE asks which one to open (she looked inside by herself)
  const sorted = items ? [...items.filter((x) => /\\$/.test(x)), ...items.filter((x) => !/\\$/.test(x))] : undefined;
  const opened = steps.some((x) => String(x.type) === 'open_path');
  // 🔒 Dec 22 2026 (owner: "ডাউনলোড ফোল্ডার খুলতে গেলে এত বড় লিস্ট"): the chat gets a SHORT list — how many folders /
  // files, then the first 8 (folders first), long names cut; the full list stays in `items` so "১৫ নম্বরটা খোলো" still works
  const bn = (n: number) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[+d]);
  const cut = (x: string) => { const s = x.replace(/\\$/, ''); return s.length > 30 ? s.slice(0, 27) + '…' : s; };
  const nF = sorted ? sorted.filter((x) => /\\$/.test(x)).length : 0;
  const list = sorted ? ` ${sorted.length ? `(${bn(nF)}টা ফোল্ডার, ${bn(sorted.length - nF)}টা ফাইল) ` + sorted.slice(0, 8).map((x, n) => `${bn(n + 1)}. ${cut(x)}${/\\$/.test(x) ? ' 📁' : ''}`).join(' · ') + (sorted.length > 8 ? ` · …আরও ${bn(sorted.length - 8)}টা` : '') : '(খালি)'}${opened && sorted.length ? '। কোনটা খুলব?' : ''}` : '';
  return { ok: true, result: `${said[said.length - 1] || j?.say || 'করে দিয়েছি'}${list}`, items };
}
