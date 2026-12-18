import { supabase } from './supabase';
import { openOutside } from './openOutside';

/**
 * LOCKED (owner, Nov 29 2026 11:45 PM): connecting Facebook Pages to ROSE through Meta's official login (edge function
 * fb-page). Used by PAGE INBOX · LIVE. Page tokens stay on the server; the app never sees them. Its own file.
 */
export const FB_RETURN_PATH = '/app/fb-connect';

/** opens Meta's permission page; returns an error text if the link could not be made.
 *  🔒 Dec 18 2026 (owner: "কানেক্ট হয় না"): Facebook's page now ALWAYS opens beside ROSE, never over it — a new tab on the
 *  web (opened before the first await, so no pop-up block), the PC's browser in the PC app, Chrome / the Facebook app on
 *  the phone. It comes back to /app/fb-connect = public/fb-return.html, which finishes with the one-time state (no ROSE
 *  sign-in needed there) and tells this tab (localStorage 'rose_fb_done'). ROSE stays on the page it was on. */
export async function startFbConnect(): Promise<string | null> {
  const w = window as unknown as { __TAURI__?: unknown; TiyaNative?: unknown };
  const app = Boolean(w.__TAURI__ || w.TiyaNative);
  const tab = app ? null : window.open('about:blank', '_blank');
  const { data } = await supabase.functions.invoke('fb-page', { body: { action: 'login_url' } });
  const url = (data as { url?: string } | null)?.url;
  if (!url) { tab?.close(); return 'Facebook-এ যাওয়ার লিংক পাওয়া যায়নি।'; }
  if (w.__TAURI__) openOutside(url);
  else if (tab) tab.location.href = url;
  else window.location.href = url;
  return null;
}

/** 🔒 Dec 18 2026: fb-return.html (another tab of this browser) finished — call back with its message */
export function onFbDone(cb: (msg: string) => void): () => void {
  const f = (e: StorageEvent) => { if (e.key === 'rose_fb_done' && e.newValue) cb(e.newValue.replace(/^\d+\|/, '')); };
  window.addEventListener('storage', f);
  return () => window.removeEventListener('storage', f);
}

/** back from Facebook's permission page (/app/fb-connect?code=…): the server keeps the Page tokens */
export async function finishFbConnect(): Promise<string | null> {
  const u = new URL(window.location.href);
  if (!u.pathname.startsWith(FB_RETURN_PATH)) return null;
  const code = u.searchParams.get('code');
  window.history.replaceState(null, '', '/app');
  if (!code) return u.searchParams.get('error_description') || 'Facebook-এ অনুমতি দেওয়া হয়নি।';
  const { data, error } = await supabase.functions.invoke('fb-page', { body: { action: 'connect', code, redirect: u.origin + FB_RETURN_PATH } });
  let res = data as { ok?: boolean; pages?: Array<{ name: string }>; listening?: number; message?: string } | null;
  if (error) {
    try {
      res = (await (error as { context?: { json?: () => Promise<unknown> } }).context?.json?.()) as typeof res;
    } catch {
      /* keep */
    }
  }
  if (!res?.ok) return res?.message || 'Facebook যুক্ত হয়নি।';
  const names = (res.pages || []).map((p) => p.name).join(', ');
  const n = res.pages?.length || 0;
  return res.listening && res.listening >= n
    ? `Facebook যুক্ত হয়েছে: ${names}। নতুন ভিডিও আর কমেন্টের খবর এখন ROSE পাবে।`
    : `Facebook যুক্ত হয়েছে: ${names}। তবে কমেন্টের খবর এখনো চালু হয়নি: Meta-তে pages_manage_metadata অনুমতি আর Webhooks বসানো দরকার।`;
}
