/**
 * 🔒 YEARLY HOSTING · LIFETIME WEBSITE (owner MD YOUSUF KHAN OK, Dec 14 2026 14:50 · mockup
 * lifetime_plan_terms_and_yearly_hosting_mockup). Own file. A LIFETIME website pays only the yearly domain & hosting
 * (site_settings lifetime_hosting_yearly, now 8,000 Tk): bKash Send Money → number + TrxID → submit_store_payment('hosting')
 * → the admin (or the bKash SMS match) approves → hosting_until + 1 year. The server refuses 'hosting' for anyone else.
 */
import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

const day = (d: string) => new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

export const HostingRenew: React.FC<{ hostingUntil: string; onPaid?: () => void }> = ({ hostingUntil, onPaid }) => {
  const [price, setPrice] = useState(8000);
  const [bkash, setBkash] = useState('');
  const [sender, setSender] = useState('');
  const [trx, setTrx] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  useEffect(() => {
    void supabase.from('site_settings').select('value').eq('key', 'lifetime_hosting_yearly').maybeSingle().then(({ data }) => {
      const v = Number((data as { value?: unknown } | null)?.value); if (v > 0) setPrice(v);
    });
    void supabase.rpc('get_payment_info').then(({ data }) => setBkash(String((data as { bkash?: string } | null)?.bkash || '')));
  }, []);
  const left = Math.ceil((new Date(hostingUntil).getTime() - Date.now()) / 864e5);
  const send = async () => {
    setBusy(true); setMsg('');
    const { data, error } = await supabase.rpc('submit_store_payment', { p_plan: 'hosting', p_months: 12, p_method: 'bKash', p_sender: sender, p_trx: trx });
    setBusy(false);
    const r = data as { ok?: boolean; message?: string } | null;
    setMsg(error ? error.message : r?.message || '');
    if (r?.ok) onPaid?.();
  };
  const inp = 'h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-[13px] text-slate-900';
  return (
    <div className="space-y-2 rounded-xl border-2 border-emerald-600/40 bg-white p-3 text-[12px] text-slate-800" data-testid="hosting-renew">
      <b className="block text-[12.5px] tracking-[0.12em] text-emerald-800">RENEW · LIFETIME SHOP</b>
      <p>ডোমেইন ও হোস্টিং চালু আছে <b>{day(hostingUntil)}</b> পর্যন্ত{left > 0 ? ` (আর ${left} দিন)` : ' — মেয়াদ শেষ'}। আরও ১ বছরের জন্য <b>{price.toLocaleString('en-US')} টাকা</b>।</p>
      {bkash ? (
        <>
          <p><b className="text-[#E2136E]">bKash</b> → Send Money <b>{price.toLocaleString('en-US')} Tk</b> to <b className="select-all font-mono text-[#E2136E]">{bkash}</b>, then write your number and the TrxID.</p>
          <input className={inp} value={sender} onChange={(e) => setSender(e.target.value.replace(/\D/g, '').slice(0, 11))} placeholder="Your bKash number 01XXXXXXXXX" inputMode="numeric" />
          <input className={inp + ' font-mono uppercase'} value={trx} onChange={(e) => setTrx(e.target.value.trim())} placeholder="Transaction ID (TrxID)" />
          <button type="button" disabled={busy || !trx} onClick={() => void send()} className="h-11 w-full rounded-xl bg-emerald-700 text-[12.5px] font-extrabold tracking-[0.08em] text-white disabled:opacity-50">
            {busy ? '…' : `YEARLY HOSTING · ${price.toLocaleString('en-US')} TK`}
          </button>
        </>
      ) : <p className="font-bold text-amber-700">bKash number is not set yet. Please try a little later.</p>}
      {msg && <p className="font-semibold">{msg}</p>}
      <p className="text-[10.5px] text-slate-500">ROSE (AI) is separate: 5,000 Tk / year, only if you want it.</p>
    </div>
  );
};
