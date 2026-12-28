/** Dec 28 2026 18:45 (owner): the whole year in one look: 12 months of sales and profit, and the year's totals. Used by FASHION NETWORK (one shop, all shops, retail) and the shop's own page. Own file. */
import React, { useState } from 'react';
import { Bars } from './dash/MixHome';
import { FMonth, FPay, tk } from './fashionParts';

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const dhaka = (t: string | number | Date) => new Date(t).toLocaleDateString('en-CA', { timeZone: 'Asia/Dhaka' });

export const FashionYear: React.FC<{ months: FMonth[]; pays?: FPay[]; title: string; mine?: boolean; retail?: boolean }> = ({ months, pays, title, mine, retail }) => {
  const now = dhaka(Date.now()).slice(0, 4), years = Array.from(new Set([now, ...(months || []).map((x) => x.m.slice(0, 4))])).sort().reverse();
  const [y, setY] = useState(now);
  const mm = MON.map((_, i) => (months || []).find((x) => x.m === `${y}-${String(i + 1).padStart(2, '0')}`)), t = (k: keyof FMonth) => mm.reduce((a, x) => a + (Number(x?.[k]) || 0), 0);
  const paid = (pays || []).filter((p) => !p.undone && dhaka(p.created_at).slice(0, 4) === y).reduce((a, p) => a + Number(p.amount), 0);
  const cells: Array<[string, React.ReactNode]> = [['Orders', t('orders')], ['Pieces', t('pcs')], ['Sales', tk(t('sales'))]];
  if (!retail) cells.push([mine ? 'MY ROSE FASHION' : 'Our money', tk(t('ours'))], [mine ? 'My profit' : pays ? 'His profit' : 'Shops\' profit', tk(t('profit'))], pays ? [mine ? 'Received' : 'Paid to him', tk(paid)] : ['Returned', t('returned')]);
  return (
    <section className="c" data-testid="fn-year"><div className="h"><h3>{title}</h3><div className="rt">{!retail && <div className="lg"><span style={{ ['--c' as string]: 'var(--v)' } as React.CSSProperties}><i />Sales</span><span style={{ ['--c' as string]: 'var(--mut)' } as React.CSSProperties}><i className="ln" />Profit</span></div>}<select value={y} onChange={(e) => setY(e.target.value)} aria-label="Year">{years.map((v) => <option key={v}>{v}</option>)}</select></div></div>
      <Bars x={MON} tip={MON.map((m) => `${m} ${y}`)} a={mm.map((x) => Number(x?.sales) || 0)} b={mm.map((x) => Number(x?.profit) || 0)} two={retail ? '' : 'Profit'} at={y === now ? Number(dhaka(Date.now()).slice(5, 7)) - 1 : 11} />
      <div className={`yt ${retail ? 'th' : ''}`}>{cells.map(([l, v]) => <div key={l}><small>{l}</small><b className="n">{v}</b></div>)}</div></section>
  );
};
