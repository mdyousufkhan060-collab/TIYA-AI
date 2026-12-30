/**
 * 🔒 Dec 30 2026 19:44 (owner MD YOUSUF KHAN: "ওই যেই লিংকটা দিয়ে এড করছে ওটাকে একবারে রিমুভ … সবগুলো", and "দিলে কি ডাবল প্রোডাক্ট উঠবে"): IMPORTED FROM. Each imported product keeps the
 * link or file it came from (table product_sources, never seen by buyers). All of one link can be removed at once (import_remove: owners only, a product with an order is only turned OFF), and the
 * product's own page link is compared too, so a renamed product does not come in twice. Own file; ImportProducts.tsx and ImportedFrom.tsx use it.
 */
import { supabase } from './supabase';

export type Source = { source: string; link: string; count: number; at: string };
type Row = { product_id: string; source: string; link: string | null; page: string | null; made_at: string };

/** the name shown: "keroyastylewear.com", or the file's own name */
export function sourceName(link: string, file = ''): string {
  if (file) return file.trim().slice(0, 200) || 'file';
  try { return new URL(/^https?:\/\//i.test(link.trim()) ? link.trim() : `https://${link.trim()}`).hostname.toLowerCase().replace(/^www\./, ''); } catch { return link.trim().slice(0, 200) || 'link'; }
}
/** one product page, however it is written */
export const pageKey = (u: string): string => { try { const x = new URL(u); return (x.hostname.toLowerCase().replace(/^www\./, '') + x.pathname.replace(/\/+$/, '') + (/[?&](id|p|product)=/.test(x.search) ? x.search : '')).toLowerCase(); } catch { return ''; } };

export async function readSources(storeId: string): Promise<{ list: Source[]; pages: Set<string> }> {
  const rows: Row[] = [];
  for (let at = 0; at < 20000; at += 1000) {
    const { data, error } = await supabase.from('product_sources').select('product_id,source,link,page,made_at').eq('store_id', storeId).order('product_id').range(at, at + 999);
    if (error || !Array.isArray(data)) break;
    rows.push(...(data as Row[])); if (data.length < 1000) break;
  }
  return groupSources(rows);
}
export function groupSources(rows: Row[]): { list: Source[]; pages: Set<string> } {
  const by = new Map<string, Source>(), pages = new Set<string>();
  for (const r of rows) {
    const s = by.get(r.source), link = r.link || ''; const k = r.page ? pageKey(r.page) : ''; if (k) pages.add(k);
    if (!s) by.set(r.source, { source: r.source, link, count: 1, at: r.made_at });
    else { s.count += 1; if (link && (!s.link || link.length < s.link.length)) s.link = link; if (r.made_at > s.at) s.at = r.made_at; } // the shortest link = the whole shop
  }
  return { list: [...by.values()].sort((a, b) => (a.at < b.at ? 1 : -1)), pages };
}
/** kept right after the product is saved; tried twice, so a weak line does not lose it */
export async function keepSource(storeId: string, productId: string, source: string, link: string, page: string): Promise<void> {
  const row = { product_id: productId, store_id: storeId, source, link: link.slice(0, 1500) || null, page: page.slice(0, 1500) || null };
  for (let i = 0; i < 2; i++) { const { error } = await supabase.from('product_sources').insert(row); if (!error || /duplicate/i.test(error.message)) return; await new Promise((r) => setTimeout(r, 700)); }
}
export type Gone = { ok: boolean; code?: string; remove?: number; keep?: number; photos?: string[] };
export async function removeSource(storeId: string, source: string, yes: boolean): Promise<Gone> {
  const { data, error } = await supabase.rpc('import_remove', { p_store: storeId, p_source: source, p_yes: yes });
  if (error || !data) return { ok: false, code: 'net' };
  const g = data as Gone;
  if (yes && g.ok) for (let i = 0; i < (g.photos || []).length; i += 100) await supabase.storage.from('store-media').remove((g.photos || []).slice(i, i + 100)).catch(() => null); // photos last: a photo left behind harms nobody
  return g;
}
