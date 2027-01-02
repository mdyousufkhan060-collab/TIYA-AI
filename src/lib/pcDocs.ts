/**
 * LOCKED (owner MD YOUSUF KHAN, Dec 4 2026 12:12 AM — "সিভি লিখে দাও… বিল তৈরি করো… ওয়ার্ড পেজে / নোটপ্যাডে"):
 * ROSE makes a whole document on the PC in one go — CV / resume, bill / invoice, money receipt, quotation,
 * application, letter, notice. No clicking inside Word (slow, breaks): ONE AI call writes the finished document,
 * the ROSE app saves it in Documents (Word = .doc that Word opens, Notepad = .txt) and opens it.
 * Missing facts are left as [ ] blanks and ROSE says which ones to fill — never invented.
 * Own file; used by pcRoute.ts (typed / chat) and pcAgent.ts (voice tool).
 */
import { pcStep } from './pcAgent';
import { isWordJob, makeWord } from './office/officeJob'; // 🔒 Dec 30 2026 18:19: real .docx, proper formats
import { lastReply } from './lastReply';
import { thinkLong } from './longThink'; // Dec 13 2026: a whole document needs more than think()'s 4 s
import { brainContext } from './brain'; // Dec 13 2026: his own CV / biodata from what ROSE knows about him

export const DOC_WORDS = /সিভি|\bcv\b|resume|রিজিউম|বায়োডাটা|বায়োডাটা|biodata|বিল|\bbill\b|invoice|ইনভয়েস|ইনভয়েস|রসিদ|রিসিট|receipt|চালান|কোটেশন|quotation|দরখাস্ত|আবেদন|application|চিঠি|লেটার|letter|নোটিশ|notice|প্রত্যয়নপত্র|সার্টিফিকেট|certificate|এগ্রিমেন্ট|চুক্তি/i;
const DOC_ACT = /বানাও|বানা|বানিয়ে|তৈরি|লিখে দাও|লিখে দে|লিখে দিন|লেখো|লিখো|লিখ|কর[ে]? দাও|create|make|write|draft|generate/i;
const NOTEPAD = /নোটপ্যাড|notepad|\.txt|টেক্সট ফাইল/i;

export function isDocJob(m: string): boolean {
  // 🔒 Dec 12 2026 (owner): a MY ROSE BD bill / invoice is ROSE's bill tool (billTool.ts), never a Word document
  if (/বিল|ইনভয়েস|ইনভয়েজ|invoice|\bbill\b/i.test(m)) return false;
  if (isWordJob(m)) return true; // 🔒 Dec 30 2026
  return DOC_WORDS.test(m) && DOC_ACT.test(m) && !/ইউটিউব|youtube|ফেসবুক|facebook|ওয়েবসাইটে পোস্ট|সেন্ড|পাঠাও|ইমেইল কর|email it/i.test(m);
}

const SYS = `You write a complete, ready-to-print document for a Bangladeshi user from his request. Reply ONLY JSON:
{"file":"short file name without extension (English or Bangla, no slashes)","title":"document title",
 "html":"the WHOLE document as clean HTML body content (no <html>/<head>), using h1/h2/p/table/ul; inline styles only",
 "text":"the same document as plain text (for Notepad), neat with spacing and lines",
 "blanks":["each fact you did not know and left as [ ] , in Bengali"],
 "say":"one short warm Bengali line telling him it is ready and what to fill"}
Rules:
- Write it the way a professional in Bangladesh would: CV = name/contact, career objective, education (table), skills, experience,
  languages, references; bill / invoice = seller block, bill no, date, buyer block, items table (SL, description, qty, rate, amount),
  subtotal, discount, total, total in words (Bangla taka), payment method, signature line; receipt / quotation / application / letter
  in their usual formats. Use the language he used (Bangla or English); a CV for a job is in English unless he says Bangla.
- Use ONLY facts from the request, ROSE's last reply and his notes. Never invent names, phone numbers, prices, dates of birth or
  results: put [ ] blanks instead and list them in "blanks". Today's date may be used.
- Do the arithmetic yourself correctly (qty × rate, totals, discount).
- Make it beautiful: one accent colour (#be185d), a clear heading, tables with thin borders and padding, enough white space.`;

