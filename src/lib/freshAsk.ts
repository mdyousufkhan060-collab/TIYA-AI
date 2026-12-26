/**
 * 🔒 Dec 26 2026 21:36 (owner MD YOUSUF KHAN: "ফেসবুকে কমেন্ট করতে বলছি … রাফিকে নিয়ে আসছে, ডাটাবেজে দেখো কী ভুল"). ONLY WHAT HE SAID NOW.
 * His log of 21:34-21:38: "Facebook-এ তিন নম্বর ভিডিওতে ঢোকো" → she took a second screenshot (the job before) · "বড় রোজকে কল দাও" → she also
 * opened Facebook (asked in the talk before) · "বড় রোজকে কল দাও" → she answered "পুরানো রূপে ফিরে এলাম" (the sentence before). She was one
 * step behind. Now a device job that belongs to an EARLIER sentence does not run and she is told his words of now.
 * RAFI comes only when his own short sentence calls him, never from a video or the TV talking in the room. Own file; clientApi.ts, agentTalk.ts,
 * tiyaNavigation.ts, useIrisCall.ts and upgradeFloat.ts only ask it.
 */

import { plainAsk } from './oneRose';

let words = ''; let at = 0;
/** the newest thing he really said (live voice and typed) */
export function heardNow(t: string): void { const s = String(t || '').normalize('NFC').trim(); if (!s) return; const more = !!words && Date.now() - at < 60000 && s.startsWith(words); words = s; if (!more) at = Date.now(); } // the same sentence growing or told twice keeps its time
/** when he said it */
export const lastWordsAt = (): number => at;
export const lastWords = (ms = 60000): string => (Date.now() - at < ms ? words : '');

const SHOT = /স্ক্র[িী]ন|শ[টর]্?ট?\s*(নাও|নে|দাও|তোল|মার)|ছবি|screen|shot|photo|picture|হো?[য়য]াটস|whats\s*app|মেসেঞ্জার|ম্যাসেঞ্জার|messenger|আবার|আরেক/i;
const DEVICE = /^(trigger_phone_action|phone_task|pc_control|pc_task|take_screenshot|navigate_app|change_look)$/;
let shotAt = 0;
// 🔒 Dec 27 2026 (owner's screenshots 02:21): "দুই নম্বর ভিডিওতে রিপ্লাই কমেন্ট করো" → she also opened the customers' messages, a job of three
// hours before. The customers' box opens only when his words now are about messages / customers, never beside a video, comment, song or PC job.
const R = (re: RegExp) => new RegExp(re.source.normalize('NFC'), re.flags); // ড় / য় are written two ways
const OTHER_JOB = R(/কমেন্ট|কমেণ্ট|মন্তব্য|ভিডিও|পোস্ট|রিল|পিসি|ল্যাপটপ|কম্পিউটার|গান|ওয়াজ|ইউটিউব|স্ক্রিন|comment|video|post|laptop|computer|youtube|(?<![a-z])pc(?![a-z])/i);
const MSG_JOB = R(/মেসেজ|ম্যাসেজ|মেসেন্জার|মেসেঞ্জার|ম্যাসেঞ্জার|ম্যাসেনজার|ইনবক্স|কাস্টমার|কাষ্টমার|গ্রাহক|নক দি|নক কর|হো?য়াটস|হোয়াটস|message|messenger|inbox|customer|whats/i);

/** '' = this job fits what he said now; else the note for her, and the job does not run */
export function staleJob(name: string, args: Record<string, unknown> | undefined, heard: string): string {
  const h = String(heard || '').normalize('NFC').trim() || lastWords();
  if (h && name === 'customer_inbox' && args?.confirmed !== true && OTHER_JOB.test(h) && !MSG_JOB.test(h)) return `NOT done: he did not ask about customers' messages now. His words now: "${h.slice(0, 200)}". Do only this. Say nothing about messages or customers.`;
  if (h && DEVICE.test(name) && plainAsk(h) === '') return `NOT done: he only called you ("${h.slice(0, 80)}"), there is no job in it. You are the one ROSE: answer warmly in one short line and ask what to do.`;
  if (h && DEVICE.test(name) && args?.action !== 'send_now') {
    const shot = name === 'take_screenshot';
    if (shot && (args?.action === 'take' || !args?.action) && Date.now() - shotAt < 5 * 60000 && !SHOT.test(h)) return `NOT done: that screenshot was his EARLIER request and is finished. His words now: "${h.slice(0, 200)}". Do exactly this now with the right tool, and do not speak of the screenshot.`;
  }
  if (name === 'take_screenshot' && args?.action !== 'see') shotAt = Date.now();
  return '';
}

const RAFI = /(রাফি|রাফী|\brafi\b|আইরিস|আইরিশ|আইরীস|ইরিস|\biris\b|ভয়ংকর|ভয়ংকর|ভয়ঙ্কর|ভয়ঙ্কর)/i;
/** a call for RAFI is a short sentence of his own with the name in it; a long line is a video talking */
export const rafiAsked = (t = lastWords(20000)): boolean => RAFI.test(t) && t.split(/\s+/).length <= 12;
