/**
 * LOCKED (owner MD YOUSUF KHAN, Dec 3 2026 9:26 AM, approved mockup): COST & PROFIT — inside Admin › AI Key & Billing,
 * under the keys (no new bar). Reads api_usage_logs (every Premium call: tiya-premium + rose-stt) and premium_payments
 * through the admin-only RPC admin_cost_profit. USD costs are ESTIMATES; check the month against Google's Spend page.
 * Own file. Change only when the owner asks.
 */
import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';

const TK_PER_USD = 122; // approximate; Google bills in USD
type U = { id: string; email: string | null; cost: number; paid: number };
type D = { cost: number; paid: number; voice_n: number; text_n: number; by_kind: Record<string, number>; voice_cost: number; text_cost: number; users: U[] };
const RANGES: Array<[string, number]> = [['TODAY', 1], ['7D', 7], ['30D', 30]];
const tk = (n: number) => `${Math.round(n).toLocaleString('en-IN')} Tk`;
const usd = (n: number) => `$${Number(n || 0).toFixed(2)}`;

export const AdminCostProfit: React.FC = () => {
  const [days, setDays] = useState(30);
  const [d, setD] = useState<D | null>(null);
  const [err, setErr] = useState('');
  useEffect(() => {
    setD(null);
    void supabase.rpc('admin_cost_profit', { p_days: days }).then(({ data, error }) => {
      if (error) setErr(error.message);
      else setD(data as D);
    });
  }, [days]);

  const card = 'bg-slate-100 p-2.5 dark:bg-white/5';
  const costTk = (d?.cost || 0) * TK_PER_USD;
  const profit = (d?.paid || 0) - costTk;
  const perVoice = d && d.voice_n ? (d.voice_cost * TK_PER_USD) / d.voice_n : 0;
  const perText = d && d.text_n ? (d.text_cost * TK_PER_USD) / d.text_n : 0;
  const losing = (d?.users || []).filter((u) => u.paid > 0 && u.cost * TK_PER_USD > u.paid);

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-white/[0.03]" data-testid="admin-cost-profit">
      <div className="flex items-center justify-between">
        <p className="text-[14px] font-extrabold tracking-wide text-slate-900 dark:text-white">COST &amp; PROFIT</p>
        <div className="flex gap-1">
          {RANGES.map(([l, n]) => (
            <button key={l} type="button" onClick={() => setDays(n)} className={`px-2 py-1 text-[10.5px] font-bold ${days === n ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900' : 'text-slate-500'}`}>{l}</button>
          ))}
        </div>
      </div>
      {err && <p className="mt-2 text-[12px] text-rose-500">{err}</p>}
      {!d && !err && <div className="grid place-items-center py-6"><Loader2 className="h-5 w-5 animate-spin text-teal-500" /></div>}
      {d && (
        <>
          <div className="mt-3 grid grid-cols-2 gap-2 text-[12px] text-slate-600 dark:text-slate-300">
            <div className={card}>AI cost<p className="text-[17px] font-extrabold text-slate-900 dark:text-white">{usd(d.cost)}</p><span className="text-[11px]">≈ {tk(costTk)}</span></div>
            <div className={card}>Customers paid<p className="text-[17px] font-extrabold text-slate-900 dark:text-white">{tk(d.paid)}</p></div>
            <div className={card}>Profit<p className={`text-[17px] font-extrabold ${profit < 0 ? 'text-rose-500' : 'text-emerald-600'}`}>{profit < 0 ? '−' : ''}{tk(Math.abs(profit))}</p></div>
            <div className={card}>Cost per voice reply<p className="text-[17px] font-extrabold text-slate-900 dark:text-white">{perVoice ? `${perVoice.toFixed(1)} Tk` : '—'}</p><span className="text-[11px]">text reply {perText ? `${perText.toFixed(2)} Tk` : '—'}</span></div>
          </div>
          <p className="mt-3 text-[10.5px] font-bold tracking-wider text-slate-500">WHERE IT GOES</p>
          {([['Thinking (Gemini / Groq)', 'think'], ['Voice (Gemini Live / Chirp)', 'voice'], ['Listening', 'listen']] as const).map(([l, k]) => (
            <div key={k} className="flex justify-between py-0.5 text-[12.5px] text-slate-800 dark:text-slate-100"><span>{l}</span><span>{usd(d.by_kind?.[k] || 0)}</span></div>
          ))}
          <p className="mt-3 text-[10.5px] font-bold tracking-wider text-slate-500">PER CUSTOMER</p>
          {d.users.length === 0 && <p className="py-2 text-[12px] text-slate-400">এখনো কোনো হিসাব জমা হয়নি। Premium কথা হলেই এখানে দেখাবে।</p>}
          {d.users.map((u) => {
            const c = u.cost * TK_PER_USD;
            const p = u.paid - c;
            return (
              <div key={u.id} className="flex items-center justify-between gap-2 border-t border-slate-100 py-1.5 text-[12px] dark:border-white/10">
                <span className="min-w-0 truncate text-slate-800 dark:text-slate-100">{u.email || u.id.slice(0, 8)}</span>
                <span className="shrink-0 text-slate-500">cost {tk(c)} · paid {tk(u.paid)} · <b className={p < 0 ? 'text-rose-500' : 'text-emerald-600'}>{p < 0 ? '−' : '+'}{Math.round(Math.abs(p))}</b></span>
              </div>
            );
          })}
          {losing.length > 0 && (
            <p className="mt-2 bg-amber-50 px-3 py-2 text-[12px] text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">ROSE: {losing.length} জন গ্রাহকে লোকসান হচ্ছে। তাদের প্যাকেজের দাম খরচের চেয়ে কম পড়ছে।</p>
          )}
          <p className="mt-2 text-[10.5px] text-slate-400">ডলারের হিসাব আনুমানিক (১ ডলার ≈ {TK_PER_USD} টাকা)। মাসে একবার Google AI Studio › Spend-এর আসল অংকের সাথে মিলিয়ে নিন। অ্যাডমিনের নিজের ব্যবহারও এখানে যোগ হয়।</p>
        </>
      )}
    </div>
  );
};
