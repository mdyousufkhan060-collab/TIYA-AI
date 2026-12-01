import React, { useState } from 'react';
import { PLAN_CONDITIONS } from '../../utils/planConditions';
import { STORE_PLANS } from '../../utils/storePlans';

/**
 * POLICIES · নীতিমালা (owner, Dec 1 2026 11:02 AM) — own file. LOCKED.
 * Inside the shop admin's ☰ › Support: read like a book, page by page (‹ PREV · NEXT ›).
 * Plan facts come from storePlans.ts and planConditions.ts, so the book never says something different from the plans.
 */
const p = STORE_PLANS;
const PAGES: Array<{ t: string; b: string[] }> = [
  { t: 'স্বাগতম · MYROSEBD.COM', b: [
    'MYROSEBD.COM বাংলাদেশের দোকান ও ব্যবসার জন্য রেডি অনলাইন ওয়েবসাইট দেয়, সাথে ROSE — বাংলায় কথা বলা AI সহকারী।',
    'এই বইয়ে আছে: ওয়েবসাইটের সাথে কী পাবেন, প্ল্যান, শর্ত, সাপোর্ট কীভাবে পাবেন, ডোমেইন ও হোস্টিং, আর গোপনীয়তা।',
    'পাতা উল্টাতে নিচের NEXT › চাপুন।',
  ] },
  { t: 'ওয়েবসাইটের সাথে যা পাবেন', b: [
    'নিজের ঠিকানা: আপনার-দোকান.myrosebd.com, চাইলে নিজের .com ডোমেইন।',
    'অ্যাডমিন: অর্ডার, পণ্য, ক্যাটাগরি, ব্যানার ও ডিজাইন, ক্রেতা, অফার ও কুপন, রিভিউ, লাইভ চ্যাট, পেমেন্ট, ডেলিভারি ও কুরিয়ার, ইনভয়েস ও স্টিকার, পিক্সেল, SEO, স্টাফ, ডোমেইন, রিপোর্ট।',
    'ROSE AI ক্রেতার প্রশ্নের উত্তর দেয় (প্ল্যানের সীমা অনুযায়ী)।',
    'ফোনের অ্যাডমিন অ্যাপ: ROSE-এর লোগো আর আপনার দোকানের নাম দিয়ে।',
    'নিরাপত্তা: স্টাফ নিজের Gmail দিয়ে ঢোকে, শুধু নিজের অংশ দেখে।',
  ] },
  { t: 'প্ল্যান', b: [
    `${p.trial.label}: ${p.trial.products}টা পণ্য, ${p.trial.storageGb} GB — প্রতি Gmail-এ একবার।`,
    `${p.starter.label}: মাসিক ${p.starter.monthly} টাকা থেকে, ${p.starter.staff} জন স্টাফ, ${p.starter.storageGb} GB।`,
    `${p.business.label}: মাসিক ${p.business.monthly} টাকা থেকে, ${p.business.stores}টা পর্যন্ত ওয়েবসাইট, ${p.business.staff} জন স্টাফ, ${p.business.storageGb} GB, ডিজাইন বদলানো যায়।`,
    'বেশি মাসের প্ল্যানে ছাড় আছে। আজকের দাম অ্যাডমিনের PLAN & PAYMENT বারে দেখুন।',
  ] },
  { t: 'শর্তাবলি', b: PLAN_CONDITIONS },
  { t: 'সাপোর্ট কীভাবে পাবেন', b: [
    'প্রতিটা দোকানের একটা SUPPORT ID আছে (যেমন RS-123456), অ্যাডমিনের ওপরে MY DETAILS কার্ডে।',
    'সাহায্য লাগলে ফোন বা WhatsApp করে এই ID বলুন। শুধু ROSE-এর অ্যাডমিন এই ID দিয়ে আপনার দোকান খুলে ঠিক করে দিতে পারে; অন্য কারও কাছে ID কোনো কাজে আসে না।',
    'ছোট সমস্যা আর ঠিক করা বিনামূল্যে। বড় পরিবর্তন বা নতুন ডিজাইন আলাদা খরচে হয়।',
  ] },
  { t: 'ডোমেইন, হোস্টিং ও মেয়াদ শেষ হলে', b: [
    'yourshop.myrosebd.com ঠিকানা সবসময় সাথে থাকে।',
    'নিজের ডোমেইন আপনার নামেই রেজিস্টার হয়।',
    'প্ল্যান বা ফ্রি ট্রায়াল শেষ হলে দোকান থেমে থাকে, কিছু মুছে যায় না। প্ল্যান নিলে সাথে সাথে আবার চালু হয়।',
  ] },
  { t: 'গোপনীয়তা, ফেরত ও শর্ত', b: [
    'আপনার আর ক্রেতাদের তথ্য শুধু আপনার দোকানের কাজে ব্যবহার হয়।',
    'পুরো নীতিমালা: myrosebd.com/privacy.html · ফেরত ও বাতিল: myrosebd.com/refund.html · শর্ত: myrosebd.com/terms.html',
  ] },
];

export const PoliciesBook: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [i, setI] = useState(0);
  const pg = PAGES[i];
  return (
    <div className="space-y-3" data-testid="policies-book">
      <button type="button" onClick={onClose} className="px-1 text-[11px] font-bold tracking-wider text-teal-400">‹ SUPPORT</button>
      <div className="min-h-[340px] rounded-xl border border-amber-200/30 bg-[#fdf8ee] p-5 text-[#3b2a14] shadow-[inset_8px_0_14px_-10px_rgba(0,0,0,0.35)]">
        <p className="text-[11px] font-bold tracking-[0.2em] text-amber-700">POLICIES · পাতা {i + 1} / {PAGES.length}</p>
        <p className="mt-1 text-[18px] font-extrabold">{pg.t}</p>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-[13.5px] leading-relaxed">
          {pg.b.map((x) => <li key={x}>{x}</li>)}
        </ul>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <button type="button" disabled={i === 0} onClick={() => setI(i - 1)} className="h-11 rounded-xl bg-white/10 text-[13px] font-bold text-white disabled:opacity-40">‹ PREV</button>
        <button type="button" disabled={i === PAGES.length - 1} onClick={() => setI(i + 1)} className="h-11 rounded-xl bg-emerald-600 text-[13px] font-bold text-white disabled:opacity-40">NEXT ›</button>
      </div>
    </div>
  );
};
