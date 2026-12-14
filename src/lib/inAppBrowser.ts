/**
 * 🔒 Dec 14 2026 21:31 (owner MD YOUSUF KHAN OK, mockup start_page_open_in_chrome_mockup): Google blocks its login inside
 * app browsers (Facebook, Messenger, Instagram, TikTok…: "403 disallowed_useragent"), so people from our Facebook ads could
 * never finish /start. This file only tells which browser it is and builds the "open in Chrome" link. Own file.
 */
const UA = () => (typeof navigator === 'undefined' ? '' : navigator.userAgent || '');

/** the page is open inside an app's own browser where Google login does not work */
export function inAppName(ua = UA()): string {
  if (/FBAN|FBAV|FB_IAB|FBIOS|FB4A/i.test(ua)) return /Messenger|MESSENGER/.test(ua) ? 'Messenger' : 'Facebook';
  if (/Instagram/i.test(ua)) return 'Instagram';
  if (/BytedanceWebview|musical_ly|TikTok/i.test(ua)) return 'TikTok';
  if (/\bLine\//i.test(ua)) return 'LINE';
  return '';
}
export const isAndroid = (ua = UA()) => /Android/i.test(ua);

/** Android: an intent link that opens the same page in Chrome (or the phone's normal browser if Chrome is missing) */
export function chromeLink(url: string): string {
  const u = new URL(url);
  return `intent://${u.host}${u.pathname}${u.search}${u.hash}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(url)};end`;
}

/** open the page outside the app browser. true = handled (the caller must stop, e.g. not start Google login) */
export function openOutside(url: string): boolean {
  if (!inAppName()) return false;
  if (isAndroid()) { window.location.href = chromeLink(url); return true; }
  document.getElementById('inapp-bar')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  return true; // iPhone: no link can leave the app browser — the bar shows how (••• › Open in browser)
}
