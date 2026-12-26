// 🔒 Dec 26 2026 (owner OK 10:54, accounts-and-today-mockup): shop admin › 03 Orders › 3.7 ACCOUNTS (was PAYMENTS) = every taka of the shop on one page.
// TODAY · 7 DAYS · THIS MONTH · YEAR at the top rule the whole page: profit or loss, sales, money received, costs, then the payments (ShopMoney.tsx,
// as before), then costs + expenses, stock now, profit by product. Same in the demo admin, customers' admin and ROSE. Own file.
// The profit is the server's own report (store_report: delivered orders only), so it is the same number as the Dashboard. Rights: the server gives it
// only to the owner and staff with MONEY ACCESS; payment numbers (setup) are the owner's alone. Expenses are written with the person's own rights.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { ShopInsights } from './ShopInsights';
import { ShopMoney, useLight, type Range } from './ShopMoney';

type Rep = { orders: number; sales: number; discounts?: number; delivery_collected: number; cogs: number; courier_cost: number; return_loss: number; expenses: Record<string, number>; expenses_total: number; missing_cost: number };
type Item = { id?: string; name: string; q?: number; price?: number; cost?: number };
type Ord = { id: string; status: string; created_at: string; total: number; subtotal: number | null; paid_amount: number | null; payment_method: string | null; items: Item[] | null };
type Prod = { id: string; name: string; price: number; cost_price: number | null; stock: number | null; active: boolean };
type Exp = { id: string; kind: string; amount: number; spent_on: string; supplier: string | null; note: string | null };
type Props = { storeId: string; payNumbers: Record<string, string>; setup: React.ReactNode; kinds: Array<[string, string]>; onOpen: (tab: string) => void };

const DH = 6 * 3600 * 1000, DAY = 864e5;
const bn = (s: string | number) => String(s).replace(/\d/g, (x) => '০১২৩৪৫৬৭৮৯'[Number(x)]);
const tk = (n: number) => `${n < 0 ? '−' : ''}৳${Math.abs(Math.round(n)).toLocaleString('en-IN')}`;
const ymd = (t: number) => new Date(t).toISOString().slice(0, 10); // t = Dhaka clock read as UTC
const RANGES: Array<[Range, string]> = [['today', 'TODAY'], ['7d', '7 DAYS'], ['month', 'THIS MONTH'], ['year', 'YEAR']];
const COL: Record<string, string> = { facebook_ads: '#7c3aed', tiktok_ads: '#db2777', google_ads: '#2563eb', packaging: '#a16207', salary: '#0d9488', rent: '#4f46e5' };
const netOf = (r: Rep) => Number(r.sales) - Number(r.discounts || 0) + Number(r.delivery_collected) - Number(r.cogs) - Number(r.courier_cost) - Number(r.expenses_total);

