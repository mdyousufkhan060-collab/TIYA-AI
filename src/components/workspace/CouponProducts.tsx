/**
 * PROMO CODE · WHICH PRODUCTS (owner OK Dec 4 2026 21:12, LOCKED): inside OFFERS & COUPONS › COUPONS.
 * ALL PRODUCTS / CHOOSE PRODUCTS (tick list) + "Show the code on these products". Saved in
 * store_coupons.product_ids (null = all) and show_on_products. The server (_coupon_discount_items) gives the
 * discount only on the chosen products. Same form in the demo, customer and ROSE admins (StorePanel).
 */
import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

export const CouponProducts: React.FC<{
  storeId: string;
  all: boolean;
  ids: string[];
  show: boolean;
  onChange: (v: { all: boolean; ids: string[]; show: boolean }) => void;
}> = ({ storeId, all, ids, show, onChange }) => {
  const [prods, setProds] = useState<Array<{ id: string; name: string }>>([]);
  const [q, setQ] = useState('');
  useEffect(() => {
    void supabase.from('store_products').select('id,name').eq('store_id', storeId).order('sort').limit(1000)
      .then(({ data }) => setProds((data as Array<{ id: string; name: string }>) || []));
  }, [storeId]);
  const list = prods.filter((p) => !q.trim() || p.name.toLowerCase().includes(q.trim().toLowerCase()));
  const seg = (on: boolean) => `flex-1 py-2 text-[12px] font-extrabold ${on ? 'bg-violet-600 text-white' : 'border border-white/15 text-slate-300'}`;
  return (
    <div className="space-y-2">
      <p className="text-[11px] font-bold tracking-wider text-teal-300">WHICH PRODUCTS?</p>
      <div className="flex gap-2">
        <button type="button" className={seg(all)} onClick={() => onChange({ all: true, ids, show })}>ALL PRODUCTS</button>
        <button type="button" className={seg(!all)} onClick={() => onChange({ all: false, ids, show })}>CHOOSE PRODUCTS</button>
      </div>
      {!all && (
        <div className="border border-white/15">
          <input className="w-full border-b border-white/10 bg-black/30 px-2 py-2 text-[12.5px] text-white outline-none" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search a product…" />
          <div className="max-h-48 overflow-y-auto">
            {list.map((p) => {
              const on = ids.includes(p.id);
              return (
                <label key={p.id} className="flex cursor-pointer items-center gap-2 border-b border-white/[0.06] px-2 py-1.5 text-[13px] text-slate-100">
                  <input type="checkbox" checked={on} onChange={() => onChange({ all, ids: on ? ids.filter((x) => x !== p.id) : [...ids, p.id], show })} />
                  {p.name}
                </label>
              );
            })}
            {!list.length && <p className="px-2 py-2 text-[12px] text-slate-400">No products.</p>}
          </div>
          <p className="px-2 py-1 text-[10.5px] text-slate-400">{ids.length} chosen</p>
        </div>
      )}
      <label className="flex cursor-pointer items-center justify-between gap-2 text-[12.5px] text-slate-200">
        Show the code on {all ? 'all products' : 'these products'} (product page, cards, checkout, My Coupons)
        <input type="checkbox" checked={show} onChange={() => onChange({ all, ids, show: !show })} />
      </label>
    </div>
  );
};
