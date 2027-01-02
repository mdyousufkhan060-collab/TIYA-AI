/**
 * 🔒 Dec 25 2026 09:28 (owner MD YOUSUF KHAN OK, mockup website-price-only): THE WEBSITE'S PRICES, AND ONLY THE WEBSITE'S.
 * ROSE's own plan never stands here (ROSE tells it herself). "১টা দোকান" / "৩টা দোকান", every length as a price PER MONTH with
 * the money saved; the total is shown where the plan is bought. Prices are the live ones. Own file; the plain-HTML pages
 * (/pricing, /demos) show the same table from public/webprice.js — change both together.
 */
import React, { useState } from 'react';
import { STORE_DURATIONS } from '../../utils/storePlans';
import { livePrice } from '../../utils/liveStorePrices';
import { useYearOffer } from '../../utils/yearOffer'; // 🔒 Dec 27 2026: 1-YEAR OFFER (red card on top while it runs)
import { ThreeFirst } from './ThreeFirst'; // 🔒 Jan 2 2027
import { DaysLeft, YearOfferCard } from './YearOfferCard';

export const bnNum = (n: number) => Math.round(n).toLocaleString('en-US').replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[+d]);
/** price per month and the money saved against paying month by month */
export const perMonth = (live: Record<string, number>, plan: string, m: number) => {
  const one = livePrice(live, plan, 1), t = livePrice(live, plan, m);
  return { month: Math.round(t / m), save: Math.max(0, one * m - t), total: t };
};
export const SHOPS: Array<['starter' | 'business', string]> = [['starter', 'একটা ওয়েবসাইট'], ['business', 'আলাদা ৩টা ওয়েবসাইট']];

export const WebPriceTable: React.FC<{ live: Record<string, number>; dark?: boolean; inStart?: boolean }> = ({ live, dark, inStart }) => {
  const offer = useYearOffer();
  const [plan, setPlan] = useState<'starter' | 'business'>('starter');
  const ink = dark ? 'text-white' : 'text-[#14141a]', mute = dark ? 'text-[#b4b4be]' : 'text-[#5b5b66]';
  const line = dark ? 'border-[#34343b]' : 'border-[#dcdce2]', bg = dark ? 'bg-[#121214]' : 'bg-white';
  const green = dark ? 'text-[#4ade80]' : 'text-[#0f7a43]';
  const rows = (p: 'starter' | 'business') => (
    <div className={`border-[1.5px] ${line} ${bg}`}>
      {STORE_DURATIONS.filter((x) => x.months !== 3 && !(offer && (x.months === 12 || livePrice(live, p, x.months) >= livePrice(live, p, 12)))).map((x, i) => {
        const r = perMonth(live, p, x.months);
        return (
          <div key={x.months} className={`flex items-center justify-between gap-3 px-3 py-2.5 ${i ? `border-t ${line}` : ''}`}>
            <span className="min-w-0">
              <b className={`block text-[15.5px] ${ink}`}>{bnNum(x.months)} মাস{x.months > 1 ? ' একসাথে' : ''}</b>
              {r.save > 0 ? <span className={`block text-[13px] font-semibold ${green}`}>{bnNum(r.save)} টাকা ছাড়, মাসে পড়ে {bnNum(r.month)} টাকা</span> : <span className={`block text-[13px] ${mute}`}>প্রতি মাসে মাসে দেবেন, কোনো ছাড় নেই</span>}
              {x.months === 12 && <span className={`block text-[12.5px] ${mute}`}>নিজের ডোমেইন ১ বছর ফ্রি</span>}
            </span>
            <span className={`shrink-0 text-right ${mute} text-[13px]`}><b className={`text-[18px] ${ink}`}>{bnNum(r.total)}</b> টাকা</span>
          </div>
        );
      })}
    </div>
  );
  return (
    <div data-testid="web-price-table" className="text-left">
      <p className={`mb-2 text-[15px] font-bold ${green}`}>প্রথম ৭ দিন ফ্রি</p>
      <div className={`mb-2 grid grid-cols-2 border-[1.5px] ${dark ? 'border-white' : 'border-[#14141a]'}`} role="tablist">
        {SHOPS.map(([k, t]) => (
          <button key={k} type="button" role="tab" aria-selected={plan === k} onClick={() => setPlan(k)} className={`py-2.5 text-[15px] font-bold ${plan === k ? (dark ? 'bg-white text-black' : 'bg-[#14141a] text-white') : ink}`}>{t}</button>
        ))}
      </div>
      <ThreeFirst one={livePrice(live, plan, 1)} three={livePrice(live, plan, 3)} dark={dark} />
      {offer && <><DaysLeft o={offer} dark={dark} /><YearOfferCard o={offer} plan={plan} dark={dark} start={!inStart} /></>}
      {rows(plan)}
      <p className={`mt-2 text-[13px] leading-relaxed ${mute}`}>ডান পাশে লেখা টাকাটাই মোট দেবেন। যত মাস একসাথে নেবেন, মাসে তত কম পড়ে।{plan === 'business' ? ' এই প্ল্যানে নিজে ডিজাইন বদলানো যায়।' : ''}</p>
      {live.lifetime > 0 && (
        <div className={`mt-2.5 flex items-center justify-between gap-3 border-[1.5px] px-3 py-2.5 ${line} ${bg}`}>
          <span><b className={`block text-[15.5px] ${ink}`}>সারা জীবনের জন্য</b><span className={`block text-[13px] leading-snug ${mute}`}>একবারই দেবেন। দ্বিতীয় বছর থেকে ডোমেইন-হোস্টিং বছরে ৮,০০০ টাকা</span></span>
          <b className={`shrink-0 text-[18px] ${ink}`}>{bnNum(live.lifetime)} টাকা</b>
        </div>
      )}
    </div>
  );
};
