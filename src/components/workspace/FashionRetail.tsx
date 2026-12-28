/** Dec 28 2026 18:45 (owner): retail buyers stand apart. They need no website: they order at myrosebd.com/fashion, and only those orders are counted here. Own file. */
import React from 'react';
import { Clock, PackageCheck, ShoppingCart, Truck, Users, Wallet } from 'lucide-react';
import { Box, FLine, FMonth, State, day, lineText, parcel, pic, tk } from './fashionParts';
import { FashionYear } from './FashionYear';

type One = { no: number; name: string; phone: string; district: string; items: Array<FLine & { img?: string }>; pcs: number; total: number; state: string; courier?: string; tracking?: string; created_at: string };
export type Retail = { today_n: number; today_sales: number; orders: number; pcs: number; sales: number; waiting: number; road: number; delivered: number; returned: number; buyers: number; months: FMonth[]; recent: One[] };

export const FashionRetail: React.FC<{ r: Retail }> = ({ r }) => (
  <>
    <div className="k4 six">
      <Box ic={ShoppingCart} c="--v" l="Today's Sales" n={tk(r.today_sales)} s={`${r.today_n} orders`} solid /><Box ic={Wallet} c="--p" l="All Sales" n={tk(r.sales)} s={`${r.orders} orders`} /><Box ic={Users} c="--g" l="Buyers" n={r.buyers} s="different numbers" />
      <Box ic={Clock} c="--o" l="To Send" n={r.waiting} s="still with us" /><Box ic={Truck} c="--v" l="On the Way" n={r.road} s="with the courier" /><Box ic={PackageCheck} c="--g" l="Delivered" n={r.delivered} s={`${r.returned} returned`} />
    </div>
    <FashionYear months={r.months} title="Whole Year, Retail" retail />
    <section className="c" data-testid="fn-retail-list"><div className="h"><h3>Retail Orders</h3><small>{r.recent.length ? `last ${r.recent.length}` : ''}</small></div>
      {!r.recent.length ? <p className="em">এখনও কোনো খুচরা অর্ডার আসেনি। দোকান সবার জন্য খুললে এখানে আসবে।</p> : <table><thead><tr><th>Customer</th><th className="w">Pieces</th><th className="w">Status</th><th>Total</th></tr></thead><tbody>
        {r.recent.map((o) => <tr key={o.no} style={{ cursor: 'default' }}><td><div className="cu">{o.items?.[0]?.img ? <img className="im" src={pic(o.items[0].img)} alt="" loading="lazy" /> : <span className="im" aria-hidden="true" />}<div className="tx">{o.name}<span>{lineText(o.items)} · #{o.no} · {day(o.created_at)}{o.district ? ` · ${o.district}` : ''}{parcel(o) ? ` · ${parcel(o)}` : ''}</span></div></div></td><td className="w n">{o.pcs}</td><td className="w"><State s={o.state} /></td><td><b className="n">{tk(o.total)}</b><span className="mo"><State s={o.state} /></span></td></tr>)}
      </tbody></table>}</section>
  </>
);
