/**
 * LOCKED (owner MD YOUSUF KHAN, Nov 30 2026): ROSE PREMIUM · YEARLY for users, at the top of Settings → 07 PREMIUM.
 * Shows what Premium gives, days left, START FREE TRIAL (once per Gmail) and BUY (bKash / Nagad / Rocket + TrxID →
 * Admin 05 › 5.1 checks it). AI is NOT included: it still runs on the user's own free key or bought credits.
 * Its own file, so nothing else changes it.
 */
import React, { useCallback, useEffect, useState } from 'react';
import { isPlayApp } from '../../lib/playApp';
import { supabase } from '../../lib/supabase';
import { BIZ_CONTACT } from '../../lib/businessLock';

type Info = { on_sale: boolean; price: number; trial_days: number; features: string; lifetime_gift_months: number; active: boolean; status: string | null; ends_at: string | null; days_left: number; trial_available: boolean; pending: number };

export const YearlyPremiumCard: React.FC = () => {
  const [i, setI] = useState<Info | null>(null);
  const [pay, setPay] = useState<{ bkash?: string; nagad?: string; rocket?: string }>({});
  const [buy, setBuy] = useState(false);
  const [method, setMethod] = useState('bKash');
  const [sender, setSender] = useState('');
  const [trx, setTrx] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ t: string; ok: boolean } | null>(null);

  const load = useCallback(async () => {
    const [{ data }, { data: p }] = await Promise.all([supabase.rpc('app_yearly_info'), supabase.rpc('get_payment_info')]);
    if (data) setI(data as Info);
    setPay((p as typeof pay) || {});
  }, []);
  useEffect(() => { void load(); }, [load]);

  if (!i || (!i.on_sale && !i.active)) return null;
  const num = (m: string) => (m === 'bKash' ? pay.bkash : m === 'Nagad' ? pay.nagad : pay.rocket) || '';
  const methods = ['bKash'].filter((m) => num(m)); // Dec 2 2026 (owner): bKash only for now
  const feats = (i.features || '').split('\n').map((x) => x.trim()).filter(Boolean);

  const trial = async () => {
    setBusy(true);
    const { data, error } = await supabase.rpc('app_yearly_start_trial');
    setBusy(false);
    setMsg({ t: error?.message || (data as { message?: string })?.message || '', ok: Boolean((data as { ok?: boolean })?.ok) });
    void load();
  };
  const submit = async () => {
    setBusy(true);
    const { data, error } = await supabase.rpc('app_yearly_submit_payment', { p_method: method, p_sender: sender.trim(), p_trx: trx.trim() });
    setBusy(false);
    const ok = Boolean((data as { ok?: boolean })?.ok);
    setMsg({ t: error?.message || (data as { message?: string })?.message || '', ok });
    if (ok) { setBuy(false); setTrx(''); setSender(''); void load(); }
  };
  const inp = 'h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-[13px] text-slate-900';

  if (isPlayApp()) return null; // Dec 5 2026: no buying in the Google Play app
  return (
    <div className="yp-card rounded-xl border-2 border-amber-400 bg-amber-50 p-3 text-slate-900" data-testid="yearly-premium-card">
      {/* Dec 2 2026 11:43 (owner): no dark box inside a light page — white/amber card, dark text, clear in light and dark */}
      <div className="flex items-center justify-between">
        <b className="text-[12.5px] tracking-[0.14em] text-amber-700">👑 ROSE PREMIUM · YEARLY</b>
        <span className="text-[11px] font-bold text-slate-700">{i.price.toLocaleString('en-US')} TK / YEAR</span>
      </div>
      {i.active ? (
        <p className="mt-1 text-[12px] font-bold text-emerald-700">
          চালু আছে ({i.status === 'trial' ? 'FREE TRIAL' : i.status === 'gift' ? 'FREE GIFT' : 'PAID'}) · আর {i.days_left} দিন
        </p>
      ) : (
        <p className="mt-1 text-[12px] text-slate-700">{i.trial_available ? `প্রথম ${i.trial_days} দিন ফ্রি।` : 'ফ্রি ট্রায়াল শেষ।'} AI চলবে আপনার নিজের key বা কেনা ROSE টোকেন দিয়ে।</p>
      )}
      <ul className="mt-2 space-y-1 text-[12px] font-semibold text-slate-800">
        {feats.map((x) => <li key={x}>✓ {x}</li>)}
        {i.lifetime_gift_months > 0 && <li className="text-emerald-700">🎁 LIFETIME ওয়েবসাইট নিলে {i.lifetime_gift_months} মাস ROSE PREMIUM ফ্রি</li>}
      </ul>
      {/* 🔒 Dec 14 2026 (owner): not paid yet (free month or nothing) → how to reach us; once paid this goes, days left stay above */}
      {(!i.active || i.status === 'trial') && (
        <div className="mt-2 rounded-lg border border-amber-300 bg-white p-2 text-[12px] text-slate-800">
          Premium নিতে চাইলে যোগাযোগ করুন: <b>{BIZ_CONTACT.phone}</b> (ফোন / WhatsApp) · {BIZ_CONTACT.email}
          <a href={`https://wa.me/${BIZ_CONTACT.whatsapp}`} target="_blank" rel="noreferrer" className="mt-1.5 flex h-9 items-center justify-center bg-emerald-700 text-[11px] font-extrabold tracking-[0.12em] text-white">WHATSAPP</a>
        </div>
      )}
      {i.pending > 0 && <p className="mt-2 text-[11.5px] font-bold text-amber-700">আপনার পেমেন্ট যাচাই হচ্ছে…</p>}
      {!buy && (
        <div className="mt-3 flex gap-2">
          {!i.active && i.trial_available && (
            <button type="button" disabled={busy} onClick={trial} className="h-10 flex-1 bg-cyan-700 text-[11.5px] font-extrabold tracking-[0.12em] text-white">START {i.trial_days}-DAY FREE TRIAL</button>
          )}
          {i.on_sale && (
            <button type="button" disabled={busy || methods.length === 0} onClick={() => { setBuy(true); setMethod(methods[0] || 'bKash'); }} className="h-10 flex-1 bg-amber-600 text-[11.5px] font-extrabold tracking-[0.12em] text-white">{i.active ? 'RENEW 1 YEAR' : 'BUY 1 YEAR'}</button>
          )}
        </div>
      )}
      {buy && (
        <div className="mt-3 space-y-2">
          <div className="flex gap-1.5">
            {methods.map((m) => (
              <button key={m} type="button" onClick={() => setMethod(m)} className={`h-9 flex-1 text-[11.5px] font-bold ${method === m ? 'bg-amber-600 text-white' : 'border border-slate-300 bg-white text-slate-700'}`}>{m}</button>
            ))}
          </div>
          <p className="text-[12px] text-slate-800">{method}-এ <b>{i.price.toLocaleString('en-US')} Tk</b> Send Money করুন: <b className="font-mono text-amber-700">{num(method)}</b>, তারপর নিচে লিখুন।</p>
          <input className={inp} placeholder="Your number (sender)" value={sender} onChange={(e) => setSender(e.target.value)} />
          <input className={inp} placeholder="Transaction ID (TrxID)" value={trx} onChange={(e) => setTrx(e.target.value)} />
          <div className="flex gap-2">
            <button type="button" disabled={busy || !trx.trim()} onClick={submit} className="h-10 flex-1 bg-emerald-700 text-[11.5px] font-extrabold tracking-[0.12em] text-white disabled:opacity-50">SUBMIT</button>
            <button type="button" onClick={() => setBuy(false)} className="h-10 border border-slate-300 bg-white px-4 text-[11.5px] font-bold text-slate-700">CANCEL</button>
          </div>
        </div>
      )}
      {msg && <p className={`mt-2 text-[12px] font-bold ${msg.ok ? 'text-emerald-700' : 'text-rose-700'}`}>{msg.t}</p>}
    </div>
  );
};
