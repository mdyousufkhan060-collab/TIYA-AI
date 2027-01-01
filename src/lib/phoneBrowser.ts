/**
 * 🔒 Jan 1 2027 19:59 (owner: "মানুষ জিমেইল দিয়ে লগইন করতে পারে না কেন" → "হ্যাঁ ওটা ঠিক করো"). Own file.
 * The browsers that OPPO, Vivo, Xiaomi, Samsung … put on a phone do not know the phone's Gmail: Google asks for address and password there and people stop.
 * Chrome knows it (one tap). So a press on "Continue with Google" in such a browser opens the same page in Chrome.
 * Never a dead end: no Chrome on the phone, or the browser does not open it → Google login goes on in this browser as before (?nc=1 = do not try again).
 * Only real makers' browsers by name; Chrome itself, iPhone, computers and the ROSE app are never touched. Facebook's own browser stays with inAppBrowser.ts.
 */
import { chromeLink } from './inAppBrowser';
const MAKERS = /HeyTapBrowser|OppoBrowser|RealmeBrowser|VivoBrowser|MiuiBrowser|XiaoMi\/|HuaweiBrowser|HonorBrowser|SamsungBrowser|TranssionBrowser|HiBrowser|UCBrowser|UCWEB|OPR\/|OPX\/|OPT\/|PHX\/|Phoenix\/|QQBrowser/i;
export const isMakersBrowser = (ua: string): boolean => /Android/i.test(ua) && MAKERS.test(ua);
const flag = (url: string): string => { const u = new URL(url); u.searchParams.set('nc', '1'); return u.toString(); };
/** intent link to Chrome for this page; without Chrome the browser comes back to the same page with nc=1 */
export const chromeOrBack = (url: string): string => { const clean = new URL(url); clean.searchParams.delete('nc'); return chromeLink(clean.toString()).replace(/S\.browser_fallback_url=[^;]*/, `S.browser_fallback_url=${encodeURIComponent(flag(url))}`); };

/** true = the page went to Chrome, the caller stops. false = go on with the login here. Call it straight from the press. */
export async function toChrome(url: string): Promise<boolean> {
  if (typeof window === 'undefined' || (window as unknown as { TiyaNative?: unknown }).TiyaNative) return false;
  if (!isMakersBrowser(navigator.userAgent || '') || new URL(window.location.href).searchParams.get('nc')) return false;
  let left = false;
  const seen = () => { if (document.hidden) left = true; };
  document.addEventListener('visibilitychange', seen);
  try { window.location.href = chromeOrBack(url); } catch { /* this browser does not know the link */ }
  await new Promise((r) => setTimeout(r, 2500));
  document.removeEventListener('visibilitychange', seen);
  return left || document.hidden;
}
