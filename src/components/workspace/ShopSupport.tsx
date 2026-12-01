import React, { useState } from 'react';
import { PoliciesBook } from './PoliciesBook';

/**
 * SUPPORT (owner, Dec 1 2026 11:02 AM) — own file. LOCKED.
 * In the shop admin's ☰ menu only (not on the home page). MD YOUSUF KHAN and MD IMTIAZ KHAN's photo, how to reach
 * MYROSEBD.COM, and POLICIES (a book) at the bottom. YouTube / Facebook / TikTok links come later (owner).
 */
const PHONE = '01719188777';
const MAIL = 'info@myrosebd.com';

export const ShopSupport: React.FC<{ supportId?: string }> = ({ supportId }) => {
  const [book, setBook] = useState(false);
  if (book) return <PoliciesBook onClose={() => setBook(false)} />;
  const row = (icon: string, label: string, value: string, href: string) => (
    <a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer" className="flex items-center gap-3 rounded-xl border border-white/[0.08] bg-[#11151E] px-3 py-3">
      <span className="text-xl">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-[10.5px] font-bold tracking-wider text-slate-400">{label}</span>
        <span className="block truncate text-[14px] font-bold text-white">{value}</span>
      </span>
      <span className="text-slate-500">›</span>
    </a>
  );
  return (
    <div className="space-y-2" data-testid="shop-support">
      <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#11151E]">
        <img src="/team/devs-square.jpg" alt="MD YOUSUF KHAN and MD IMTIAZ KHAN" className="h-56 w-full object-cover object-top" />
        <div className="p-3">
          <p className="text-[11px] font-bold tracking-[0.2em] text-teal-300">SUPPORT · MYROSEBD.COM</p>
          <p className="text-[14px] font-extrabold text-white">MD YOUSUF KHAN · MD IMTIAZ KHAN</p>
          <p className="text-[12px] text-slate-400">যেকোনো সমস্যায় ফোন বা WhatsApp করুন।{supportId ? ` আপনার SUPPORT ID: ${supportId}` : ''}</p>
        </div>
      </div>
      {row('📞', 'CALL', PHONE, `tel:${PHONE}`)}
      {row('💬', 'WHATSAPP', PHONE, `https://wa.me/88${PHONE}`)}
      {row('✉️', 'GMAIL', MAIL, `mailto:${MAIL}`)}
      <button type="button" onClick={() => setBook(true)} data-testid="open-policies" className="flex w-full items-center gap-3 rounded-xl bg-teal-700 px-3 py-3.5 text-left text-white">
        <span className="text-2xl">📖</span>
        <span className="min-w-0 flex-1">
          <span className="block text-[14px] font-extrabold">POLICIES · নীতিমালা</span>
          <span className="block text-[11.5px] text-teal-100">বইয়ের মতো পাতা উল্টে পড়ুন: সুবিধা, প্ল্যান, শর্ত, সাপোর্ট</span>
        </span>
        <span>›</span>
      </button>
    </div>
  );
};