const wordDoc = (title: string, body: string) =>
  `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><title>${title.replace(/</g, '')}</title>` +
  `<!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View><w:Zoom>100</w:Zoom></w:WordDocument></xml><![endif]-->` +
  `<style>@page{size:A4;margin:2cm}body{font-family:Calibri,'Nirmala UI','Kalpurush',sans-serif;font-size:11pt;color:#1f2937}h1{color:#be185d;font-size:20pt;margin:0 0 6pt}h2{color:#be185d;font-size:13pt;border-bottom:1px solid #f9a8d4;margin:14pt 0 6pt}table{border-collapse:collapse;width:100%}td,th{border:1px solid #d1d5db;padding:5pt 7pt;vertical-align:top}th{background:#fdf2f8;text-align:left}</style></head><body>${body}</body></html>`;

type Out = { ok: boolean; result: string; needs_yes?: boolean; question?: string };

export async function runPcDoc(task: string, confirmed = false): Promise<Out> {
  if (!NOTEPAD.test(task)) { const w = await makeWord(task); if (w.ok || !w.old) return w; } // 🔒 Dec 30 2026: the plain way below only when the real file could not be put on the PC
  const lr = lastReply();
  const today = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  // 🔒 Dec 13 2026 (owner PC test: "তোমার কাছে আমার যে তথ্য আছে ওগুলো দিয়ে সিভি তৈরি করো" — ROSE said she only knew his name):
  // a CV / biodata / anything about HIM gets ROSE's own notes about him (education, work, address, skills he told her)
  const aboutHim = /সিভি|\bcv\b|resume|রিজিউম|বায়োডাটা|বায়োডাটা|biodata|আমার (তথ্য|সম্পর্কে|ডিটেইল|বিস্তারিত|সব)|my (info|details)/i.test(task);
  const notes = aboutHim ? String((await brainContext().catch(() => '')) || '').slice(0, 8000) : '';
  const raw = await thinkLong(SYS, `TODAY: ${today}\nREQUEST: ${task}\n${notes ? `HIS NOTES (what ROSE knows about him — use these facts for the document; never invent others):\n${notes}\n` : ''}${lr ? `ROSE'S LAST REPLY (may hold his details):\n${lr.slice(0, 5000)}` : ''}`, 8000, (t) => { try { const x = JSON.parse(String(t).match(/\{[\s\S]*\}/)?.[0] || 'null'); return !!(x && (x.html || x.text)); } catch { return false; } });
  let j: { file?: string; title?: string; html?: string; text?: string; blanks?: string[]; say?: string } | null = null;
  try { j = JSON.parse(String(raw).match(/\{[\s\S]*\}/)?.[0] || 'null'); } catch { j = null; }
  if (!j || !(j.html || j.text)) return { ok: false, result: 'ডকুমেন্টটা বানাতে পারিনি, আরেকবার বলুন।' };
  const notepad = NOTEPAD.test(task);
  const stamp = new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '').slice(2);
  const base = String(j.file || j.title || 'ROSE document').replace(/[\\/:*?"<>|]+/g, ' ').trim().slice(0, 60) || 'ROSE document';
  const name = `${base} ${stamp}.${notepad ? 'txt' : 'doc'}`;
  const text = notepad ? String(j.text || '').trim() : wordDoc(String(j.title || base), String(j.html || `<pre>${String(j.text || '')}</pre>`));
  const saved = await pcStep('write_file', { folder: 'documents', name, text }, confirmed);
  if (!saved) return { ok: false, result: 'পিসিতে ROSE চালু নেই।' };
  if (saved.result?.needs_yes) return { ok: false, needs_yes: true, question: saved.text, result: saved.text };
  if (saved.status !== 'done') return { ok: false, result: saved.text };
  await pcStep('open_path', { folder: 'documents', name });
  const blanks = Array.isArray(j.blanks) && j.blanks.length ? ` খালি রেখেছি: ${j.blanks.slice(0, 6).join(', ')}।` : '';
  return { ok: true, result: `${j.say || `${notepad ? 'নোটপ্যাডে' : 'Word-এ'} ${j.title || 'ডকুমেন্ট'} তৈরি করে খুলে দিয়েছি।`}${blanks}` };
}
