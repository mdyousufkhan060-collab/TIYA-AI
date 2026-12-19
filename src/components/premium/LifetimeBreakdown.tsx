/**
 * 🔒 Dec 19 2026 (owner): 26,000 = website for life + domain & hosting free the first year; ROSE Premium 1 year is an
 * add-on (+5,000 → 31,000); from year 2 domain & hosting 8,000 / year. Replaces the Dec 14 44,999 split below.
 * 🔒 LIFETIME WEBSITE — SIMPLE BREAKDOWN (owner MD YOUSUF KHAN OK, Dec 14 2026 14:50). Own file.
 * Shown wherever a LIFETIME website can be bought (/start, ROSE › MY PLAN, shop admin › plan) so a buyer sees, step by
 * step, where the money goes: website (for life) + domain & hosting 1 year + ROSE 1 year = the one payment; from year 2:
 * domain & hosting 7,999 / year (needed) and ROSE 5,000 / year (only if wanted). Small fixes free for life; a big change
 * is charged separately, after talking with us. Numbers come from the live settings (lifetime price, hosting, ROSE price).
 */
import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

const tk = (n: number) => `${Math.round(n).toLocaleString('en-US').replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[+d])} টাকা`; // Bangla digits (owner, Dec 16 2026)

export function useLifetimeNumbers(lifePrice: number) {
  const [n, setN] = useState({ hosting: 8000, rose: 5000 });
  useEffect(() => {
    void Promise.all([
      supabase.from('site_settings').select('value').eq('key', 'lifetime_hosting_yearly').maybeSingle(),
      supabase.rpc('app_yearly_info'),
    ]).then(([h, y]) => {
      const hosting = Number((h.data as { value?: unknown } | null)?.value) || 8000;
      const rose = Number((y.data as { price?: number } | null)?.price) || 5000;
      setN({ hosting, rose });
    }).catch(() => undefined);
  }, []);
  return { ...n, website: lifePrice }; // Dec 19 2026: the whole price is the website; year-1 hosting is free
}

export const LifetimeBreakdown: React.FC<{ lifePrice: number; dark?: boolean }> = ({ lifePrice, dark }) => {
  const n = useLifetimeNumbers(lifePrice);
  const box = dark ? 'border-white/15 bg-white/[0.04] text-slate-200' : 'border-slate-300 bg-white text-slate-800';
  const head = dark ? 'text-white' : 'text-slate-900';
  const row = 'flex justify-between gap-2 py-1 border-b ' + (dark ? 'border-white/10' : 'border-slate-200');
  return (
    <div className={`space-y-2 rounded-lg border p-3 text-[12.5px] leading-relaxed ${box}`} data-testid="lifetime-breakdown">
      <b className={`block text-[13px] ${head}`}>প্রথম বছর — একবারেই সব</b>
      <div className={row}><span>🛍️ আপনার নিজের দোকান (ওয়েবসাইট) — আজীবন</span><b>{tk(n.website)}</b></div>
      <div className={row}><span>🌐 ডোমেইন + হোস্টিং — প্রথম ১ বছর</span><b>ফ্রি</b></div>
      <div className="flex justify-between gap-2 py-1"><b className={head}>শুধু ওয়েবসাইট, মোট</b><b className={head}>{tk(n.website)}</b></div>
      <div className={row}><span>🌹 সাথে ROSE Premium ১ বছর নিলে (চাইলে)</span><b>+ {tk(n.rose)}</b></div>
      <div className="flex justify-between gap-2 py-1"><b className={head}>ওয়েবসাইট + ROSE, মোট</b><b className={head}>{tk(n.website + n.rose)}</b></div>

      <b className={`block pt-1 text-[13px] ${head}`}>দ্বিতীয় বছর থেকে — প্রতি বছর</b>
      <div className={row}><span>🌐 ডোমেইন + হোস্টিং (দোকান চালু রাখতে)</span><b>{tk(n.hosting)}</b></div>
      <div className={row}><span>🌹 ROSE — চাইলে নেবেন, না চাইলে নয়</span><b>{tk(n.rose)}</b></div>
      <div className="flex justify-between gap-2 py-1"><span>শুধু দোকান</span><b>{tk(n.hosting)} / বছর</b></div>
      <div className="flex justify-between gap-2 pb-1"><span>দোকান + ROSE</span><b>{tk(n.hosting + n.rose)} / বছর</b></div>

      <p>✅ দোকানের দাম আর কখনো দিতে হবে না — ওটা আজীবন আপনার।</p>
      <p>✅ ROSE না নিলেও দোকান, অর্ডার, পণ্য, কুরিয়ার — সব আগের মতোই চলবে।</p>
      <p>✅ ভাড়ার সময় হলে ৭, ৩ ও ১ দিন আগে জানানো হবে। দেরি হলে ৩ দিন ছাড়, তারপর দোকান সাময়িক বন্ধ; টাকা দিলেই আবার চালু, কিছুই মোছে না।</p>
      <b className={`block pt-1 text-[13px] ${head}`}>সার্ভিস</b>
      <p>🛠️ <b>আজীবন ফ্রি:</b> ছোটখাটো সমস্যা, ভুল ঠিক করা আর ছোট পরিবর্তন (লেখা, ছবি, দাম, ছোট সেটিং) — এর জন্য কখনো টাকা লাগবে না।</p>
      <p>💬 <b>বড় পরিবর্তন:</b> নতুন ডিজাইন, নতুন ফিচার বা পুরো পাতা নতুন করে বানাতে চাইলে আলাদা সার্ভিস চার্জ লাগবে — কত লাগবে তা আপনার সাথে আলোচনা করে ঠিক হবে, আপনি রাজি হলেই কাজ শুরু।</p>
    </div>
  );
};
