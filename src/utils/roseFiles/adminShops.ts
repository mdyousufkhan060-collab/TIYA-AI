import { supabase } from '../../lib/supabase';

/**
 * ROSE file: ADMIN SHOPS (admin only). When he says "দোকানগুলো দেখাও", ROSE lists the real shops from the database
 * (name, address, live or not) instead of saying she has no tool. Refreshed every 10 minutes.
 * LOCKED (owner, Nov 29 2026 8:05 AM). Do not change unless the owner asks.
 */
type Shop = { name: string; slug: string; published: boolean; suspended: boolean };
let shops: Shop[] = [];
let at = 0;
let loading = false;

async function load() {
  if (loading) return;
  loading = true;
  try {
    const { data } = await supabase.from('stores').select('name,slug,published,suspended,created_at').order('created_at', { ascending: false }).limit(60);
    shops = ((data as Shop[]) || []).map((s) => ({ name: s.name, slug: s.slug, published: !!s.published, suspended: !!s.suspended }));
    at = Date.now();
  } catch {
    /* keep the last list */
  } finally {
    loading = false;
  }
}

export function adminShopsFile(): string {
  if (Date.now() - at > 10 * 60 * 1000) void load();
  const list = shops.length
    ? shops.map((s, i) => `${i + 1}. ${s.name} · ${s.slug}.myrosebd.com · ${s.suspended ? 'SUSPENDED' : s.published ? 'LIVE' : 'NOT PUBLISHED'}`).join('\n')
    : '(the list is loading; if empty, say the list is loading and to ask again in a moment)';
  return [
    'ADMIN SHOPS (the real customer shops on myrosebd.com; you DO have this list, never say you have no tool for it):',
    list,
    'When he asks to see the shops ("দোকানগুলো দেখাও", "কয়টা দোকান"), say how many there are and read the names one by one, short. To show one, follow SITE TOUR: open https://<slug>.myrosebd.com/ and say "এসে গেছি". To manage them: Admin › 20 WEBSITE BUILDER (all stores), 21 WEBSITE ACCESS (plans, Gmail), 26 AUTO-PILOT.',
  ].join('\n');
}
