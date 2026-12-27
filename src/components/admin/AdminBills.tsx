/**
 * 🔒 Dec 12 2026 (owner OK, invoice-A4-mockup) — ADMIN › Money › BILLS. Own file. LOCKED. ADMIN ONLY.
 * Every MY ROSE BD bill: made by itself when a ROSE Premium / AI credit / website payment is approved (DB triggers),
 * or by hand here (MAKE A BILL). OPEN = the A4 bill (myrosebd.com/i/<token>, print = PDF), SEND = to the buyer's Gmail
 * (edge function admin-invoice). Discount: amount + % + how they got it (coupon / offer) — shown on the bill.
 */
import React, { useCallback, useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { showBill } from './BillViewer'; // 🔒 Dec 27 2026 18:51: a new bill opens by itself, he looks, then SEND

type Bill = {
  id: string; no: string; token: string; email: string | null; name: string | null; account_label: string | null;
  total: number; discount: number; discount_pct: number | null; discount_note: string | null; method: string;
  trx_id: string | null; status: 'waiting' | 'sent' | 'skipped'; created_at: string; sent_at: string | null;
};
const SITE = 'https://www.myrosebd.com';
const METHODS = ['bkash', 'nagad', 'cash', 'bank', 'card'];
const tk = (n: number) => '৳' + (Number(n) || 0).toLocaleString('en-IN');
const box = 'rounded-xl border border-white/10 bg-white/[0.03] p-3';
const input = 'w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-[13px] text-white outline-none focus:border-teal-500';
const btn = 'rounded-lg bg-teal-600 px-3 py-2 text-[12px] font-extrabold text-white hover:bg-teal-500 disabled:opacity-50';

export async function sendBill(id: string): Promise<{ ok: boolean; error?: string; to?: string }> {
  const { data, error } = await supabase.functions.invoke('admin-invoice', { body: { id } });
  if (error) return { ok: false, error: error.message };
  return (data as { ok: boolean; error?: string; to?: string }) || { ok: false };
}

export const AdminBills: React.FC = () => {
  const [rows, setRows] = useState<Bill[]>([]);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState('');
  const [f, setF] = useState({ email: '', name: '', title: 'ROSE Premium — Yearly plan', months: '12', amount: '', list: '', method: 'bkash', trx: '', from: '', note: '' });
  const load = useCallback(async () => {
    const { data } = await supabase.from('admin_invoices').select('id,no,token,email,name,account_label,total,discount,discount_pct,discount_note,method,trx_id,status,created_at,sent_at').order('created_at', { ascending: false }).limit(100);
    setRows((data as Bill[]) || []);
  }, []);
  useEffect(() => { void load(); }, [load]);

  const send = async (b: Bill) => {
    setBusy(b.id); const r = await sendBill(b.id); setBusy('');
    setMsg(r.ok ? `${b.no} sent to ${r.to}` : `Could not send: ${r.error}`); void load();
  };
  const make = async () => {
    setBusy('new');
    const { data, error } = await supabase.rpc('admin_create_invoice', {
      p_email: f.email, p_title: f.title, p_months: Number(f.months) || 0, p_amount: Number(f.amount) || 0, p_list: Number(f.list) || null,
      p_method: f.method, p_trx: f.trx || null, p_from: f.from || null, p_discount_note: f.note || null, p_name: f.name || null,
    });
    setBusy('');
    const r = data as { ok?: boolean; no?: string; token?: string; error?: string } | null;
    if (r?.ok && r.token) showBill(`${SITE}/i/${r.token}`, r.no);
    setMsg(error ? error.message : r?.ok ? `${r.no} made. Check it, then SEND.` : r?.error || 'Not made');
    if (r?.ok) { setF({ ...f, email: '', name: '', amount: '', list: '', trx: '', from: '', note: '' }); void load(); }
  };

  return (
    <div className="space-y-3" data-testid="admin-bills">
      <div className={box + ' space-y-2'}>
        <p className="text-[11px] font-extrabold tracking-wider text-teal-300">MAKE A BILL</p>
        <div className="grid gap-2 sm:grid-cols-2">
          <input className={input} placeholder="Buyer Gmail" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
          <input className={input} placeholder="Buyer name (optional)" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
          <input className={input} placeholder="What (e.g. ROSE Premium — Yearly plan)" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} />
          <input className={input} placeholder="Months" inputMode="numeric" value={f.months} onChange={(e) => setF({ ...f, months: e.target.value })} />
          <input className={input} placeholder="Paid amount ৳" inputMode="numeric" value={f.amount} onChange={(e) => setF({ ...f, amount: e.target.value })} />
          <input className={input} placeholder="Full price ৳ (if discount)" inputMode="numeric" value={f.list} onChange={(e) => setF({ ...f, list: e.target.value })} />
          <input className={input} placeholder="Transaction ID" value={f.trx} onChange={(e) => setF({ ...f, trx: e.target.value })} />
          <input className={input} placeholder="Paid from number / bank" value={f.from} onChange={(e) => setF({ ...f, from: e.target.value })} />
        </div>
        <input className={input} placeholder="How the discount came (e.g. Coupon NEWYEAR · New Year offer)" value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} />
        <div className="flex flex-wrap gap-1.5">
          {METHODS.map((m) => (
            <button key={m} type="button" onClick={() => setF({ ...f, method: m })}
              className={`rounded-full border px-3 py-1.5 text-[12px] font-bold ${f.method === m ? 'border-teal-500 bg-teal-600 text-white' : 'border-white/15 text-slate-300'}`}>{m === 'bkash' ? 'bKash' : m[0].toUpperCase() + m.slice(1)}</button>
          ))}
        </div>
        <button type="button" className={btn} disabled={busy === 'new' || !f.email.includes('@') || !(Number(f.amount) > 0)} onClick={() => void make()}>MAKE BILL</button>
      </div>
      {msg && <p className="text-[12px] text-teal-200">{msg}</p>}
      <div className={box}>
        <p className="mb-2 text-[11px] font-extrabold tracking-wider text-teal-300">BILLS · {rows.length}</p>
        {!rows.length && <p className="text-[12px] text-slate-400">No bills yet. A bill is made by itself when a payment is approved.</p>}
        <div className="divide-y divide-white/5">
          {rows.map((b) => (
            <div key={b.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
              <div className="min-w-0 text-[12.5px]">
                <b className="text-white">{b.no}</b> · {b.name || b.email} · {b.account_label} · <b>{tk(b.total)}</b>
                {Number(b.discount) > 0 && <span className="text-amber-300"> · −{tk(b.discount)}{b.discount_pct ? ` (${b.discount_pct}%)` : ''}</span>}
                <span className={b.status === 'sent' ? ' text-emerald-400' : ' text-amber-300'}> · {b.status === 'sent' ? 'SENT' : 'WAITING'}</span>
                <div className="text-[11px] text-slate-400">{b.email} · {b.method}{b.trx_id ? ` · ${b.trx_id}` : ''} · {new Date(b.created_at).toLocaleDateString('en-GB')}</div>
              </div>
              <div className="flex gap-1.5">
                <a className={btn + ' bg-slate-700 hover:bg-slate-600'} href={`${SITE}/i/${b.token}`} target="_blank" rel="noopener noreferrer">OPEN</a>
                <button type="button" className={btn} disabled={busy === b.id || !b.email} onClick={() => void send(b)}>{b.status === 'sent' ? 'SEND AGAIN' : 'SEND'}</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminBills;
