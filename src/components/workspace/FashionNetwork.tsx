/**
 * 🔒 Dec 28 2026 18:10 (owner): FASHION NETWORK, our own dashboard of every shop that sells MY ROSE FASHION's products. Own file.
 * Only in the shop "my-rose-fashion" › admin. Who sold how many, what is ours, his profit, what is still to pay, and writing down a payment.
 * All numbers come from the database (fashion_network / fashion_shop), which checks who is asking; nothing is worked out from a customer's page.
 */
import React, { useCallback, useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useBackHandler } from '../../lib/backStack';
import { FFull, FOrder, FPay, FShop, Pays, Sales, State, day, lineText, tk } from './fashionParts';

type Net = { shops: FShop[]; days: Array<{ d: string; sales: number }>; recent: FOrder[]; open: boolean };
const DN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const HOW = ['bKash', 'Nagad', 'Rocket', 'Bank', 'Cash'];

export const FashionNetwork: React.FC = () => {
  const [n, setN] = useState<Net | null>(null), [err, setErr] = useState(''), [code, setCode] = useState(''), [busy, setBusy] = useState(false), [one, setOne] = useState('');
  const load = useCallback(async () => { const { data, error } = await supabase.rpc('fashion_network'); if (error) setErr(error.message); else { setErr(''); setN(data as Net); } }, []);
  useEffect(() => { void load(); }, [load]);
  if (one) return <OneShop id={one} onBack={() => { setOne(''); void load(); }} />;
  if (!n) return <div className="fn"><p className="no">{err || 'Loading…'}</p></div>;
  const sum = (k: keyof FShop) => n.shops.reduce((a, s) => a + (Number(s[k]) || 0), 0), top = Math.max(1, ...n.days.map((d) => Number(d.sales))), pay = n.shops.reduce((a, s) => a + Math.max(0, Number(s.balance)), 0);
  const add = async () => {
    setBusy(true); setErr(''); const { data, error } = await supabase.rpc('fashion_add_shop', { p_code: code }); setBusy(false);
    const r = data as { ok?: boolean; why?: string; id?: string } | null; if (error || !r?.ok) return setErr(error?.message || r?.why || 'Try again.'); setCode(''); await load();
  };
  const door = async () => {
    if (!window.confirm(n.open ? 'Hide MY ROSE FASHION? Only our team will see it.' : 'Open MY ROSE FASHION for everybody?')) return;
    const { error } = await supabase.rpc('fashion_open', { p_on: !n.open }); if (error) setErr(error.message); await load();
  };
  return (
    <div className="fn" data-testid="fashion-network">
      <div className="bx"><div className="hd" style={{ borderBottom: 0 }}><h3>{n.open ? 'OPEN FOR EVERYBODY' : 'ONLY WE CAN SEE THE SHOP'}</h3><span className="r"><a className="bt" href="/fashion" target="_blank" rel="noreferrer">OPEN SHOP</a><button type="button" className={'sw' + (n.open ? ' on' : '')} role="switch" aria-checked={n.open} aria-label="Shop is open for everybody" onClick={() => void door()} /></span></div></div>
      <div className="ts">
        <div><small>Today's sales</small><b>{tk(sum('today_sales'))}</b></div><div><small>Today's orders</small><b>{sum('today_n')}</b></div><div><small>Our money today</small><b>{tk(sum('today_ours'))}</b></div>
        <div className="g"><small>Shops' profit today</small><b>{tk(sum('today_profit'))}</b></div><div><small>Delivered, all time</small><b>{sum('delivered')}</b></div><div className="a"><small>To pay the shops now</small><b>{tk(pay)}</b></div>
      </div>
      {err && <p className="er" role="alert">{err}</p>}
      <div className="bx">
        <div className="hd"><h3>SHOPS THAT SELL OUR PRODUCTS ({n.shops.length})</h3><span className="r"><input value={code} onChange={(e) => setCode(e.target.value.toUpperCase().slice(0, 12))} placeholder="Shop code RS-…" aria-label="Shop code" style={{ width: 150 }} data-testid="fn-code" /><button type="button" className="bt p" disabled={busy || code.trim().length < 6} onClick={() => void add()} data-testid="fn-add">ADD SHOP</button></span></div>
        {!n.shops.length && <p className="no">No shop yet. Write a shop's code (shop admin › Support) and press ADD SHOP.</p>}
        {n.shops.length > 0 && <div className="wide" style={{ overflowX: 'auto' }}><table><thead><tr><th>Shop</th><th>Took</th><th>Orders</th><th>Pieces</th><th>Sales</th><th>Our money</th><th>Delivered</th><th>Returned</th><th>On the way</th><th>Profit paid</th><th>To pay</th></tr></thead><tbody>
          {n.shops.map((s) => <tr key={s.id} tabIndex={0} onClick={() => setOne(s.id)} onKeyDown={(e) => { if (e.key === 'Enter') setOne(s.id); }} data-testid="fn-shop"><td><b>{s.name}</b>{!s.active && <> <span className="tg bad">PAUSED</span></>}<br /><small>{s.city} · +{tk(s.profit)} a product</small></td><td>{s.products}</td><td>{s.orders}</td><td>{s.pcs}</td><td>{tk(s.sales)}</td><td>{tk(s.ours)}</td><td>{s.delivered}</td><td className={s.returned ? 'bad' : ''}>{s.returned}</td><td>{tk(s.coming)}</td><td>{tk(s.paid)}</td><td><b className={s.balance < 0 ? 'bad' : 'ac'}>{tk(s.balance)}</b></td></tr>)}
        </tbody></table></div>}
        <div className="cards">{n.shops.map((s) => <div className="ro" key={s.id} role="button" tabIndex={0} onClick={() => setOne(s.id)} onKeyDown={(e) => { if (e.key === 'Enter') setOne(s.id); }}><div className="m"><b>{s.name}</b><small>{s.orders} orders · {s.pcs} pieces · {tk(s.sales)}{s.active ? '' : ' · PAUSED'}</small></div><div className="v"><span className={s.balance < 0 ? 'bad' : 'ac'}>{tk(Math.abs(s.balance))}</span><small>{s.balance < 0 ? 'he owes us' : 'to pay'}</small></div><span aria-hidden="true">›</span></div>)}</div>
      </div>
      <div className="two">
        <div className="bx"><div className="hd"><h3>SALES, 7 DAYS</h3></div><div className="ch" role="img" aria-label={n.days.map((d) => `${d.d}: ${tk(d.sales)}`).join(', ')}>{n.days.map((d, i) => <div key={d.d} className={i === 6 ? 't' : ''}><em>{Number(d.sales) ? tk(d.sales) : ''}</em><i style={{ height: `${Math.round((Number(d.sales) / top) * 100)}%` }} />{i === 6 ? 'Today' : DN[new Date(d.d + 'T00:00:00Z').getUTCDay()]}</div>)}</div></div>
        <div className="bx"><div className="hd"><h3>NEW ORDERS</h3></div>{!n.recent.length && <p className="no">No order yet.</p>}{n.recent.map((o) => <div className="ro" key={o.no}><div className="m"><b>{o.shop || 'Shop'}</b><small>{lineText(o.items)} · #{o.no}</small></div><div className="v">{tk(o.sold)}<small>{day(o.created_at)}</small></div><State s={o.state} /></div>)}</div>
      </div>
    </div>
  );
};

/** one shop's whole account on one page */
const OneShop: React.FC<{ id: string; onBack: () => void }> = ({ id, onBack }) => {
  const [s, setS] = useState<FFull | null>(null), [err, setErr] = useState(''), [amt, setAmt] = useState(''), [how, setHow] = useState('bKash'), [trx, setTrx] = useState(''), [busy, setBusy] = useState(false);
  const load = useCallback(async () => { const { data, error } = await supabase.rpc('fashion_shop', { p_store: id }); if (error || !data) return setErr(error?.message || 'Not found'); const f = data as FFull; setS(f); setAmt(f.balance > 0 ? String(Math.round(f.balance)) : ''); }, [id]);
  useEffect(() => { void load(); }, [load]);
  useBackHandler(true, onBack, 20);
  const pay = async () => {
    if (!s || !window.confirm(`Write that you paid ${tk(Number(amt))} to ${s.name} (${how})? Send the money from your own ${how} first.`)) return;
    setBusy(true); setErr(''); const { error } = await supabase.rpc('fashion_pay', { p_store: id, p_amount: Number(amt), p_method: how, p_trx: trx, p_note: '' }); setBusy(false); if (error) return setErr(error.message); setTrx(''); await load();
  };
  const undo = async (p: FPay) => { if (!window.confirm(`Take back the written payment of ${tk(p.amount)}?`)) return; const { error } = await supabase.rpc('fashion_pay_undo', { p_id: p.id }); if (error) setErr(error.message); await load(); };
  const pause = async () => { if (!s || !window.confirm(s.active ? `Pause ${s.name}? Our products are hidden in that shop.` : `Start ${s.name} again?`)) return; const { error } = await supabase.rpc('fashion_shop_on', { p_store: id, p_on: !s.active }); if (error) setErr(error.message); await load(); };
  return (
    <div className="fn" data-testid="fashion-one">
      <button type="button" className="bt" style={{ marginBottom: 12 }} onClick={onBack}>‹ ALL SHOPS</button>
      {!s ? <p className="no">{err || 'Loading…'}</p> : <>
        <div className="bx"><div className="hd" style={{ borderBottom: 0 }}><div><h3 style={{ fontSize: 18 }}>{s.name}</h3><small>{[s.city, s.code, s.phone].filter(Boolean).join(' · ')}</small></div><span className="r"><a className="bt" href={`/app?open=store&store=${s.id}`} target="_blank" rel="noreferrer">OPEN ADMIN</a><button type="button" className="bt" onClick={() => void pause()}>{s.active ? 'PAUSE' : 'START'}</button></span></div></div>
        <div className="ts">
          <div><small>Pieces sold</small><b>{s.pcs}</b></div><div><small>Sales</small><b>{tk(s.sales)}</b></div><div><small>Our money</small><b>{tk(s.ours)}</b></div><div><small>Delivered / returned</small><b>{s.delivered} / {s.returned}</b></div><div className="g"><small>Profit earned</small><b>{tk(s.earned)}</b></div><div><small>Paid to him</small><b>{tk(s.paid)}</b></div>
        </div>
        <div className="mp"><div className="m"><small>{s.balance < 0 ? 'HE HAS TO PAY US' : 'TO PAY HIM NOW'}</small><h3 style={{ fontSize: 24 }} className={s.balance < 0 ? 'bad' : 'ac'}>{tk(Math.abs(s.balance))}</h3><small>{tk(s.coming)} more when the parcels on the way are delivered</small></div></div>
        <div className="bx"><div className="hd"><h3>WRITE A PAYMENT</h3><small>send the money first, then write it here</small></div><div className="fm"><input inputMode="numeric" value={amt} onChange={(e) => setAmt(e.target.value.replace(/\D/g, '').slice(0, 7))} placeholder="Amount ৳" aria-label="Amount" data-testid="fn-amt" /><select value={how} onChange={(e) => setHow(e.target.value)} aria-label="How">{HOW.map((h) => <option key={h}>{h}</option>)}</select><input value={trx} onChange={(e) => setTrx(e.target.value.slice(0, 40))} placeholder="TrxID" aria-label="TrxID" /><button type="button" className="bt p" disabled={busy || !(Number(amt) > 0)} onClick={() => void pay()} data-testid="fn-pay">PAID</button></div>{err && <p className="er" role="alert">{err}</p>}</div>
        <div className="two"><Sales list={s.list} /><div><Pays list={s.pays} undo={(p) => void undo(p)} /><div className="bx"><div className="hd"><h3>SELLS MOST</h3></div>{!s.top.length && <p className="no">No sale yet.</p>}{s.top.map((t) => <div className="ro" key={t.name}><div className="m"><b>{t.name}</b></div><div className="v">{t.q}</div></div>)}</div></div></div>
      </>}
    </div>
  );
};
