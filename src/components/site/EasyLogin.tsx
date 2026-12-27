/**
 * 🔒 Dec 25 2026 (owner OK, mockup easy-start-phone step 2): the login card of /start — own file.
 * Chosen design · Continue with Google (or "start with this Gmail" when signed in) · 15 days free · the website's prices.
 * No form: the shop opens right after the login. Replaces the Nov 30 login card and the company-details form.
 */
import React, { useState } from 'react';
import type { Demo } from '../workspace/StorePanel';
import { useLiveStorePrices } from '../../utils/liveStorePrices';
import { bnNum, perMonth, WebPriceTable } from './WebPriceTable';
import { YearOfferLine } from './YearOfferCard';
import { maskEmail, switchGmail } from './GoogleAccount';

type P = {
  d?: Demo; pic?: string; demoKey: string; email: string | null; busy: boolean; msg: string; promo: string;
  onPromo: (v: string) => void; onChange: () => void; onGo: () => void; plan?: React.ReactNode;
};
export const EasyLogin: React.FC<P> = ({ d, pic, demoKey, email, busy, msg, promo, onPromo, onChange, onGo, plan }) => {
  const live = useLiveStorePrices();
  const [all, setAll] = useState(false);
  const [code, setCode] = useState(Boolean(promo));
  const row = (name: string, sub: string, price: string) => (
    <div className="flex items-center justify-between gap-3 border-t border-[#f0d3df] py-2">
      <span><b className="block text-[15px] text-[#3b0a24]">{name}</b><span className="block text-[13px] leading-snug text-[#6b5160]">{sub}</span></span>
      <b className="shrink-0 text-[16.5px] text-[#6d0f3f]">{price}</b>
    </div>
  );
  return (
    <div className="border-[1.5px] border-[#f3b8cf] bg-white p-4 text-[#3b0a24]" data-testid="easy-login">
      <div className="flex items-center gap-3">
        {d && pic ? <img src={pic} alt="" className="h-[52px] w-[76px] shrink-0 object-cover" /> : null}
        <div className="min-w-0 flex-1">
          {d ? <><p className="truncate text-[18px] font-extrabold leading-tight">{d.name}</p><p className="truncate text-[13.5px] text-[#6b5160]">{d.type}</p></> : <p className="text-[15px] font-bold">আগে একটা ডিজাইনে চাপ দিন</p>}
        </div>
        {d && <button type="button" onClick={onChange} className="shrink-0 px-1 py-2 text-[14.5px] font-bold text-[#c21f66]">বদলান</button>}
      </div>
      <button type="button" disabled={busy || !d} onClick={onGo} data-testid="start-google" className={`mt-3.5 flex min-h-[58px] w-full items-center justify-center gap-3 border-[1.5px] px-3 py-2 text-[16.5px] font-bold disabled:opacity-60 ${email ? 'border-[#c21f66] bg-[#c21f66] text-white' : 'border-[#c9c9d1] bg-white text-[#1f1f1f]'}`}>
        {busy ? <span role="status">আপনার দোকান তৈরি হচ্ছে…</span> : email ? <span>দোকান তৈরি করুন</span> : <><img src="/brand/google.svg" alt="" className="h-6 w-6" /> Continue with Google</>}
      </button>
      {email && !busy && (
        <p className="mt-2 text-[13.5px] text-[#6b5160]">{maskEmail(email)} দিয়ে লগইন করা আছেন। <button type="button" onClick={() => void switchGmail(`/start${demoKey ? `?d=${encodeURIComponent(demoKey)}` : ''}`)} className="font-bold text-[#c21f66]">অন্য Gmail</button></p>
      )}
      {msg && <p role="alert" className="mt-2.5 border-l-4 border-[#e5337f] bg-[#fde3ed] px-3 py-2 text-[14px] font-semibold text-[#8a1450]">{msg}</p>}
      <p className="mt-2 text-[14px] text-[#5b5b66]">চাপ দিলেই আপনার দোকান তৈরি। কোনো ফর্ম পূরণ করতে হবে না।</p>
      {plan}
      <div className="mt-3 bg-[#0f7a43] px-3.5 py-2.5 text-white"><b className="block text-[20px] leading-tight">১৫ দিন সম্পূর্ণ ফ্রি</b><span className="text-[14.5px]">এখন কোনো টাকা লাগবে না</span></div>
      <p className="mb-1 mt-3 text-[15px] font-bold text-[#6d0f3f]">১৫ দিন পর ভালো লাগলে</p>
      {!all && <YearOfferLine />}{/* 🔒 Dec 27 2026: 1-YEAR OFFER */}
      {all ? <WebPriceTable live={live} inStart /> : (
        <>
          {row('১টা দোকান', `১২ মাস একসাথে নিলে মাসে ${bnNum(perMonth(live, 'starter', 12).month)} টাকা`, `মাসে ${bnNum(live['starter:1'] || live.starter)} টাকা`)}
          {row('৩টা দোকান', `১২ মাস একসাথে নিলে মাসে ${bnNum(perMonth(live, 'business', 12).month)} টাকা`, `মাসে ${bnNum(live['business:1'] || live.business)} টাকা`)}
          {row('লাইফটাইম', 'একবারই। দ্বিতীয় বছর থেকে ডোমেইন-হোস্টিং বছরে ৮,০০০ টাকা', `${bnNum(live.lifetime)} টাকা`)}
          <button type="button" onClick={() => setAll(true)} className="w-full border-t border-[#f0d3df] pt-2 text-left text-[14.5px] font-bold text-[#c21f66]" data-testid="easy-all-prices">সব মাসের দাম আর ছাড় দেখুন</button>
        </>
      )}
      {code
        ? <input value={promo} onChange={(e) => onPromo(e.target.value)} placeholder="প্রোমো কোড" autoCapitalize="characters" aria-label="প্রোমো কোড" className="mt-2.5 block w-full border-[1.5px] border-[#f3b8cf] px-3 py-2 text-[14.5px] focus:border-[#e5337f] focus:outline-none" />
        : <button type="button" onClick={() => setCode(true)} className="mt-2 block text-[14px] font-semibold text-[#6b5160] underline">প্রোমো কোড আছে?</button>}
      <p className="mt-3 text-[13px] text-[#6b5160]">পাসওয়ার্ড আমরা দেখি না, লগইন করায় Google নিজে। চাপ দিলে <a className="underline" href="/terms.html">শর্ত</a> মেনে নিচ্ছেন।</p>
      {d && <a href={`/demos/store.html?s=${demoKey}`} target="_blank" rel="noreferrer" className="mt-1.5 inline-block text-[14px] font-semibold text-[#c21f66] underline">আগে {d.name} ডেমোটা দেখুন</a>}
    </div>
  );
};
