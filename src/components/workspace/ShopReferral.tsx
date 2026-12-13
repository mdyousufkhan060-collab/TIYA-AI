// 🔒 Dec 13 2026 (owner OK, mockup referral_promo_code_start_and_admin_mockup): REFER & EARN.
// Each shop's code = its web name in capitals. A new shop writes it (optional) at /start; when that shop's first paid
// plan is approved, this shop gets 5% of the price as coins (supabase: shop_referrals, rpc my_shop_referrals).
// ShopReferralCard: shown on the shop's PLAN page (the MY CODE banner opens it). ShopReferralLines: the same numbers under
// the shop's Gmail in the main admin (no new bar).
import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

type Ref = { code: string; coins: number; friends_now?: number; discount_pct?: number; shops: Array<{ slug: string; paid: number | null; coins?: number; used?: boolean; at: string }> };
const useRefs = (storeId: string) => {
  const [r, setR] = useState<Ref | null>(null);
  useEffect(() => {
    let live = true;
    void supabase.rpc('my_shop_referrals', { p_store: storeId }).then(({ data }) => { if (live && data) setR(data as Ref); });
    return () => { live = false; };
  }, [storeId]);
  return r;
};

export const ShopReferralCard: React.FC<{ storeId: string }> = ({ storeId }) => {
  const r = useRefs(storeId);
  const [copied, setCopied] = useState(false);
  if (!r) return null;
  const link = `https://www.myrosebd.com/start?ref=${encodeURIComponent(r.code)}`;
  const text = `নিজের দোকানের ওয়েবসাইট মাত্র ১ মিনিটে, ১৫ দিন ফ্রি: ${link}\nPromo code: ${r.code}`;
  const copy = () => { void navigator.clipboard?.writeText(text).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1800); }); };
  return (
    <div className="border border-violet-300 bg-violet-50 p-3 text-slate-800" data-testid="shop-referral">
      <p className="text-[11px] font-extrabold tracking-wider text-violet-700">REFER &amp; EARN · MY CODE</p>
      <div className="mt-1 flex items-center gap-2">
        <span className="text-[24px] font-extrabold tracking-wide text-violet-900">{r.code}</span>
        <button type="button" onClick={copy} className="ml-auto border border-violet-400 bg-white px-3 py-1.5 text-[12px] font-bold text-violet-800">{copied ? 'COPIED ✓' : 'COPY LINK'}</button>
        <a href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer" className="bg-emerald-600 px-3 py-1.5 text-[12px] font-bold text-white">WHATSAPP</a>
      </div>
      <p className="mt-1.5 text-[12.5px] leading-snug">আপনার কোড দিয়ে বন্ধু দোকান নিলে <b>১ বছরের (12 months) নবায়নে</b> ছাড়: <b>1-2 বন্ধু = 10% · 3-4 বন্ধু = 15% · 5 বন্ধু = 50%</b>। নবায়নের সময় পুরো ছাড় একবারে কাটবে, তারপর আবার নতুন করে গোনা শুরু।</p>
      <div className="mt-2 flex justify-between border-t border-violet-200 pt-2 text-[13px]">
        <span>Friends now: <b>{r.friends_now ?? 0}</b> · all time: <b>{r.shops.length}</b></span><span>Your next renewal: <b>-{r.discount_pct ?? 0}%</b></span>
      </div>
    </div>
  );
};

export const ShopReferralLines: React.FC<{ storeId: string; box: string }> = ({ storeId, box }) => {
  const r = useRefs(storeId);
  if (!r) return null;
  return (
    <div className={box} data-testid="admin-shop-referrals">
      <p className="mb-1 flex text-[11px] font-bold tracking-wider text-teal-300"><span className="flex-1">REFERRALS · CODE {r.code}</span><span>{r.shops.length} SHOPS · NEXT -{r.discount_pct ?? 0}%</span></p>
      {r.shops.length === 0
        ? <p className="text-[12px] text-slate-400">No shop has used this code yet.</p>
        : r.shops.map((s) => (
          <p key={s.slug} className="flex text-[12px] text-slate-200"><span className="flex-1">{s.slug}</span><span>{s.paid ? `${s.paid} Tk · ${s.used ? 'discount used' : '+10%'}` : 'trial · not paid yet'}</span></p>
        ))}
    </div>
  );
};

// 🔒 Dec 13 2026 12:36 (owner): the referrer's discount on a 12-month plan payment — 1-2 friends 10%, 3-4 15%, 5+ 50%.
// The server (submit_store_payment) takes the same % off, so the shown price and the charged price always match.
export const useRefDiscount = () => {
  const [pct, setPct] = useState(0);
  useEffect(() => { void supabase.rpc('my_ref_discount').then(({ data }) => setPct(Number(data) || 0)); }, []);
  return pct;
};
export const withRef = (price: number, pct: number) => (pct > 0 ? Math.round((price * (100 - pct)) / 100) : price);
