/**
 * 🔒 Dec 26 2026 (owner MD YOUSUF KHAN: "ছোট রোজ, বড় রোজকে ফোন দাও"): the phone ROSE rings the PC ROSE of the SAME account.
 * Phone: call_big_rose → a row in rose_calls (only his own rows, RLS). PC: RoseCallIn.tsx rings, takes it, gives the sentence to
 * the PC ROSE as if he typed it there, and writes her answer back. The phone ROSE then tells him that answer.
 * Every yes rule stays on the PC side: before sending or deleting the PC ROSE asks, the question comes to the phone, his "হ্যাঁ"
 * goes back the same way. No PC open = said honestly after 12 seconds. Own file.
 */
import { supabase } from './supabase';
import { roseSide } from './twoRoses';
import { lastWords } from './freshAsk';

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** 🔒 Dec 26 2026 08:27 (owner): the call is seen on the phone too, with her words in writing (RoseCallOut.tsx) */
export const CALL_EV = 'rose-call-out';
export type CallShow = { at: 'ringing' | 'on' | 'said' | 'off'; text: string };
const show = (at: CallShow['at'], text = '') => { try { window.dispatchEvent(new CustomEvent(CALL_EV, { detail: { at, text } })); } catch { /* no window */ } };
let callNo = 0; let cutNo = -1; let ringing = '';
// 🔒 Dec 26 2026 21:36 (owner: "কল দিলে ঠিক হয় না"): the line stays open after her first words, so he can go on talking with her
let openTill = 0; let running = false;
export const lineOpen = (): boolean => Date.now() < openTill;
const HANG = /^(কল|ফোন|লাইন)?(টা)?\s*(কাটো|কেটে দাও|কাট|রাখো|রেখে দাও|রাখি|শেষ|বন্ধ করো|bye|বাই|end call|hang up)[\s।.!]*$/i;
export function endCall(): void {
  openTill = 0;
  cutNo = callNo;
  if (ringing) { void supabase.from('rose_calls').update({ status: 'missed' }).eq('id', ringing).eq('status', 'ringing').then(() => undefined); ringing = ''; }
}
/** "just call her": no job, he only wants her on the line */
export const HELLO = 'তোমার সাথে কথা বলতে চাই';
export const isHello = (t: string): boolean => {
  const s = String(t || '').normalize('NFC').replace(/[।.!?,]/g, ' ').replace(/\s+/g, ' ').trim();
  return !s || s === HELLO.normalize('NFC') || /^(হ্যালো|হ্যালো রোজ|hello|hi|connect|call|কথা বলুন|কথা বলো|লাইনে আছো|তুমি লাইনে আছো)$/i.test(s) || /^(make|give|place)?\s*(a|her a|me a)?\s*(phone )?(call|ring)( her| big rose)?$/i.test(s) || /^(তাকে |ওকে |তোমাকে |আমাকে )?(একটা |একটু )?(কল|ফোন)( (দাও|দে|দেও|দিতে|দিতে বলো|করো|কর|লাগাও))?$/.test(s) || (s.length <= 45 && /কথা (বলতে|বলব|বলবো|বলি|বলবে)/.test(s) && !/(কে|সম্পর্কে|নিয়ে|নিয়ে) /.test(s.replace(/^(তোমাকে|ওকে|তাকে|বড় রোজকে) /, '')));
};
let asked = 0; // the PC ROSE asked something at this time and waits for his yes / no
export const callWaits = (): boolean => Date.now() - asked < 180000;

export function buildCallBigRoseTool(): Record<string, unknown> {
  return {
    name: 'call_big_rose',
    description: 'PHONE ONLY: ring বড় রোজ, the ROSE on his PC / laptop, and give her a job or a message ("বড় রোজকে ফোন দাও", "বড় রোজকে বলো YouTube-এ গান চালাতে", "ল্যাপটপের রোজকে বলো ..."). Always call it, also when he only says "বড় রোজকে একটা কল দাও": then task = "কল দাও" and she comes on the line; never ask him first what to say. With the call say ONE short line in fresh words: "ঠিক আছে, বড় রোজকে কল দিচ্ছি" (never "কথাটা বলছি" when there is no message). Her words come on his phone screen and you get them back to tell him. If she asked a question, call this again with his answer.',
    parameters: { type: 'OBJECT', properties: { task: { type: 'STRING', description: 'what she must do or hear, in his own words, without "বড় রোজকে ফোন দাও"' } }, required: ['task'] },
  };
}

/** his typed sentence is for the PC ROSE → what to tell her ('' = only "ফোন দাও"); null = not a call */
export function bigRoseAsk(text: string): string | null {
  if (roseSide() !== 'phone') return null;
  const t = String(text || '').trim().normalize('NFC');
  if (callWaits() && /^(হ্যাঁ|হ্যা|হা|জি|ঠিক আছে|ওকে|না|দাও|পাঠাও|করো|yes|ok|no)[\s।.!]*$/i.test(t)) return t;
  const m = t.match(/(?:ব(?:ড়|ড\u09BC|র)ো?|ল্যাপটপের|পিসির|কম্পিউটারের|boro|big)\s*(?:রোজ|rose)\s*(?:কে|ke)(?![\u0980-\u09FFa-z])\s*/i);
  if (!m) return null;
  const rest = t.slice((m.index || 0) + m[0].length).replace(/^(একটা\s*)?(ফোন|কল|call|phone)\s*(দাও|দে|দেও|করো|কর|লাগাও|dao|koro)?[\s,।.]*(দিয়ে|করে)?\s*/i, '').replace(/^(বলো|বল|জানাও|bolo)[\s,:।]*/i, '').trim();
  return rest;
}

