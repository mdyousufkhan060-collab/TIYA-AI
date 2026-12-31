/**
 * 🔒 Dec 27 2026 (owner MD YOUSUF KHAN OK 15:07, mockup 1-YEAR-OFFER): the red 1-year offer card, the days-left bar and the one-line
 * strip for the pages where a plan is bought. The plain-HTML pages show the same card from public/webprice.js — change both together.
 */
import React from 'react';
import { bnDigits as bn, DOMAIN_TK, lastDay, useYearOffer, type YearOffer } from '../../utils/yearOffer';

export const DaysLeft: React.FC<{ o: YearOffer; dark?: boolean }> = ({ o, dark }) => (
  <div className={`mb-2 flex items-center justify-between gap-3 border-[1.5px] px-3 py-2 text-[14.5px] font-semibold ${dark ? 'border-[#ff6b81] text-[#ff6b81]' : 'border-[#c8102e] text-[#c8102e]'}`} data-testid="offer-days">
    <span>{o.held ? 'আপনার জন্য দামটা ধরা আছে, বাকি' : 'অফার শেষ হতে বাকি'}</span><b className="shrink-0 text-[17px]">{bn(o.days)} দিন</b>
  </div>
);

export const YearOfferCard: React.FC<{ o: YearOffer; plan: 'starter' | 'business'; dark?: boolean; start?: boolean }> = ({ o, plan, dark, start = true }) => {
  const p = o.plans[plan];
  if (!p) return null;
  const ink = dark ? 'text-white' : 'text-[#14141a]', mute = dark ? 'text-[#b4b4be]' : 'text-[#5b5b66]';
  const green = dark ? 'text-[#4ade80]' : 'text-[#0f7a43]', red = dark ? 'text-[#ff6b81]' : 'text-[#c8102e]';
  const edge = dark ? 'border-[#34343b]' : 'border-[#dcdce2]';
  const year = Math.round((1 - p.was / p.full) * 100);
  const line = (k: string, v: React.ReactNode, c: string) => <div className={`flex justify-between gap-3 py-0.5 text-[14.5px] ${c}`}><span>{k}</span><span className="shrink-0">{v}</span></div>;
  const go = () => {
    try { sessionStorage.setItem('rose_start_plan', JSON.stringify({ choice: 'trial', tier: plan, months: 12 })); } catch { /* ignore */ }
    window.location.href = '/start';
  };
  return (
    <div className={`mb-2.5 border-2 border-[#c8102e] ${dark ? 'bg-[#170c0f]' : 'bg-[#fff5f6]'}`} data-testid={`offer-${plan}`}>
      <div className="flex items-center justify-between gap-3 bg-[#c8102e] px-3 py-2 text-white"><b className="text-[16px]">১ বছরের অফার</b><b className="shrink-0 text-[20px]">{bn(o.pct)}% ছাড়</b></div>
      <div className="px-3 py-2.5">
        {/* 🔒 Dec 27 2026 15:27 (owner): the website and the domain are counted apart */}
        <b className={`block pb-0.5 text-[15.5px] ${ink}`}>ওয়েবসাইট, ১ বছর</b>
        {line('মাসে মাসে নিলে ১২ মাসে', <s className={mute}>{bn(p.full)} টাকা</s>, ink)}
        {line(`১ বছরের ছাড় (${bn(year)}%)`, <b>− {bn(p.full - p.was)} টাকা</b>, green)}
        {line(`অফারের বাড়তি ছাড় (${bn(o.pct - year)}%)`, <b>− {bn(p.was - p.now)} টাকা</b>, red)}
        {line('ওয়েবসাইটের দাম', <b>{bn(p.now)} টাকা</b>, ink)}
        <div className={`mt-2 border-t-[1.5px] pt-2 ${edge}`}>
          <b className={`block pb-0.5 text-[15.5px] ${ink}`}>আরও একটা সুবিধা: নিজের নামে ডোমেইন</b>
          {line('নিজের নামে .com, ১ বছর', <><s className={mute}>{bn(DOMAIN_TK)} টাকা</s> <b className={green}>ফ্রি</b></>, ink)}
          <span className={`block text-[13px] leading-snug ${mute}`}>আপনার পছন্দের নাম, খালি থাকলে সেটাই পাবেন।</span>
        </div>
        <div className={`mt-2 flex items-center justify-between gap-2 border-t-[1.5px] pt-2 ${edge} ${ink}`}>
          <span><b className="block text-[15.5px]">মোট দেবেন</b><span className={`block text-[13px] ${mute}`}>মাসে পড়ে {bn(p.now / 12)} টাকা</span></span>
          <span className="shrink-0"><b className="text-[29px] leading-none">{bn(p.now)}</b> <b className="text-[14.5px]">টাকা</b></span>
        </div>
        {start && <button type="button" onClick={go} data-testid="offer-start" className="mt-2.5 block w-full bg-[#c8102e] py-2.5 text-center text-[16px] font-bold text-white">এই অফারে শুরু করুন</button>}
        <p className={`mt-2 text-center text-[13px] leading-snug ${mute}`}>আগে ১৫ দিন ফ্রি চালান, পরে টাকা। পরের বছর থেকে ১ বছরের দাম {bn(p.was)} টাকা।</p>
      </div>
    </div>
  );
};

/** one line where a plan is bought (shop admin, MY PLAN, /start) */
export const YearOfferLine: React.FC<{ plan?: 'starter' | 'business'; dark?: boolean }> = ({ plan = 'starter', dark }) => {
  const o = useYearOffer(), p = o?.plans[plan];
  if (!o || !p) return null;
  return (
    <p className={`border-[1.5px] px-3 py-2 text-[13.5px] font-semibold leading-snug ${dark ? 'border-[#ff6b81] text-[#ff8fa0]' : 'border-[#c8102e] bg-[#fff5f6] text-[#b00d28]'}`} data-testid="offer-line">
      ১ বছরের অফার: ওয়েবসাইট {bn(p.full)} টাকার জায়গায় {bn(p.now)} টাকা। ডোমেইন আলাদা, দাম {bn(DOMAIN_TK)} টাকা, এখন ১ বছর ফ্রি। {lastDay(o.ends_at)} পর্যন্ত (আর {bn(o.days)} দিন)।
    </p>
  );
};
