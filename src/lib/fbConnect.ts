import { supabase } from './supabase';

/**
 * LOCKED (owner, Nov 29 2026 11:45 PM): connecting Facebook Pages to ROSE through Meta's official login (edge function
 * fb-page). Used by PAGE INBOX · LIVE. Page tokens stay on the server; the app never sees them. Its own file.
 */
export const FB_RETURN_PATH = '/app/fb-connect';

/** opens Meta's permission page; returns an error text if the link could not be made */
export async function startFbConnect(): Promise<string | null> {
  const { data } = await supabase.functions.invoke('fb-page', { body: { action: 'login_url', redirect: window.location.origin + FB_RETURN_PATH } });
  const url = (data as { url?: string } | null)?.url;
  if (!url) return 'Facebook-এ যাওয়ার লিংক পাওয়া যায়নি।';
  window.location.href = url;
  return null;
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
