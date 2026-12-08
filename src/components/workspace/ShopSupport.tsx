import React, { useState } from 'react';
import { PoliciesBook } from './PoliciesBook';

/**
 * SUPPORT (owner, Dec 1 2026 11:02 AM) — own file. LOCKED.
 * In the shop admin's ☰ menu only (not on the home page). MD YOUSUF KHAN and MD IMTIAZ KHAN's photo, how to reach
 * MYROSEBD.COM, GET ROSE and WEBSITE PLANS details (Dec 1 11:28 AM: inside Support, no extra menu bars), and POLICIES
 * (a book) at the bottom. YouTube / Facebook / TikTok links come later (owner).
 */
const PHONE = '01719188777';
// Dec 5 2026 (owner): MY ROSE BD's WhatsApp Business number (linked to the Facebook Page)
const WHATSAPP = '01719188777';
const MAIL = 'info@myrosebd.com';
const SUPPORT_MAIL = 'md.yousuf.khan060@gmail.com'; // Dec 3 2026 (owner): support Gmail under the main email

export const ShopSupport: React.FC<{ supportId?: string; onPlan?: () => void }> = ({ supportId, onPlan }) => {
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
        <img src="/team/devs-square.jpg" alt="MD YOUSUF KHAN and MD IMTIAZ KHAN" className="h-52 w-full bg-white object-contain lg:h-72" />
        <div className="p-3">
          <p className="text-[11px] font-bold tracking-[0.2em] text-teal-300">SUPPORT · MYROSEBD.COM</p>
          <p className="text-[14px] font-extrabold text-white">MD YOUSUF KHAN · MD IMTIAZ KHAN</p>
          <p className="text-[12px] text-slate-400">যেকোনো সমস্যায় ফোন বা WhatsApp করুন।{supportId ? ` আপনার SUPPORT ID: ${supportId}` : ''}</p>
        </div>
      </div>
      {row('📞', 'CALL', PHONE, `tel:${PHONE}`)}
      {row('💬', 'WHATSAPP', WHATSAPP, `https://wa.me/88${WHATSAPP}`)}
      {row('✉️', 'EMAIL', MAIL, `mailto:${MAIL}`)}
      {row('✉️', 'SUPPORT GMAIL', SUPPORT_MAIL, `mailto:${SUPPORT_MAIL}`)}
      <div className="rounded-xl border border-pink-400/30 bg-[#11151E] p-3" data-testid="support-get-rose">
        <p className="text-[11px] font-bold tracking-[0.2em] text-pink-300">GET ROSE · AI ASSISTANT</p>
        <p className="mt-1 text-[13px] leading-relaxed text-slate-200">ROSE বাংলায় কথা বলে আর লেখে: ফোন চালানো, কল-মেসেজ, পড়াশোনা আর ব্যবসার প্রশ্নের উত্তর। ফ্রি দিয়ে শুরু, PREMIUM-এ ভয়েস ও চ্যাট বেশি।</p>
        <a href="https://www.myrosebd.com/app" target="_blank" rel="noreferrer" className="mt-2 flex h-10 w-full items-center justify-center rounded-lg bg-pink-600 text-[13px] font-extrabold text-white">OPEN ROSE · PLANS ↗</a>
      </div>
      <div className="rounded-xl border border-emerald-400/30 bg-[#11151E] p-3" data-testid="support-website-plans">
        <p className="text-[11px] font-bold tracking-[0.2em] text-emerald-300">WEBSITE PLANS</p>
        <p className="mt-1 text-[13px] leading-relaxed text-slate-200">১৫ দিন ফ্রি ট্রায়াল, তারপর PERSONAL · STUDENT, BUSINESS PREMIUM (৩টা ওয়েবসাইট পর্যন্ত) বা একবারের LIFETIME ওয়েবসাইট। বেশি মাসে বেশি ছাড়, ১২ মাসে ডোমেইন ফ্রি।</p>
        {onPlan && <button type="button" onClick={onPlan} className="mt-2 flex h-10 w-full items-center justify-center rounded-lg bg-emerald-600 text-[13px] font-extrabold text-white">PLAN &amp; PAYMENT ›</button>}
      </div>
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