export async function runCallBigRose(args: { task?: unknown }): Promise<Record<string, unknown>> {
  if (roseSide() !== 'phone') return { ok: false, instruction: 'You ARE the PC ROSE (বড় রোজ). Do the job yourself here.' };
  const task = String(args?.task || '').trim().slice(0, 800);
  if (HANG.test(task.normalize('NFC'))) { const was = lineOpen() || running; endCall(); if (was) show('off', 'কল শেষ।'); return { ok: true, instruction: was ? 'The call with বড় রোজ is closed. One very short line, then you are ছোট রোজ again.' : 'No call is open. One very short line.' }; }
  if (running && !isHello(task)) return { ok: false, instruction: 'She is still busy with the job before this one. Say that in one short line; he can say it again in a moment.' };
  if (running) return { ok: true, already: true, scheduling: 'SILENT', instruction: 'The call is already going, her answer comes in a moment. Say nothing.' }; // the same call came twice (his log 17:06)
  running = true;
  try { return await ringHer(task); } finally { running = false; }
}

const OPEN_LINE = ' THE LINE STAYS OPEN: everything he says next is for her, so call call_big_rose again with his exact words, until he says কল কাটো / রাখো or calls you ছোট রোজ.';
async function ringHer(task: string): Promise<Record<string, unknown>> {
  asked = 0;
  const hello = isHello(task) || (!lineOpen() && bigRoseAsk(lastWords()) === ''); // his own words were only "কল দাও" → no invented job (Dec 26 2026)
  const me = ++callNo;
  const cut = () => cutNo === me;
  const CUT = { ok: false, instruction: 'He ended the call himself on the phone. Say nothing about it unless he asks.' };
  show('ringing');
  const { data, error } = await supabase.from('rose_calls').insert({ ask: hello ? HELLO : task }).select('id').single();
  if (error || !data) show('off', 'কল দেওয়া গেল না। আবার বলুন।');
  if (error || !data) return { ok: false, instruction: 'The call could not be made. Say honestly in one short Bangla line that বড় রোজকে এখন ফোন দেওয়া গেল না, and to try again.' };
  const id = (data as { id: string }).id;
  ringing = id;
  const row = async () => (await supabase.from('rose_calls').select('status,answer').eq('id', id).maybeSingle()).data as { status: string; answer: string | null } | null;
  let r: { status: string; answer: string | null } | null = null;
  for (let i = 0; i < 12; i++) { await wait(1000); if (cut()) return CUT; r = await row(); if (r && r.status !== 'ringing') break; }
  if (!r || r.status === 'ringing') {
    const { data: late } = await supabase.from('rose_calls').update({ status: 'missed' }).eq('id', id).eq('status', 'ringing').select('id');
    if (late?.length) show('off', 'বড় রোজ ধরল না। ল্যাপটপে ROSE খোলা আছে তো?');
    if (late?.length) return { ok: false, instruction: 'She did not pick up: the PC is off, asleep, or ROSE is not open there with this same Gmail. Say that honestly in one short Bangla line. The job was NOT done.' };
  }
  ringing = '';
  if (!cut()) show('on');
  for (let i = 0; i < 90; i++) {
    if (cut()) return CUT;
    r = await row();
    if (r?.status === 'declined') show('off', 'ল্যাপটপে কলটা কেটে দেওয়া হয়েছে।');
    if (r?.status === 'declined') return { ok: false, instruction: 'The call was cut on the PC. Tell him in one short line. The job was NOT done.' };
    if (r?.status === 'done') {
      const answer = String(r.answer || '').trim();
      if (/\?\s*$|\?[^?]{0,30}$/.test(answer)) asked = Date.now();
      openTill = Date.now() + 180000;
      show('said', answer || 'কাজটা ধরেছি।');
      if (hello) return { ok: true, big_rose_said: answer, instruction: `বড় রোজ is on the line. Say now exactly her words and nothing else: "${answer}".${OPEN_LINE}` };
      return { ok: true, big_rose_said: answer || '(no words)', result: answer, instruction: 'Tell him what বড় রোজ said, in one or two short Bangla sentences, truthfully: only what is written in big_rose_said. If she asks something, ask him that and call this tool again with his answer.' + OPEN_LINE };
    }
    await wait(i < 20 ? 1000 : 1500);
  }
  show('said', 'কাজটা এখনো চলছে, শেষ হলে ল্যাপটপে দেখা যাবে।');
  return { ok: false, instruction: 'She picked up and is still working on it. Say that in one short line; the result will be seen on the PC. Do not say it is done.' };
}
