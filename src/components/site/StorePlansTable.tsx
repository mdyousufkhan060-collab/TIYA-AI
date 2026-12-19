/**
 * LOCKED (owner MD YOUSUF KHAN asked, Dec 3 2026 5:54 PM): the website plans & prices, open for everyone to see.
 * One button "PLANS & PRICES"; tapping it opens the table right under it: 15-day free trial, every plan for
 * 1 · 3 · 6 · 9 · 12 months, and the one-time LIFETIME website. Prices are the live ones (admin can change them).
 * Own file; used in the myrosebd.com footer (SiteFooter) and on /start before sign-in.
 */
import React, { useState } from 'react';
import { SELL_PLANS, STORE_DURATIONS, STORE_PLANS, tk } from '../../utils/storePlans';
import { livePrice, useLiveStorePrices } from '../../utils/liveStorePrices';

export const StorePlansTable: React.FC<{ dark?: boolean; startOpen?: boolean }> = ({ dark, startOpen }) => {
  const [open, setOpen] = useState(Boolean(startOpen));
  const live = useLiveStorePrices();
  const c = dark
    ? { btn: 'border-pink-400/60 bg-[#1d1840] text-pink-200', box: 'border-white/10 bg-[#1d1840] text-violet-100', head: 'text-pink-300', cell: 'border-white/10', off: 'text-pink-300', note: 'text-violet-200/80' }
    : { btn: 'border-[#6d0f3f] bg-white text-[#6d0f3f]', box: 'border-[#f3b8cf] bg-white text-[#3b0a24]', head: 'text-[#6d0f3f]', cell: 'border-[#f3d3e0]', off: 'text-[#e5337f]', note: 'text-[#6b5160]' };
  return (
    <div className="w-full" data-testid="store-plans">
      <button type="button" onClick={() => setOpen((o) => !o)} className={`flex h-[48px] w-full items-center justify-center gap-2 border-2 text-[14.5px] font-extrabold tracking-wide ${c.btn}`}>
        📋 PLANS & PRICES · প্ল্যান ও দাম {open ? '▴' : '▾'}
      </button>
      {open && (
        <div className={`mt-2 space-y-2 border-[1.5px] p-3 text-[13px] ${c.box}`}>
          <p className="font-extrabold"><span className={c.head}>১৫ দিন সম্পূর্ণ ফ্রি</span> · প্রথমে কোনো টাকা লাগে না</p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[300px] text-left">
              <thead>
                <tr className={`border-b ${c.cell}`}>
                  <th className="py-1.5 pr-2">Months</th>
                  {SELL_PLANS.map((p) => <th key={p} className={`py-1.5 pr-2 ${c.head}`}>{STORE_PLANS[p].label}</th>)}
                </tr>
              </thead>
              <tbody>
                {STORE_DURATIONS.map((x) => (
                  <tr key={x.months} className={`border-b ${c.cell}`}>
                    <td className="py-1.5 pr-2 font-bold">{x.months} মাস {x.off ? <span className={`text-[11px] ${c.off}`}>-{x.off}%</span> : null}</td>
                    {SELL_PLANS.map((p) => <td key={p} className="py-1.5 pr-2 font-semibold">{tk(livePrice(live, p, x.months))}</td>)}
                  </tr>
                ))}
                <tr>
                  <td className="py-1.5 pr-2 font-bold">আজীবন</td>
                  <td colSpan={SELL_PLANS.length} className={`py-1.5 pr-2 font-extrabold ${c.head}`}>LIFETIME website · {tk(live.lifetime)} একবার · ROSE ১ বছর সহ {tk(live.lifetime + 5000)}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className={`text-[12px] leading-relaxed ${c.note}`}>১২ মাসের প্ল্যানে নিজের ডোমেইন ১ বছর ফ্রি। দোকান খোলার সময় প্ল্যান বাছতে পারবেন, অথবা ফ্রি ট্রায়াল শেষে।</p>
          <a href="/start" className={`block text-center text-[13px] font-extrabold underline ${c.head}`}>Start a shop ›</a>
        </div>
      )}
    </div>
  );
};
