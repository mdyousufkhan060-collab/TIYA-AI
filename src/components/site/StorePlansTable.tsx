/**
 * LOCKED (owner MD YOUSUF KHAN asked, Dec 3 2026 5:54 PM): the website plans & prices, open for everyone to see.
 * One button "PLANS & PRICES"; tapping it opens the table right under it: 15-day free trial, every plan for
 * 1 · 3 · 6 · 9 · 12 months, and the one-time LIFETIME website. Prices are the live ones (admin can change them).
 * Own file; used in the myrosebd.com footer (SiteFooter) and on /start before sign-in.
 */
import React, { useState } from 'react';
import { WebPriceTable } from './WebPriceTable';
import { useLiveStorePrices } from '../../utils/liveStorePrices';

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
          {/* 🔒 Dec 25 2026 09:28 (owner OK): website only, price per month + money saved (WebPriceTable.tsx) */}
          <WebPriceTable live={live} dark={dark} />
          <p className={`text-[12px] leading-relaxed ${c.note}`}>দোকান খোলার সময় প্ল্যান বাছতে পারবেন, অথবা ফ্রি ট্রায়াল শেষে।</p>
          <a href="/start" className={`block text-center text-[13px] font-extrabold underline ${c.head}`}>Start a shop ›</a>
        </div>
      )}
    </div>
  );
};
