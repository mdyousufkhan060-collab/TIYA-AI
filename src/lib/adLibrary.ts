/**
 * 🔒 Dec 22 2026 (owner OK "ok"). Own file. COMPETITOR ADS (ARIN): opens Meta's public Ad Library — no API, no scraping,
 * no key, no cost. Bangladesh ads only, active only. Meta's API does not give Bangladesh commercial ads and Meta shows no
 * spend for them, so ROSE only OPENS the public page; the user looks. Used by CompetitorAds.tsx and the voice tool.
 */
import { supabase } from './supabase';
import { openOutside } from './openOutside';

const BASE = 'https://www.facebook.com/ads/library/';

export function adLibraryUrl(q: string): string {
  const p = new URLSearchParams({ active_status: 'active', ad_type: 'all', country: 'BD', media_type: 'all', search_type: 'keyword_unordered', q: q.trim().slice(0, 80) });
  return `${BASE}?${p.toString()}`;
}

export function pageAdsUrl(pageId: string): string {
  const p = new URLSearchParams({ active_status: 'all', ad_type: 'all', country: 'ALL', media_type: 'all', view_all_page_id: pageId.replace(/\D/g, '') });
  return `${BASE}?${p.toString()}`;
}

export async function myPages(): Promise<Array<{ page_id: string; name: string }>> {
  const { data } = await supabase.rpc('my_fb_pages');
  return (data as Array<{ page_id: string; name: string }>) || [];
}

/** voice: "হুডির বিজ্ঞাপন দেখাও" → competitor_ads (q) · "আমার পেজের অ্যাড চলছে কিনা দেখাও" → my_page_ads */
export async function runAdLibraryVoice(args: Record<string, unknown>): Promise<string> {
  const action = String(args?.action || '');
  if (action === 'my_page_ads') {
    const pages = await myPages();
    if (!pages.length) return 'কোনো Facebook পেজ ROSE-এ যুক্ত নেই। আগে FACEBOOK · ADS বারে CONNECT ADS চাপতে বলো।';
    const want = String(args?.q || '').toLowerCase();
    const pg = pages.find((p) => want && p.name.toLowerCase().includes(want)) || pages[0];
    openOutside(pageAdsUrl(pg.page_id));
    return `"${pg.name}" পেজের বিজ্ঞাপনগুলো Ad Library-তে খুলে দিয়েছি। "Active" লেখা থাকলে বিজ্ঞাপন চলছে।${pages.length > 1 ? ` (আরও পেজ: ${pages.filter((p) => p !== pg).map((p) => p.name).join(', ')})` : ''}`;
  }
  const q = String(args?.q || '').trim();
  if (!q) return 'কোন পণ্যের বিজ্ঞাপন দেখতে চান, সেটা জিজ্ঞেস করো (যেমন হুডি, কেক)।';
  openOutside(adLibraryUrl(q));
  return `বাংলাদেশে এখন চলা "${q}"-এর বিজ্ঞাপনগুলো খুলে দিয়েছি। বলো: যেগুলো অনেক দিন ধরে চলছে (তারিখ দেখে) সেগুলোতে সাধারণত বিক্রি হয় — ছবি, প্রথম লাইন আর দামের ধরন খেয়াল করতে। পছন্দেরটার লেখা দিলে MIRA আর ZAYAN নিজের দোকানের জন্য নতুন আইডিয়া দেবে।`;
}
