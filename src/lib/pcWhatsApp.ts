/**
 * LOCKED (owner MD YOUSUF KHAN, Dec 4 2026 9:39 AM — "যে নাম্বারটা দিবে… হোয়াটসঅ্যাপ থাকে হোয়াটসঅ্যাপে ডাইরেক্ট মেসেজ দিবে", no paid service):
 * WhatsApp message from the PC to any number, free: WhatsApp's own link (web.whatsapp.com/send?phone=…&text=…) opens the chat
 * with the words already typed, ROSE waits for it to load and presses Enter. Nothing is sent before he says YES to the exact text.
 * The phone (Android) already does the same through RoseBridge.whatsapp (+ ROSE Access presses Send).
 * Own file; used by pcRoute.ts (typed) and pcAgent.ts (voice pc_task).
 */
import { pcStep, think } from './pcAgent';

const BN = '০১২৩৪৫৬৭৮৯';
const toEn = (s: string) => s.replace(/[০-৯]/g, (d) => String(BN.indexOf(d)));

export function isWaJob(m: string): boolean {
  return /হোয়াটস|হোয়াটস|whats\s?app|হোয়াটসঅ্যাপ|ওয়াটসঅ্যাপ/i.test(m) && /মেসেজ|ম্যাসেজ|message|msg|লেখো|লিখে|বলো|পাঠাও|পাঠা|send|জানাও|bolo|likho|pathao|message dao/i.test(m) && !/কল\b|call/i.test(m);
}

/** BD mobile → 8801XXXXXXXXX, other countries kept as given (with country code) */
export function waNumber(raw: string): string {
  let d = toEn(raw).replace(/[^\d+]/g, '');
  if (d.startsWith('+')) d = d.slice(1);
  if (/^01\d{9}$/.test(d)) d = `88${d}`;
  if (/^1\d{9}$/.test(d)) d = `880${d}`;
  return /^\d{10,15}$/.test(d) ? d : '';
}

async function parse(task: string): Promise<{ number: string; text: string }> {
  const plain = toEn(task);
  const num = plain.match(/(?:\+?88)?01\d{9}|\+\d{10,14}/)?.[0] || '';
  // words after ":" or quotes are the message itself
  const quoted = task.match(/["“'‘]([^"”'’]{1,1000})["”'’]/)?.[1] || task.split(/[:：]\s*/).slice(1).join(': ').trim();
  if (num && quoted) return { number: waNumber(num), text: quoted };
  const raw = await think(
    'From the request, pull out the WhatsApp phone number and the exact message to send. If he only says what to tell (e.g. "বলো আমি আসছি"), write that message politely in his language as he would send it. Reply ONLY JSON {"number":"digits or empty","text":"message"}',
    task,
    400,
  );
  try {
    const j = JSON.parse(String(raw).match(/\{[\s\S]*\}/)?.[0] || '{}');
    return { number: waNumber(String(j.number || num)), text: String(j.text || quoted || '').trim() };
  } catch {
    return { number: waNumber(num), text: quoted };
  }
}

type Out = { ok: boolean; result: string; needs_yes?: boolean; question?: string };
let last: { number: string; text: string; at: number } | null = null;

export async function runPcWhatsApp(task: string, confirmed = false): Promise<Out> {
  // the YES comes back with the same task: use the exact words he already approved
  const p = confirmed && last && Date.now() - last.at < 180000 ? last : await parse(task);
  if (!p.number) return { ok: false, result: 'কোন নম্বরে পাঠাব? নম্বরটা বলুন (যেমন 017XXXXXXXX)।' };
  if (!p.text) return { ok: false, result: 'কী লিখে পাঠাব, সেটা বলুন।' };
  const shown = p.number.startsWith('880') ? `0${p.number.slice(3)}` : `+${p.number}`;
  if (!confirmed) {
    last = { ...p, at: Date.now() };
    const q = `${shown} নম্বরে WhatsApp-এ এটা পাঠাব:\n"${p.text}"\nপাঠাবো? (হ্যাঁ / না)`;
    return { ok: false, needs_yes: true, question: q, result: q };
  }
  last = null;
  return sendViaWeb(p.number, p.text, shown);
}

/** opens WhatsApp Web with the words typed and presses Enter once (the caller already has the YES or the shop's ON switch) */
export async function sendViaWeb(number: string, text: string, shown = number): Promise<Out> {
  const p = { number, text };
  const url = `https://web.whatsapp.com/send?phone=${p.number}&text=${encodeURIComponent(p.text)}`;
  const o = await pcStep('open_url', { url });
  if (!o) return { ok: false, result: 'পিসিতে ROSE চালু নেই।' };
  if (o.status !== 'done') return { ok: false, result: o.text };
  // wait until WhatsApp Web has the chat open (up to ~25 s), then press Enter once
  for (let i = 0; i < 10; i++) {
    await new Promise((r) => setTimeout(r, i ? 2500 : 4000));
    const s = await pcStep('read_screen', {});
    const seen = JSON.stringify(s?.result || {}).toLowerCase() + ' ' + String(s?.text || '').toLowerCase();
    if (/invalid|not on whatsapp|ব্যবহার করেন না|সঠিক নয়/.test(seen)) return { ok: false, result: `${shown} নম্বরে WhatsApp নেই।` };
    if (/scan|qr|link with phone|log in|লগ ইন/.test(seen) && !/type a message|message|মেসেজ লিখুন/.test(seen)) {
      return { ok: false, result: 'পিসির ব্রাউজারে WhatsApp Web-এ একবার লগইন করুন (ফোনের WhatsApp > Linked devices দিয়ে QR স্ক্যান), তারপর আবার বলুন।' };
    }
    if (/type a message|মেসেজ লিখুন|send|পাঠান/.test(seen) && /whatsapp/.test(seen)) {
      const k = await pcStep('key', { keys: '{ENTER}' }, true);
      // close that tab again so tabs never pile up (after the message has left)
      if (k && k.status === 'done') { await new Promise((r) => setTimeout(r, 2500)); await pcStep('key', { keys: '^w' }); }
      return k && k.status === 'done'
        ? { ok: true, result: `${shown} নম্বরে WhatsApp-এ মেসেজ পাঠিয়ে দিয়েছি।` }
        : { ok: false, result: 'চ্যাট খোলা, লেখাও আছে, কিন্তু পাঠাতে পারিনি। Enter চাপুন।' };
    }
  }
  return { ok: false, result: 'WhatsApp Web খুলেছে কিন্তু চ্যাট লোড হয়নি। লেখা বসানো আছে, Enter চাপুন।' };
}


/** opens one chat on WhatsApp Web and returns the words on the screen (for reading a customer's reply on the PC) */
export async function readChatViaWeb(number: string): Promise<string> {
  const o = await pcStep('open_url', { url: `https://web.whatsapp.com/send?phone=${number}` });
  if (!o || o.status !== 'done') return '';
  for (let i = 0; i < 6; i++) {
    await new Promise((r) => setTimeout(r, i ? 2500 : 4000));
    const s = await pcStep('read_screen', {});
    const seen = JSON.stringify(s?.result || {});
    if (/type a message|মেসেজ লিখুন/i.test(seen)) { await pcStep('key', { keys: '^w' }); return seen; }
  }
  return '';
}
