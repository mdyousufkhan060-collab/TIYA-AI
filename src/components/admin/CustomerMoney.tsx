/**
 * 🔒 Dec 18 2026 (owner OK, PC-admin-customer-mockup) — own file. Admin › Customers › one Gmail:
 *  - CustomerSummary: 4 big tiles on top — ROSE · SHOP · AI · TOTAL PAID (from the money_in book, admin_customer_money)
 *  - PaymentsBody: that Gmail's payments, newest first
 *  - MadeWithRose: the "Made with ROSE · myrosebd.com" line under their website — one switch (admin_set_hide_rose,
 *    the same switch as Website plans; OFF also keeps the shop out of the myrosebd.com shops list)
 * Read-only except the switch; every call is admin-only on the server.
 */
import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

export type MoneyRow = { kind: 'shop' | 'premium' | 'business'; amount: number; method: string | null; months: number | null; note: string | null; created_at: string };
export type CustMoney = { total: number; n: number; last: string | null; rows: MoneyRow[] };

const bn = (s: string | number) => String(s).replace(/\d/g, (x) => '০১২৩৪৫৬৭৮৯'[Number(x)]);
const BN_MON = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const tk = (n: number) => '৳' + Math.round(n).toLocaleString('en-IN');
const KT = { shop: '🏪 SHOP', premium: '✨ ROSE PREMIUM', business: '👑 ROSE BUSINESS' } as const;
const bnDate = (iso: string) => { const d = new Date(new Date(iso).getTime() + 6 * 3600000); return `${bn(d.getUTCDate())} ${BN_MON[d.getUTCMonth()]}`; };

/** one Gmail's money, loaded once per Gmail */
export function useCustomerMoney(id: string, email: string, enabled = true): CustMoney | null {
  const [m, setM] = useState<CustMoney | null>(null);
  useEffect(() => {
    if (!enabled) return undefined;
    let on = true;
    void supabase.rpc('admin_customer_money', { p_user: id, p_email: email }).then(({ data }) => {
      if (!on) return;
      const d = (data as CustMoney | null) || { total: 0, n: 0, last: null, rows: [] };
      setM({ ...d, total: Number(d.total) || 0, rows: (d.rows || []).map((r) => ({ ...r, amount: Number(r.amount) || 0 })) });
    });
    return () => { on = false; };
  }, [id, email, enabled]);
  return m;
}

export type Tile = { k: string; v: string; sub: string; color: string };
export const CustomerSummary: React.FC<{ tiles: Tile[]; money: CustMoney | null }> = ({ tiles, money }) => (
  <div className="grid grid-cols-2 gap-2 lg:grid-cols-4" data-testid="cust-summary">
    {tiles.map((t) => (
      <div key={t.k} className="rounded-2xl border-2 bg-white p-3 shadow-[0_2px_8px_rgba(15,23,42,.05)]" style={{ borderColor: t.color + '55' }}>
        <p className="text-[9.5px] font-extrabold tracking-wider" style={{ color: t.color }}>{t.k}</p>
        <p className="mt-0.5 text-[15px] leading-tight font-extrabold text-slate-900">{t.v}</p>
        <p className="mt-0.5 font-['Hind_Siliguri'] text-[11.5px] leading-snug text-slate-500">{t.sub}</p>
      </div>
    ))}
    <div className="rounded-2xl border-2 border-teal-500/40 bg-gradient-to-br from-teal-700 to-slate-900 p-3 text-white" data-testid="cust-total-paid">
      <p className="text-[9.5px] font-extrabold tracking-wider text-teal-200">TOTAL PAID</p>
      <p className="mt-0.5 text-[18px] leading-tight font-extrabold">{money ? tk(money.total) : '…'}</p>
      <p className="mt-0.5 font-['Hind_Siliguri'] text-[11.5px] text-teal-100/90">
        {!money ? '' : money.n ? `${bn(money.n)}টা পেমেন্ট · শেষ ${bnDate(money.last!)}` : 'এখনো কোনো টাকা দেননি'}
      </p>
    </div>
  </div>
);

