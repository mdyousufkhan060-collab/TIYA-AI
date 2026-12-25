/**
 * 🔒 Dec 26 2026 (owner MD YOUSUF KHAN: "ছোট রোজ, বড় রোজকে ফোন দাও"): the phone ROSE rings the PC ROSE of the SAME account.
 * Phone: call_big_rose → a row in rose_calls (only his own rows, RLS). PC: RoseCallIn.tsx rings, takes it, gives the sentence to
 * the PC ROSE as if he typed it there, and writes her answer back. The phone ROSE then tells him that answer.
 * Every yes rule stays on the PC side: before sending or deleting the PC ROSE asks, the question comes to the phone, his "হ্যাঁ"
 * goes back the same way. No PC open = said honestly after 12 seconds. Own file.
 */
import { supabase } from './supabase';
import { roseSide } from './twoRoses';

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
let asked = 0; // the PC ROSE asked something at this time and waits for his yes / no
export const callWaits = (): boolean => Date.now() - asked < 180000;

export function buildCallBigRoseTool(): Record<string, unknown> {
  return {
    name: 'call_big_rose',
    description: 'PHONE ONLY: ring বড় রোজ, the ROSE on his PC / laptop, and give her a job or a message ("বড় রোজকে ফোন দাও", "বড় রোজকে বলো YouTube-এ গান চালাতে", "ল্যাপটপের রোজকে বলো ..."). You get her answer back and tell it to him. If she asked a question, call this again with his answer.',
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
  asked = 0;
  if (!task) return { ok: false, question: 'বড় রোজকে কী বলব?', instruction: 'Ask him in one short line what to tell বড় রোজ, then call this tool with it.' };
  const { data, error } = await supabase.from('rose_calls').insert({ ask: task }).select('id').single();
  if (error || !data) return { ok: false, instruction: 'The call could not be made. Say honestly in one short Bangla line that বড় রোজকে এখন ফোন দেওয়া গেল না, and to try again.' };
  const id = (data as { id: string }).id;
  const row = async () => (await supabase.from('rose_calls').select('status,answer').eq('id', id).maybeSingle()).data as { status: string; answer: string | null } | null;
  let r: { status: string; answer: string | null } | null = null;
  for (let i = 0; i < 12; i++) { await wait(1000); r = await row(); if (r && r.status !== 'ringing') break; }
  if (!r || r.status === 'ringing') {
    const { data: late } = await supabase.from('rose_calls').update({ status: 'missed' }).eq('id', id).eq('status', 'ringing').select('id');
    if (late?.length) return { ok: false, instruction: 'She did not pick up: the PC is off, asleep, or ROSE is not open there with this same Gmail. Say that honestly in one short Bangla line. The job was NOT done.' };
  }
  for (let i = 0; i < 90; i++) {
    r = await row();
    if (r?.status === 'declined') return { ok: false, instruction: 'The call was cut on the PC. Tell him in one short line. The job was NOT done.' };
    if (r?.status === 'done') {
      const answer = String(r.answer || '').trim();
      if (/\?\s*$|\?[^?]{0,30}$/.test(answer)) asked = Date.now();
      return { ok: true, big_rose_said: answer || '(no words)', result: answer, instruction: 'Tell him what বড় রোজ said, in one or two short Bangla sentences, truthfully: only what is written in big_rose_said. If she asks something, ask him that and call this tool again with his answer.' };
    }
    await wait(i < 20 ? 1000 : 1500);
  }
  return { ok: false, instruction: 'She picked up and is still working on it. Say that in one short line; the result will be seen on the PC. Do not say it is done.' };
}
