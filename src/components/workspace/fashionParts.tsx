/** Shared by FashionNetwork (our dashboard) and SellOurProducts (the shop's own page). Own file. */
import React from 'react';
import './fashion-net.css';

export type FLine = { name: string; opt: string; q: number; ours: number; sold: number; img?: string };
export type FOrder = { no: number; ono: number; sno?: number; shop?: string; items: FLine[]; pcs: number; sold: number; ours: number; profit: number; state: string; cash: 'us' | 'shop'; mixed: boolean; created_at: string; due: number };
export type FPay = { id: string; amount: number; method: string; trx: string; note: string; undone: boolean; created_at: string };
export type FShop = {
  id: string; name: string; slug: string; city: string; logo: string; phone: string; active: boolean; profit: number; take_all: boolean; joined: string; code: string; products: number;
  today_n: number; today_sales: number; today_ours: number; today_profit: number; orders: number; pcs: number; sales: number; ours: number; delivered: number; delivered_pcs: number; returned: number; cancelled: number; running: number;
  coming: number; earned: number; paid: number; balance: number;
};
export type FFull = FShop & { boss: boolean; can: boolean; list: FOrder[]; pays: FPay[]; top: Array<{ name: string; q: number }> };

export const tk = (n: number) => (n < 0 ? '-' : '') + '৳' + Math.abs(Math.round(Number(n) || 0)).toLocaleString('en-IN');
export const day = (t: string) => new Date(t).toLocaleString('en-GB', { timeZone: 'Asia/Dhaka', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true });
export const pic = (u?: string | null, w = 100) => (!u ? '' : /^(https?:|data:|\/)/.test(u) ? u : `https://images.unsplash.com/${u}?w=${w}&h=${w}&q=55&auto=format&fit=crop`);
const ST: Record<string, [string, string]> = { new: ['NEW', 'ac'], confirmed: ['CONFIRMED', 'ac'], packed: ['PACKED', ''], shipped: ['SENT', ''], delivered: ['DELIVERED', 'ok'], returned: ['RETURNED', 'bad'], cancelled: ['CANCELLED', 'bad'] };
export const State: React.FC<{ s: string }> = ({ s }) => <span className={'tg ' + (ST[s]?.[1] || '')}>{ST[s]?.[0] || s}</span>;
export const lineText = (l: FLine[]) => (l || []).map((i) => `${i.name}${i.opt ? ` · ${i.opt}` : ''} × ${i.q}`).join(', ');

/** the shop's orders of our products, newest first: what the customer paid, ours, his profit */
export const Sales: React.FC<{ list: FOrder[]; title?: string }> = ({ list, title = 'ORDERS' }) => (
  <div className="bx">
    <div className="hd"><h3>{title}</h3><small>{list.length ? `last ${list.length}` : ''}</small></div>
    {!list.length && <p className="no">No order yet.</p>}
    {list.map((o) => (
      <div className="ro" key={o.ono} data-testid="fn-order">
        <div className="m"><b>{lineText(o.items)}</b><small>#{o.no} · {day(o.created_at)}{o.cash === 'shop' ? ' · paid to the shop' : ''}{o.mixed ? ' · with own products' : ''}</small></div>
        <div className="v">{tk(o.sold)}<small>our {tk(o.ours)} · profit <span className={o.state === 'returned' || o.state === 'cancelled' ? '' : 'ok'}>{tk(o.state === 'returned' || o.state === 'cancelled' ? 0 : o.profit)}</span></small></div>
        <State s={o.state} />
      </div>
    ))}
  </div>
);
export const Pays: React.FC<{ list: FPay[]; undo?: (p: FPay) => void }> = ({ list, undo }) => (
  <div className="bx">
    <div className="hd"><h3>PAYMENTS</h3></div>
    {!list.length && <p className="no">No payment yet.</p>}
    {list.map((p) => (
      <div className="ro" key={p.id} style={p.undone ? { opacity: 0.55 } : undefined}>
        <div className="m"><b>{[p.method, p.trx].filter(Boolean).join(' · ') || 'Paid'}</b><small>{day(p.created_at)}{p.note ? ` · ${p.note}` : ''}{p.undone ? ' · taken back' : ''}</small></div>
        <div className="v ok">{p.undone ? <s>{tk(p.amount)}</s> : tk(p.amount)}</div>
        {undo && !p.undone && <button type="button" className="bt" onClick={() => undo(p)}>UNDO</button>}
      </div>
    ))}
  </div>
);
