/**
 * 🔒 BUSINESS LOCK (owner MD YOUSUF KHAN OK, Dec 14 2026 13:51). ROSE BUSINESS = 30 days free (started by itself when a
 * user becomes Business), then ROSE PREMIUM · YEARLY (5,000 Tk) or ROSE is locked for that user:
 *   - a user WITH a shop: every ROSE page and the voice are locked; only the shop's WEBSITE ADMIN stays open (orders);
 *   - a user WITHOUT a shop: signed out by itself, and the login page shows "your free time is over, contact us".
 * Personal / Student and the admin are never locked. The server checks the same rule (can_use_business, business_lock_state),
 * so a changed app cannot open Business work. Own file; App.tsx, useTiyaLiveVoice, usePremiumVoice and roseWake only ask
 * roseLocked() before starting.
 */
import { supabase } from './supabase';

export type LockState = { business: boolean; locked: boolean; has_shop: boolean; status: string | null; days_left: number };

let locked = false;
/** true while this signed-in user's ROSE is locked — voice and wake must not start */
export const roseLocked = () => locked;

const MSG_KEY = 'rose_biz_locked_msg';
export const BIZ_CONTACT = { phone: '01719188777', whatsapp: '8801719188777', email: 'info@myrosebd.com' };

export async function checkBusinessLock(): Promise<LockState | null> {
  try {
    const { data, error } = await supabase.rpc('business_lock_state');
    if (error || !data) return null;
    const s = data as LockState;
    locked = Boolean(s.locked);
    return s;
  } catch {
    return null;
  }
}

export function clearBusinessLock(): void {
  locked = false;
}

/** remember for the login page, so it can say why they were signed out */
export function markLockedSignOut(): void {
  try { window.localStorage.setItem(MSG_KEY, String(Date.now())); } catch { /* ignore */ }
}
export function takeLockedSignOut(): boolean {
  try {
    const v = window.localStorage.getItem(MSG_KEY);
    return Boolean(v && Date.now() - Number(v) < 7 * 864e5);
  } catch {
    return false;
  }
}
export function forgetLockedSignOut(): void {
  try { window.localStorage.removeItem(MSG_KEY); } catch { /* ignore */ }
}