/** the days of a period and the same days one period before (Dhaka dates) */
export function daysOf(r: Range, now = Date.now()): { from: string; to: string; pFrom: string; pTo: string } {
  const t = new Date(now + DH), y = t.getUTCFullYear(), m = t.getUTCMonth(), d = t.getUTCDate(), T = Date.UTC(y, m, d);
  if (r === 'today') return { from: ymd(T), to: ymd(T), pFrom: ymd(T - DAY), pTo: ymd(T - DAY) };
  if (r === '7d') return { from: ymd(T - 6 * DAY), to: ymd(T), pFrom: ymd(T - 13 * DAY), pTo: ymd(T - 7 * DAY) };
  if (r === 'month') return { from: ymd(Date.UTC(y, m, 1)), to: ymd(T), pFrom: ymd(Date.UTC(y, m - 1, 1)), pTo: ymd(Math.min(Date.UTC(y, m - 1, d), Date.UTC(y, m, 0))) };
  return { from: ymd(Date.UTC(y, 0, 1)), to: ymd(T), pFrom: ymd(Date.UTC(y - 1, 0, 1)), pTo: ymd(Math.min(Date.UTC(y - 1, m, d), Date.UTC(y - 1, m + 1, 0))) };
}
const saveCsv = (name: string, rows: Array<Array<string | number>>) => {
  const q = (x: unknown) => { const s = String(x ?? ''); return `"${(typeof x === 'string' && /^[=+\-@]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`; };
  const url = URL.createObjectURL(new Blob([`\ufeff${rows.map((r) => r.map(q).join(',')).join('\r\n')}`], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a'); a.href = url; a.download = name; a.click(); window.setTimeout(() => URL.revokeObjectURL(url), 2000);
};

export const ShopAccounts: React.FC<Props> = ({ storeId, payNumbers, setup, kinds, onOpen }) => {
  const box = useRef<HTMLDivElement | null>(null);
  const light = useLight(box);
  const [range, setRange] = useState<Range>('7d');
  const [rep, setRep] = useState<Rep | null | undefined>(undefined); // null = may not see money
  const [before, setBefore] = useState<Rep | null>(null);
  const [orders, setOrders] = useState<Ord[]>([]);
  const [prods, setProds] = useState<Prod[]>([]);
  const [exps, setExps] = useState<Exp[]>([]);
  const [statement, setStatement] = useState(false); // a month statement is open inside the payments
  const [adding, setAdding] = useState(false);
  const [f, setF] = useState({ kind: 'facebook_ads', amount: '', on: ymd(Date.now() + DH), note: '' });
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [allP, setAllP] = useState(false);
  const [sure, setSure] = useState('');
  const [tick, setTick] = useState(0);
  const D = daysOf(range);

  useEffect(() => {
    let on = true; setRep(undefined); setBefore(null);
    const ask = (a: string, b: string) => Promise.resolve(supabase.rpc('store_report', { p_store: storeId, p_from: a, p_to: b }));
    void ask(D.from, D.to).then(({ data, error }) => { if (on) setRep(error || !data ? null : (data as Rep)); }, () => { if (on) setRep(null); });
    void ask(D.pFrom, D.pTo).then(({ data }) => { if (on && data) setBefore(data as Rep); }, () => undefined);
    void Promise.resolve(supabase.from('store_expenses').select('id,kind,amount,spent_on,supplier,note').eq('store_id', storeId).gte('spent_on', D.from).lte('spent_on', D.to).order('spent_on', { ascending: false }).limit(500)).then(({ data }) => { if (on) setExps((data as Exp[]) || []); }, () => undefined);
    return () => { on = false; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storeId, range, tick]);
  const load = useCallback(async () => {
    const y0 = Date.UTC(new Date(Date.now() + DH).getUTCFullYear(), 0, 1) - DH, since = new Date(Math.min(y0, Date.now() - 62 * DAY)).toISOString(), got: Ord[] = [];
    for (let i = 0; i < 20; i++) { // the server gives 1,000 rows at a time
      const { data, error } = await supabase.from('store_orders').select('id,status,created_at,total,subtotal,paid_amount,payment_method,items').eq('store_id', storeId).gte('created_at', since).order('created_at', { ascending: false }).order('id').range(i * 1000, i * 1000 + 999);
      if (error) break; got.push(...((data as unknown as Ord[]) || [])); if ((data || []).length < 1000) break;
    }
    setOrders([...new Map(got.map((o) => [o.id, o])).values()]);
    const p = await supabase.from('store_products').select('id,name,price,cost_price,stock,active').eq('store_id', storeId).limit(5000); setProds((p.data as unknown as Prod[]) || []);
  }, [storeId]);
  useEffect(() => { void load(); }, [load]);

  const byKey = useMemo(() => { const m = new Map<string, Prod>(); prods.forEach((p) => { m.set(p.id, p); m.set(`n:${p.name}`, p); }); return m; }, [prods]);
  const sold = useMemo(() => {
    const m = new Map<string, { name: string; q: number; tk: number; cost: number; known: boolean }>();
    orders.filter((o) => { const d = ymd(new Date(o.created_at).getTime() + DH); return o.status === 'delivered' && d >= D.from && d <= D.to; }).forEach((o) => (o.items || []).forEach((i) => {
      const p = byKey.get(String(i.id || '')) || byKey.get(`n:${i.name}`), k = p?.id || i.name, q = Number(i.q || 1), c = Number(i.cost || 0) || Number(p?.cost_price || 0);
      const x = m.get(k) || { name: p?.name || i.name, q: 0, tk: 0, cost: 0, known: true }; x.q += q; x.tk += q * Number(i.price || 0); x.cost += q * c; if (!c) x.known = false; m.set(k, x);
    }));
    return [...m.values()].sort((a, b) => b.tk - a.tk);
  }, [orders, byKey, D.from, D.to]);
  const way = useMemo(() => { const l = orders.filter((o) => o.status === 'shipped' && !/bkash|nagad|rocket|bank/i.test(String(o.payment_method || 'cod'))); return { n: l.length, tk: l.reduce((s, o) => s + Math.max(0, Number(o.total) - Number(o.paid_amount || 0)), 0) }; }, [orders]);
  const st = useMemo(() => { const l = prods.filter((p) => p.active && Number(p.stock) > 0), k = l.filter((p) => Number(p.cost_price) > 0); return { pcs: l.reduce((s, p) => s + Number(p.stock), 0), paid: k.reduce((s, p) => s + Number(p.stock) * Number(p.cost_price), 0), sell: l.reduce((s, p) => s + Number(p.stock) * Number(p.price), 0), gain: k.reduce((s, p) => s + Number(p.stock) * (Number(p.price) - Number(p.cost_price)), 0), none: l.length - k.length }; }, [prods]);

  const addExp = async () => {
    const amount = Number(f.amount); if (!(amount > 0)) return setMsg('কত টাকা খরচ, লিখুন।');
    setBusy(true);
    const { error } = await supabase.from('store_expenses').insert({ store_id: storeId, kind: f.kind, amount, spent_on: f.on, supplier: '', note: f.note.trim().slice(0, 300) });
    setBusy(false); if (error) return setMsg(error.message);
    setF({ ...f, amount: '', note: '' }); setMsg(f.on >= D.from && f.on <= D.to ? 'খরচ যোগ হয়েছে।' : 'খরচ যোগ হয়েছে। এই তারিখটা উপরের সময়ের বাইরে, তাই অন্য সময় বাছলে দেখা যাবে।'); setTick((x) => x + 1);
  };
  const delExp = async (id: string) => { setBusy(true); const { error } = await supabase.from('store_expenses').delete().eq('id', id).eq('store_id', storeId); setBusy(false); setSure(''); if (error) setMsg(error.message); setTick((x) => x + 1); };

  // colours like the payments part (inline, so ☀/🌙 never fight them)
  const T = light ? { card: '#ffffff', line: '#e5e7eb', tx: '#0f172a', mut: '#64748b', soft: '#f1f5f9', good: '#15803d', bad: '#be123c', warn: '#b45309' } : { card: '#0f141d', line: 'rgba(255,255,255,.08)', tx: '#f1f5f9', mut: '#94a3b8', soft: 'rgba(255,255,255,.06)', good: '#4ade80', bad: '#fb7185', warn: '#fbbf24' };
  const cardS: React.CSSProperties = { background: T.card, border: `1px solid ${T.line}`, padding: 12 };
  const bnF: React.CSSProperties = { fontFamily: '"Hind Siliguri","Noto Sans Bengali",sans-serif' };
  const h4 = (t: React.ReactNode, r?: React.ReactNode) => <p className="mb-1 flex items-center justify-between text-[10.5px] font-extrabold tracking-wider" style={{ color: T.mut }}><span>{t}</span>{r}</p>;
  const line = (c: string, t: React.ReactNode, v: React.ReactNode, col = T.tx) => <div key={String(t)} className="flex items-center gap-2.5 py-2 text-[13px]" style={{ borderBottom: `1px solid ${T.line}`, color: T.tx }}><i className="h-2.5 w-2.5 shrink-0" style={{ background: c }} /><span className="min-w-0 flex-1">{t}</span><b style={{ color: col }}>{v}</b></div>;
  const field: React.CSSProperties = { background: T.soft, border: `1px solid ${T.line}`, color: T.tx, colorScheme: light ? 'light' : 'dark' };

  const kindName = (k: string) => kinds.find((x) => x[0] === k)?.[1] || k;
  const costs: Array<[string, string, number, string?]> = rep ? ([
    ['#475569', 'Cost of sold goods', Number(rep.cogs)], ['#0891b2', 'Courier', Number(rep.courier_cost) - Number(rep.return_loss)], ['#e11d48', 'Loss from returns', Number(rep.return_loss), 'bad'], ['#d97706', 'Discounts given', Number(rep.discounts || 0)],
    ...Object.entries(rep.expenses || {}).sort((a, b) => Number(b[1]) - Number(a[1])).map(([k, v]) => [COL[k] || '#64748b', kindName(k), Number(v)] as [string, string, number]),
  ] as Array<[string, string, number, string?]>).filter((x) => x[2] > 0) : [];
  const costSum = costs.reduce((s, x) => s + x[2], 0), inn = rep ? Number(rep.sales) + Number(rep.delivery_collected) : 0, net = rep ? netOf(rep) : 0, was = before ? netOf(before) : 0;
  const vs = { today: 'গতকাল', '7d': 'আগের ৭ দিনে', month: 'গত মাসের এই সময়ে', year: 'গত বছরের এই সময়ে' }[range];
  const label = RANGES.find((x) => x[0] === range)?.[1] || '';
  const excel = () => { if (!rep) return; saveCsv(`accounts-${D.from}-to-${D.to}.csv`, [['ACCOUNTS', `${D.from} to ${D.to}`], ['Sales (delivered)', Math.round(Number(rep.sales))], ['Delivery charge taken', Math.round(Number(rep.delivery_collected))], ...costs.map(([, t, v]) => [`- ${t}`.replace(/^- /, 'Cost: '), Math.round(v)]), [net < 0 ? 'LOSS' : 'PROFIT', Math.round(Math.abs(net))], [], ['Product', 'Sold', 'Sales', 'Profit'], ...sold.map((x) => [x.name, x.q, Math.round(x.tk), x.known ? Math.round(x.tk - x.cost) : 'buying price missing']), [], ['Stock now (pieces)', st.pcs], ['What you paid for it', Math.round(st.paid)], ['What it will sell for', Math.round(st.sell)], [], ['Date', 'Expense', 'Amount', 'Note'], ...exps.map((x) => [x.spent_on, kindName(x.kind), Number(x.amount), x.note || ''])]); };

  const tile = (c: string, t: string, v: string, s: string) => <div className="px-3 py-2" style={{ background: light ? `${c}14` : `${c}26`, border: `1px solid ${c}55`, borderTop: `3px solid ${c}` }}><p className="text-[10px] font-extrabold tracking-wider" style={{ color: light ? c : T.tx }}>{t}</p><p className="text-[20px] font-extrabold leading-tight" style={{ color: T.tx }}>{v}</p><p className="text-[11.5px]" style={{ ...bnF, color: T.mut }}>{s}</p></div>;

  const top = (
    <>
      <div className="flex items-center gap-2">
        <p className="flex-1 px-1 text-[17px] font-extrabold" style={{ color: T.tx }}>Accounts</p>
        {rep && <button type="button" onClick={() => { setAdding(!adding); setMsg(''); }} className="h-9 px-3 text-[12px] font-extrabold" style={{ background: '#0f766e', color: '#fff' }} data-testid="acc-add">{adding ? '✕ CLOSE' : '＋ ADD EXPENSE'}</button>}
        {rep && <button type="button" onClick={excel} className="h-9 px-3 text-[12px] font-extrabold" style={{ background: T.soft, color: T.tx, border: '1px solid #94a3b8' }} data-testid="acc-excel">EXCEL</button>}
      </div>
      <div className="flex gap-1.5">{RANGES.map(([k, t]) => <button key={k} type="button" onClick={() => setRange(k)} aria-pressed={range === k} data-testid={`acc-${k}`} className="h-9 flex-1 whitespace-nowrap text-[11px] font-extrabold" style={range === k ? { background: '#0f766e', color: '#fff', border: '1px solid #0f766e' } : { background: T.card, color: T.mut, border: `1px solid ${T.line}` }}>{t}</button>)}</div>
      {adding && rep && (
        <div style={cardS} className="space-y-2" data-testid="acc-form">
          <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
            <select aria-label="What for" className="h-10 min-w-0 px-2 text-[13px]" style={field} value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value })}>{kinds.map(([k, l]) => <option key={k} value={k} style={{ color: '#0f172a', background: '#fff' }}>{l}</option>)}</select>
            <input aria-label="Amount" className="h-10 min-w-0 px-2 text-[13px]" style={field} inputMode="decimal" placeholder="৳ Amount" value={f.amount} onChange={(e) => setF({ ...f, amount: e.target.value.replace(/[^\d.]/g, '') })} data-testid="acc-amount" />
            <input aria-label="Date" type="date" className="h-10 min-w-0 px-2 text-[13px]" style={field} value={f.on} onChange={(e) => setF({ ...f, on: e.target.value })} />
            <input aria-label="Note" className="h-10 min-w-0 px-2 text-[13px]" style={field} placeholder="Note" value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} />
          </div>
          {(f.kind === 'purchase' || f.kind === 'courier') && <p className="text-[12.5px] font-semibold" style={{ ...bnF, color: T.warn }}>{f.kind === 'purchase' ? 'পণ্যে কেনা দাম (purchase price) লেখা থাকলে এখানে আবার লিখবেন না, একই খরচ দুইবার কাটবে।' : 'অর্ডারে কুরিয়ার খরচ লেখা থাকলে এখানে আবার লিখবেন না, একই খরচ দুইবার কাটবে।'}</p>}
          <button type="button" disabled={busy} onClick={() => void addExp()} className="h-10 w-full text-[12.5px] font-extrabold disabled:opacity-60" style={{ background: '#0f766e', color: '#fff' }} data-testid="acc-save">SAVE EXPENSE</button>
          {msg && <p className="text-[12.5px] font-semibold" style={{ ...bnF, color: T.tx }} role="status">{msg}</p>}
        </div>
      )}
      {rep === undefined && <p className="py-5 text-center text-[12px]" style={{ color: T.mut }}>Loading…</p>}
      {rep === null && <p className="p-3 text-[13px]" style={{ ...cardS, ...bnF, color: T.tx }}>এই হিসাব শুধু দোকানের মালিক, বা যাকে মালিক টাকার অনুমতি দিয়েছেন তিনি দেখতে পারেন।</p>}
      {rep && (
        <>
          <div className="flex flex-wrap items-end gap-x-4 gap-y-1 p-3.5" style={{ background: net < 0 ? '#b91c1c' : inn || costSum ? '#047857' : '#475569', color: '#fff' }} data-testid="acc-net">
            <div className="min-w-0 flex-1"><p className="text-[11px] font-extrabold tracking-wider">{net < 0 ? 'LOSS' : 'PROFIT'} · {label}</p><p className="text-[30px] font-extrabold leading-tight">{tk(Math.abs(net))}</p>
              <p className="text-[13px]" style={bnF}>{!inn && !costSum ? 'এই সময়ের কোনো অর্ডার এখনও পৌঁছায়নি' : before && (was || Number(before.sales)) ? `${vs} ছিল ${was < 0 ? 'লস' : 'লাভ'} ${bn(tk(Math.abs(was)))}` : 'সব খরচ বাদে, পৌঁছানো অর্ডার থেকে'}</p></div>
            <p className="text-right text-[12.5px] leading-relaxed">Sales + delivery {tk(inn)}<br />Costs {tk(costSum)}</p>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {tile('#2563eb', 'SALES', tk(Number(rep.sales)), `${bn(sold.reduce((s, x) => s + x.q, 0))}টা পণ্য পৌঁছেছে`)}
            {tile('#be123c', 'COSTS', tk(costSum), 'পণ্য, কুরিয়ার, অ্যাড')}
            {tile('#b45309', 'WITH COURIER', tk(way.tk), `এখন ${bn(way.n)}টা পার্সেল`)}
          </div>
          {Number(rep.missing_cost) > 0 && <div className="flex items-center gap-2 px-3 py-2" style={{ background: light ? '#fffbeb' : 'rgba(245,158,11,.1)', border: '1px solid #f59e0b' }}><p className="min-w-0 flex-1 text-[12.5px] font-semibold" style={{ ...bnF, color: T.warn }}>{bn(rep.missing_cost)}টা পণ্যে কেনা দাম লেখা নেই, তাই লাভ বেশি দেখাতে পারে।</p><button type="button" onClick={() => onOpen('products')} className="h-8 shrink-0 px-3 text-[11.5px] font-extrabold" style={{ background: '#b45309', color: '#fff' }} data-testid="acc-fix">FIX</button></div>}
        </>
      )}
    </>
  );

  const list = allP ? sold : sold.slice(0, 8);
  // costs and stock: under the payments chart on a computer, after the payments on a phone
  const aside = rep && (
      <>
        <div style={cardS} data-testid="acc-costs">
          {h4('COSTS', <span style={{ color: T.bad }}>{tk(costSum)}</span>)}
          {costs.length ? costs.map(([c, t, v, b]) => line(c, t, tk(v), b ? T.bad : T.tx)) : <p className="py-3 text-center text-[12.5px]" style={{ ...bnF, color: T.mut }}>এই সময়ে কোনো খরচ নেই</p>}
          {exps.length > 0 && <div className="pt-2.5">{h4('EXPENSES YOU WROTE')}{exps.slice(0, 40).map((x) => (
            <div key={x.id} className="flex items-center gap-2 py-1.5 text-[12.5px]" style={{ borderBottom: `1px solid ${T.line}`, color: T.tx }}><span className="min-w-0 flex-1"><b>{kindName(x.kind)}</b><span className="block truncate text-[11px]" style={{ color: T.mut }}>{x.spent_on}{x.supplier ? ` · ${x.supplier}` : ''}{x.note ? ` · ${x.note}` : ''}</span></span><b>{tk(Number(x.amount))}</b>
              {sure === x.id ? <><button type="button" disabled={busy} onClick={() => void delExp(x.id)} className="h-8 px-2.5 text-[11px] font-extrabold" style={{ background: '#be123c', color: '#fff' }}>YES</button><button type="button" onClick={() => setSure('')} className="h-8 px-2.5 text-[11px] font-extrabold" style={{ background: T.soft, color: T.tx }}>NO</button></> : <button type="button" onClick={() => setSure(x.id)} className="h-8 px-2 text-[11px] font-extrabold" style={{ color: T.bad }} aria-label="Delete this expense">DELETE</button>}</div>))}</div>}
        </div>
        <div style={cardS} data-testid="acc-stock">
          {h4('STOCK NOW', <span>{st.pcs.toLocaleString('en-IN')} pieces</span>)}
          {line('#475569', 'What you paid for it', tk(st.paid))}
          {line('#2563eb', 'What it will sell for', tk(st.sell))}
          {line('#059669', st.gain < 0 ? 'Loss waiting in stock' : 'Profit waiting in stock', tk(Math.abs(st.gain)), st.gain < 0 ? T.bad : T.good)}
          {st.none > 0 && <p className="pt-2 text-[12px]" style={{ ...bnF, color: T.warn }}>{bn(st.none)}টা পণ্যে কেনা দাম নেই, সেগুলো লাভের হিসাবে ধরা হয়নি।</p>}
        </div>
      </>
  );
  const bottom = rep && (
    <>
      <div style={cardS} data-testid="acc-products">
        {h4('PROFIT BY PRODUCT', <span>{label}</span>)}
        {!sold.length ? <p className="py-3 text-center text-[12.5px]" style={{ ...bnF, color: T.mut }}>এই সময়ের কোনো অর্ডার এখনও পৌঁছায়নি</p> : (
          <><div className="grid grid-cols-[1fr_40px_76px_84px] gap-1.5 pb-1 text-right text-[9.5px] font-extrabold tracking-wider lg:grid-cols-[1fr_90px_130px_150px]" style={{ color: T.mut }}><span className="text-left">PRODUCT</span><span>SOLD</span><span>SALES</span><span>PROFIT</span></div>
            {list.map((x) => { const g = x.tk - x.cost; return <div key={x.name} className="grid grid-cols-[1fr_40px_76px_84px] items-center gap-1.5 py-2 text-right text-[12.5px] lg:grid-cols-[1fr_90px_130px_150px]" style={{ borderTop: `1px solid ${T.line}`, color: T.tx }}><b className="truncate text-left">{x.name}</b><span>{x.q}</span><span>{tk(x.tk)}</span>{x.known ? <b style={{ color: g < 0 ? T.bad : T.good }}>{tk(g)}</b> : <span className="text-[11px]" style={{ ...bnF, color: T.warn }}>কেনা দাম নেই</span>}</div>; })}
            {sold.length > list.length && <button type="button" onClick={() => setAllP(true)} className="mt-1.5 h-9 w-full text-[11.5px] font-extrabold" style={{ background: T.soft, color: T.tx }}>SHOW ALL {sold.length}</button>}</>
        )}
      </div>
      <ShopInsights orders={orders as unknown as React.ComponentProps<typeof ShopInsights>['orders']} products={prods} onStock={() => onOpen('products')} card="border border-slate-200 bg-white p-3 dark:border-white/10" />
      <button type="button" onClick={() => onOpen('reports')} className="h-10 w-full text-[12px] font-extrabold" style={{ background: T.soft, color: T.tx, border: `1px solid ${T.line}` }} data-testid="acc-dates">REPORT FOR ANY DATES ›</button>
    </>
  );

  return (
    <div ref={box} className="space-y-3" data-testid="shop-accounts">
      {!statement && top}
      {rep !== null && <ShopMoney storeId={storeId} payNumbers={payNumbers} setup={setup} range={range} onStatement={setStatement} aside={aside} />}
      {!statement && bottom}
    </div>
  );
};
