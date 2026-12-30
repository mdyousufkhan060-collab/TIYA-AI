/**
 * 🔒 Dec 13 2026 19:15 (owner MD YOUSUF KHAN OK, mockup meta-real-sales-exclude-mockup · ARIN's lane): REAL SALES → META.
 * Shown inside WEBSITE ADMIN › TRACKING & PIXELS under the Meta card. No button: the server (function real-sales, every
 * 10 min) sends confirmed / delivered orders to the shop's own Pixel as ConfirmedPurchase / DeliveredPurchase. This box
 * only shows what was sent (last 30 days) and the one Ads Manager setting. Own file; RPC store_real_sales_stats.
 */
import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

type Stats = { confirmed: number; delivered: number; not_sent: number; cancelled?: number; failed: number; ready: boolean };

export const RealSalesBox: React.FC<{ storeId: string }> = ({ storeId }) => {
  const [s, setS] = useState<Stats | null>(null);
  useEffect(() => {
    void supabase.rpc('store_real_sales_stats', { p_store: storeId }).then(({ data }) => setS((data as Stats) || null), () => undefined);
  }, [storeId]);
  if (!s) return null;
  const box = 'flex-1 rounded-[10px] bg-[#0f1320] px-2.5 py-2 text-[10.5px] text-slate-400';
  return (
    <div className="mt-3 rounded-xl border border-pink-400/40 bg-pink-500/[0.06] p-2.5" data-testid="real-sales">
      <div className="flex items-center gap-2">
        <b className="text-[12.5px] tracking-wide text-white">REAL SALES → META · TIKTOK · GOOGLE</b>
        <span className={`rounded-full px-2 py-0.5 text-[10.5px] font-bold ${s.ready ? 'bg-emerald-500/20 text-emerald-300' : 'bg-white/10 text-slate-300'}`}>{s.ready ? 'AUTO ✓' : 'NEEDS PIXEL + TOKEN'}</span>
      </div>
      <p className="mt-0.5 text-[10.5px] text-slate-400">Sent by itself when an order is confirmed, delivered, cancelled or returned, so the ads learn from real buyers</p>
      <div className="mt-2 flex gap-2">
        <div className={box}>Confirmed<b className="block text-[17px] text-white">{s.confirmed}</b></div>
        <div className={box}>Delivered<b className="block text-[17px] text-white">{s.delivered}</b></div>
        <div className={box}>Cancelled / returned<b className="block text-[17px] text-white">{s.cancelled ?? 0}</b></div>
      </div>
      {s.failed > 0 && <p className="mt-1.5 text-[10.5px] text-amber-300">{s.failed} could not be sent this week — check the CAPI token above.</p>}
      <p className="mt-1.5 text-[10.5px] text-slate-400">Tip: in Ads Manager set the ad set to optimise for <b className="text-white">ConfirmedPurchase</b> (shows there after the first one is sent).</p>
    </div>
  );
};
