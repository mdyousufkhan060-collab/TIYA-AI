/**
 * LOCKED (owner MD YOUSUF KHAN, Nov 30 2026 · Lifetime-gift-mockup): the Lifetime website comes with
 * ROSE PREMIUM · YEARLY free (BUSINESS features). Shows the sum: website price − Premium price = real site price.
 * Price and months come from Admin 5.1 / 5.4 (app_yearly_info), so changing them there changes every place:
 * /start, the store admin (BuyPlan) and the Store panel inside ROSE. The gift itself is given by the DB trigger
 * when a lifetime website is paid. Own file, so nothing else changes it.
 */
import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

export type Gift = { months: number; price: number } | null;
let cache: Gift | undefined;

export function useLifetimeGift(): Gift {
  const [g, setG] = useState<Gift>(cache ?? null);
  useEffect(() => {
    if (cache !== undefined) return;
    void supabase.rpc('app_yearly_info').then(({ data }) => {
      const d = (data || {}) as { lifetime_gift_months?: number; price?: number | string };
      const m = Number(d.lifetime_gift_months || 0);
      cache = m > 0 ? { months: m, price: Math.round((Number(d.price) || 0) * (m / 12)) } : null;
      setG(cache);
    });
  }, []);
  return g;
}

const tk = (n: number) => `${n.toLocaleString('en-US')} Tk`;
const bn = (n: number) => String(n).replace(/\d/g, (c) => '০১২৩৪৫৬৭৮৯'[+c]);
const span = (m: number) => (m % 12 === 0 ? `${bn(m / 12)} বছর` : `${bn(m)} মাস`);

/** the green gift box with the sum. theme 'pink' = /start, 'dark' = store admin / ROSE */
export const LifetimeGift: React.FC<{ lifePrice: number; theme?: 'pink' | 'dark' }> = ({ lifePrice, theme = 'pink' }) => {
  const g = useLifetimeGift();
  if (!g || !lifePrice) return null;
  const real = Math.max(0, lifePrice - g.price);
  const dark = theme === 'dark';
  const box = dark ? 'border-2 border-emerald-500 bg-emerald-500/10 text-slate-100' : 'border-[2.5px] border-[#16a34a] bg-[#f0fdf4] text-[#3b0a24]';
  const line = dark ? 'border-emerald-500/30' : 'border-[#bbf7d0]';
  const head = dark ? 'text-emerald-300' : 'text-[#166534]';
  const total = dark ? 'text-white' : 'text-[#6d0f3f]';
  return (
    <div className={`${box} p-3`} data-testid="lifetime-gift">
      <p className={`flex items-center gap-2 text-[14.5px] font-extrabold ${head}`}>🎁 সাথে ফ্রি উপহার <span className="bg-[#16a34a] px-1.5 py-0.5 text-[10.5px] font-extrabold tracking-wide text-white">FREE GIFT</span></p>
      <p className="mb-1.5 mt-1 text-[12.5px]"><b>ROSE PREMIUM · YEARLY — {span(g.months)} ফ্রি</b> (BUSINESS সুবিধা সহ)</p>
      <div className={`flex justify-between border-b border-dashed ${line} py-1 text-[13px]`}><span>Lifetime website</span><span>{tk(lifePrice)}</span></div>
      <div className={`flex justify-between border-b border-dashed ${line} py-1 text-[13px]`}><span>ROSE PREMIUM {span(g.months)} (দাম {tk(g.price)})</span><b className="text-[#16a34a]">ফ্রি</b></div>
      <div className={`flex justify-between pt-1.5 text-[15.5px] font-extrabold ${total}`}><span>ওয়েবসাইটের আসল দাম পড়ল</span><span>{tk(real)}</span></div>
      <p className={`mt-1 text-[11.5px] ${head}`}>আপনি বাঁচালেন {tk(g.price)} · টাকা পরিশোধ হলেই Premium নিজে থেকে চালু হবে</p>
    </div>
  );
};
