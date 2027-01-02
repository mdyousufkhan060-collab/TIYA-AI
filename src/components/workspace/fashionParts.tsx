/** Shared by FashionNetwork (our dashboard) and SellOurProducts (the shop's own page). Look = the shop DASHBOARD (dash/mixHome.css). Own file. */
import React from 'react';
import './dash/mixHome.css';
import './fashion-net.css';

export type FLine = { name: string; opt: string; q: number; ours: number; sold: number; img?: string };
export type FOrder = { no: number; ono: number; sno?: number; shop?: string; items: FLine[]; pcs: number; sold: number; ours: number; profit: number; state: string; cash: 'us' | 'shop'; mixed: boolean; created_at: string; due: number; courier?: string | null; tracking?: string | null };
export type FPay = { id: string; amount: number; method: string; trx: string; note: string; undone: boolean; created_at: string };
export type FShop = {
  id: string; name: string; slug: string; city: string; logo: string; phone: string; active: boolean; profit: number; take_all: boolean; access?: boolean; joined: string; code: string; products: number;
  today_n: number; today_sales: number; today_ours: number; today_profit: number; orders: number; pcs: number; sales: number; ours: number; delivered: number; delivered_pcs: number; returned: number; cancelled: number; running: number;
  coming: number; earned: number; paid: number; balance: number; all: number; waiting: number; road: number; sent: number;
};
export type FMonth = { m: string; orders: number; pcs: number; sales: number; ours?: number; profit?: number; returned?: number };
export type FFull = FShop & { boss: boolean; can: boolean; list: FOrder[]; pays: FPay[]; months: FMonth[]; top: Array<{ name: string; q: number }> };

type CSS = React.CSSProperties;
export const col = (c: string) => ({ ['--c' as string]: `var(${c})` }) as CSS;
export const tk = (n: number) => (n < 0 ? '−' : '') + '৳' + Math.abs(Math.round(Number(n) || 0)).toLocaleString('en-IN');
export const day = (t: string) => new Date(t).toLocaleString('en-GB', { timeZone: 'Asia/Dhaka', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true });
export const pic = (u?: string | null, w = 100) => (!u ? '' : /^(https?:|data:|\/)/.test(u) ? u : `https://images.unsplash.com/${u}?w=${w}&h=${w}&q=55&auto=format&fit=crop`);
const ST: Record<string, [string, string]> = { new: ['New', 'New'], confirmed: ['Confirmed', 'Processing'], packed: ['Packed', 'Processing'], shipped: ['On the way', 'Processing'], delivered: ['Delivered', 'Delivered'], returned: ['Returned', 'Returned'], cancelled: ['Cancelled', 'Cancelled'] };
export const State: React.FC<{ s: string }> = ({ s }) => <span className={`pi ${ST[s]?.[1] || 'New'}`}>{ST[s]?.[0] || s}</span>;
export const lineText = (l: FLine[]) => (l || []).map((i) => `${i.name}${i.opt ? ` ${i.opt}` : ''} × ${i.q}`).join(', ');
export const parcel = (o: { courier?: string | null; tracking?: string | null }) => [o.courier, o.tracking].filter(Boolean).join(' ');
const dead = (o: FOrder) => o.state === 'returned' || o.state === 'cancelled';
export const Face: React.FC<{ s: { name: string; logo?: string } }> = ({ s }) => (s.logo ? <img className="av" src={pic(s.logo, 90)} alt="" loading="lazy" /> : <span className="av" aria-hidden="true">{(s.name || '?').trim().charAt(0)}</span>);
export const Box: React.FC<{ ic: React.FC<{ size?: number }>; c: string; l: string; n: React.ReactNode; s: string; solid?: boolean }> = ({ ic: Ic, c, l, n, s, solid }) => <div className={`c k ${solid ? 'f' : ''}`} style={col(c)}><span className="ic"><Ic size={19} /></span><u>{l}</u><b className="n">{n}</b><small>{s}</small></div>;

