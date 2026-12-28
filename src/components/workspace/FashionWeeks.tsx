/** 🔒 Dec 28 2026 23:29 (owner): every day (last 7) and every week (Saturday to Friday, a whole year) of one shop: orders, pieces, sales, his profit, what was paid. Never wiped by CLEAR. Own file. */
import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { tk } from './fashionParts';

type D = { d: string; orders: number; pcs: number; sales: number; profit?: number; due?: number; paid?: number };
const dm = (d: string, add = 0, o: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' }) => new Date(Date.parse(`${d}T00:00:00Z`) + add * 86400000).toLocaleDateString('en-GB', { timeZone: 'UTC', ...o });
export const FashionWeeks: React.FC<{ id: string; mine?: boolean; tick?: number }> = ({ id, mine, tick }) => {
  const [w, setW] = useState<{ days: D[]; weeks: D[] } | null>(null), [k, setK] = useState<'weeks' | 'days'>('weeks');
  useEffect(() => { let live = true; void supabase.rpc('fashion_weeks', { p_store: id }).then(({ data }) => { if (live && data) setW(data as { days: D[]; weeks: D[] }); }); return () => { live = false; }; }, [id, tick]);
  if (!w) return null;
  const l = (k === 'weeks' ? w.weeks : w.days) || [];
  return (
    <section className="c" data-testid="fn-weeks"><div className="h"><h3>{k === 'weeks' ? 'Every Week' : 'Every Day'}</h3><div className="rt"><select value={k} onChange={(e) => setK(e.target.value as 'weeks' | 'days')} aria-label="Weeks or days"><option value="weeks">Weeks</option><option value="days">Last 7 days</option></select></div></div>
      {!l.length ? <p className="em">কিছু বিক্রি হলে এখানে দেখাবে।</p> : <div className="tw"><table className="wk"><thead><tr><th>{k === 'weeks' ? 'Week' : 'Day'}</th><th>Orders</th><th>Pieces</th><th>Sales</th><th>{mine ? 'My profit' : 'His profit'}</th>{k === 'weeks' && <th>{mine ? 'Received' : 'Paid'}</th>}</tr></thead><tbody>
        {l.map((x) => <tr key={x.d} style={{ cursor: 'default' }}><td>{k === 'weeks' ? `${dm(x.d)} – ${dm(x.d, 6)}` : dm(x.d, 0, { weekday: 'short', day: 'numeric', month: 'short' })}</td><td className="n">{x.orders}</td><td className="n">{x.pcs}</td><td className="n">{tk(x.sales)}</td><td className="n gt">{tk(Number(k === 'weeks' ? x.due : x.profit))}</td>{k === 'weeks' && <td className="n">{tk(Number(x.paid))}</td>}</tr>)}
      </tbody></table></div>}
      {k === 'weeks' && l.length > 0 && <p className="em">লাভ গোনা হয় পার্সেল ডেলিভারি হলে।</p>}
    </section>
  );
};
