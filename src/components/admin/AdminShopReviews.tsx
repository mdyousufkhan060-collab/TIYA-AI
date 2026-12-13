/**
 * Admin › 2.2 Shops › All shop reviews (owner MD YOUSUF KHAN OK, Dec 13 2026 22:52, mockup admin_all_shop_reviews_tab_mockup).
 * Own file. Every shop's product reviews in one list: 4 numbers on top, filter chips, one card per review. NAIRA's flag
 * (bad words · low stars with no order · empty 1 star) puts a review on top with a red line and the reason.
 * The admin only SEES and can HIDE a bad one (the owner gets a notice); approving and replying stay with each shop owner.
 * Server: rpc admin_shop_reviews / admin_hide_review (admin only).
 */
import React, { useEffect, useMemo, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { AskHost, askYes } from './AskDialog';

type Rev = { id: string; store_id: string; shop: string; slug: string; product: string | null; name: string | null; stars: number; body: string | null; reply: string | null; approved: boolean; admin_hidden: boolean; order_no: number | null; photos: number; created_at: string; flag: string | null };
type F = 'flagged' | 'all' | 'low' | 'photo' | string;

const stars = (n: number) => '★'.repeat(Math.max(0, Math.min(5, n))) + '☆'.repeat(5 - Math.max(0, Math.min(5, n)));
const day = (t: string) => new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
const chip = (on: boolean, red = false) =>
  `rounded-full px-3 py-1 text-[11.5px] font-semibold ${on ? (red ? 'bg-rose-600 text-white' : 'bg-[#3a9fc4] text-white') : red ? 'border border-rose-400/60 text-rose-500 dark:text-rose-300' : 'border border-slate-300 text-slate-600 dark:border-white/15 dark:text-slate-300'}`;

export const AdminShopReviews: React.FC<{ onOpenShop?: (storeId: string) => void }> = ({ onOpenShop }) => {
  const [rows, setRows] = useState<Rev[] | null>(null);
  const [err, setErr] = useState('');
  const [f, setF] = useState<F>('all');
  const [busy, setBusy] = useState('');
  const load = () => void supabase.rpc('admin_shop_reviews', { p_days: 30 }).then(({ data, error }) => {
    if (error) { setErr(error.message); setRows([]); return; }
    const list = (data as Rev[]) || [];
    setRows(list);
    if (list.some((r) => r.flag && !r.admin_hidden)) setF('flagged');
  });
  useEffect(load, []);
  const flagged = (rows || []).filter((r) => r.flag && !r.admin_hidden);
  const shops = useMemo(() => Array.from(new Set((rows || []).map((r) => r.shop))).slice(0, 12), [rows]);
  const shown = (rows || []).filter((r) => f === 'all' ? true : f === 'flagged' ? Boolean(r.flag && !r.admin_hidden) : f === 'low' ? r.stars <= 2 : f === 'photo' ? r.photos > 0 : r.shop === f);
  const avg = rows && rows.length ? (rows.reduce((a, r) => a + (r.stars || 0), 0) / rows.length).toFixed(1) : '–';
  const waiting = (rows || []).filter((r) => !r.approved && !r.admin_hidden).length;
  const hide = async (r: Rev) => {
    const why = r.flag || 'not fit for the shop';
    if (!(await askYes(`Hide this ${r.stars}★ review on ${r.shop}?\nIt goes off the shop and the owner is told: "${why}".`, true))) return;
    setBusy(r.id);
    const { error } = await supabase.rpc('admin_hide_review', { p_id: r.id, p_reason: why });
    setBusy('');
    if (error) { setErr(error.message); return; }
    load();
  };
  if (!rows) return <div className="flex items-center justify-center py-12 text-xs text-slate-500"><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading...</div>;
  const box = 'rounded-xl bg-slate-100 p-2.5 text-center dark:bg-white/[0.05]';
  return (
    <div className="space-y-3">
      <AskHost />
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <div className={box}><p className="text-[20px] font-bold">{rows.length}</p><p className="text-[11px] text-slate-500 dark:text-slate-400">reviews · 30 days</p></div>
        <div className={box}><p className="text-[20px] font-bold">{avg} ★</p><p className="text-[11px] text-slate-500 dark:text-slate-400">average</p></div>
        <div className={box}><p className={`text-[20px] font-bold ${flagged.length ? 'text-rose-500' : ''}`}>{flagged.length}</p><p className="text-[11px] text-slate-500 dark:text-slate-400">NAIRA flagged</p></div>
        <div className={box}><p className="text-[20px] font-bold">{waiting}</p><p className="text-[11px] text-slate-500 dark:text-slate-400">waiting owner OK</p></div>
      </div>
      <div className="flex flex-wrap gap-1.5">
        <button type="button" className={chip(f === 'flagged', true)} onClick={() => setF('flagged')}>⚠ Flagged {flagged.length}</button>
        <button type="button" className={chip(f === 'all')} onClick={() => setF('all')}>All</button>
        <button type="button" className={chip(f === 'low')} onClick={() => setF('low')}>1–2 ★</button>
        <button type="button" className={chip(f === 'photo')} onClick={() => setF('photo')}>With photo</button>
        {shops.map((s) => <button key={s} type="button" className={chip(f === s)} onClick={() => setF(s)}>{s}</button>)}
      </div>
      {err && <p className="text-[12px] text-rose-500">{err}</p>}
      {!shown.length && <p className="rounded-xl border border-dashed border-slate-300 py-8 text-center text-[12px] text-slate-500 dark:border-white/15 dark:text-slate-400">{rows.length ? 'Nothing here.' : 'No shop reviews in the last 30 days yet. They show here by themselves.'}</p>}
      {shown.map((r) => {
        const bad = Boolean(r.flag && !r.admin_hidden);
        return (
          <div key={r.id} className={`rounded-xl border bg-white p-3 dark:bg-[#11151E] ${bad ? 'border-2 border-rose-500' : 'border-slate-200 dark:border-white/[0.08]'}`} data-testid="shop-review">
            <div className="flex items-start justify-between gap-2">
              <p className="min-w-0 truncate text-[13px] font-bold text-slate-900 dark:text-white">{r.shop}{r.product ? ` · ${r.product}` : ''}</p>
              <span className="shrink-0 text-[13px] text-amber-500">{stars(r.stars)}</span>
            </div>
            {r.body && <p className="mt-1 whitespace-pre-wrap text-[12.5px] text-slate-700 dark:text-slate-200">{r.body}</p>}
            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
              {r.name || 'Customer'} · {day(r.created_at)}{r.order_no ? ` · order #${r.order_no}` : ''}{r.photos ? ` · ${r.photos} photo` : ''}
              {' · '}{r.admin_hidden ? <span className="text-rose-500">hidden by MY ROSE BD</span> : r.approved ? <span className="text-emerald-600 dark:text-emerald-400">✓ shown on the shop</span> : 'waiting owner OK'}
              {r.reply ? ' · owner replied' : ''}
            </p>
            {bad && <p className="mt-1 text-[11px] font-semibold text-rose-500">⚠ NAIRA: {r.flag}</p>}
            <div className="mt-2 flex gap-1.5">
              {onOpenShop && <button type="button" onClick={() => onOpenShop(r.store_id)} className="rounded-lg border border-slate-300 px-3 py-1.5 text-[11.5px] font-semibold text-slate-700 dark:border-white/15 dark:text-slate-200">OPEN SHOP ›</button>}
              {!r.admin_hidden && <button type="button" disabled={busy === r.id} onClick={() => void hide(r)} className="rounded-lg border border-rose-400 px-3 py-1.5 text-[11.5px] font-semibold text-rose-600 dark:text-rose-300">HIDE (owner is told)</button>}
            </div>
          </div>
        );
      })}
      <p className="text-center text-[11px] text-slate-500 dark:text-slate-400">Approve and reply stay with each shop owner · here you only see them and hide bad ones.</p>
    </div>
  );
};