/** how the parcels stand, the same ring as Order Status */
export const Ring4: React.FC<{ parts: Array<[string, string, number]>; mid: string }> = ({ parts, mid }) => {
  const C = 2 * Math.PI * 57, all = parts.reduce((a, x) => a + x[2], 0); let off = 0;
  return <div className="dn"><svg viewBox="0 0 140 140" role="img" aria-label={parts.map((x) => `${x[0]} ${x[2]}`).join(', ')}><circle cx="70" cy="70" r="57" fill="none" stroke="var(--bar2)" strokeWidth="20" />{parts.map(([l, c, n]) => { const s = all ? (n / all) * C : 0; const e = n > 0 && <circle key={l} cx="70" cy="70" r="57" fill="none" stroke={`var(${c})`} strokeWidth="20" strokeDasharray={`${Math.max(1, s - (n === all ? 0 : 4))} ${C}`} strokeDashoffset={-off} transform="rotate(-90 70 70)" />; off += s; return e; })}<text x="70" y="72" textAnchor="middle" className="d1">{all}</text><text x="70" y="88" textAnchor="middle">{mid}</text></svg>
    <div className="ls">{parts.map(([l, c, n]) => <div key={l} style={col(c)}><i />{l}<b className="n">{n}</b></div>)}</div></div>;
};

/** orders of our products, newest first: what the customer paid, ours, the shop's profit */
export const Sales: React.FC<{ list: FOrder[]; title?: string; who?: boolean }> = ({ list, title = 'Orders', who }) => (
  <section className="c"><div className="h"><h3>{title}</h3><small>{list.length ? `last ${list.length}` : ''}</small></div>
    {!list.length ? <p className="em">এখনও কোনো অর্ডার আসেনি। এলে এখানে দেখাবে।</p> : <table><thead><tr><th>Product</th><th className="w">Our money</th><th className="w">{who ? 'Shop profit' : 'Profit'}</th><th className="w">Status</th><th>Total</th></tr></thead><tbody>
      {list.map((o) => <tr key={o.ono ?? o.no} data-testid="fn-order" style={{ cursor: 'default' }}><td><div className="cu">{o.items?.[0]?.img ? <img className="im" src={pic(o.items[0].img)} alt="" loading="lazy" /> : <span className="im" aria-hidden="true" />}<div className="tx">{who ? o.shop || 'Shop' : lineText(o.items)}<span>{who ? `${lineText(o.items)} · ` : ''}#{o.no} · {day(o.created_at)}{o.cash === 'shop' ? ' · paid to the shop' : ''}{o.mixed ? ' · with own products' : ''}{parcel(o) ? ` · ${parcel(o)}` : ''}</span></div></div></td>
        <td className="w n">{tk(o.ours)}</td><td className={`w n ${dead(o) ? '' : 'gt'}`}>{tk(dead(o) ? 0 : o.profit)}</td><td className="w"><State s={o.state} /></td><td><b className="n">{tk(o.sold)}</b><span className="mo"><State s={o.state} /></span></td></tr>)}
    </tbody></table>}</section>
);
export const Pays: React.FC<{ list: FPay[]; undo?: (p: FPay) => void }> = ({ list, undo }) => (
  <section className="c"><div className="h"><h3>Payments</h3></div>{!list.length && <p className="em">এখনও কোনো টাকা দেওয়া হয়নি।</p>}
    {list.map((p) => <div className={`it ${p.undone ? 'off' : ''}`} key={p.id}><div className="tx">{[p.amount < 0 ? 'Received' : 'Cleared', p.method, p.trx].filter(Boolean).join(' · ')}<span>{day(p.created_at)}{p.undone ? ' · taken back' : ''}</span></div><div className="e n gt">{p.undone ? <s>{tk(Math.abs(p.amount))}</s> : tk(Math.abs(p.amount))}</div>{undo && !p.undone && <button type="button" className="bt" style={{ marginLeft: 0 }} onClick={() => undo(p)}>Undo</button>}</div>)}</section>
);
