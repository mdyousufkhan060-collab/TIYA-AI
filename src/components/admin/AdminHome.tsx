/**
 * 🔒 LOCKED (owner MD YOUSUF KHAN OK, Dec 4 2026 11:01, admin_dashboard_demo): the ADMIN dashboard — the first page of
 * ADMIN (only the 2 admins). All of myrosebd.com: shops sold, my income, active plans, plans ending in 7 days, a daily
 * chart (new shops + income), plans, newest shops, and all shops together today. Numbers come from the server
 * (admin_home_stats, is_admin only). Separate from the shop dashboard. Own file.
 */
import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { shopSite } from '../../lib/shopSite'; // Jan 1 2027: the address that really opens

type Day = { day: string; shops: number; income: number };
type Row = { name: string; slug: string; custom_domain: string | null; domain_ready: boolean; published: boolean; suspended: boolean; created_at: string; plan: string | null; amount: number | null; ends_at: string | null; orders_today: number };
type Stats = {
  shops: number; shops_today: number; live: number; income: number; income_today: number; active: number; trial: number; ending: number;
  pay_pending: number; ended: number; plans: Array<{ plan: string; n: number }>; daily: Day[]; newest: Row[];
  all_orders_today: number; all_sales_today: number; visitors_today: number;
};
const RANGES: Array<[string, number]> = [['7D', 7], ['30D', 30], ['90D', 90], ['1Y', 365]];
const USD_TK = 123;
const tk = (n: number) => `৳ ${Math.round(Number(n) || 0).toLocaleString('en-IN')}`;
const box = 'rounded-2xl border border-slate-200 bg-white p-3 text-slate-900 shadow-sm lg:p-4';

