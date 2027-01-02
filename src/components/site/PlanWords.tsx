/**
 * 🔒 Dec 29 2026 18:31 (owner MD YOUSUF KHAN: "১টা দোকান, ৩টা দোকান মানে কি … এক মাসের প্ল্যান নিলে এত, ১২ মাস একসাথে নিলে এত, এত টাকা ডিসকাউন্ট"):
 * the prices on /start in plain words. Every length = what is paid, what is saved, what a month comes to. One website first; three websites
 * only when asked for. Own file; prices are the live ones, the 1-YEAR OFFER only while it runs.
 */
import React, { useState } from 'react';
import { DOMAIN_TK, lastDay, useYearOffer } from '../../utils/yearOffer';
import { bnNum, perMonth } from './WebPriceTable';
import { ThreeFirst } from './ThreeFirst'; // 🔒 Jan 2 2027

export const PlanWords: React.FC<{ live: Record<string, number> }> = ({ live }) => {
  const offer = useYearOffer();
  const [three, setThree] = useState(false);
  const plan = three ? 'business' : 'starter', one = perMonth(live, plan, 1).total, year = perMonth(live, plan, 12);
  if (!(one > 0)) return null;
  const mid = [6, 9].map((m) => ({ m, ...perMonth(live, plan, m) })).filter((r) => r.total > 0 && r.total < year.total); // a longer plan that costs less makes a shorter one senseless
  const row = (name: string, sub: React.ReactNode, price: number) => (
    <div key={name} className="flex items-center justify-between gap-3 border-t border-[#f0d3df] px-3 py-2.5">
      <span className="min-w-0"><b className="block text-[16px] text-[#3b0a24]">{name}</b><span className="block text-[13.5px] leading-snug text-[#6b5160]">{sub}</span></span>
      <b className="shrink-0 text-[18px] text-[#6d0f3f]">{bnNum(price)} টাকা</b>
    </div>
  );
  return (
    <div data-testid="plan-words">
      <p className="mt-3.5 text-[16.5px] font-bold text-[#6d0f3f]">৭ দিন পর ভালো লাগলে কত টাকা?</p>
      <p className="mb-2 text-[14px] leading-snug text-[#6b5160]">{three ? 'আপনার আলাদা ৩টা ওয়েবসাইটের একসাথে দাম।' : 'আপনার একটা ওয়েবসাইটের দাম।'} যেটা সুবিধা, শুধু সেটা নেবেন।</p>
      <ThreeFirst one={one} three={perMonth(live, plan, 3).total} className="mb-2" />
      <div className="border-2 border-[#c21f66] bg-white">
        <div className="flex items-center justify-between gap-2 bg-[#c21f66] px-3 py-1.5 text-white"><b className="text-[15px]">মাসে সবচেয়ে কম খরচ</b>{year.save > 0 && <b className="shrink-0 text-[15px]">{bnNum(year.save)} টাকা ছাড়</b>}</div>
        <div className="px-3 py-2.5">
          <div className="flex items-center justify-between gap-3"><b className="text-[17px] text-[#3b0a24]">১২ মাস একসাথে</b><b className="shrink-0 text-[25px] leading-none text-[#0f7a43]">{bnNum(year.total)} টাকা</b></div>
          <ul className="mt-2 space-y-1 text-[14.5px] leading-snug text-[#3b0a24]">
            <li>মাসে মাসে দিলে ১২ মাসে লাগত <s className="text-[#6b5160]">{bnNum(one * 12)} টাকা</s></li>
            <li>একসাথে নিলে <b>{bnNum(year.save)} টাকা কম</b>, মাসে পড়ে মাত্র <b>{bnNum(year.month)} টাকা</b></li>
            {offer && <li>নিজের নামে .com ঠিকানা ({bnNum(DOMAIN_TK)} টাকা) <b>১ বছর ফ্রি</b></li>}
          </ul>
          {offer && <p className="mt-2 text-[14px] font-bold text-[#c8102e]">{offer.held ? 'আপনার জন্য এই দামটা ধরা আছে' : 'এই দাম'} {lastDay(offer.ends_at)} পর্যন্ত (আর {bnNum(offer.days)} দিন)</p>}
          {offer?.plans[plan] && <p className="mt-0.5 text-[13px] text-[#6b5160]">পরের বছর থেকে ১ বছরের দাম {bnNum(offer.plans[plan].was)} টাকা।</p>}
        </div>
      </div>
      <div className="mt-2 border-x border-b border-[#f0d3df]">
        {mid.map((r) => row(`${bnNum(r.m)} মাস একসাথে`, <><b className="text-[#0f7a43]">{bnNum(r.save)} টাকা ছাড়</b>, মাসে পড়ে {bnNum(r.month)} টাকা</>, r.total))}
        {!three && live.lifetime > 0 && row('সারা জীবনের জন্য', 'একবারই দেবেন। দ্বিতীয় বছর থেকে শুধু ডোমেইন-হোস্টিং বছরে ৮,০০০ টাকা', live.lifetime)}
        {row('১ মাস', 'প্রতি মাসে মাসে দেবেন, কোনো ছাড় নেই', one)}
      </div>
      <button type="button" onClick={() => setThree(!three)} data-testid="plan-three" className="mt-2.5 block w-full border-[1.5px] border-[#f3b8cf] px-3 py-2.5 text-left text-[14.5px] font-bold text-[#c21f66]">{three ? '‹ একটা ওয়েবসাইটের দাম দেখুন' : 'আলাদা আলাদা ৩টা ওয়েবসাইট লাগবে? দাম দেখুন ›'}</button>
    </div>
  );
};
