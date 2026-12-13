// 🔒 Dec 13 2026 14:54 (owner OK, mockup-8-9): ROSE · ONE LINE on /start — the person writes one line about the business,
// FILL WITH ROSE fills name, Bangla name, district, area, web address and category names (supabase/functions/shop-oneline).
// ROSE never fills the phone, prices or products. Optional: without it the form is filled by hand as before.
import React, { useState } from 'react';
import { supabase } from '../../lib/supabase';

export type OneLineResult = { name: string; name_bn: string; district: string; area: string; categories: string[] };

export const OneLineShop: React.FC<{ onFill: (r: OneLineResult) => void }> = ({ onFill }) => {
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; t: string } | null>(null);
  const go = async () => {
    if (busy) return;
    if (text.trim().length < 6) return setNote({ ok: false, t: 'আপনার ব্যবসার কথা এক লাইনে লিখুন।' });
    setBusy(true);
    setNote(null);
    try {
      const { data, error } = await supabase.functions.invoke('shop-oneline', { body: { text } });
      const d = data as (OneLineResult & { ok?: boolean; message?: string }) | null;
      if (error || !d?.ok) throw new Error(d?.message || 'ROSE এখন উত্তর দিতে পারছে না। একটু পরে চেষ্টা করুন, অথবা নিচে নিজে লিখুন।');
      onFill(d);
      const got = ['নাম', d.district && 'জেলা', d.area && 'এলাকা', 'ওয়েব ঠিকানা'].filter(Boolean).join(', ');
      setNote({ ok: true, t: `✓ ROSE পূরণ করেছে: ${got}${d.categories.length ? `, ক্যাটাগরি (${d.categories.join(' · ')})` : ''}। ফোন নম্বর ও দাম আপনি দেবেন। দেখে নিন, দরকার হলে বদলান।` });
    } catch (e: any) {
      setNote({ ok: false, t: String(e?.message || e) });
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="border-[1.5px] border-[#e5337f] bg-[#fde3ed] p-3">
      <p className="text-[13px] font-extrabold text-[#6d0f3f]">🌹 ROSE · ONE LINE <span className="font-normal text-[#6b5160]">(optional)</span></p>
      <input
        className="mt-1.5 block w-full border-[1.5px] border-[#f3b8cf] bg-white px-3 py-2.5 text-[14.5px] text-[#3b0a24] placeholder:text-[#b08a9c] focus:border-[#e5337f] focus:outline-none"
        value={text}
        maxLength={240}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); void go(); } }}
        placeholder="যেমন: মিরপুরে মেয়েদের বোরকা আর হিজাব বিক্রি করি, নাম Noor Fashion"
      />
      <button type="button" onClick={() => void go()} disabled={busy} className="mt-2 bg-[#e5337f] px-4 py-2 text-[13px] font-extrabold text-white disabled:opacity-60">
        {busy ? 'ROSE লিখছে…' : 'FILL WITH ROSE'}
      </button>
      {note && <p className={`mt-2 text-[12.5px] leading-relaxed ${note.ok ? 'text-[#0f7a3d]' : 'text-[#b42318]'}`}>{note.t}</p>}
    </div>
  );
};
