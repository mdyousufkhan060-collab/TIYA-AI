/**
 * 🔒 Dec 26 2026 21:36 (owner MD YOUSUF KHAN: "ফেসবুকে কমেন্ট করতে বলছি … রাফিকে নিয়ে আসছে, ডাটাবেজে দেখো কী ভুল"). ONLY WHAT HE SAID NOW.
 * His log of 21:34-21:38: "Facebook-এ তিন নম্বর ভিডিওতে ঢোকো" → she took a second screenshot (the job before) · "বড় রোজকে কল দাও" → she also
 * opened Facebook (asked in the talk before) · "বড় রোজকে কল দাও" → she answered "পুরানো রূপে ফিরে এলাম" (the sentence before). She was one
 * step behind. Now a device job that belongs to an EARLIER sentence does not run and she is told his words of now.
 * RAFI comes only when his own short sentence calls him, never from a video or the TV talking in the room. Own file; clientApi.ts, agentTalk.ts,
 * tiyaNavigation.ts, useIrisCall.ts and upgradeFloat.ts only ask it.
 */
import { lineOpen } from './roseCall';

let words = ''; let at = 0;
/** the newest thing he really said (live voice and typed) */
export function heardNow(t: string): void { const s = String(t || '').normalize('NFC').trim(); if (!s) return; const more = !!words && Date.now() - at < 60000 && s.startsWith(words); words = s; if (!more) at = Date.now(); } // the same sentence growing or told twice keeps its time
/** when he said it */
export const lastWordsAt = (): number => at;
export const lastWords = (ms = 60000): string => (Date.now() - at < ms ? words : '');

const SHOT = /স্ক্র[িী]ন|শ[টর]্?ট?\s*(নাও|নে|দাও|তোল|মার)|ছবি|screen|shot|photo|picture|হো?[য়য]াটস|whats\s*app|মেসেঞ্জার|ম্যাসেঞ্জার|messenger|আবার|আরেক/i;
const BIG_KE = /(?:ব(?:ড়|ড\u09BC|র)ো?|ল্যাপটপের|পিসির|কম্পিউটারের|boro|big)\s*(?:রোজ|রোজা|rose)\s*(?:কে|ke|র কাছে)/i;
const DEVICE = /^(trigger_phone_action|phone_task|pc_control|pc_task|take_screenshot|navigate_app|change_look)$/;
let shotAt = 0;

/** '' = this job fits what he said now; else the note for her, and the job does not run */
export function staleJob(name: string, args: Record<string, unknown> | undefined, heard: string): string {
  const h = String(heard || '').normalize('NFC').trim() || lastWords();
  if (h && DEVICE.test(name) && args?.action !== 'send_now') {
    const shot = name === 'take_screenshot';
    if (BIG_KE.test(h) && !(shot && SHOT.test(h))) return `NOT done: this is not what he said now. His words now: "${h.slice(0, 200)}". That is for বড় রোজ: only call_big_rose. If you already called her, just tell him her words. Never go back to an earlier request.`;
    if (lineOpen() && !/ছোট\s*রোজ/.test(h) && !(shot && SHOT.test(h))) return `NOT done here: the call with বড় রোজ is still open, so his words are for her: "${h.slice(0, 200)}". Call call_big_rose with exactly these words.`;
    if (shot && (args?.action === 'take' || !args?.action) && Date.now() - shotAt < 5 * 60000 && !SHOT.test(h)) return `NOT done: that screenshot was his EARLIER request and is finished. His words now: "${h.slice(0, 200)}". Do exactly this now with the right tool, and do not speak of the screenshot.`;
  }
  if (name === 'take_screenshot' && args?.action !== 'see') shotAt = Date.now();
  return '';
}

const RAFI = /(রাফি|রাফী|\brafi\b|আইরিস|আইরিশ|আইরীস|ইরিস|\biris\b|ভয়ংকর|ভয়ংকর|ভয়ঙ্কর|ভয়ঙ্কর)/i;
/** a call for RAFI is a short sentence of his own with the name in it; a long line is a video talking */
export const rafiAsked = (t = lastWords(20000)): boolean => RAFI.test(t) && t.split(/\s+/).length <= 12;
