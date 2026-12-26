/**
 * 🔒 Dec 18 2026 (owner OK, Shop-payments-mockup-v2) — own file. Shop admin › PAYMENTS = all the shop's money in one place.
 * Same in the demo admin, customers' own admin and the admin inside ROSE (all use StorePanel › PaymentsTab).
 * - a card for each way the shop takes money (ALL · bKash · Nagad · Rocket · Bank · Cash on delivery; OFF ones faded)
 * - big total + line chart against the period before, TODAY · 7 DAYS · THIS MONTH · YEAR
 * - CHECK THESE: customer sent a TrxID that is not matched yet → ✓ PAID (full) or ADVANCE (amount)
 * - HOW CUSTOMERS PAID (ring) · EVERY PAYMENT · month statement (received, with courier, returned) · ⬇ EXCEL
 * Money counted: wallet / bank = paid_amount of paid / partial orders (at paid_at); cash on delivery = delivered orders
 * (total − any advance, at the last update). Light / dark follow the admin's ☀/🌙 (colours are inline, so the admin's
 * light-mode overrides never fight them). Reads only this shop's orders (the owner's own RLS); the only write is ✓ PAID.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useBackHandler } from '../../lib/backStack';

type O = {
  id: string; order_no: number; customer_name: string | null; phone: string | null; total: number; payment_method: string | null;
  payment_status: string | null; paid_amount: number | null; paid_at: string | null; trx_id: string | null; status: string;
  courier: string | null; created_at: string; updated_at: string | null;
};
type M = 'bkash' | 'nagad' | 'rocket' | 'bank' | 'cod';
type Pay = { o: O; m: M; amount: number; at: string; kind: 'paid' | 'advance' | 'cod' };
export type Range = 'today' | '7d' | 'month' | 'year';

const METHODS: { k: M; t: string; c: string }[] = [
  { k: 'bkash', t: 'bKash', c: '#e2136e' }, { k: 'nagad', t: 'Nagad', c: '#f7941d' }, { k: 'rocket', t: 'Rocket', c: '#8c3494' },
  { k: 'bank', t: 'Bank', c: '#2563eb' }, { k: 'cod', t: 'Cash on delivery', c: '#16a34a' },
];
const MC = Object.fromEntries(METHODS.map((x) => [x.k, x.c])) as Record<M, string>;
const MT = Object.fromEntries(METHODS.map((x) => [x.k, x.t])) as Record<M, string>;
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const BN_MON = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
const bn = (s: string | number) => String(s).replace(/\d/g, (x) => '০১২৩৪৫৬৭৮৯'[Number(x)]);
const tk = (n: number) => '৳' + Math.round(n).toLocaleString('en-IN');
const DH = 6 * 3600 * 1000;
const L = (iso: string) => new Date(new Date(iso).getTime() + DH); // Dhaka clock, read with getUTC*
const dayKey = (iso: string) => L(iso).toISOString().slice(0, 10);
const methodOf = (o: O): M => { const p = String(o.payment_method || '').toLowerCase(); return (['bkash', 'nagad', 'rocket', 'bank'].includes(p) ? p : 'cod') as M; };
const isOn = (v: Record<string, string>, k: M) => {
  if (v[`off_${k}`] === '1') return false;
  if (k === 'cod') return true;
  if (k === 'bank') return Boolean(v.bank_acc_no);
  return (k === 'rocket' ? /^01\d{9,10}$/ : /^01\d{9}$/).test(v[k] || '');
};

/** every taka that really came in, one row each */
function paysOf(orders: O[]): Pay[] {
  const out: Pay[] = [];
  orders.forEach((o) => {
    if (/cancel/i.test(o.status)) return;
    const m = methodOf(o);
    const paid = Number(o.paid_amount) || 0;
    if (m !== 'cod' && (o.payment_status === 'paid' || o.payment_status === 'partial') && paid > 0)
      out.push({ o, m, amount: paid, at: o.paid_at || o.updated_at || o.created_at, kind: o.payment_status === 'paid' ? 'paid' : 'advance' });
    if (m === 'cod') {
      if (paid > 0 && (o.payment_status === 'paid' || o.payment_status === 'partial')) out.push({ o, m, amount: paid, at: o.paid_at || o.created_at, kind: 'advance' });
      if (o.status === 'delivered') { const rest = Math.max(0, Number(o.total) - paid); if (rest > 0) out.push({ o, m, amount: rest, at: o.updated_at || o.created_at, kind: 'cod' }); }
    }
  });
  return out.sort((a, b) => b.at.localeCompare(a.at));
}

