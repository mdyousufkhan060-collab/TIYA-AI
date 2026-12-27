/**
 * 🔒 Dec 27 2026 (owner OK, mockup 1-YEAR-OFFER): the owner's switch for the 1-year offer. ADMIN › Customers › Website plans.
 * ON = 15 days counted from today, then OFF by itself. The server checks the admin (admin_year_offer). Own file.
 */
import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import type { YearOffer } from '../../utils/yearOffer';
import { AskHost, askYes } from './AskDialog';

const when = (iso: string) => new Date(new Date(iso).getTime() - 1000).toLocaleString('en-GB', { timeZone: 'Asia/Dhaka', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true });
export const YearOfferSwitch: React.FC = () => {
  const [o, setO] = useState<YearOffer | { on: false } | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  useEffect(() => { void supabase.rpc('year_offer_now').then(({ data, error }) => { if (!error && data) setO(data as YearOffer); }); }, []);
  if (!o) return null;
  const flip = async () => {
    if (!await askYes(o.on ? '1-YEAR OFFER OFF?\nThe 12-month price goes back to normal now. Shops opened during the offer keep the offer price until their free days end.' : '1-YEAR OFFER ON?\n50% off the 12-month plan for 15 days from today, then OFF by itself.')) return;
    setBusy(true);
    const { data, error } = await supabase.rpc('admin_year_offer', { p_on: !o.on });
    setBusy(false);
    setMsg(error ? error.message : '');
    if (!error && data) setO(data as YearOffer);
  };
  return (
    <div className="border border-white/10 bg-[#0d0f14] p-3" data-testid="year-offer-switch">
      <AskHost />
      <div className="flex items-center justify-between gap-3">
        <span className="min-w-0">
          <b className="block text-[14px] text-white">1-YEAR OFFER</b>
          <span className="block text-[12px] leading-snug text-slate-300">{o.on ? `50% off · ${o.days} day${o.days > 1 ? 's' : ''} left · OFF by itself after ${when(o.ends_at)}` : '50% off the 12-month plan · runs 15 days, then OFF by itself'}</span>
          {o.on && <span className="block text-[12px] text-slate-300">1 SHOP {o.plans.starter.now.toLocaleString('en-US')} Tk (normal {o.plans.starter.was.toLocaleString('en-US')}) · 3 SHOPS {o.plans.business.now.toLocaleString('en-US')} Tk (normal {o.plans.business.was.toLocaleString('en-US')})</span>}
        </span>
        <button type="button" disabled={busy} onClick={() => void flip()} aria-pressed={o.on} aria-label="1-YEAR OFFER" className={`flex h-11 shrink-0 items-center gap-2 px-2 text-[13px] font-bold ${o.on ? 'text-emerald-300' : 'text-slate-400'}`}>
          <span className={`relative h-6 w-11 ${o.on ? 'bg-emerald-600' : 'bg-slate-600'}`}><span className={`absolute top-[3px] h-[18px] w-[18px] bg-white ${o.on ? 'right-[3px]' : 'left-[3px]'}`} /></span>{busy ? '…' : o.on ? 'ON' : 'OFF'}
        </button>
      </div>
      {msg && <p className="mt-1 text-[12px] text-rose-300">{msg}</p>}
    </div>
  );
};
