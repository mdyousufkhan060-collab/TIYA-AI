/**
 * LOCKED (owner MD YOUSUF KHAN, Nov 30 2026): Admin → 05 PREMIUM & PLANS → 5.1 ROSE PREMIUM · YEARLY and
 * 5.2 LIFETIME & FREE GIFTS. ROSE PREMIUM · YEARLY unlocks the ROSE app's Premium features (AI still runs on the
 * user's own key or bought credits). DB: app_yearly_settings / app_yearly_subs / app_yearly_payments and the
 * admin_app_yearly_* RPCs (migration rose_premium_yearly). Its own file, so nothing else changes it.
 */
import React, { useCallback, useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

type Data = {
  settings: { on_sale: boolean; price_bdt: number; trial_days: number; lifetime_gift_months: number; features: string };
  counts: { active: number; trial: number; gift: number; pending: number; lifetime_sites: number };
  subs: Array<{ email: string; status: string; source: string; starts_at: string; ends_at: string; note: string | null }>;
  payments: Array<{ id: string; email: string; amount_bdt: number; method: string; sender_number: string | null; trx_id: string; status: string; admin_note: string | null; created_at: string }>;
};

const day = (s?: string) => (s ? new Date(s).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—');
const inp = 'h-10 w-full border border-slate-300 bg-white px-3 text-[13px] text-slate-900 dark:border-white/15 dark:bg-[#0b1220] dark:text-white';
const lbl = 'mb-1 block text-[10.5px] font-bold tracking-[0.14em] text-slate-500 dark:text-slate-400';
const btn = 'h-10 px-4 text-[11.5px] font-extrabold tracking-[0.12em] text-white disabled:opacity-50';

function Stat({ n, t, c }: { n: number | string; t: string; c: string }) {
  return (
    <div className="flex-1 border border-slate-300 px-1 py-2 text-center dark:border-white/15">
      <b className="block text-[19px]" style={{ color: c }}>{n}</b>
      <span className="text-[9.5px] font-bold tracking-[0.1em] text-slate-500 dark:text-slate-400">{t}</span>
    </div>
  );
}

export const AdminAppYearly: React.FC<{ mode: 'yearly' | 'gifts'; onPendingChange?: (n: number) => void }> = ({ mode, onPendingChange }) => {
  const [d, setD] = useState<Data | null>(null);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [f, setF] = useState({ on: true, price: '5000', trial: '30', gift: '12', features: '' });
  const [g, setG] = useState({ email: '', months: '12', note: '' });

  const load = useCallback(async () => {
    const { data, error } = await supabase.rpc('admin_app_yearly_data');
    if (error || !data) { setErr(error?.message || 'Could not load'); return; }
    const x = data as Data;
    setD(x);
    setF({ on: x.settings.on_sale, price: String(x.settings.price_bdt), trial: String(x.settings.trial_days), gift: String(x.settings.lifetime_gift_months), features: x.settings.features || '' });
    onPendingChange?.(x.counts.pending);
  }, [onPendingChange]);
  useEffect(() => { void load(); }, [load]);

  const save = async () => {
    setBusy(true); setMsg('');
    const { error } = await supabase.rpc('admin_app_yearly_settings_save', {
      p_on: f.on, p_price: Number(f.price) || 0, p_trial: Number(f.trial) || 0, p_gift: Number(f.gift) || 0, p_features: f.features,
    });
    setBusy(false); setMsg(error ? error.message : 'SAVED ✓'); if (!error) void load();
  };
  const review = async (id: string, ok: boolean) => {
    setBusy(true);
    const { error } = await supabase.rpc('admin_app_yearly_review', { p_id: id, p_approve: ok, p_note: ok ? null : 'Transaction ID মেলেনি।' });
    setBusy(false); setMsg(error ? error.message : ok ? 'APPROVED ✓ — 1 year added' : 'REJECTED'); void load();
  };
  const grant = async (remove = false) => {
    if (!g.email.trim()) return;
    setBusy(true);
    const { data, error } = await supabase.rpc('admin_app_yearly_grant', { p_email: g.email.trim(), p_months: remove ? -1 : Number(g.months) || 12, p_note: g.note || null });
    setBusy(false);
    setMsg(error ? error.message : (data as { ok?: boolean; message?: string })?.ok ? (remove ? 'REMOVED ✓' : 'GIVEN ✓') : String((data as { message?: string })?.message || ''));
    if (!error) { setG({ email: '', months: '12', note: '' }); void load(); }
  };

  if (err) return <p className="p-3 text-[13px] text-rose-500">{err}</p>;
  if (!d) return <p className="p-3 text-[13px] text-slate-500">Loading…</p>;
  const live = d.subs.filter((s) => new Date(s.ends_at) > new Date());

  if (mode === 'gifts') {
    const gifts = d.subs.filter((s) => s.status === 'gift');
    return (
      <div className="space-y-4 pb-6">
        <div className="flex gap-1.5"><Stat n={d.counts.lifetime_sites} t="LIFETIME SITES" c="#34d399" /><Stat n={d.counts.gift} t="GIFTS ON" c="#facc15" /></div>
        <div>
          <span className={lbl}>LIFETIME WEBSITE → ROSE PREMIUM FREE (MONTHS)</span>
          <div className="flex gap-2">
            <input className={inp} inputMode="numeric" value={f.gift} onChange={(e) => setF({ ...f, gift: e.target.value.replace(/\D/g, '') })} />
            <button type="button" disabled={busy} onClick={save} className={btn} style={{ background: '#059669' }}>SAVE</button>
          </div>
          <p className="mt-1 text-[11px] text-slate-500">কেউ LIFETIME ওয়েবসাইট নিলে এতো মাসের ROSE PREMIUM নিজে থেকেই চালু হয় (একবার)। 0 = বন্ধ।</p>
        </div>
        <div>
          <span className={lbl}>GIVE ROSE PREMIUM BY GMAIL</span>
          <input className={inp} placeholder="name@gmail.com" value={g.email} onChange={(e) => setG({ ...g, email: e.target.value })} />
          <div className="mt-2 flex gap-2">
            <input className={inp} inputMode="numeric" placeholder="months" value={g.months} onChange={(e) => setG({ ...g, months: e.target.value.replace(/\D/g, '') })} />
            <input className={inp} placeholder="note" value={g.note} onChange={(e) => setG({ ...g, note: e.target.value })} />
          </div>
          <div className="mt-2 flex gap-2">
            <button type="button" disabled={busy} onClick={() => grant()} className={btn + ' flex-1'} style={{ background: '#ca8a04' }}>GIVE</button>
            <button type="button" disabled={busy} onClick={() => grant(true)} className={btn} style={{ background: '#be123c' }}>REMOVE</button>
          </div>
        </div>
        {msg && <p className="text-[12px] font-bold text-teal-600 dark:text-teal-300">{msg}</p>}
        <div>
          <span className={lbl}>FREE GIFTS ({gifts.length})</span>
          {gifts.length === 0 && <p className="text-[12px] text-slate-500">এখনো কেউ নেই।</p>}
          {gifts.map((s) => (
            <div key={s.email} className="border-b border-slate-200 py-2 text-[12px] dark:border-white/10">
              <b className="text-slate-900 dark:text-white">{s.email}</b> · {s.source === 'lifetime' ? 'LIFETIME GIFT' : 'ADMIN GIFT'} · till {day(s.ends_at)}
            </div>
          ))}
        </div>
      </div>
    );
  }

  const pend = d.payments.filter((p) => p.status === 'pending');
  return (
    <div className="space-y-4 pb-6">
      <div className="flex gap-1.5">
        <Stat n={d.counts.active} t="PAID" c="#facc15" /><Stat n={d.counts.trial} t="ON TRIAL" c="#22d3ee" />
        <Stat n={d.counts.pending} t="PAY TO CHECK" c="#f87171" /><Stat n={d.counts.gift} t="FREE GIFT" c="#34d399" />
      </div>
      {pend.length > 0 && (
        <div>
          <span className={lbl}>PAYMENTS TO CHECK</span>
          {pend.map((p) => (
            <div key={p.id} className="mb-2 border border-rose-400/50 p-2 text-[12px]">
              <b className="text-slate-900 dark:text-white">{p.email}</b> · {p.amount_bdt} Tk · {p.method} {p.sender_number || ''}<br />
              TrxID <b className="font-mono">{p.trx_id}</b> · {day(p.created_at)}
              <div className="mt-2 flex gap-2">
                <button type="button" disabled={busy} onClick={() => review(p.id, true)} className={btn + ' flex-1'} style={{ background: '#059669' }}>APPROVE · 1 YEAR</button>
                <button type="button" disabled={busy} onClick={() => review(p.id, false)} className={btn} style={{ background: '#be123c' }}>REJECT</button>
              </div>
            </div>
          ))}
        </div>
      )}
      <div className="space-y-2">
        <label className="flex items-center gap-2 text-[12.5px] font-bold text-slate-800 dark:text-slate-100">
          <input type="checkbox" checked={f.on} onChange={(e) => setF({ ...f, on: e.target.checked })} /> ON SALE (users can see and buy it)
        </label>
        <div className="flex gap-2">
          <div className="flex-1"><span className={lbl}>PRICE / YEAR (TK)</span><input className={inp} inputMode="numeric" value={f.price} onChange={(e) => setF({ ...f, price: e.target.value.replace(/\D/g, '') })} /></div>
          <div className="flex-1"><span className={lbl}>FREE TRIAL (DAYS)</span><input className={inp} inputMode="numeric" value={f.trial} onChange={(e) => setF({ ...f, trial: e.target.value.replace(/\D/g, '') })} /></div>
        </div>
        <div>
          <span className={lbl}>WHAT PREMIUM GIVES (ONE PER LINE — USERS SEE THIS)</span>
          <textarea className={inp + ' h-32 py-2'} value={f.features} onChange={(e) => setF({ ...f, features: e.target.value })} />
        </div>
        <button type="button" disabled={busy} onClick={save} className={btn + ' w-full'} style={{ background: '#059669' }}>SAVE</button>
        {msg && <p className="text-[12px] font-bold text-teal-600 dark:text-teal-300">{msg}</p>}
      </div>
      <div>
        <span className={lbl}>ROSE PREMIUM NOW ({live.length})</span>
        {live.map((s) => (
          <div key={s.email} className="border-b border-slate-200 py-2 text-[12px] dark:border-white/10">
            <b className="text-slate-900 dark:text-white">{s.email}</b> · {s.status.toUpperCase()} · till {day(s.ends_at)}
          </div>
        ))}
        {live.length === 0 && <p className="text-[12px] text-slate-500">এখনো কেউ নেই।</p>}
      </div>
    </div>
  );
};
