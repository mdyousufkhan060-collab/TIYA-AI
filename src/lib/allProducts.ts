/** 🔒 Dec 28 2026 (owner: thousands of products): the database gives at most 1,000 rows at a time, so a big shop's list is read page by page — own file. */
import { supabase } from './supabase';

export async function allProducts<T>(storeId: string): Promise<{ data: T[] }> {
  const out: T[] = [];
  for (let from = 0; from < 100000; from += 1000) {
    const { data, error } = await supabase.from('store_products').select('*').eq('store_id', storeId).order('sort').order('id').range(from, from + 999);
    if (error) break;
    out.push(...((data as T[]) || []));
    if ((data || []).length < 1000) break;
  }
  return { data: out };
}
/** how many rows are drawn at first (the rest come with SHOW MORE, so the phone does not get stuck) */
export const ROWS = 100;
