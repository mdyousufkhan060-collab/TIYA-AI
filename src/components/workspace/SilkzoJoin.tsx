/** 🔒 Jan 2 2027 20:28 (owner): a shop owner joins SILKZO by himself. He writes silkzo.com in Products › IMPORT: no copy of the products is made, this card opens instead (his profit, a tick, ADD ALL PRODUCTS).
 *  The products come linked (our price and stock change them), the RESELLER bar appears and SILKZO's Fashion Network gets his card. The database decides who may: only the shop's own owner (fashion_join).
 *  SILKZO never gets into his admin this way (access = false). Own file; ImportProducts.tsx only opens it. */
import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { resellerChanged } from './ResellerStart';

/** silkzo.com, or the same shop at myrosebd.com */
export function isSilkzo(link: string): boolean {
  let u: URL; try { u = new URL(/^https?:\/\//i.test(link.trim()) ? link.trim() : `https://${link.trim()}`); } catch { return false; }
  const h = u.hostname.toLowerCase().replace(/^www\./, '');
  return h === 'silkzo.com' || h === 'my-rose-fashion.myrosebd.com' || (h === 'myrosebd.com' && /^\/(fashion|silkzo|shop\/my-rose-fashion)(\/|$)/i.test(u.pathname));
}
type Info = { name: string; logo: string; products: number; own: boolean; open: boolean; joined: boolean; paused: boolean };
const bn = (n: number) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
const main = 'flex h-11 w-full items-center justify-center bg-teal-700 px-4 text-[12.5px] font-extrabold text-white disabled:opacity-60 lg:w-64';
const say = (m: string) => (/only the owner/i.test(m) ? 'শুধু দোকানের মালিক নিজের Gmail দিয়ে ঢুকে এটা করতে পারবেন।' : /paused/i.test(m) ? 'এই দোকান এখন SILKZO-তে বন্ধ রাখা আছে। SILKZO-র সাথে কথা বলুন।' : /closed now/i.test(m) ? 'এখন যোগ হওয়া যাচ্ছে না। পরে আবার চেষ্টা করুন।' : m);

export const SilkzoJoin: React.FC<{ storeId: string; onDone: () => void; onOpen: () => void }> = ({ storeId, onDone, onOpen }) => {
  const [i, setI] = useState<Info | null>(null), [err, setErr] = useState(''), [plus, setPlus] = useState(''), [yes, setYes] = useState(false), [busy, setBusy] = useState(false), [got, setGot] = useState<number | null>(null);
  useEffect(() => { let on = true; void supabase.rpc('fashion_join_info', { p_store: storeId }).then(({ data, error }) => { if (!on) return; if (error || !data) setErr(say(error?.message || 'Not found')); else setI(data as Info); }); return () => { on = false; }; }, [storeId]);
  const go = async () => {
    if (!plus) return setErr('প্রতি পণ্যে কত টাকা লাভ রাখবেন, লিখুন।');
    if (!yes) return setErr('আগে টিক দিন।');
    setBusy(true); setErr(''); const { data, error } = await supabase.rpc('fashion_join', { p_store: storeId, p_profit: Number(plus), p_yes: true }); setBusy(false);
    if (error) return setErr(say(error.message));
    setGot(Number((data as { n: number }).n) || 0); resellerChanged(); onDone();
  };
  const open = () => { resellerChanged(); onOpen(); };
  const bad = err && <p role="alert" className="text-[13px] font-bold text-rose-400">{err}</p>;
  if (!i) return <div className="adm-sec space-y-2 border-b border-white/[0.08] px-1 py-4" data-testid="silkzo-join">{bad || <p className="text-[13px] text-slate-300">Loading…</p>}</div>;
  return (
    <div className="adm-sec space-y-3 border-b border-white/[0.08] px-1 py-4" data-testid="silkzo-join">
      <div className="flex items-center gap-3">{i.logo && <img src={i.logo} alt="" className="h-11 w-11 shrink-0 object-cover" />}<div className="min-w-0"><p className="text-[16px] font-extrabold text-white">{i.name.toUpperCase()}</p><p className="text-[12.5px] text-slate-300">{i.products ? `${bn(i.products)}টা পণ্য` : 'নতুন পণ্য শীঘ্রই আসছে'}</p></div></div>
      {got !== null || (i.joined && !i.paused) ? <>
        <p className="text-[13.5px] font-bold text-emerald-400" role="status" data-testid="silkzo-done">{got ? `✓ ${bn(got)}টা পণ্য আপনার দোকানে এসেছে।` : got === 0 ? '✓ আপনি রিসেলার হয়েছেন। SILKZO-তে পণ্য উঠলেই আপনার দোকানে নিজে নিজে চলে আসবে।' : '✓ আপনার দোকান আগেই SILKZO-র সাথে যুক্ত।'}</p>
        <button type="button" className={main} onClick={open} data-testid="silkzo-open">OPEN RESELLER</button>
      </> : i.own || i.paused || !i.open ? <p className="text-[13px] font-bold text-rose-400" role="alert">{i.own ? 'এটা SILKZO-র নিজের দোকান।' : say(i.paused ? 'paused' : 'closed now')}</p> : <>
        <p className="text-[13px] leading-relaxed text-slate-200">পণ্য, ছবি আর স্টক নিজে নিজে আসবে। অর্ডার এলে কাস্টমারকে ফোন করে Send চাপবেন। প্যাক আর কুরিয়ার SILKZO করবে।</p>
        <label className="block text-[12.5px] font-bold text-slate-200">প্রতি পণ্যে আপনার লাভ (৳)
          <input className="mt-1 block h-11 w-full rounded-lg border border-white/10 bg-black/30 px-3 text-base text-white lg:w-64" inputMode="numeric" placeholder="200" value={plus} onChange={(e) => { setPlus(e.target.value.replace(/\D/g, '').slice(0, 4)); setErr(''); }} data-testid="silkzo-plus" /></label>
        <label className="flex cursor-pointer items-start gap-2.5 text-[13px] font-bold text-slate-200"><input type="checkbox" checked={yes} onChange={(e) => { setYes(e.target.checked); setErr(''); }} className="mt-0.5 h-5 w-5 shrink-0 accent-teal-600" data-testid="silkzo-yes" />
          <span>আমি রিসেলার হতে রাজি। Send চাপা অর্ডারের নাম, ফোন আর ঠিকানা SILKZO পাবে, আর SILKZO আমার দোকানের নাম, ঠিকানা, ফোন, Gmail ও এই পণ্যগুলোর বিক্রি দেখবে।</span></label>
        {bad}
        <button type="button" className={main} disabled={busy} onClick={() => void go()} data-testid="silkzo-go">{busy ? 'ADDING…' : 'ADD ALL PRODUCTS'}</button>
      </>}
    </div>
  );
};
