/**
 * Dec 23 2026 (owner MD YOUSUF KHAN OK, mockup rose-team-upgrade-125 · job 5 — checking/reports = NAIRA's lane):
 * NAIRA · CHECK BEFORE CHANGE. In 02 PRODUCTS › edit a product, when the owner types a NEW regular price, NAIRA shows
 * (before he saves): purchase price, profit per piece old → new, pieces sold in the last 30 days, and how many pieces
 * a month the new price needs to keep the same profit — plus her advice. One button turns the change into an offer
 * (keeps the old price as "Old price", so it shows in OFFERS). The owner decides; nothing is saved by NAIRA.
 * No AI is used (no key cost); numbers come only from the shop's own orders. Same in demo, customers' admin and ROSE
 * (one StorePanel). Own file; StorePanel only places it under PRICE AND STOCK.
 */
import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

const bn = (n: number) => Math.round(n).toLocaleString('en-IN').replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
const tk = (n: number) => `৳${bn(n)}`;

const soldCache: Record<string, Promise<number> | undefined> = {};
function sold30(store: string, name: string): Promise<number> {
  const key = store + '|' + name;
  return (soldCache[key] ||= (async () => {
    const since = new Date(Date.now() - 30 * 864e5).toISOString();
    const { data } = await supabase.from('store_orders').select('items,status').eq('store_id', store).gte('created_at', since).limit(2000);
    let q = 0;
    const want = name.trim().toLowerCase();
    for (const o of ((data as Array<{ items: Array<{ name: string; q: number }>; status: string }>) || [])) {
      if (o.status === 'cancelled' || o.status === 'returned') continue;
      for (const it of o.items || []) if (String(it.name || '').trim().toLowerCase() === want) q += Number(it.q) || 0;
    }
    setTimeout(() => { delete soldCache[key]; }, 60000);
    return q;
  })().catch(() => 0));
}

export const NairaPriceCheck: React.FC<{
  storeId: string; id?: string; name?: string; oldPrice?: number; newPrice: number; cost: number; hasOld: boolean;
  onOffer: (oldPrice: number) => void;
}> = ({ storeId, id, name, oldPrice, newPrice, cost, hasOld, onOffer }) => {
  const [sold, setSold] = useState<number | null>(null);
  const show = Boolean(id && name && oldPrice && oldPrice > 0 && newPrice > 0 && Math.round(newPrice) !== Math.round(oldPrice));
  useEffect(() => {
    if (!show) return;
    let live = true;
    void sold30(storeId, String(name)).then((n) => { if (live) setSold(n); });
    return () => { live = false; };
  }, [show, storeId, name]);
  if (!show || !oldPrice) return null;

  const down = newPrice < oldPrice;
  const pct = Math.round((Math.abs(oldPrice - newPrice) / oldPrice) * 100);
  const known = cost > 0;
  const pOld = oldPrice - cost;
  const pNew = newPrice - cost;
  const need = known && pNew > 0 && sold ? Math.ceil((pOld * sold) / pNew) : 0;

  let advice = '';
  if (known && pNew <= 0) advice = `এই দামে প্রতি পিসে ${tk(Math.abs(pNew))} লোকসান হবে। কেনা দামের নিচে বিক্রি না করাই ভালো।`;
  else if (down && pct >= 15 && hasOld) advice = 'বড় ছাড়। লাভ কতটা কমছে উপরে দেখুন; কয়েক দিন বিক্রি দেখে ঠিক করুন, না বাড়লে আগের দামে ফিরুন।';
  else if (down && pct >= 15) advice = `দাম পুরো কমানোর বদলে ${tk(oldPrice)} কে "Old price" রেখে কয়েক দিনের অফার দিন। বিক্রি বাড়লে বোঝা যাবে, না বাড়লে আগের দামে ফেরা সহজ।`;
  else if (down) advice = 'ছোট ছাড়। লাভ কিছুটা কমবে, বিক্রি বাড়ে কিনা ১–২ সপ্তাহ দেখুন।';
  else advice = 'দাম বাড়ালে প্রতি পিসে লাভ বাড়ে, তবে বিক্রি কমতে পারে। ১–২ সপ্তাহ বিক্রি দেখে ঠিক করুন।';
  if (!known) advice += ' সঠিক হিসাবের জন্য নিচে Purchase price বসান।';

  const row = 'flex items-center justify-between border-b border-white/[0.06] py-1.5 text-[12.5px] last:border-0';
  return (
    <div className="adm-naira-check border border-violet-400/40 bg-violet-500/[0.06] p-3" role="note">
      <p className="text-[10.5px] font-extrabold tracking-wider text-violet-300">NAIRA · CHECK BEFORE CHANGE</p>
      <p className="mt-0.5 text-[14px] font-bold text-white">দাম {tk(oldPrice)} → {tk(newPrice)} করলে</p>
      <div className="mt-2">
        {known && <div className={row}><span className="text-slate-400">কেনা দাম</span><b className="text-white">{tk(cost)}</b></div>}
        {known && <div className={row}><span className="text-slate-400">প্রতি পিসে লাভ</span><b className={pNew < pOld ? 'text-rose-400' : 'text-emerald-400'}>{tk(pOld)} → {pNew < 0 ? '−' : ''}{tk(Math.abs(pNew))}</b></div>}
        <div className={row}><span className="text-slate-400">গত ৩০ দিনে বিক্রি</span><b className="text-white">{sold === null ? '…' : `${bn(sold)} পিস`}</b></div>
        {need > 0 && down && <div className={row}><span className="text-slate-400">একই লাভে লাগবে</span><b className="text-emerald-400">{bn(need)} পিস/মাস</b></div>}
      </div>
      <p className="mt-2 border-l-2 border-violet-400 pl-2 text-[12.5px] leading-relaxed text-slate-200">নাইরার মত: {advice}</p>
      {down && !hasOld && (!known || pNew > 0) && (
        <button type="button" onClick={() => onOffer(oldPrice)} className="mt-2 w-full border border-violet-400/60 px-3 py-2 text-[12px] font-bold text-violet-200 hover:bg-violet-500/10">
          অফার বানাও · {tk(oldPrice)} কে Old price রাখো
        </button>
      )}
    </div>
  );
};
