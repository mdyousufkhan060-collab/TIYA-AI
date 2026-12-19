import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

/**
 * 🔒 Dec 19 2026 (owner): every shop may hold at most 250 products unless the main admin raises it
 * (Admin › 02 Customers & shops › 2.2 Shops › Product limit). The database blocks extra uploads
 * (trigger store_products_limit); this only reads used / limit / left for the screen.
 */
export type ProductQuota = { used: number; limit: number; left: number };

export function useProductQuota(storeId: string | undefined, refresh: unknown = 0): ProductQuota | null {
  const [q, setQ] = useState<ProductQuota | null>(null);
  useEffect(() => {
    if (!storeId) return;
    let gone = false;
    void supabase.rpc('store_product_quota', { p_store: storeId }).then(({ data }) => { if (!gone && data) setQ(data as ProductQuota); });
    return () => { gone = true; };
  }, [storeId, refresh]);
  return q;
}

/** a friendly Bangla line for the database's PRODUCT_LIMIT error */
export function productLimitMsg(err: string): string | null {
  const m = /PRODUCT_LIMIT: this shop can have (\d+)/.exec(err);
  return m ? `এই দোকানে সর্বোচ্চ ${toBn(m[1])}টা পণ্য রাখা যায়। আরো লাগলে MY ROSE BD-কে বলুন।` : null;
}

export function toBn(s: string | number): string {
  return String(s).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
}
