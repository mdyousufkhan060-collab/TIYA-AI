/**
 * 🔒 Jan 1 2027 22:39 (owner MD YOUSUF KHAN: VIEW WEBSITE in the admin opened an error page): a new shop's own address
 * (<slug>.myrosebd.com) opens only after it has been made ready. Until then every button, link and text of ours shows the
 * address that always works: www.myrosebd.com/shop/<slug>. One place for all of them. Own file.
 * waiting = the published shops whose address is not ready; read once at start and again every 5 minutes (the reader's own rights).
 */
import { supabase } from './supabase';

const waiting = new Set<string>();
let at = 0;
async function look() {
  at = Date.now();
  const { data } = await supabase.from('stores').select('slug,subdomain_ready').eq('subdomain_ready', false).limit(500);
  if (!data) return;
  waiting.clear();
  (data as Array<{ slug: string }>).forEach((r) => waiting.add(r.slug));
}
if (typeof window !== 'undefined') supabase.auth.onAuthStateChange((e, ses) => { if (ses && (!at || e === 'SIGNED_IN')) window.setTimeout(() => void look().catch(() => undefined), 0); }); // after the login, never inside the callback

/** the working address without https:// (ready === undefined = the list above knows) */
export function shopSite(s: { slug?: string | null; subdomain_ready?: boolean | null }): string {
  if (Date.now() - at > 300000 && at) void look().catch(() => undefined);
  const slug = String(s.slug || '');
  return (s.subdomain_ready ?? !waiting.has(slug)) ? `${slug}.myrosebd.com` : `www.myrosebd.com/shop/${slug}`;
}
