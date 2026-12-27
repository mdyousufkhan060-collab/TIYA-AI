/**
 * 🔒 SHE COMES BACK AND SAYS IT (owner MD YOUSUF KHAN, Dec 27 2026 09:55: "কাজ শেষ করে ওরা এসে চুপচাপ বসে থাকে … কাজটা শেষ করেছে এটা যেন আইসা বলে").
 * The hole: the result of a phone or PC job was given to the live talk only. When that talk had closed while she worked inside Facebook or
 * Chrome (or Google took the note in without a word), the result was thrown away and she sat there silent. Now, when no live voice can say
 * it, the device's own voice says ONE short line with the real result. Only for jobs he gave BY VOICE in the last 15 minutes; never when he
 * asked for text only, never for a job he stopped himself, never the same line twice. Own file; ackFirst.ts, clientApi.ts and
 * useTiyaLiveVoice.ts only call it.
 */
import { phoneSpeak, phoneSpeaking } from './phoneVoice';
import { getReplyMode } from './replyMode';
import { vtrace } from './voiceTrace';

let voiceAt = 0;
/** he gave a job by voice just now */
export const voiceJob = (): void => { voiceAt = Date.now(); };

const BN = /[\u0980-\u09FF]/;
const DONE = /শেষ|হয়েছে|হয়ে গেছে|দিয়েছি|করেছি|চালু|খুলেছি|নিয়েছি|পাঠিয়েছি|চলছে/;
const nfc = (t: unknown) => String(t || '').normalize('NFC');
/** plain words to say aloud: no marks, links, emoji or lists, the first one or two sentences */
export function spoken(t: unknown): string {
  const s = nfc(t).replace(/https?:\/\/\S+/g, '').replace(/[*_`#>•✅❌⚠️🖥📄🌐📸🔊]/gu, '').replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\uFE0F]/gu, '').replace(/\s+/g, ' ').trim();
  if (!BN.test(s)) return '';
  let out = '';
  for (const p of s.split(/(?<=[।!?])\s+/)) { if (out && (out + p).length > 150) break; out = `${out} ${p}`.trim(); if (out.length > 60) break; }
  return out.slice(0, 170);
}

/** the one line for a job's answer; '' = nothing to say */
export function doneLine(r: Record<string, unknown> | string): string {
  if (typeof r === 'string') {
    const m = /^Action result:\s*(SUCCESS|FAILED|ASK HIM|ALREADY RUNNING)?/i.exec(r.trim());
    if (!m || /ALREADY/i.test(m[1] || '')) return '';
    const body = r.slice(m[0].length).replace(/^\s*[—:-]\s*/, '').split(/\b(?:Say|Tell|Ask|Do not|Now)\b/)[0];
    const s = spoken(body);
    if (/ASK/i.test(m[1] || '')) return s;
    if (/FAILED/i.test(m[1] || '')) return s ? `কাজটা হয়নি। ${s}` : 'কাজটা পুরো করতে পারিনি, একবার দেখে নিন।';
    return s && DONE.test(s) ? s : 'কাজটা শেষ করেছি।';
  }
  if (r.paused || r.status === 'started') return '';
  if (r.needs_yes || r.needs_choice) return spoken(r.question || r.result);
  const s = spoken(r.result ?? r.seen);
  if (r.ok === false) return s ? `কাজটা হয়নি। ${s}` : 'কাজটা পুরো করতে পারিনি, একবার দেখে নিন।';
  return s ? (DONE.test(s) || r.seen ? s : `কাজটা শেষ করেছি। ${s}`) : 'কাজটা শেষ করেছি।';
}

let said = ''; let saidAt = 0;
/** no live voice can say it → the device's own voice does. why = for the voice log only */
export async function sayDone(r: Record<string, unknown> | string, why: string): Promise<boolean> {
  try {
    if (Date.now() - voiceAt > 15 * 60_000 || getReplyMode() === 'text') return false;
    const line = doneLine(r);
    if (!line || (line === said && Date.now() - saidAt < 20_000) || phoneSpeaking()) return false;
    said = line; saidAt = Date.now();
    vtrace('job_said_by_device', why); // never the words
    return await phoneSpeak(line);
  } catch { return false; }
}