/** follows the admin's ☀/🌙 (class adm-light on the frame) */
export function useLight(ref: React.RefObject<HTMLDivElement | null>) {
  const [light, setLight] = useState(false);
  useEffect(() => {
    const frame = ref.current?.closest('.rose-adm');
    if (!frame) return undefined;
    const read = () => setLight(frame.classList.contains('adm-light'));
    read();
    const mo = new MutationObserver(read);
    mo.observe(frame, { attributes: true, attributeFilter: ['class'] });
    return () => mo.disconnect();
  }, [ref]);
  return light;
}

const csv = (rows: Pay[], name: string) => {
  const esc = (s: unknown) => `"${String(s ?? '').replace(/"/g, '""')}"`;
  const lines = [['Date', 'Order', 'Customer', 'Phone', 'Method', 'Kind', 'TrxID', 'Amount (Tk)'].join(',')].concat(
    rows.map((p) => [dayKey(p.at), p.o.order_no, p.o.customer_name, p.o.phone, MT[p.m], p.kind, p.o.trx_id, p.amount].map(esc).join(',')));
  const url = URL.createObjectURL(new Blob(['\ufeff' + lines.join('\n')], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a'); a.href = url; a.download = name; a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 2000);
};

export const ShopMoney: React.FC<{ storeId: string; payNumbers: Record<string, string>; setup: React.ReactNode; range?: Range; onStatement?: (open: boolean) => void; aside?: React.ReactNode }> = ({ storeId, payNumbers, setup, range: given, onStatement, aside }) => {
  const box = useRef<HTMLDivElement | null>(null);
  const light = useLight(box);
  const [orders, setOrders] = useState<O[] | null>(null);
  const [err, setErr] = useState('');
  const [tab, setTab] = useState<'all' | M>('all');
  const [ownRange, setRange] = useState<Range>('month');
  const range = given || ownRange; // Dec 26 2026: on the ACCOUNTS page the buttons at its top choose the period (ShopAccounts.tsx)
  const [month, setMonth] = useState<string | null>(null); // 'YYYY-MM' → statement
  useEffect(() => { onStatement?.(Boolean(month)); }, [month]); // eslint-disable-line react-hooks/exhaustive-deps
  useBackHandler(Boolean(month), () => setMonth(null), 61); // phone back leaves the statement first
  const [showSetup, setShowSetup] = useState(false);
  const [wide, setWide] = useState(false);
  const [busy, setBusy] = useState('');
  const [adv, setAdv] = useState<Record<string, string>>({});
  const [all, setAll] = useState(false);

  const load = useCallback(async () => {
    const since = new Date(Date.now() - 400 * 864e5).toISOString();
    const got: O[] = [];
    for (let i = 0; i < 20; i++) { // the server gives 1,000 rows at a time
      const { data, error } = await supabase.from('store_orders')
        .select('id,order_no,customer_name,phone,total,payment_method,payment_status,paid_amount,paid_at,trx_id,status,courier,created_at,updated_at')
        .eq('store_id', storeId).gte('created_at', since).order('created_at', { ascending: false }).order('id').range(i * 1000, i * 1000 + 999);
      if (error) { setErr(error.message); break; }
      got.push(...((data as O[]) || []));
      if ((data || []).length < 1000) break;
    }
    setOrders([...new Map(got.map((o) => [o.id, o])).values()].map((o) => ({ ...o, total: Number(o.total) || 0 })));
  }, [storeId]);
  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    const el = box.current?.parentElement;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(() => setWide(el.clientWidth >= 900));
    ro.observe(el); setWide(el.clientWidth >= 900);
    return () => ro.disconnect();
  }, []);

  const T = light
    ? { bg: 'transparent', card: '#ffffff', line: '#e5e7eb', tx: '#0f172a', mut: '#64748b', soft: '#f1f5f9', hero: 'linear-gradient(135deg,#ccfbf1 0%,#e0e7ff 100%)', heroP: '#0f766e', segOn: '#0f766e', segOnTx: '#ffffff', chk: '#fffbeb', chkB: '#fcd34d', chkT: '#b45309' }
    : { bg: 'transparent', card: '#0f141d', line: 'rgba(255,255,255,.08)', tx: '#e2e8f0', mut: '#94a3b8', soft: 'rgba(255,255,255,.06)', hero: 'radial-gradient(120% 90% at 0% 0%,#134e4a 0%,#0f172a 55%,#1e1b4b 100%)', heroP: '#99f6e4', segOn: '#ffffff', segOnTx: '#0f172a', chk: 'rgba(245,158,11,.08)', chkB: 'rgba(245,158,11,.4)', chkT: '#fcd34d' };
  const strong = light ? '#0f172a' : '#ffffff';
  const cardS: React.CSSProperties = { background: T.card, border: `1px solid ${T.line}`, borderRadius: 0, padding: 12 };
  const h4 = (t: React.ReactNode, r?: React.ReactNode) => <p className="mb-1.5 flex items-center justify-between text-[10.5px] font-extrabold tracking-wider" style={{ color: T.mut }}><span>{t}</span>{r}</p>;

  const pays = useMemo(() => paysOf(orders || []), [orders]);
  const mine = tab === 'all' ? pays : pays.filter((p) => p.m === tab);
  const now = L(new Date().toISOString());
  const startOf = (r: Range) => {
    const d = new Date(Date.UTC(now.getUTCFullYear(), r === 'year' ? 0 : now.getUTCMonth(), r === 'month' || r === 'year' ? 1 : now.getUTCDate()));
    if (r === '7d') d.setUTCDate(d.getUTCDate() - 6);
    return d.getTime() - DH;
  };
  const from = startOf(range);
  const prevFrom = range === 'today' ? from - 864e5 : range === '7d' ? from - 7 * 864e5 : range === 'month' ? Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1) - DH : Date.UTC(now.getUTCFullYear() - 1, 0, 1) - DH;
  const prevTo = range === 'month' || range === 'year' ? prevFrom + (Date.now() - from) : from; // same part of the period before
  const inR = (list: Pay[], a: number, b: number) => list.filter((p) => { const t = new Date(p.at).getTime(); return t >= a && t < b; });
  const cur = inR(mine, from, Date.now() + 1);
  const prev = inR(mine, prevFrom, prevTo);
  const sum = (l: Pay[]) => l.reduce((a, p) => a + p.amount, 0);
  const ordersN = (l: Pay[]) => new Set(l.map((p) => p.o.id)).size;

  // chart: days (today → hours not needed; show the last 7 days), month → days, year → months
  const chart = useMemo(() => {
    if (range === 'year') {
      const v = Array(12).fill(0) as number[], pv = Array(12).fill(0) as number[];
      mine.forEach((p) => { const d = L(p.at); if (d.getUTCFullYear() === now.getUTCFullYear()) v[d.getUTCMonth()] += p.amount; if (d.getUTCFullYear() === now.getUTCFullYear() - 1) pv[d.getUTCMonth()] += p.amount; });
      return { v: v.slice(0, now.getUTCMonth() + 1), pv: pv.slice(0, now.getUTCMonth() + 1), labels: MON.slice(0, now.getUTCMonth() + 1) };
    }
    const n = range === 'month' ? now.getUTCDate() : 7;
    const d0 = range === 'month' ? from : startOf('7d');
    const pd0 = range === 'month' ? prevFrom : d0 - 7 * 864e5;
    const v = Array(n).fill(0) as number[], pv = Array(n).fill(0) as number[];
    mine.forEach((p) => {
      const t = new Date(p.at).getTime();
      const i = Math.floor((t - d0) / 864e5); if (i >= 0 && i < n) v[i] += p.amount;
      const j = Math.floor((t - pd0) / 864e5); if (j >= 0 && j < n) pv[j] += p.amount;
    });
    return { v, pv, labels: v.map((_, i) => { const d = new Date(d0 + DH + i * 864e5); return `${d.getUTCDate()} ${MON[d.getUTCMonth()]}`; }) };
  }, [mine, range]); // eslint-disable-line react-hooks/exhaustive-deps

  const check = (orders || []).filter((o) => !/cancel/i.test(o.status) && String(o.trx_id || '').trim() && (o.payment_status === 'checking' || o.payment_status === 'none' || !o.payment_status));
  const markPaid = async (o: O, amount?: number) => {
    const amt = amount ?? o.total;
    if (!(amt > 0)) return;
    setBusy(o.id);
    const { error } = await supabase.from('store_orders').update({
      payment_status: amt >= o.total ? 'paid' : 'partial', paid_amount: amt, paid_at: new Date().toISOString(),
      status: o.status === 'new' ? 'confirmed' : o.status, updated_at: new Date().toISOString(),
    }).eq('id', o.id).eq('store_id', storeId);
    setBusy('');
    if (error) return setErr(error.message);
    void load();
  };

  if (!orders) return <div ref={box}><p className="py-6 text-center text-[12px]" style={{ color: T.mut }}>Loading payments…</p></div>;

  // ---------- pieces ----------
  const cards = (
    <div className="flex gap-2 overflow-x-auto pb-1" style={{ scrollbarWidth: 'none' }}>
      {[{ k: 'all' as const, t: 'ALL', c: '#14b8a6' }, ...METHODS].map((m) => {
        const on = m.k === 'all' || isOn(payNumbers, m.k);
        const l = m.k === 'all' ? inR(pays, from, Date.now() + 1) : inR(pays.filter((p) => p.m === m.k), from, Date.now() + 1);
        const sel = tab === m.k;
        return (
          <button key={m.k} type="button" data-testid={`pay-card-${m.k}`} onClick={() => { setTab(m.k); setMonth(null); setAll(false); }}
            className={`shrink-0 rounded-2xl p-2.5 text-left ${wide ? 'min-w-0 flex-1' : 'w-[108px]'}`}
            style={{ border: `1.5px solid ${sel ? m.c : T.line}`, background: sel ? `linear-gradient(160deg, ${m.c}40, ${T.card} 80%)` : T.card, opacity: on || sum(l) ? 1 : 0.45 }}>
            <span className="inline-flex h-[21px] items-center rounded-[7px] px-1.5 text-[10px] font-extrabold" style={{ background: m.c, color: '#fff' }}>{m.t}</span>
            <span className="mt-1.5 block text-[14.5px] font-extrabold" style={{ color: strong }}>{!on && !sum(l) ? 'OFF' : tk(sum(l))}</span>
            <span className="text-[9.5px] font-bold" style={{ color: T.mut }}>{!on && !sum(l) ? 'not on' : `${ordersN(l)} orders`}</span>
          </button>
        );
      })}
    </div>
  );

  const Grow = ({ a, b, text }: { a: number; b: number; text: string }) => {
    if (!a && !b) return null;
    const up = a >= b;
    return (
      <span className="mt-1 inline-flex items-center gap-1.5">
        <span className="rounded-full px-2 py-0.5 text-[11px] font-extrabold" style={{ background: up ? 'rgba(34,197,94,.15)' : 'rgba(239,68,68,.15)', color: up ? (light ? '#15803d' : '#4ade80') : '#ef4444' }}>{!b ? 'NEW' : `${up ? '▲' : '▼'} ${Math.abs(Math.round(((a - b) / b) * 100))}%`}</span>
        <span className="font-['Hind_Siliguri'] text-[12px]" style={{ color: T.mut }}>{text}</span>
      </span>
    );
  };

  const Area = ({ v, pv, labels, color }: { v: number[]; pv: number[]; labels: string[]; color: string }) => {
    const W = 380, H = wide ? 150 : 100, n = Math.max(v.length, 2), mx = Math.max(1, ...v, ...pv) * 1.15;
    const x = (i: number) => (i * W) / (n - 1), y = (a: number) => H - (a / mx) * H;
    const line = (a: number[]) => a.map((q, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(q).toFixed(1)}`).join(' ');
    const vv = v.length > 1 ? v : [0, ...v], pp = pv.length > 1 ? pv : [0, ...pv];
    const show = labels.length <= 1 ? [] : [0, Math.floor((labels.length - 1) / 2), labels.length - 1];
    return (
      <svg viewBox={`0 0 ${W} ${H + 16}`} className="mt-1 w-full" preserveAspectRatio="none" style={{ height: wide ? 170 : undefined }}>
        <defs><linearGradient id={'sm' + color.slice(1)} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={color} stopOpacity=".4" /><stop offset="1" stopColor={color} stopOpacity="0" /></linearGradient></defs>
        {pp.some((q) => q > 0) && <path d={line(pp)} fill="none" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="4 4" opacity=".7" />}
        <path d={`${line(vv)} L${W},${H} L0,${H}Z`} fill={`url(#sm${color.slice(1)})`} />
        <path d={line(vv)} fill="none" stroke={color} strokeWidth="2.6" strokeLinejoin="round" />
        {show.map((i) => <text key={i} x={i === 0 ? 0 : i === labels.length - 1 ? W : x(i)} y={H + 13} fontSize="9" fill="#64748b" fontWeight="700" textAnchor={i === 0 ? 'start' : i === labels.length - 1 ? 'end' : 'middle'}>{labels[i]}</text>)}
      </svg>
    );
  };

  const color = tab === 'all' ? '#14b8a6' : MC[tab];
  const rangeName = range === 'today' ? 'TODAY' : range === '7d' ? 'LAST 7 DAYS' : range === 'month' ? MON[now.getUTCMonth()].toUpperCase() : String(now.getUTCFullYear());
  const vsText = range === 'today' ? 'গতকালের চেয়ে' : range === '7d' ? 'আগের ৭ দিনের চেয়ে' : range === 'month' ? `${BN_MON[(now.getUTCMonth() + 11) % 12]}ের চেয়ে` : 'গত বছরের এই সময়ের চেয়ে';
  const hero = (
    <div className="rounded-3xl p-4 pb-3" style={{ background: tab === 'all' ? T.hero : `radial-gradient(120% 90% at 0% 0%, ${color}55 0%, ${light ? '#ffffff' : '#0f172a'} 65%)`, border: `1px solid ${T.line}` }}>
      <p className="text-[10.5px] font-extrabold tracking-wider" style={{ color: T.heroP }}>{tab === 'all' ? 'MONEY RECEIVED' : MT[tab].toUpperCase()} · {rangeName}{tab !== 'all' && tab !== 'cod' && payNumbers[tab] ? ` · ${payNumbers[tab]}` : ''}</p>
      <p className="text-[32px] leading-tight font-extrabold" style={{ color: strong }} data-testid="pay-total">{tk(sum(cur))}</p>
      <Grow a={sum(cur)} b={sum(prev)} text={`${vsText} · ${bn(ordersN(cur))}টা অর্ডার`} />
      <Area v={chart.v} pv={chart.pv} labels={chart.labels} color={color} />
      {!given && <div className="mt-2 flex gap-1">
        {([['today', 'TODAY'], ['7d', '7 DAYS'], ['month', 'THIS MONTH'], ['year', 'YEAR']] as [Range, string][]).map(([k, t]) => (
          <button key={k} type="button" onClick={() => setRange(k)} className="flex-1 rounded-[10px] py-1.5 text-[10.5px] font-extrabold"
            style={range === k ? { background: T.segOn, color: T.segOnTx } : { background: T.soft, color: T.mut }}>{t}</button>
        ))}
      </div>}
    </div>
  );

  const Row = ({ p, o, right }: { p?: Pay; o: O; right?: React.ReactNode }) => {
    const m = p ? p.m : methodOf(o);
    const d = L(p ? p.at : o.created_at);
    const st = p ? (p.kind === 'cod' ? ['COD PAID', '#16a34a'] : p.kind === 'advance' ? ['ADVANCE', '#0ea5e9'] : ['PAID', '#16a34a'])
      : o.status === 'shipped' ? ['WITH COURIER', '#d97706'] : ['WAITING', '#d97706'];
    return (
      <div className="flex items-center gap-2.5 py-2" style={{ borderBottom: `1px solid ${T.line}` }}>
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-[12px] font-extrabold" style={{ background: '#475569', color: '#fff' }}>{(o.customer_name || '?')[0].toUpperCase()}</span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[12px] font-bold" style={{ color: strong }}>{o.customer_name || o.phone || 'Customer'} · #{o.order_no}</p>
          <p className="truncate text-[10px]" style={{ color: T.mut }}>
            <span className="mr-1 rounded px-1.5 py-px text-[9px] font-extrabold" style={{ background: MC[m], color: '#fff' }}>{m === 'cod' ? 'COD' : MT[m]}</span>
            {o.trx_id ? `TRX ${o.trx_id}` : o.courier ? `${o.courier} · ${o.status}` : o.phone || ''} · {d.getUTCDate()} {MON[d.getUTCMonth()]} {d.getUTCHours() % 12 || 12}:{String(d.getUTCMinutes()).padStart(2, '0')} {d.getUTCHours() < 12 ? 'AM' : 'PM'}
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-[13px] font-extrabold" style={{ color: strong }}>{tk(p ? p.amount : o.total)}</p>
          <span className="rounded px-1.5 text-[8.5px] font-extrabold" style={{ background: st[1] + '26', color: st[1] }}>{st[0]}</span>
        </div>
        {right}
      </div>
    );
  };

  const checkBox = check.length > 0 && (tab === 'all' || check.some((o) => methodOf(o) === tab)) && (
    <div className="rounded-[18px] p-3" style={{ background: T.chk, border: `1.5px solid ${T.chkB}` }} data-testid="pay-check">
      <p className="mb-1 font-['Hind_Siliguri'] text-[12.5px] font-bold" style={{ color: T.chkT }}>⏳ CHECK THESE · {bn(check.length)} — কাস্টমার টাকা পাঠিয়েছেন, মিলিয়ে দেখুন</p>
      {check.filter((o) => tab === 'all' || methodOf(o) === tab).slice(0, 8).map((o) => (
        <div key={o.id}>
          <Row o={o} right={
            <button type="button" disabled={busy === o.id} onClick={() => void markPaid(o)} className="ml-1 shrink-0 rounded-lg px-2 py-1.5 text-[10px] font-extrabold" style={{ background: '#16a34a', color: '#fff' }}>{busy === o.id ? '…' : '✓ PAID'}</button>
          } />
          <div className="flex items-center gap-1.5 pb-1.5">
            <span className="text-[10px] font-bold" style={{ color: T.mut }}>Only part paid?</span>
            <input inputMode="numeric" value={adv[o.id] || ''} onChange={(e) => setAdv({ ...adv, [o.id]: e.target.value.replace(/\D/g, '') })} placeholder="৳ amount"
              className="h-7 w-24 rounded-lg px-2 text-[11px]" style={{ background: T.card, color: strong, border: `1px solid ${T.line}` }} />
            <button type="button" disabled={!Number(adv[o.id]) || busy === o.id} onClick={() => void markPaid(o, Number(adv[o.id]))} className="h-7 rounded-lg px-2 text-[10px] font-extrabold disabled:opacity-40" style={{ background: '#0ea5e9', color: '#fff' }}>ADVANCE</button>
          </div>
        </div>
      ))}
    </div>
  );

  const ring = (() => {
    const parts = METHODS.map((m) => ({ ...m, v: sum(cur.filter((p) => p.m === m.k)), n: ordersN(cur.filter((p) => p.m === m.k)) })).filter((x) => x.v > 0).sort((a, b) => b.v - a.v);
    const tot = parts.reduce((a, p) => a + p.v, 0);
    if (tab !== 'all' || !tot) return null;
    const r = 46, C = 2 * Math.PI * r; let off = 0;
    return (
      <div style={cardS}>
        {h4('HOW CUSTOMERS PAID', <span style={{ color: '#0d9488' }}>{rangeName}</span>)}
        <div className="flex items-center gap-3">
          <svg viewBox="0 0 116 116" width="108" className="shrink-0">
            {parts.map((p) => { const Ls = (p.v / tot) * C; const el = <circle key={p.k} cx="58" cy="58" r={r} fill="none" stroke={p.c} strokeWidth="16" strokeDasharray={`${Math.max(Ls - 3, 1)} ${C}`} strokeDashoffset={-off} transform="rotate(-90 58 58)" />; off += Ls; return el; })}
            <text x="58" y="70" textAnchor="middle" fontSize="13" fontWeight="800" fill={strong}>{tot >= 100000 ? `৳${(tot / 100000).toFixed(1)}L` : tot >= 1000 ? `৳${(tot / 1000).toFixed(1)}K` : tk(tot)}</text>
          </svg>
          <div className="min-w-0 flex-1">
            {parts.map((p) => (
              <button key={p.k} type="button" onClick={() => setTab(p.k)} className="flex w-full items-center gap-2 py-1 text-left">
                <span className="h-2.5 w-2.5 shrink-0 rounded-[3px]" style={{ background: p.c }} />
                <span className="min-w-0 flex-1"><b className="block text-[11.5px]" style={{ color: strong }}>{p.t}</b><span className="text-[9.5px]" style={{ color: T.mut }}>{p.n} orders · {tk(p.v)}</span></span>
                <b className="text-[12px]" style={{ color: strong }}>{Math.round((p.v / tot) * 100)}%</b>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  })();

  const monthsAvail = [...new Set(pays.map((p) => dayKey(p.at).slice(0, 7)))].sort().reverse();
  const everyList = all ? cur : cur.slice(0, 8);
  const every = (
    <div style={cardS}>
      {h4(tab === 'all' ? 'EVERY PAYMENT' : `${MT[tab].toUpperCase()} PAYMENTS`, cur.length > 0 && <button type="button" onClick={() => csv(cur, `payments-${rangeName.replace(/\s/g, '')}.csv`)} style={{ color: '#0d9488' }}>⬇ EXCEL</button>)}
      {!cur.length && <p className="py-3 text-center font-['Hind_Siliguri'] text-[12.5px]" style={{ color: T.mut }}>এই সময়ে কোনো টাকা আসেনি</p>}
      {everyList.map((p, i) => <Row key={p.o.id + p.kind + i} p={p} o={p.o} />)}
      {!all && cur.length > everyList.length && <button type="button" onClick={() => setAll(true)} className="mt-1.5 h-9 w-full rounded-xl text-[11.5px] font-extrabold" style={{ background: T.soft, color: '#0d9488' }}>SHOW ALL {cur.length}</button>}
      {monthsAvail.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          <span className="self-center text-[10px] font-extrabold" style={{ color: T.mut }}>STATEMENT:</span>
          {monthsAvail.slice(0, 12).map((k) => <button key={k} type="button" data-testid={`pay-month-${k}`} onClick={() => setMonth(k)} className="rounded-full px-2.5 py-1 text-[10.5px] font-extrabold" style={{ background: T.soft, color: strong }}>{MON[Number(k.slice(5)) - 1]} {k.slice(0, 4)}</button>)}
        </div>
      )}
    </div>
  );

  const setupBar = setup && (
    <div style={cardS}>
      <button type="button" onClick={() => setShowSetup(!showSetup)} className="flex w-full flex-wrap items-center gap-1.5 text-left" data-testid="pay-setup">
        <b className="w-full font-['Hind_Siliguri'] text-[11.5px]" style={{ color: T.mut }}>PAYMENT NUMBERS · {showSetup ? 'বন্ধ করুন ✕' : 'ঠিক করুন ›'}</b>
        {METHODS.map((m) => { const on = isOn(payNumbers, m.k); return <span key={m.k} className="rounded-full px-2.5 py-1 text-[9.5px] font-extrabold" style={{ background: on ? m.c + '22' : T.soft, color: on ? m.c : T.mut }}>{m.k === 'cod' ? 'COD' : m.t} {on ? 'ON' : 'OFF'}</span>; })}
      </button>
      {showSetup && <div className="mt-3">{setup}</div>}
    </div>
  );

  // ---------- month statement ----------
  if (month) {
    const [y, mm] = month.split('-').map(Number);
    const a = Date.UTC(y, mm - 1, 1) - DH, b = Date.UTC(y, mm, 1) - DH;
    const list = inR(mine, a, b);
    const pl = inR(mine, Date.UTC(y, mm - 2, 1) - DH, a);
    const inMonth = (orders || []).filter((o) => { const t = new Date(o.created_at).getTime(); return t >= a && t < b && (tab === 'all' || methodOf(o) === tab); });
    const withCourier = inMonth.filter((o) => methodOf(o) === 'cod' && o.status === 'shipped').reduce((s, o) => s + Math.max(0, o.total - (Number(o.paid_amount) || 0)), 0);
    const returned = inMonth.filter((o) => /return/i.test(o.status)).reduce((s, o) => s + o.total, 0);
    const days: { k: string; rows: Pay[] }[] = [];
    list.forEach((p) => { const k = dayKey(p.at); let g = days.find((x) => x.k === k); if (!g) { g = { k, rows: [] }; days.push(g); } g.rows.push(p); });
    const today = dayKey(new Date().toISOString());
    return (
      <div ref={box} className="space-y-3" data-testid="pay-statement" style={{ color: T.tx }}>
        <button type="button" onClick={() => setMonth(null)} className="text-[13px] font-extrabold" style={{ color: '#0d9488' }}>← ALL PAYMENTS</button>
        <div className="flex gap-1.5 overflow-x-auto" style={{ scrollbarWidth: 'none' }}>
          {monthsAvail.slice(0, 12).map((k) => <button key={k} type="button" onClick={() => setMonth(k)} className="shrink-0 rounded-full px-3 py-1.5 text-[11px] font-extrabold" style={k === month ? { background: '#2563eb', color: '#fff' } : { background: T.soft, color: T.mut }}>{MON[Number(k.slice(5)) - 1]}{k === month ? ` ${y}` : ''}</button>)}
        </div>
        <div className="rounded-3xl p-4" style={{ background: T.hero, border: `1px solid ${T.line}` }}>
          <p className="text-[10.5px] font-extrabold tracking-wider" style={{ color: T.heroP }}>STATEMENT · {MON[mm - 1].toUpperCase()} {y}{tab !== 'all' ? ` · ${MT[tab].toUpperCase()}` : ''}</p>
          <p className="text-[32px] leading-tight font-extrabold" style={{ color: strong }}>{tk(sum(list))}</p>
          <Grow a={sum(list)} b={sum(pl)} text={`${BN_MON[(mm + 10) % 12]}ের চেয়ে · ${bn(ordersN(list))}টা অর্ডার`} />
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {[['RECEIVED', tk(sum(list)), light ? '#15803d' : '#4ade80'], ['COD WITH COURIER', tk(withCourier), '#d97706'], ['RETURNED', tk(returned), '#ef4444']].map(([k, v, c]) => (
            <div key={k} className="rounded-2xl px-2.5 py-2" style={{ background: T.card, border: `1px solid ${T.line}` }}><p className="text-[9px] font-extrabold" style={{ color: T.mut }}>{k}</p><b className="text-[14px]" style={{ color: c }}>{v}</b></div>
          ))}
        </div>
        <div style={cardS}>
          {h4('DAY BY DAY', list.length > 0 && <button type="button" onClick={() => csv(list, `payments-${month}.csv`)} style={{ color: '#0d9488' }}>⬇ EXCEL</button>)}
          {!list.length && <p className="py-3 text-center font-['Hind_Siliguri'] text-[12.5px]" style={{ color: T.mut }}>এই মাসে কোনো টাকা আসেনি</p>}
          {days.map((g) => (
            <div key={g.k}>
              <p className="pt-2 text-[10px] font-extrabold" style={{ color: T.mut }}>{g.k === today ? 'TODAY · ' : ''}{Number(g.k.slice(8))} {MON[Number(g.k.slice(5, 7)) - 1].toUpperCase()} · {tk(sum(g.rows))}</p>
              {g.rows.map((p, i) => <Row key={p.o.id + p.kind + i} p={p} o={p.o} />)}
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div ref={box} className="space-y-3" data-testid="shop-money" style={{ color: T.tx }}>
      {err && <p className="rounded-lg p-2 text-[12px]" style={{ background: 'rgba(239,68,68,.1)', color: '#ef4444' }}>{err}</p>}
      {tab !== 'all' && <button type="button" onClick={() => setTab('all')} className="text-[13px] font-extrabold" style={{ color: '#0d9488' }}>← ALL PAYMENTS</button>}
      {cards}
      {wide ? (
        <div className="grid grid-cols-[1.35fr_1fr] items-start gap-3">
          <div className="space-y-3">{hero}{ring}{aside}</div>
          <div className="space-y-3">{checkBox}{every}{setupBar}</div>
        </div>
      ) : (
        <>{hero}{checkBox}{ring}{every}{setupBar}{aside}</>
      )}
    </div>
  );
};