export const PaymentsBody: React.FC<{ money: CustMoney | null }> = ({ money }) => {
  const [all, setAll] = useState(false);
  if (!money) return <p className="text-slate-500">…</p>;
  if (!money.rows.length) return <p className="font-['Hind_Siliguri'] text-[12.5px] text-slate-500">এই Gmail থেকে এখনো কোনো টাকা আসেনি।</p>;
  const rows = all ? money.rows : money.rows.slice(0, 5);
  return (
    <div>
      {rows.map((r, i) => {
        const d = new Date(new Date(r.created_at).getTime() + 6 * 3600000);
        return (
          <div key={i} className="flex items-center gap-2 border-b border-slate-200 py-1.5 last:border-0">
            <span className="w-14 shrink-0 text-[10.5px] font-bold text-slate-500">{d.getUTCDate()} {MON[d.getUTCMonth()]}</span>
            <span className="min-w-0 flex-1 truncate text-[11.5px] font-semibold text-slate-800">{KT[r.kind]} · {r.method || 'Admin'}{r.months ? ` · ${r.months}m` : ''}</span>
            <b className="text-[12.5px] text-slate-900">{tk(r.amount)}</b>
          </div>
        );
      })}
      {!all && money.rows.length > 5 && <button type="button" onClick={() => setAll(true)} className="mt-1 text-[11.5px] font-extrabold text-teal-700">SHOW ALL {money.rows.length}</button>}
    </div>
  );
};

/** "Made with ROSE · myrosebd.com" under their website: ON = shown, OFF = hidden */
export const MadeWithRose: React.FC<{ email: string; storeIds: string[] }> = ({ email, storeIds }) => {
  const [hide, setHide] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  useEffect(() => {
    let on = true;
    void (async () => {
      const { data: f } = await supabase.from('website_user_flags').select('hide_rose').eq('email', email.toLowerCase()).maybeSingle();
      if (f && typeof (f as { hide_rose?: boolean }).hide_rose === 'boolean') { if (on) setHide((f as { hide_rose: boolean }).hide_rose); return; }
      if (!storeIds.length) { if (on) setHide(false); return; }
      const { data: s } = await supabase.from('stores').select('hide_rose').in('id', storeIds);
      if (on) setHide(((s as Array<{ hide_rose?: boolean }>) || []).some((x) => x.hide_rose === true));
    })();
    return () => { on = false; };
  }, [email, storeIds.join(',')]); // eslint-disable-line react-hooks/exhaustive-deps
  const shown = hide === false;
  const flip = async () => {
    if (hide === null) return;
    setBusy(true); setMsg('');
    const { error } = await supabase.rpc('admin_set_hide_rose', { p_email: email, p_hide: shown });
    setBusy(false);
    if (error) return setMsg(error.message);
    setHide(shown);
  };
  return (
    <div className="mt-1.5 flex items-center gap-3 rounded-xl border-2 border-dashed border-pink-300 bg-pink-50 px-3 py-2" data-testid="made-with-rose">
      <div className="min-w-0 flex-1">
        <p className="text-[12px] font-extrabold text-slate-900">"Made with ROSE · myrosebd.com"</p>
        <p className="font-['Hind_Siliguri'] text-[11.5px] leading-snug text-slate-500">ওনার ওয়েবসাইটের নিচে আমাদের নাম — এক চাপে চালু / বন্ধ{hide === true ? ' · বন্ধ থাকলে myrosebd.com-এর দোকানের তালিকাতেও দেখায় না' : ''}</p>
        {msg && <p className="text-[11px] text-rose-600">{msg}</p>}
      </div>
      <button type="button" role="switch" aria-checked={shown} disabled={busy || hide === null} onClick={() => void flip()} data-testid="made-with-rose-switch" className="flex shrink-0 items-center gap-2">
        <span className={`relative h-7 w-12 rounded-full transition ${shown ? 'bg-emerald-500' : 'bg-slate-300'}`}>
          <span className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all ${shown ? 'left-[22px]' : 'left-0.5'}`} />
        </span>
        <b className={`w-8 text-[11px] ${shown ? 'text-emerald-600' : 'text-slate-500'}`}>{busy || hide === null ? '…' : shown ? 'ON' : 'OFF'}</b>
      </button>
    </div>
  );
};
