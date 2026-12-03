/**
 * LOCKED (owner MD YOUSUF KHAN, Dec 3 2026 8:04 AM): SHOP CALENDAR inside the shop's website admin Dashboard
 * (customers' shops, demo shops, ROSE's own admin — the same StorePanel). No new bar in the menu.
 * A closed bar "CALENDAR · <month>"; tap → the month slides down and the cards below move down.
 * Green dot = orders that day, orange dot = a coupon ends that day. Tap a day → that day's orders, sales and coupons.
 * The data is the shop's own (orders, coupons), so ROSE already knows it — nothing is typed twice. Own file.
 */
import React, { useEffect, useState } from 'react';
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { supabase } from '../../lib/supabase';

type O = { created_at: string; total: number | string; status?: string };
const key = (t: number | string | Date) => new Date(t).toDateString();
const tk = (n: number) => `${Math.round(n).toLocaleString('en-IN')} Tk`;

export const ShopCalendar: React.FC<{ storeId: string; orders: O[]; onOrders: () => void }> = ({ storeId, orders, onOrders }) => {
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); });
  const [day, setDay] = useState('');
  const [coupons, setCoupons] = useState<Array<{ code: string; ends_at: string }>>([]);
  useEffect(() => {
    void supabase.from('store_coupons').select('code,ends_at').eq('store_id', storeId).eq('active', true).is('visitor', null).not('ends_at', 'is', null).limit(200)
      .then(({ data }) => setCoupons((data as Array<{ code: string; ends_at: string }>) || []));
  }, [storeId]);

  const live = orders.filter((o) => o.status !== 'cancelled');
  const ordersOn = (k: string) => live.filter((o) => key(o.created_at) === k);
  const couponsOn = (k: string) => coupons.filter((c) => key(c.ends_at) === k);
  const label = month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }).toUpperCase();
  const first = (month.getDay() + 1) % 7; // week starts Saturday
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const today = key(new Date());
  const move = (n: number) => { setDay(''); setMonth((m) => new Date(m.getFullYear(), m.getMonth() + n, 1)); };
  const selO = day ? ordersOn(day) : [];
  const selC = day ? couponsOn(day) : [];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm" data-testid="shop-calendar">
      <button type="button" onClick={() => setOpen((v) => !v)} className="flex w-full items-center gap-2 px-3 py-3 text-left">
        <CalendarDays className="h-[18px] w-[18px] text-emerald-600" />
        <span className="flex-1 text-[14px] font-extrabold text-slate-900">CALENDAR · {label}</span>
        <ChevronDown className={`h-4 w-4 text-slate-500 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
      </button>
      <div className={`grid transition-[grid-template-rows] duration-300 ease-out ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
        <div className="overflow-hidden">
          <div className="px-3 pb-3">
            <div className="flex items-center justify-between pb-1.5">
              <button type="button" onClick={() => move(-1)} className="p-1 text-slate-500" aria-label="Previous month"><ChevronLeft className="h-4 w-4" /></button>
              <span className="text-[12px] font-bold text-slate-700">{label}</span>
              <button type="button" onClick={() => move(1)} className="p-1 text-slate-500" aria-label="Next month"><ChevronRight className="h-4 w-4" /></button>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-[10.5px] text-slate-400">
              {['Sa', 'Su', 'Mo', 'Tu', 'We', 'Th', 'Fr'].map((d) => <span key={d}>{d}</span>)}
            </div>
            <div className="mt-1 grid grid-cols-7 gap-1">
              {Array.from({ length: first }, (_, i) => <span key={`e${i}`} />)}
              {Array.from({ length: days }, (_, i) => {
                const k = key(new Date(month.getFullYear(), month.getMonth(), i + 1));
                const n = ordersOn(k).length;
                const c = couponsOn(k).length;
                const sel = day === k;
                return (
                  <button key={k} type="button" onClick={() => setDay(sel ? '' : k)}
                    className={`flex h-10 flex-col items-center justify-center rounded-lg text-[12px] ${sel ? 'border border-emerald-500 bg-emerald-50 font-bold text-emerald-800' : k === today ? 'bg-slate-100 font-bold text-slate-900' : 'text-slate-700'}`}>
                    {i + 1}
                    <span className="mt-0.5 flex h-1.5 gap-0.5">
                      {n > 0 && <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />}
                      {c > 0 && <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="mt-2 flex gap-3 text-[10.5px] text-slate-500">
              <span><span className="mr-1 inline-block h-1.5 w-1.5 rounded-full bg-emerald-500" />Orders</span>
              <span><span className="mr-1 inline-block h-1.5 w-1.5 rounded-full bg-orange-500" />Coupon ends</span>
            </div>
            {day && (
              <div className="mt-2 rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-[12.5px] text-slate-800">
                <p className="font-bold">{new Date(day).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}</p>
                <p>{selO.length} orders · {tk(selO.reduce((a, o) => a + Number(o.total || 0), 0))}</p>
                {selC.map((c) => <p key={c.code} className="text-orange-700">Coupon {c.code} ends</p>)}
                {selO.length > 0 && <button type="button" onClick={onOrders} className="mt-1 text-[12px] font-bold text-emerald-700">VIEW ORDERS ›</button>}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