export const AdminHome: React.FC<{ onOpen?: (view: string) => void; compact?: boolean; light?: boolean }> = ({ onOpen, compact = false, light = false }) => {
  const [days, setDays] = useState(compact ? 14 : 30);
  const [s, setS] = useState<Stats | null>(null);
  const [err, setErr] = useState('');
  // 🔒 Dec 4 2026 12:03 (owner OK): the fast voice's real cost (server key) — admin_voice_cost()
  const [vc, setVc] = useState<{ today_usd: number; today_talks: number; month_usd: number; month_min: number } | null>(null);
  useEffect(() => { if (!compact) void supabase.rpc('admin_voice_cost').then(({ data }) => setVc((data as typeof vc) || null)); }, [compact]);
  useEffect(() => {
    let off = false;
    void (async () => {
      const { data, error } = await supabase.rpc('admin_home_stats', { p_days: days });
      if (off) return;
      if (error) setErr(error.message); else { setErr(''); setS(data as Stats); }
    })();
    return () => { off = true; };
  }, [days]);

  if (err) return <p className="rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs text-rose-700">{err}</p>;
  if (!s) return <div className="flex items-center justify-center py-10 text-xs text-slate-500"><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading…</div>;

  // 🔒 Dec 4 2026 11:28 (owner OK, admin_design_demo): the small dashboard on top of the admin menu (phone)
  if (compact) {
    const dd = s.daily || [];
    const useInc = dd.some((x) => Number(x.income) > 0);
    const val = (x: Day) => (useInc ? Number(x.income) : x.shops);
    const mx = Math.max(1, ...dd.map(val));
    const C = light ? { bg: '#ffffff', line: '#e5dfd2', tile: '#f7f4ee', sub: '#6b7080' } : { bg: 'linear-gradient(135deg,#1d2a40,#1a2234)', line: '#2a3650', tile: '#141c2b', sub: '#9aa7bb' };
    const k: Array<[string, string, string]> = [
      ['#e3a857', 'Shops sold', `${s.shops}${s.shops_today ? ` · +${s.shops_today}` : ''}`],
      ['#3fae7a', 'My income', tk(s.income)],
      ['#8b7be8', 'Active plans', `${s.active} · ${s.trial} trial`],
      ['#e0566b', 'Ending in 7 days', String(s.ending)],
    ];
    return (
      <button type="button" onClick={() => onOpen?.('dashboard')} data-testid="admin-home-mini" className="block w-full rounded-[18px] p-3 text-left" style={{ background: C.bg, border: `1px solid ${C.line}` }}>
        <p className="mb-2 flex items-center text-[12.5px]" style={{ color: C.sub }}>👑 Admin dashboard · today<span className="ml-auto text-[11.5px] font-bold text-[#8b7be8]">Open ›</span></p>
        <div className="grid grid-cols-2 gap-2">
          {k.map(([c, l, v]) => (
            <div key={l} className="rounded-xl px-3 py-2" style={{ background: C.tile }}>
              <span className="text-[11.5px]" style={{ color: C.sub }}><span className="mr-1.5 inline-block h-2 w-2 rounded-full" style={{ background: c }} />{l}</span>
              <b className="mt-0.5 block text-[19px] font-extrabold leading-tight">{v}</b>
            </div>
          ))}
        </div>
        <div className="mt-2.5 flex h-10 items-end gap-1">
          {dd.map((x) => <span key={x.day} className="flex-1 rounded-t" style={{ height: `${Math.max(6, (val(x) / mx) * 100)}%`, background: '#e3a857', opacity: 0.85 }} />)}
        </div>
      </button>
    );
  }

  const d = s.daily || [];
  const maxS = Math.max(1, ...d.map((x) => x.shops));
  const maxI = Math.max(1, ...d.map((x) => Number(x.income)));
  const W = 600, H = 170, bw = Math.max(2, (W / Math.max(1, d.length)) * 0.6);
  const xOf = (i: number) => (i + 0.5) * (W / Math.max(1, d.length));
  const line = d.map((x, i) => `${xOf(i)},${H - 6 - (Number(x.income) / maxI) * (H - 20)}`).join(' ');
  const lab = (k: string) => new Date(k).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  const cards: Array<[string, string, string, string, string, string]> = [
    ['🏬', String(s.shops), 'Shops sold (total)', `+${s.shops_today} today`, '#f59e0b', 'website_access'],
    ['💰', tk(s.income), `My income · today ${tk(s.income_today)}`, s.pay_pending ? `${s.pay_pending} to approve` : '', '#22c55e', 'wb_payments'],
    ['⭐', String(s.active), `Active plans · ${s.trial} on trial`, `${s.live} live`, '#8b5cf6', 'website_access'],
    ['⏰', String(s.ending), 'Plans ending in 7 days', s.ending ? 'call them' : '', '#ef4444', 'website_access'],
  ];
  const status = (r: Row) => {
    if (r.suspended) return ['Suspended', 'bg-rose-100 text-rose-700'];
    if (r.ends_at && new Date(r.ends_at).getTime() < Date.now()) return ['Ended', 'bg-rose-100 text-rose-700'];
    if (r.ends_at && new Date(r.ends_at).getTime() < Date.now() + 7 * 864e5) return [`Ends in ${Math.max(0, Math.ceil((new Date(r.ends_at).getTime() - Date.now()) / 864e5))} days`, 'bg-amber-100 text-amber-700'];
    if (r.plan === 'trial') return ['Trial', 'bg-amber-100 text-amber-700'];
    return r.published ? ['LIVE', 'bg-emerald-100 text-emerald-700'] : ['Draft', 'bg-slate-100 text-slate-600'];
  };

  return (
    <div className="space-y-3" data-testid="admin-home">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-[22px] font-extrabold">👑 Admin dashboard</h2>
          <p className="text-[12.5px] opacity-70">পুরো myrosebd.com — কত ওয়েবসাইট বিক্রি হলো, কার কী অবস্থা</p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4 lg:gap-4">
        {cards.map(([ic, v, l, tag, c, go]) => (
          <button key={l} type="button" onClick={() => onOpen?.(go)} className="relative overflow-hidden rounded-2xl border p-3 text-left lg:p-4" style={{ background: `${c}14`, borderColor: `${c}33` }}>
            <span className="text-[22px]">{ic}</span>
            {tag && <span className="absolute right-3 top-3 text-[11.5px] font-extrabold" style={{ color: c }}>{tag}</span>}
            <p className="mt-1 text-[20px] font-extrabold lg:text-[26px]">{v}</p>
            <p className="text-[12px] opacity-70">{l}</p>
          </button>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-3 [&>*]:min-w-0">
        <div className={`${box} lg:col-span-2`}>
          <div className="flex items-center justify-between">
            <p className="text-[15px] font-extrabold">📈 Daily — new shops & income</p>
            <div className="flex gap-1">
              {RANGES.map(([l, n]) => (
                <button key={l} type="button" onClick={() => setDays(n)} className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${days === n ? 'bg-violet-600 text-white' : 'border border-slate-200 text-slate-600'}`}>{l}</button>
              ))}
            </div>
          </div>
          <svg viewBox={`0 0 ${W} ${H}`} className="mt-2 h-44 w-full" preserveAspectRatio="none">
            {d.map((x, i) => <rect key={x.day} x={xOf(i) - bw / 2} y={H - (x.shops / maxS) * (H - 20)} width={bw} height={(x.shops / maxS) * (H - 20)} fill="#fcd34d"><title>{`${lab(x.day)} · ${x.shops} shops · ${tk(x.income)}`}</title></rect>)}
            {d.length > 1 && <polyline points={line} fill="none" stroke="#ec4899" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />}
          </svg>
          <div className="flex justify-between text-[10px] text-slate-500">
            {d.length > 0 && [0, Math.floor(d.length / 3), Math.floor((2 * d.length) / 3), d.length - 1].map((i, k) => <span key={k}>{lab(d[i].day)}</span>)}
          </div>
          <p className="mt-1 text-[11px] text-slate-500">🟨 new shops · 🩷 income</p>
        </div>
        <div className={box}>
          <p className="mb-2 text-[15px] font-extrabold">⭐ Plans</p>
          {(s.plans || []).map((p) => <p key={p.plan} className="flex justify-between py-1 text-[13px] capitalize"><span>{p.plan === 'trial' ? 'Free trial' : p.plan}</span><b>{p.n}</b></p>)}
          <p className="flex justify-between py-1 text-[13px]"><span>Ended / unpaid</span><b className="text-rose-600">{s.ended}</b></p>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-3 [&>*]:min-w-0">
        <div className={`${box} lg:col-span-2`}>
          <div className="mb-1 flex items-center justify-between">
            <p className="text-[15px] font-extrabold">🏬 Newest shops</p>
            <button type="button" onClick={() => onOpen?.('website_access')} className="text-[12px] font-bold text-amber-600">All shops →</button>
          </div>
          {(s.newest || []).map((r) => {
            const [t, cls] = status(r);
            return (
              <div key={r.slug} className="flex items-center gap-2 border-b border-slate-100 py-2 text-[12.5px] last:border-0">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold">{r.name}</p>
                  <p className="truncate text-[11px] text-slate-500">{r.custom_domain && r.domain_ready ? r.custom_domain : `${shopSite(r)}`}</p>
                </div>
                <span className="w-16 capitalize text-slate-600">{r.plan || '—'}</span>
                <span className="w-16 text-right">{r.amount ? tk(r.amount) : '—'}</span>
                <span className="w-10 text-right" title="orders today">{r.orders_today}</span>
                <span className={`rounded-full px-2 py-0.5 text-[10.5px] font-bold ${cls}`}>{t}</span>
              </div>
            );
          })}
        </div>
        <div className={box}>
          <p className="mb-2 text-[15px] font-extrabold">📦 All shops together · today</p>
          {([['Orders', String(s.all_orders_today)], ['Sales', tk(s.all_sales_today)], ['Visitors', String(s.visitors_today)], ['Payments to approve', String(s.pay_pending)]] as Array<[string, string]>).map(([l, v]) => (
            <p key={l} className="flex justify-between py-1 text-[13px]"><span>{l}</span><b>{v}</b></p>
          ))}
          {vc && (
            <>
              <p className="mt-2 border-t border-slate-100 pt-2 text-[13px] font-extrabold">🎙 Fast voice cost (server key)</p>
              <p className="flex justify-between py-1 text-[13px]"><span>Today · {vc.today_talks} talks</span><b>{tk(Number(vc.today_usd) * USD_TK)}</b></p>
              <p className="flex justify-between py-1 text-[13px]"><span>30 days</span><b>{tk(Number(vc.month_usd) * USD_TK)}</b></p>
              <p className="flex justify-between py-1 text-[13px]"><span>Real cost / minute</span><b>{vc.month_min ? `৳ ${((Number(vc.month_usd) * USD_TK) / vc.month_min).toFixed(2)}` : '—'}</b></p>
              <p className="text-[10.5px] text-slate-500">Customer pays ৳ 8 / minute · $1 ≈ ৳ {USD_TK}</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
