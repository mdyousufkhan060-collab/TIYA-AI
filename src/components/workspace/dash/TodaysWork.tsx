// 🔒 Dec 26 2026 (owner OK 10:54, accounts-and-today-mockup): TODAY'S WORK — the first thing on the shop Dashboard (above Sales Overview).
// What waits right now, one line each with one button: new orders, parcels to send, payments to check, messages, products almost finished; under it
// the 7-day accounts (opens 3.7 ACCOUNTS). A line with nothing to do is not shown. Only the shop's own numbers; the server decides who sees money. Own file.
import React, { useEffect, useState } from 'react';
import { supabase } from '../../../lib/supabase';
import { daysOf } from '../ShopAccounts';
import { bn, taka } from './parts';
import type { DOrder } from './ShopDash';

type Props = { storeId: string; seeOrders: boolean; canConfirm: boolean; orders: DOrder[]; low: Array<{ name: string }>; fresh: number; waiting: number; busy: boolean; note: string; onConfirm: () => void; onOpen: (t: string) => void };
type Rep = { sales: number; discounts?: number; delivery_collected: number; cogs: number; courier_cost: number; expenses_total: number };

export const TodaysWork: React.FC<Props> = ({ storeId, seeOrders, canConfirm, orders, low, fresh, waiting, busy, note, onConfirm, onOpen }) => {
  const [rep, setRep] = useState<Rep | null>(null); // null = may not see money
  const [check, setCheck] = useState(0);
  const [ask, setAsk] = useState(false);
  useEffect(() => {
    if (!seeOrders) return undefined;
    let on = true; const d = daysOf('7d');
    void Promise.resolve(supabase.rpc('store_report', { p_store: storeId, p_from: d.from, p_to: d.to })).then(async ({ data, error }) => {
      if (error || !data || !on) return;
      setRep(data as Rep);
      // the same rule as CHECK THESE on the Accounts page
      const { data: l } = await supabase.from('store_orders').select('id,status,trx_id,payment_status').eq('store_id', storeId).neq('trx_id', '').order('created_at', { ascending: false }).limit(500);
      if (on) setCheck(((l as Array<{ status: string; trx_id: string | null; payment_status: string | null }>) || []).filter((o) => !/cancel/i.test(o.status) && String(o.trx_id || '').trim() && (!o.payment_status || o.payment_status === 'checking' || o.payment_status === 'none')).length);
    }, () => undefined);
    return () => { on = false; };
  }, [storeId, seeOrders, orders]);

  const send = orders.filter((o) => (o.status === 'confirmed' || o.status === 'packed') && !o.courier_sent_at).length;
  const bt = (t: string, go: () => void, main = false) => <button type="button" disabled={busy} className={`bt ${main ? 'p' : ''}`} onClick={go}>{t}</button>;
  const rows: Array<[string, number, string, string, string, React.ReactNode]> = ([
    ['new', seeOrders ? fresh : 0, '#2563eb', 'New orders', ask ? `${bn(fresh)}টা অর্ডার কনফার্ম করব?` : 'আগে এগুলো কনফার্ম করুন', !canConfirm ? bt('See', () => onOpen('orders'), true) : ask ? <span className="yn">{bt(busy ? '…' : 'Yes', () => { onConfirm(); setAsk(false); }, true)}{bt('No', () => setAsk(false))}</span> : bt('Confirm', () => setAsk(true), true)],
    ['send', seeOrders ? send : 0, '#7c3aed', 'Parcels to send', 'কুরিয়ার বুক করে স্টিকার লাগান', bt('Book', () => onOpen('orders'))],
    ['check', check, '#b45309', 'Payments to check', 'কাস্টমার টাকা পাঠিয়েছেন, মিলিয়ে দেখুন', bt('Check', () => onOpen('payments'))],
    ['msg', waiting, '#047857', 'Messages waiting', 'কাস্টমার উত্তরের অপেক্ষায়', bt('Open', () => onOpen('chat'))],
    ['low', low.length, '#be123c', 'Products almost finished', low.slice(0, 2).map((x) => x.name).join(', '), bt('Stock', () => onOpen('products'))],
  ] as Array<[string, number, string, string, string, React.ReactNode]>).filter((r) => r[1] > 0);
  const left = rows.reduce((s, r) => s + r[1], 0);
  const cost = rep ? Number(rep.cogs) + Number(rep.courier_cost) + Number(rep.expenses_total) + Number(rep.discounts || 0) : 0, net = rep ? Number(rep.sales) + Number(rep.delivery_collected) - cost : 0;
  return (
    <section className="c" data-testid="todays-work">
      <div className="h" style={{ paddingBottom: 5 }}><h3>Today&apos;s Work</h3><small aria-live="polite">{note || (left ? `${left.toLocaleString('en-IN')} left` : '')}</small></div>
      {rows.length ? rows.map(([k, n, c, t, s, b]) => (
        <div key={k} className="it" data-testid={`work-${k}`}><b style={{ minWidth: 38, height: 38, padding: '0 6px', display: 'grid', placeItems: 'center', background: c, color: '#fff', fontSize: 16, borderRadius: 10 }}>{n > 999 ? '999+' : n}</b><div className="tx" style={{ minWidth: 0 }}>{t}<span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{s}</span></div>{b}</div>
      )) : <p className="em">আজকের সব কাজ শেষ। নতুন কিছু এলে এখানে দেখাবে।</p>}
      {rep && (
        <button type="button" onClick={() => onOpen('payments')} data-testid="work-accounts" style={{ display: 'block', width: '100%', borderTop: '1px solid var(--line)', padding: '11px 16px 13px' }}>
          <span style={{ display: 'flex', fontSize: 12.5, color: 'var(--mut)', marginBottom: 4 }}>Accounts, last 7 days<b style={{ marginLeft: 'auto', color: 'var(--vt)' }}>Open ›</b></span>
          <span style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8 }}>{([['Money in', taka(Number(rep.sales) + Number(rep.delivery_collected)), 'var(--ink)'] /* Dec 30 2026: sales + delivery taken, so the three numbers add up */, ['Costs', taka(cost), 'var(--ink)'], [net < 0 ? 'Loss' : 'Profit', taka(Math.abs(net)), net < 0 ? 'var(--rt)' : 'var(--gt)']] as Array<[string, string, string]>).map(([l, v, c]) => <span key={l} style={{ fontSize: 12.5, color: 'var(--ink2)' }}>{l}<b className="n" style={{ display: 'block', fontSize: 17, color: c }}>{v}</b></span>)}</span>
        </button>
      )}
    </section>
  );
};
