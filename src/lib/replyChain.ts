/**
 * 🔒 LOCKED (owner MD YOUSUF KHAN, Dec 12 2026 19:52, screenshot: "প্রথম ভিডিওতে রিপ্লাই কমেন্ট করে দিয়ে আসো" → ROSE opened
 * post 1's comments, saw 4 waiting, then stopped; the next voice bit "Ch" took her turn and no reply was ever sent).
 * When he asked for REPLIES and the comments of a post were opened, "reply all comments" now starts by itself —
 * it no longer waits for the AI to remember the second step. Own file; App.tsx only calls it.
 */
import type { PhoneAction } from '../utils/phoneActions';
import { asksCommentReplies } from './replyRequest';

const OPEN_COMMENTS = /^open (latest post comments|post \d+ comments|comments here)$/i;

/** the next step to run after a phone step, or null */
export function replyChainNext(action: PhoneAction, ok: boolean, resultText: string, lastSaid: string): PhoneAction | null {
  if (!ok || action.action !== 'open_app') return null;
  const app = String((action as { app?: string }).app || '').trim();
  if (!OPEN_COMMENTS.test(app)) return null;
  if (!asksCommentReplies(String(lastSaid || ''))) return null;
  // nothing waiting ("রিপ্লাই বাকি (0") → nothing to do
  if (/রিপ্লাই বাকি\s*\(\s*[0০]\b/.test(resultText || '')) return null;
  return { action: 'open_app', app: 'reply all comments' } as PhoneAction;
}
