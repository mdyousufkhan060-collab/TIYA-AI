/**
 * 🔒 LOCKED (owner MD YOUSUF KHAN, Dec 12 2026 19:52, screenshot: "প্রথম ভিডিওতে রিপ্লাই কমেন্ট করে দিয়ে আসো" → ROSE opened
 * post 1's comments, saw 4 waiting, then stopped; the next voice bit "Ch" took her turn and no reply was ever sent).
 * When he asked for REPLIES and the comments of a post were opened, "reply all comments" now starts by itself —
 * it no longer waits for the AI to remember the second step. Own file; App.tsx only calls it.
 */
import type { PhoneAction } from '../utils/phoneActions';
import { asksCommentReplies, postNumber } from './replyRequest';
import { offerAccepted } from './commentPrep';

const OPEN_COMMENTS = /^open (latest post comments|post \d+ comments|comments here)$/i;

/** the next step to run after a phone step, or null */
export function replyChainNext(action: PhoneAction, ok: boolean, resultText: string, lastSaid: string): PhoneAction | null {
  if (!ok || action.action !== 'open_app') return null;
  const app = String((action as { app?: string }).app || '').trim();
  if (!OPEN_COMMENTS.test(app)) return null;
  if (!asksCommentReplies(String(lastSaid || '')) && !offerAccepted()) return null;
  // nothing waiting ("রিপ্লাই বাকি (0") → nothing to do
  if (/রিপ্লাই বাকি\s*\(\s*[0০]\b/.test(resultText || '')) return null;
  return { action: 'open_app', app: 'reply all comments' } as PhoneAction;
}

/**
 * 🔒 Dec 12 2026 20:19 (owner screenshot: "open post 1 comments" ran twice while the replies were starting): only ONE
 * comment job (open comments / reply all) runs at a time; a second one asked meanwhile is dropped, not run on top.
 */
const COMMENT_JOB = /^(open (latest post comments|post \d+ comments|comments here|first video comments)|reply (to )?all comments)$/i;
let busyUntil = 0;
let startedAt = 0;
let lastJobAt = 0; let wasReply = false;
export function isCommentJob(action: PhoneAction): boolean {
  return action.action === 'open_app' && COMMENT_JOB.test(String((action as { app?: string }).app || '').trim());
}
/** a comment job runs now (Dec 30 2026, replyMore.ts) */
export const commentJobBusy = (): boolean => Date.now() < busyUntil && Date.now() - startedAt < 15 * 60000;
/** when the last comment job started (the app starts one itself if the AI did not) */
export function lastCommentJobAt(): number { return lastJobAt; }
/**
 * true = it may start now. 🔒 Dec 12 2026 22:50 (owner: "বলছে কাজ করছে, কিছুই হচ্ছে না"): only a DOUBLE call within 20 s is
 * dropped now; a long-running or stuck old job never blocks a new request of his any more.
 */
export function commentJobStart(action: PhoneAction): boolean {
  if (Date.now() < busyUntil && Date.now() - startedAt < 20000) return false;
  startedAt = Date.now(); lastJobAt = startedAt; wasReply = /^reply/i.test(String((action as { app?: string }).app || '').trim());
  busyUntil = Date.now() + (/reply/i.test(String((action as { app?: string }).app || '')) ? 15 * 60000 : 100000);
  return true;
}
// 🔒 Dec 27 2026 (owner's log 02:20:28): after a reply job the comment list is closed, so his next "এক নম্বর ভিডিও" opens its comments first
export function commentJobEnd(): void { busyUntil = 0; if (wasReply) { ownOpenAt = 0; wasReply = false; } }

/**
 * 🔒 Dec 12 2026 22:50 (trace: "reply all comments" was called alone with no comment list open, so nothing happened):
 * "reply all" with no comments opened in the last 3 minutes becomes "open the comments" first (the reply follows by itself).
 */
export function openFirstIfNeeded(action: PhoneAction, said: string): PhoneAction {
  const app = String((action as { app?: string }).app || '').trim();
  if (action.action !== 'open_app' || !/^reply (to )?all comments$/i.test(app) || Date.now() - ownOpenAt < 3 * 60000) return action;
  return autoCommentAction(said);
}
/** the first step for a reply job he asked for in his own words */
export function autoCommentAction(said: string): PhoneAction {
  const n = postNumber(String(said || ''));
  return { action: 'open_app', app: n && n > 1 ? `open post ${n} comments` : 'open latest post comments' } as PhoneAction;
}
/**
 * 🔒 Dec 12 2026 20:49 (owner: page replies worked, on his ID "reply all" stopped at once): the phone kept the Page's name
 * as "him" and called his own ID post "someone else's". When ROSE herself opened this post from HIS profile a moment
 * ago, the app tells the phone "post is mine" and runs the replies once more.
 */
let ownOpenAt = 0;
export function noteOwnOpen(action: PhoneAction, ok: boolean): void {
  if (ok && action.action === 'open_app' && /^open (latest post comments|post \d+ comments|comments here)$/i.test(String((action as { app?: string }).app || '').trim())) ownOpenAt = Date.now();
}
export function shouldRetryAsMine(action: PhoneAction, resultText: string): boolean {
  return action.action === 'open_app' && /^reply (to )?all comments$/i.test(String((action as { app?: string }).app || '').trim())
    && /অন্য কারো পোস্ট মনে হলো/.test(resultText || '') && Date.now() - ownOpenAt < 10 * 60000;
}
