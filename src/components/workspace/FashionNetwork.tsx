/**
 * 🔒 Dec 28 2026 18:10 (owner), look of the shop DASHBOARD since 18:35: FASHION NETWORK, our own dashboard of every shop that sells MY ROSE
 * FASHION's products. Own file. Only in the shop "my-rose-fashion" › admin. Who sold how many, what is ours, his profit, what is still to pay,
 * and writing down a payment. All numbers come from the database (fashion_network / fashion_shop), which checks who is asking.
 */
import React, { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ExternalLink, HandCoins, PackageCheck, Plus, ShoppingCart, Store, TrendingUp, Truck, Wallet } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useBackHandler } from '../../lib/backStack';
import { Bars } from './dash/MixHome';
import { Box, FFull, FOrder, FPay, FShop, Face, Pays, Ring4, Sales, tk } from './fashionParts';

type Net = { shops: FShop[]; days: Array<{ d: string; sales: number }>; recent: FOrder[]; open: boolean };
const HOW = ['bKash', 'Nagad', 'Rocket', 'Bank', 'Cash'];
const dn = (d: string, o: Intl.DateTimeFormatOptions) => new Date(`${d}T00:00:00Z`).toLocaleDateString('en-GB', { timeZone: 'UTC', ...o });

export const FashionNetwork: React.FC = () => {
  const [n, setN] = useState<Net | null>(null), [err, setErr] = useState(''), [code, setCode] = useState(''), [busy, setBusy] = useState(false), [one, setOne] = useState('');
  const load = useCallback(async () => { const { data, error } = await supabase.rpc('fashion_network'); if (error) setErr(error.message); else { setErr(''); setN(data as Net); } }, []);
  useEffect(() => { void load(); }, [load]);
  if (one) return <OneShop id={one} onBack={() => { setOne(''); void load(); }} />;
  if (!n) return <div className="mx fnx"><section className="c"><p className="em">{err || 'Loading…'}</p></section></div>;
  const sum = (k: keyof FShop) => n.shops.reduce((a, s) => a + (Number(s[k]) || 0), 0), pay = n.shops.reduce((a, s) => a + Math.max(0, Number(s.balance)), 0);
  const cur = n.days.slice(-7), old = n.days.slice(-14, -7), week = cur.reduce((a, d) => a + Number(d.sales), 0);
  const add = async () => {
    setBusy(true); setErr(''); const { data, error } = await supabase.rpc('fashion_add_shop', { p_code: code }); setBusy(false);
    const r = data as { ok?: boolean; why?: string } | null; if (error || !r?.ok) return setErr(error?.message || r?.why || 'Try again.'); setCode(''); await load();
  };
  const door = async () => {
    if (!window.confirm(n.open ? 'Hide MY ROSE FASHION? Only our team will see it.' : 'Open MY ROSE FASHION for everybody?')) return;
    const { error } = await supabase.rpc('fashion_open', { p_on: !n.open }); if (error) setErr(error.message); await load();
  };
  const row = (s: FShop) => ({ role: 'button', tabIndex: 0, onClick: () => setOne(s.id), onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter') setOne(s.id); } });
  return (
    <div className="mx fnx" data-testid="fashion-network">
      <div className="hd"><div><h2>Fashion Network</h2><p>{n.shops.length} shops sell our products</p></div>
        <div className="rt"><span style={{ fontWeight: 600 }}>{n.open ? 'Open for everybody' : 'Only we can see the shop'}</span><button type="button" className={`sw ${n.open ? 'on' : ''}`} role="switch" aria-checked={n.open} aria-label="Shop is open for everybody" onClick={() => void door()} /><a className="ex" href="/fashion" target="_blank" rel="noreferrer"><ExternalLink size={16} />Open shop</a></div></div>
      <div className="k4 six">
        <Box ic={ShoppingCart} c="--v" l="Today's Sales" n={tk(sum('today_sales'))} s="all shops" solid /><Box ic={Truck} c="--p" l="Today's Orders" n={sum('today_n')} s={`${sum('running')} on the way`} /><Box ic={Wallet} c="--o" l="Our Money Today" n={tk(sum('today_ours'))} s="our price" />
        <Box ic={TrendingUp} c="--g" l="Shops' Profit Today" n={tk(sum('today_profit'))} s="after delivery" /><Box ic={PackageCheck} c="--v" l="Delivered" n={sum('delivered')} s={`${sum('returned')} returned`} /><Box ic={HandCoins} c="--p" l="To Pay the Shops" n={tk(pay)} s="now" />
      </div>
      <section className="c"><div className="h"><h3>Shops</h3><div className="rt"><input value={code} onChange={(e) => setCode(e.target.value.toUpperCase().slice(0, 12))} placeholder="Shop code RS-…" aria-label="Shop code" style={{ width: 158 }} data-testid="fn-code" /><button type="button" className="bt p xl" disabled={busy || code.trim().length < 6} onClick={() => void add()} data-testid="fn-add"><Plus size={15} style={{ display: 'inline', verticalAlign: '-3px' }} /> Add shop</button></div></div>
        {err && <p className="er" role="alert" style={{ paddingTop: 10 }}>{err}</p>}
        {!n.shops.length && <p className="em">এখনও কোনো দোকান যুক্ত হয়নি। দোকানের RS কোড লিখে Add shop চাপুন।</p>}
        {n.shops.length > 0 && <div className="onlypc tw" style={{ marginTop: 8 }}><table><thead><tr><th>Shop</th><th>Took</th><th>Orders</th><th>Pieces</th><th>Sales</th><th>Our money</th><th>Delivered</th><th>Returned</th><th>Profit paid</th><th>To pay</th></tr></thead><tbody>
          {n.shops.map((s) => <tr key={s.id} {...row(s)} data-testid="fn-shop"><td><div className="cu"><Face s={s} /><div className="tx">{s.name}<span>{s.city} · +{tk(s.profit)} a product{s.active ? '' : ' · paused'}</span></div></div></td><td>{s.products}</td><td>{s.orders}</td><td>{s.pcs}</td><td className="n">{tk(s.sales)}</td><td className="n">{tk(s.ours)}</td><td>{s.delivered}</td><td className={s.returned ? 'rd' : ''}>{s.returned}</td><td className="n">{tk(s.paid)}</td><td><b className={`n ${s.balance < 0 ? 'rd' : 'vt'}`}>{tk(s.balance)}</b></td></tr>)}
        </tbody></table></div>}
        <div className="onlyph" style={{ marginTop: 6 }}>{n.shops.map((s) => <div className="it go" key={s.id} {...row(s)}><Face s={s} /><div className="tx">{s.name}<span>{s.orders} orders · {s.pcs} pieces · {tk(s.sales)}{s.active ? '' : ' · paused'}</span></div><div className={`e n ${s.balance < 0 ? 'rd' : 'vt'}`}>{tk(Math.abs(s.balance))}<span>{s.balance < 0 ? 'he owes us' : 'to pay'}</span></div></div>)}</div>
      </section>
      <div className="r r1">
        <section className="c"><div className="h"><h3>Revenue</h3><div className="lg" style={{ marginLeft: 'auto' }}><span style={{ ['--c' as string]: 'var(--v)' } as React.CSSProperties}><i />Sales</span><span style={{ ['--c' as string]: 'var(--mut)' } as React.CSSProperties}><i className="ln" />Week before</span></div></div><div className="big"><b className="n">{tk(week)}</b><small style={{ color: 'var(--mut)' }}>7 days</small></div>
          <Bars x={cur.map((d) => dn(d.d, { weekday: 'short' }))} tip={cur.map((d) => dn(d.d, { day: 'numeric', month: 'short' }))} a={cur.map((d) => Number(d.sales))} b={cur.map((_, i) => Number(old[i]?.sales || 0))} /></section>
        <section className="c"><div className="h"><h3>Order Status</h3></div><Ring4 mid="orders" parts={[['On the way', '--o', sum('running')], ['Delivered', '--g', sum('delivered')], ['Returned', '--p', sum('returned')]]} /></section>
      </div>
      <Sales list={n.recent} title="Recent Orders" who />
    </div>
  );
};

/** one shop's whole account on one page */
const OneShop: React.FC<{ id: string; onBack: () => void }> = ({ id, onBack }) => {
  const [s, setS] = useState<FFull | null>(null), [err, setErr] = useState(''), [amt, setAmt] = useState(''), [how, setHow] = useState('bKash'), [trx, setTrx] = useState(''), [busy, setBusy] = useState(false);
  const load = useCallback(async () => { const { data, error } = await supabase.rpc('fashion_shop', { p_store: id }); if (error || !data) return setErr(error?.message || 'Not found'); const f = data as FFull; setS(f); setAmt(f.balance > 0 ? String(Math.round(f.balance)) : ''); }, [id]);
  useEffect(() => { void load(); }, [load]);
  useBackHandler(true, onBack, 20);
  const back = <div><button type="button" className="ex" onClick={onBack}><ChevronLeft size={16} />All shops</button></div>;
  if (!s) return <div className="mx fnx">{back}<section className="c"><p className="em">{err || 'Loading…'}</p></section></div>;
  const pay = async () => {
    if (!window.confirm(`Write that you paid ${tk(Number(amt))} to ${s.name} (${how})? Send the money from your own ${how} first.`)) return;
    setBusy(true); setErr(''); const { error } = await supabase.rpc('fashion_pay', { p_store: id, p_amount: Number(amt), p_method: how, p_trx: trx, p_note: '' }); setBusy(false); if (error) return setErr(error.message); setTrx(''); await load();
  };
  const undo = async (p: FPay) => { if (!window.confirm(`Take back the written payment of ${tk(p.amount)}?`)) return; const { error } = await supabase.rpc('fashion_pay_undo', { p_id: p.id }); if (error) setErr(error.message); await load(); };
  const pause = async () => { if (!window.confirm(s.active ? `Pause ${s.name}? Our products are hidden in that shop.` : `Start ${s.name} again?`)) return; const { error } = await supabase.rpc('fashion_shop_on', { p_store: id, p_on: !s.active }); if (error) setErr(error.message); await load(); };
  return (
    <div className="mx fnx" data-testid="fashion-one">{back}
      <div className="hd"><Face s={s} /><div><h2>{s.name}</h2><p>{[s.city, s.code, s.phone].filter(Boolean).join(' · ')}</p></div><div className="rt"><a className="ex" href={`/app?open=store&store=${s.id}`} target="_blank" rel="noreferrer"><Store size={16} />Open admin</a><button type="button" className="bt xl" onClick={() => void pause()}>{s.active ? 'Pause' : 'Start'}</button></div></div>
      <div className="k4 six">
        <Box ic={ShoppingCart} c="--v" l="Pieces Sold" n={s.pcs} s={`${s.orders} orders`} solid /><Box ic={TrendingUp} c="--p" l="Sales" n={tk(s.sales)} s="customers paid" /><Box ic={Wallet} c="--o" l="Our Money" n={tk(s.ours)} s="our price" />
        <Box ic={PackageCheck} c="--g" l="Delivered" n={s.delivered} s={`${s.returned} returned`} /><Box ic={HandCoins} c="--v" l="Profit Earned" n={tk(s.earned)} s="after delivery" /><Box ic={Truck} c="--p" l="Paid to Him" n={tk(s.paid)} s={`${s.pays.filter((p) => !p.undone).length} payments`} />
      </div>
      <section className={`c due ${s.balance < 0 ? 'bad' : ''}`}><div className="m"><small>{s.balance < 0 ? 'He has to pay us' : 'To pay him now'}</small><b className="n">{tk(Math.abs(s.balance))}</b><small>{tk(s.coming)} more when the parcels on the way are delivered</small></div></section>
      <section className="c"><div className="h"><h3>Write a Payment</h3><small>আগে টাকা পাঠান, তারপর এখানে লিখুন</small></div><div className="fm"><input inputMode="numeric" value={amt} onChange={(e) => setAmt(e.target.value.replace(/\D/g, '').slice(0, 7))} placeholder="Amount ৳" aria-label="Amount" data-testid="fn-amt" /><select value={how} onChange={(e) => setHow(e.target.value)} aria-label="How">{HOW.map((h) => <option key={h}>{h}</option>)}</select><input value={trx} onChange={(e) => setTrx(e.target.value.slice(0, 40))} placeholder="TrxID" aria-label="TrxID" /><button type="button" className="bt p xl" disabled={busy || !(Number(amt) > 0)} onClick={() => void pay()} data-testid="fn-pay">Paid</button></div>{err && <p className="er" role="alert">{err}</p>}</section>
      <div className="r r4"><Sales list={s.list} title="Recent Orders" /><div className="gap"><Pays list={s.pays} undo={(p) => void undo(p)} /><section className="c"><div className="h"><h3>Top Products</h3></div>{!s.top.length && <p className="em">কিছু বিক্রি হলে এখানে দেখাবে।</p>}{s.top.map((t) => <div className="it" key={t.name}><div className="tx">{t.name}</div><div className="e n">{t.q} sold</div></div>)}</section></div></div>
    </div>
  );
};
