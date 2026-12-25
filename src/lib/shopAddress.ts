/**
 * 🔒 Dec 25 2026 14:29 (owner MD YOUSUF KHAN: a new shop is live at once, nobody presses anything). Own file.
 * The owner's admin finishes the shop's own address (<slug>.myrosebd.com) quietly when it is not ready yet.
 */
import { supabase } from './supabase';

const tried: Record<string, number> = {};
export async function finishAddress(s: { id: string; slug: string; published?: boolean; suspended?: boolean; subdomain_ready?: boolean; custom_domain?: string | null; domain_ready?: boolean } | null, onReady: () => void): Promise<void> {
  if (!s || !s.published || s.suspended || s.subdomain_ready || (s.custom_domain && s.domain_ready) || s.id.startsWith('demo')) return;
  const k = s.id + s.slug;
  if (Date.now() - (tried[k] || 0) < 120000) return;
  tried[k] = Date.now();
  const { data } = await supabase.functions.invoke('store-subdomain', { body: { store_id: s.id } }).catch(() => ({ data: null }));
  if ((data as { ok?: boolean } | null)?.ok) onReady();
}
