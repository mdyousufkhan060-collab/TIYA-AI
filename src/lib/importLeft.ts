// 🔒 Dec 30 2026: products that came in by IMPORT and are still OFF are remembered on this phone / PC, so BACK (or closing the page) never loses TURN ALL ON. Own file; ImportProducts.tsx only calls it.
import { supabase } from './supabase';

const key = (storeId: string) => `rose_import_off_${storeId}`;
const read = (storeId: string): string[] => { try { const v = JSON.parse(localStorage.getItem(key(storeId)) || '[]'); return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []; } catch { return []; } };
export const keepLeft = (storeId: string, id: string) => { try { localStorage.setItem(key(storeId), JSON.stringify([...read(storeId), id].slice(-5000))); } catch { /* private window */ } };
export const clearLeft = (storeId: string) => { try { localStorage.removeItem(key(storeId)); } catch { /* private window */ } };
/** the ones that are really still in this shop and still OFF */
export async function leftOff(storeId: string): Promise<string[]> {
  const ids = read(storeId), out: string[] = [];
  for (let i = 0; i < ids.length; i += 50) {
    const { data, error } = await supabase.from('store_products').select('id').eq('store_id', storeId).eq('active', false).in('id', ids.slice(i, i + 50));
    if (error) return [];
    out.push(...((data as Array<{ id: string }>) || []).map((x) => x.id));
  }
  if (ids.length && !out.length) clearLeft(storeId);
  return out;
}
