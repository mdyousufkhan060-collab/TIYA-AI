/**
 * 🔒 Dec 25 2026 (owner MD YOUSUF KHAN OK, mockup easy-start-phone): SHOP WITH ONE GMAIL TAP — own file.
 * A new shop opens with a working name ("My Shop" / আমার দোকান) and a free address (dokan-12345); the owner gives the real name
 * and WhatsApp number later on the first card of his admin (FirstShopCard.tsx). After Google login he goes straight into
 * his own shop, already signed in there.
 */
import { supabase } from './supabase';

export const TEMP_NAME = 'My Shop';
export const TEMP_NAME_BN = 'আমার দোকান';
export const tempSlug = () => `dokan-${10000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 90000)}`;
export const isTempSlug = (s?: string | null) => /^dokan-\d{5}$/.test(String(s || ''));

/** the shop page with the owner signed in: only the 1-hour pass goes in the address' # part (never sent to a server, wiped by
 *  the page at once) and never the renewing key, so ROSE's own sign-in cannot be used up */
export async function openMyShop(id: string, slug: string): Promise<void> {
  try { localStorage.setItem('rose_my_shop', JSON.stringify({ id, slug })); } catch { /* ignore */ }
  const { data } = await supabase.auth.getSession();
  const s = data.session;
  const left = s?.expires_at ? s.expires_at - Math.floor(Date.now() / 1000) : 0;
  const pass = s?.access_token && left > 60 ? `#access_token=${encodeURIComponent(s.access_token)}&expires_in=${left}&token_type=bearer` : '';
  window.location.replace(`/shop/${slug}?new=1${pass}`);
}
