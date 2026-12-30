/**
 * 🔒 SHE STAYS WHERE SHE WORKED (owner MD YOUSUF KHAN, Dec 30 2026 12:20: "রিপ্লাই কমেন্ট শেষ হলে আমাকে যেন বলে … আমার থেকে অনুমতি না নিয়ে হোম পেজে আসবে না … স্ক্রিন ধরে রাখবে").
 * Replaces the rule of Dec 12 21:34 (she left Facebook by herself after the replies). Now: replies done → she stays on that Facebook screen, says it is finished and asks what
 * next. "আবার রিপ্লাই করো" without another video, date or page = the comments right there, not from Facebook's start again. She comes back to ROSE only when he says so
 * (close_opened / go_home) or opens something else. Own file; App.tsx only calls it.
 */
import type { PhoneAction } from '../types/tiya';
import { asksCommentReplies, asksNextDown, asksReplyHere, numberUnclear, postAgeMinutes, postDate, postNumber } from './replyRequest';

const KEEP = 30 * 60000;
const COMMENTS = /^(open (latest post comments|post \d+ comments|comments here|first video comments)|reply (to )?all comments|post is mine)$/i;
let at = 0;
const appOf = (a: PhoneAction): string => String((a as { app?: string }).app || '').trim();

export const staying = (now = Date.now()): boolean => at > 0 && now - at < KEEP;
/** a reply job ended on the screen of that post */
export function stayAfterReplies(now = Date.now()): void { at = now; }
/** every phone step passes here: leaving Facebook or going somewhere else ends it */
export function noteStep(a: PhoneAction): void {
  if (a.action === 'open_app' && (COMMENTS.test(appOf(a)) || /^(scroll|check comments|screen items|tap item|reply (to )?comment )/i.test(appOf(a)))) return;
  at = 0;
}

/** he names another video, day or page → the normal way, not "here" */
export function namesPlace(said: string): boolean {
  const s = String(said || '');
  return postNumber(s) !== null || numberUnclear(s) || postAgeMinutes(s) !== null || postDate(s) !== null || asksNextDown(s) || /পেজ|পেইজ|page|আইডি|প্রোফাইল|profile|নামে|নতুন (ভিডিও|পোস্ট)|শেষ (ভিডিও|পোস্ট)|অন্য|আরেকটা|latest|newest/i.test(s);
}

/** the step to run instead: his second order stays on this screen; null = as it was asked */
export function hereInstead(a: PhoneAction, said: string, now = Date.now()): PhoneAction | null {
  if (!staying(now) || a.action !== 'open_app' || !/^(open (latest post comments|post 1 comments|first video comments)|reply (to )?all comments)$/i.test(appOf(a))) return null;
  if (!(asksCommentReplies(said) || asksReplyHere(said)) || namesPlace(said)) return null;
  return { action: 'open_app', app: 'open comments here' } as PhoneAction;
}

/** the phone's report without the words that were meant for the AI (they made her say the end twice) */
export const plainReport = (t: string): string => String(t || '').split(/\s*(?:Say to him|Tell him)\b/)[0].trim();
export const STAY_NOTE = '\nSay it ONCE, then be quiet and listen. You are STILL on that Facebook screen and you hold it: do NOT call close_opened or go_home and do not open anything by yourself. He says "আবার রিপ্লাই করো" → app "open comments here". Only when he says ফিরে আসো / বের হও → close_opened.';
