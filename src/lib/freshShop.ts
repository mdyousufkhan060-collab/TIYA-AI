/**
 * 🔒 Jan 1 2027 19:47 (owner: "ডেমো ব্যানার কেটে দিয়েছি, তারপরও দেখাচ্ছে … প্রত্যেকটা দোকানে এই প্রবলেম হয় কিনা"). Own file.
 * After HOMEPAGE & BANNERS is saved, the kept copy of this one shop's pages is thrown away by itself (the same door as CLEAR CACHE, with the person's own login),
 * so the shop shows the new banners at once. When it cannot be done now, the pages renew themselves within a few minutes, as before.
 */
import { supabase } from './supabase';
export async function freshShop(storeId: string): Promise<boolean> {
  if (!/^[0-9a-f-]{36}$/.test(storeId)) return false; // a demo shop has no kept pages
  try {
    const { data } = await supabase.auth.getSession();
    const r = await fetch('/api/clear-cache', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${data.session?.access_token || ''}` }, body: JSON.stringify({ store: storeId }) });
    return Boolean(((await r.json()) as { ok?: boolean }).ok);
  } catch { return false; }
}
/** a banner with neither photo nor words is an empty place in the shop: it is never saved */
export const realBanners = <T extends { img?: string; title?: string; h?: string }>(l: T[] | null | undefined): T[] => (l || []).filter((b) => b && Boolean((b.img || '').trim() || (b.title || '').trim() || (b.h || '').trim()));
