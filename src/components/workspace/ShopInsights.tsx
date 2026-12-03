/**
 * LOCKED (owner MD YOUSUF KHAN, Dec 3 2026 7:55 AM, approved mockup): REVENUE FORECAST + LOW STOCK ALERT.
 * Two cards inside the SAME dashboards (no new bar): ROSE › SHOP DASHBOARD and every shop's website admin Dashboard
 * (customers' shops, demo shops, ROSE's own admin) — one file, so all of them are always the same.
 * - Forecast: the last 30 days of real orders, and the next 30 days at the same pace (with the last 2 weeks' trend).
 * - Low stock: products with stock 3 or less; ROSE says how many to bring (about 2 weeks of sales, at least 5).
 * Change only when the owner asks.
 */
import React, { useMemo } from 'react';
import { AlertTriangle, TrendingUp } from 'lucide-react';

type O = { created_at: string; total: number | string; status?: string; items?: Array<{ name: string; q?: number }> | null };
type P = { name?: string; stock: number | null; active: boolean };

const tk = (n: number) => `${Math.round(n).toLocaleString('en-IN')} Tk`;
const DAY = 864e5;

export const ShopInsights: React.FC<{ orders: O[]; products: P[]; onStock: () => void; card: string }> = ({ orders, products, onStock, card }) => {
  const v = useMemo(() => {
    const live = orders.filter((o) => o.status !== 'cancelled');
    const today0 = new Date(new Date().setHours(0, 0, 0, 0)).getTime();
    const dayTk = (i: number) => {
      // i = 0 is today, 29 = 29 days ago
      const from = today0 - i * DAY;
      return live.filter((o) => { const t = new Date(o.created_at).getTime(); return t >= from && t < from + DAY; }).reduce((a, o) => a + Number(o.total || 0), 0);
    };
    const actual = Array.from({ length: 30 }, (_, k) => dayTk(29 - k));
    const prev30 = Array.from({ length: 30 }, (_, k) => dayTk(59 - k)).reduce((a, b) => a + b, 0);
    const last30 = actual.reduce((a, b) => a + b, 0);
    const avg = (l: number[]) => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : 0);
    const recent = avg(actual.slice(16));
    const before = avg(actual.slice(2, 16));
    const g = before > 0 ? Math.max(-0.5, Math.min(0.5, (recent - before) / before)) : 0;
    const base = recent || avg(actual);
    const forecast = Array.from({ length: 30 }, (_, i) => Math.max(0, base * (1 + (g * (i + 1)) / 30)));
    const next = forecast.reduce((a, b) => a + b, 0);
    const pct = last30 ? Math.round(((next - last30) / last30) * 100) : 0;

    // sold per product in the last 30 days
    const sold = new Map<string, number>();
    live.filter((o) => new Date(o.created_at).getTime() >= today0 - 29 * DAY).forEach((o) => (o.items || []).forEach((i) => sold.set(i.name, (sold.get(i.name) || 0) + Number(i.q || 0))));
    const low = products
      .filter((p) => p.active && p.stock !== null && p.stock !== undefined && Number(p.stock) <= 3)
      .map((p) => {
        const perDay = (sold.get(p.name || '') || 0) / 30;
        return { name: p.name || 'Product', stock: Number(p.stock), bring: Math.max(5, Math.ceil(perDay * 14) - Number(p.stock)) };
      })
      .sort((a, b) => a.stock - b.stock)
      .slice(0, 6);
    return { actual, forecast, next, pct, last30, low, any: last30 > 0 || prev30 > 0 };
  }, [orders, products]);

  // the chart: 30 real days (solid) then 30 forecast days (dashed)
  const all = [...v.actual, ...v.forecast];
  const max = Math.max(1, ...all);
  const pt = (val: number, i: number) => `${(i / 59) * 300},${76 - (val / max) * 68}`;
  const real = v.actual.map(pt).join(' ');
  const fut = [v.actual[29], ...v.forecast].map((val, i) => pt(val, i + 29)).join(' ');
  const fmt = (d: number) => new Date(Date.now() + d * DAY).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

  return (
    <div className="grid gap-3 xl:grid-cols-2" data-testid="shop-insights">
      <div className={card}>
        <p className="mb-1 flex items-center gap-1.5 text-[14px] font-extrabold text-slate-900 dark:text-white"><TrendingUp className="h-4 w-4 text-violet-500" /> REVENUE FORECAST</p>
        {!v.any ? (
          <p className="py-4 text-[12px] text-slate-400">বিক্রি শুরু হলে ROSE সামনের ৩০ দিনের হিসাব দেখাবে।</p>
        ) : (
          <>
            <svg viewBox="0 0 300 80" preserveAspectRatio="none" className="block h-32 w-full lg:h-40">
              <line x1="147.5" x2="147.5" y1="0" y2="80" stroke="#94a3b8" strokeWidth="0.6" vectorEffect="non-scaling-stroke" />
              <polyline fill="none" stroke="#16a34a" strokeWidth="2.2" vectorEffect="non-scaling-stroke" points={real} />
              <polyline fill="none" stroke="#7c3aed" strokeWidth="2.2" strokeDasharray="5 4" vectorEffect="non-scaling-stroke" points={fut} />
            </svg>
            <div className="mt-1 flex justify-between text-[10px] text-slate-400"><span>{fmt(-29)}</span><span>Today</span><span>{fmt(30)}</span></div>
            <div className="mt-1 flex flex-wrap gap-x-3 text-[11px] text-slate-500"><span className="text-emerald-600">— Actual (last 30 days)</span><span className="text-violet-600">- - Next 30 days</span></div>
            <p className="mt-2 text-[13px] text-slate-800 dark:text-slate-100">
              Next 30 days about <b>{tk(v.next)}</b>{' '}
              {v.last30 > 0 && <span className={`text-[11.5px] font-bold ${v.pct < 0 ? 'text-rose-500' : 'text-emerald-600'}`}>{v.pct < 0 ? '▼' : '▲'} {Math.abs(v.pct)}%</span>}
            </p>
          </>
        )}
      </div>
      <div className={card}>
        <p className="mb-1 flex items-center gap-1.5 text-[14px] font-extrabold text-slate-900 dark:text-white"><AlertTriangle className="h-4 w-4 text-amber-500" /> LOW STOCK ALERT</p>
        {v.low.length === 0 ? (
          <p className="py-4 text-[12px] text-emerald-600">✅ সব পণ্যের স্টক ঠিক আছে।</p>
        ) : (
          <>
            {v.low.map((p) => (
              <div key={p.name} className="flex items-center justify-between gap-2 border-t border-slate-100 py-1.5 text-[12.5px] first:border-0 dark:border-white/10">
                <span className="truncate text-slate-800 dark:text-slate-100">{p.name}</span>
                <span className="shrink-0 text-slate-500">Stock <b className="text-rose-500">{p.stock}</b> · Order <b className="text-slate-900 dark:text-white">{p.bring}</b></span>
              </div>
            ))}
            <div className="mt-2 flex flex-wrap items-center gap-2 bg-amber-50 px-3 py-2 text-[12px] text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">
              <span className="min-w-0 flex-1">ROSE: {v.low.length}টা পণ্য শেষ হয়ে যাচ্ছে। বিক্রির গতি দেখে কত আনবেন বলে দিলাম।</span>
              <button type="button" onClick={onStock} className="shrink-0 font-extrabold" data-testid="insights-stock">UPDATE STOCK ›</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
