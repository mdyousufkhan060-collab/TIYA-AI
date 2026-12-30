/**
 * 🔒 A STRAY WORD NEVER ENDS A REPLY JOB (owner MD YOUSUF KHAN, Dec 30 2026 21:12: "আমি কোনো কথাই বলি না, চুপচাপ আছি। ওর মতন কথা বলে স্ক্রিনটা ছেড়ে দিয়েছে").
 * His log 21:10-21:12: he asked for the replies and kept quiet. While the video was opening, two lone words came in that were not his ("রোজ", "স্ক্রিনশট": the video's
 * own sound, or a word the ear made out of nothing). She answered them, took a screenshot, and "স্ক্রিনশট" had become "his last words", so the replies never began.
 * 1. orderOf: the order he gave stays the order until he really says something else (a stop, a no, or a sentence).
 * 2. strayInJob: a lone word while a comment job runs is not answered and starts nothing. Stop, yes, no and numbers still count; "রোজ" stops the job through jobInterrupt.ts as before.
 * 3. noNewLine: nothing was waiting → she says exactly that, not "রিপ্লাই শেষ".
 * Own file; App.tsx and clientApi.ts only ask it.
 */
import { asksCommentReplies } from './replyRequest';
import { commentJobBusy } from './replyChain';
import { asksBack } from './replyMore';

const count = (t: string): number => String(t || '').split(/[^\u0980-\u09FFa-zA-Z0-9]+/).filter(Boolean).length;
const NO = /^(না|নাহ|থাক|লাগবে না|দরকার নাই|দরকার নেই|no)(\s|$|[,।!])/i;
const REAL = /^(হ্যাঁ|হ্যা|হা|জি|জ্বি|না|নাহ|থাক|ঠিক|আচ্ছা|ওকে|ok|okay|yes|no|দাঁড়াও|দাড়াও|wait|ওয়েট|শোনো|শুনো|\d+|[০-৯]+)([\s,।!]|$)/i;
let order = { said: '', at: 0 };

/** what the reply job goes by: his order, not a stray word that came after it */
export function orderOf(last: string, now = Date.now()): string {
  const s = String(last || '').trim();
  if (asksCommentReplies(s)) { order = { said: s, at: now }; return s; }
  if (order.said && now - order.at < 5 * 60000 && count(s) <= 2 && !asksBack(s) && !NO.test(s)) return order.said;
  return s;
}
/** true = a lone word in the middle of a comment job: no answer, no action */
export function strayInJob(heard: string, busy = commentJobBusy()): boolean {
  const s = String(heard || '').normalize('NFC').trim();
  return busy && !!s && count(s) <= 2 && !asksBack(s) && !REAL.test(s) && !asksCommentReplies(s);
}
/** the phone found nobody waiting */
export const noNewLine = (report: string): string => (/নতুন কোনো কমেন্ট বাকি ছিল না/.test(report || '')
  ? '\nSAY THIS (one or two short Bengali lines, warm, by his name): এই ভিডিওতে নতুন কোনো কমেন্ট বাকি নেই, সবগুলোর উত্তর আগেই দেওয়া আছে। এখন কী করবো?' : '');
