/**
 * 🔒 Dec 31 2026 22:46 (owner MD YOUSUF KHAN, marked the place on his picture): the website's prices under all the phones on /start. Own file.
 * Prices are the live ones; the 1-YEAR OFFER shows only while it runs and the normal price comes back by itself (utils/yearOffer.ts).
 */
import React, { useState } from 'react';
import { useLiveStorePrices } from '../../utils/liveStorePrices';
import { DOMAIN_TK, lastDay, useYearOffer } from '../../utils/yearOffer';
import { bnNum, perMonth } from './WebPriceTable';
import { ThreeFirst } from './ThreeFirst'; // 🔒 Jan 2 2027

export const StartPrices: React.FC = () => {
  const live = useLiveStorePrices(), offer = useYearOffer();
  const [three, setThree] = useState(false);
  const plan = three ? 'business' : 'starter', one = perMonth(live, plan, 1).total, year = perMonth(live, plan, 12);
  if (!(one > 0) || !(year.total > 0)) return null;
  const mid = [6, 9].map((m) => ({ m, ...perMonth(live, plan, m) })).filter((r) => r.total > 0 && r.total < year.total);
  // 🔒 Dec 31 2026 23:21 (owner): the old price struck through FIRST, then what he pays, under it only the per cent (never "৩০০ টাকা ছাড়")
  const pct = (m: number, total: number) => Math.round((1 - total / (one * m)) * 100);
  const tile = (name: string, price: number, sub: React.ReactNode, wide = false, was = 0) => (
    <div key={name} className={`flex flex-col border-[1.5px] border-[#f3b8cf] bg-white px-3 py-3 ${wide ? 'col-span-full' : ''}`}>
      <b className="text-[15px] text-[#3b0a24]">{name}</b>
      <span className="mt-0.5 flex flex-wrap items-baseline gap-x-2">{was > price && <s className="text-[16px] text-[#6b5160]">{bnNum(was)}</s>}<b className="text-[22px] leading-tight text-[#6d0f3f]">{bnNum(price)} <span className="text-[14px]">টাকা</span></b></span>
      <span className="mt-1 text-[13px] leading-snug text-[#6b5160]">{sub}</span>
    </div>
  );
  return (
    <section data-testid="start-prices" id="start-prices" className="mx-auto mt-10 max-w-[1000px]">
      <h2 className="text-center text-[clamp(22px,2.6vw,32px)] font-extrabold leading-tight text-[#6d0f3f]">ওয়েবসাইটের দাম</h2>
      <p className="mb-4 mt-1 text-center text-[14.5px] text-[#6b5160]">আগে ফ্রি চালান। ভালো লাগলে তারপর টাকা দেবেন।</p>
      <div className="mb-3 flex items-center justify-between gap-3 bg-[#0f7a43] px-4 py-3 text-white">
        <span><b className="block text-[19px] leading-tight">৭ দিন সম্পূর্ণ ফ্রি</b><span className="text-[14px]">এখন কোনো টাকা লাগবে না</span></span>
        <b className="shrink-0 text-[30px] leading-none">০ <span className="text-[15px]">টাকা</span></b>
      </div>
      <p className="mb-2 mt-5 text-[15.5px] font-bold text-[#6d0f3f]">৭ দিন পর, {three ? 'আলাদা ৩টা ওয়েবসাইটের দাম' : 'একটা ওয়েবসাইটের দাম'}</p>
      <ThreeFirst one={one} three={perMonth(live, plan, 3).total} />
      <div className="grid gap-2.5 lg:grid-cols-2">
        <div className="border-2 border-[#c21f66] bg-white">
          <div className="flex items-center justify-between gap-2 bg-[#c21f66] px-4 py-2 text-white"><b className="text-[15px]">মাসে সবচেয়ে কম খরচ</b>{year.save > 0 && <b className="shrink-0 text-[17px]">{bnNum(pct(12, year.total))}% ডিসকাউন্ট</b>}</div>
          <div className="px-4 py-3.5 text-[#3b0a24]">
            <b className="text-[16.5px]">১২ মাস একসাথে</b>
            <p className="mt-1 flex flex-wrap items-baseline gap-x-3">{year.save > 0 && <s className="text-[22px] text-[#6b5160]">{bnNum(one * 12)}</s>}<b className="text-[36px] leading-none text-[#c21f66]">{bnNum(year.total)} <span className="text-[17px]">টাকা</span></b></p>
            <p className="mt-2 text-[15px]">মাসে পড়ে মাত্র <b>{bnNum(year.month)} টাকা</b></p>
            {/* 🔒 Jan 1 2027 01:49 (owner): both benefits written inside the one year */}
            <div data-testid="start-year-gift" className="mt-2.5 bg-[#e8f6ee] px-3 py-2.5 text-[15px] leading-snug text-[#0b5c31]">
              {year.save > 0 && <p><b>১. ওয়েবসাইটে {bnNum(pct(12, year.total))}% ডিসকাউন্ট</b></p>}
              <p className={year.save > 0 ? 'mt-1' : ''}><b>{year.save > 0 ? '২. ' : ''}আপনার নিজের নামে একটা ডোমেইন ১ বছর ফ্রি</b> <span className="whitespace-nowrap">(<s>{bnNum(DOMAIN_TK)} টাকা</s>)</span></p>
            </div>
            {offer && <p data-testid="start-offer-end" className="mt-2.5 border-t border-[#f3b8cf] pt-2 text-[14px] font-bold text-[#b00d28]">{offer.held ? 'আপনার জন্য এই দামটা ধরা আছে' : 'এই ছাড়'} {lastDay(offer.ends_at)} পর্যন্ত, আর {bnNum(offer.days)} দিন</p>}
            {offer?.plans[plan] && <p className="mt-0.5 text-[13px] text-[#6b5160]">পরের বছর থেকে ১ বছরের দাম {bnNum(offer.plans[plan].was)} টাকা।</p>}
          </div>
        </div>
        <div className="grid grid-cols-2 content-start gap-2.5">
          {mid.map((r) => tile(`${bnNum(r.m)} মাস একসাথে`, r.total, <><b className="text-[14.5px] text-[#0f7a43]">{bnNum(pct(r.m, r.total))}% ডিসকাউন্ট</b><br />মাসে পড়ে {bnNum(r.month)} টাকা</>, mid.length === 1, one * r.m))}
          {!three && live.lifetime > 0 && tile('সারা জীবনের জন্য', live.lifetime, 'একবারই দেবেন। দ্বিতীয় বছর থেকে শুধু ডোমেইন-হোস্টিং বছরে ৮,০০০ টাকা'.replace(/[0-9]/g, (d) => '০১২৩৪৫৬৭৮৯'[+d]), true)}
          {tile('১ মাস', one, 'মাসে মাসে দেবেন, কোনো ছাড় নেই', true)}
        </div>
      </div>
      <button type="button" onClick={() => setThree(!three)} data-testid="start-three" className="mt-3 block w-full border-[1.5px] border-[#f3b8cf] bg-white px-3 py-3 text-center text-[14.5px] font-bold text-[#c21f66]">{three ? '‹ একটা ওয়েবসাইটের দাম দেখুন' : 'আলাদা ৩টা ওয়েবসাইট লাগবে? দাম দেখুন ›'}</button>
    </section>
  );
};
