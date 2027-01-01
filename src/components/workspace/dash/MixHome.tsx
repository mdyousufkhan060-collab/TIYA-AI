/**
 * 🔒 Dec 24 2026 (owner OK 21:43, Mix-dashboard-demo): the shop DASHBOARD's first page, made from the owner's 13 pictures.
 * Sales Overview (Weekly · Monthly · Yearly · Export), 4 cards, Revenue + Sales Goal, Order Status + Visitors From + Income & Cost,
 * Recent Orders + Top Products, Best Time to Sell + Your Team Says, Quick Actions. The names under Visitors From / Order Status sit
 * BELOW the ring, so no text can leave its box (owner's photo 21:43). Every number is the shop's own; nothing is a sample.
 * Loading, rights and the other pages (calendar, money, orders …) stay in ShopDash.tsx. Look: mixHome.css. Own file.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CalendarDays, Mail, Package, Plus, ShoppingCart, Tag, TrendingUp, Truck, Upload, Users, Wallet } from 'lucide-react';
import { supabase } from '../../../lib/supabase';
import { BrandLogo, BRAND_NAME, type BrandKey } from '../../brand/BrandLogo';
import { bn, DAY, dayStart, num, Pic, taka } from './parts';
import type { DOrder } from './ShopDash';
import './mixHome.css';
import { hr, ShopCharts } from './ShopCharts'; // 🔒 Jan 1 2027: five moving charts
import { ShopSteps, type Steps } from './ShopSteps'; // 🔒 Jan 1 2027: What They Did
import { TodaysWork } from './TodaysWork'; // 🔒 Dec 26 2026: what waits right now, first on the page

type P = 'Today' | 'Weekly' | 'Monthly' | 'Yearly';
type Span = [number, number];
type MProd = { id: string; name: string; images?: string[] | null; emoji?: string; cost_price?: number | null; category_id?: string | null };
type MVisit = { funnel?: Steps; full?: boolean; visitors?: number; prev?: { visitors?: number }; daily?: Array<{ v: number }>; sources?: Array<{ s: string; n: number }> };
export type MixProps = {
  storeId: string; seeOrders: boolean; canConfirm: boolean; canPlan: boolean; orders: DOrder[]; products: MProd[]; low: Array<{ name: string; stock: number | null }>;
  fresh: number; stuck: number; waiting: number; drafts: number; busy: boolean; note: string; onConfirm: () => void;
  onOpen: (t: string) => void; onView: (k: 'cal' | 'ord' | 'mon' | 'vis' | 'pro' | 'inb') => void; onAdd: () => void;
};

const at = (o: DOrder) => new Date(o.created_at).getTime();
const inSpan = (l: DOrder[], [a, b]: Span) => l.filter((o) => at(o) >= a && at(o) < b);
const add = (l: DOrder[]) => l.reduce((s, o) => s + Number(o.total || 0), 0);
const short = (n: number) => (Math.abs(n) >= 1e5 ? `৳${(n / 1e5).toFixed(2)}L` : taka(n));
const axis = (v: number) => (v >= 1e5 ? `${+(v / 1e5).toFixed(2)}L` : v >= 1000 ? `${+(v / 1000).toFixed(2)}K` : String(+v.toFixed(1)));
const nice = (n: number) => { if (n <= 0) return 0; const u = 10 ** Math.floor(Math.log10(n)) / 4; return Math.ceil(n / u) * u; };
const GROUP: Record<string, string> = { new: 'New', confirmed: 'Processing', packed: 'Processing', shipped: 'Processing', delivered: 'Delivered', returned: 'Returned', cancelled: 'Cancelled' };
const FILTERS = ['All', 'New', 'Processing', 'Delivered', 'Returned'];
const PAYN: Record<string, string> = { bkash: 'bKash', nagad: 'Nagad', rocket: 'Rocket', cod: 'Cash' };
const WD = ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
const WDB = ['শনিবার', 'রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার'];
const HOURS = Array.from({ length: 16 }, (_, i) => i + 8);
const hourBn = (h: number) => `${h < 12 ? 'সকাল' : h < 16 ? 'দুপুর' : h < 18 ? 'বিকেল' : h < 20 ? 'সন্ধ্যা' : 'রাত'} ${bn(h % 12 || 12)}টা`;
const SRC_COL = ['--v', '--p', '--g', '--o'];

/** the periods: every bar has its own days and the same days one period before */
function spans(p: P): { x: string[]; tip: string[]; cur: Span[]; prev: Span[] } {
  const t0 = dayStart(Date.now());
  if (p === 'Yearly') {
    const d = new Date(); const m = (k: number) => new Date(d.getFullYear(), d.getMonth() + k, 1).getTime();
    const ix = Array.from({ length: 12 }, (_, i) => i - 11);
    return { x: ix.map((i) => new Date(m(i)).toLocaleDateString('en-GB', { month: 'short' })), tip: ix.map((i) => new Date(m(i)).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })), cur: ix.map((i) => [m(i), m(i + 1)]), prev: ix.map((i) => [m(i - 12), m(i - 11)]) };
  }
  if (p === 'Today') { const w = DAY / 8; const cur = Array.from({ length: 8 }, (_, i): Span => [t0 + i * w, t0 + (i + 1) * w]); return { x: cur.map((_, i) => hr(i * 3)), tip: cur.map((_, i) => `${hr(i * 3)} – ${hr(i * 3 + 3)}`), cur, prev: cur.map(([a, b]): Span => [a - DAY, b - DAY]) }; }
  const n = p === 'Weekly' ? 7 : 4; const w = p === 'Weekly' ? DAY : 7 * DAY; const s = t0 + DAY - n * w;
  const cur = Array.from({ length: n }, (_, i): Span => [s + i * w, s + (i + 1) * w]);
  const dm = (t: number) => new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  return { x: cur.map(([a], i) => (n === 7 ? new Date(a).toLocaleDateString('en-GB', { weekday: 'short' }) : `Week ${i + 1}`)), tip: cur.map(([a, b]) => (n === 7 ? dm(a) : `${dm(a)} – ${dm(b - DAY)}`)), cur, prev: cur.map(([a, b]): Span => [a - n * w, b - n * w]) };
}

function useWidth(): [React.RefObject<HTMLDivElement | null>, number] {
  const ref = useRef<HTMLDivElement>(null); const [w, setW] = useState(320);
  useEffect(() => {
    const el = ref.current; if (!el) return undefined;
    const fit = () => setW(Math.max(220, el.clientWidth - 18));
    fit(); const o = new ResizeObserver(fit); o.observe(el); return () => o.disconnect();
  }, []);
  return [ref, w];
}

export const Wave: React.FC<{ v: number[]; c: string; solid?: boolean }> = ({ v, c, solid }) => {
  if (v.length < 2) return null;
  const hi = Math.max(...v); const lo = Math.min(...v, 0); const k = hi - lo || 1;
  const p = v.map((y, i) => [(i * 200) / (v.length - 1), 34 - ((y - lo) / k) * 27]);
  let d = `M${p[0][0]} ${p[0][1]}`;
  for (let i = 1; i < p.length; i++) { const m = (p[i][0] + p[i - 1][0]) / 2; d += `C${m} ${p[i - 1][1]} ${m} ${p[i][1]} ${p[i][0]} ${p[i][1]}`; }
  return <svg className="sp" viewBox="0 0 200 38" preserveAspectRatio="none" aria-hidden="true"><path d={`${d}V38H0Z`} fill={c} opacity={solid ? 0.25 : 0.14} /><path d={d} fill="none" stroke={c} strokeWidth="2" vectorEffect="non-scaling-stroke" /></svg>;
};

export const Bars: React.FC<{ x: string[]; tip: string[]; a: number[]; b: number[]; two?: string; at?: number }> = ({ x, tip, a, b, two = 'Before', at }) => {
  const [box, w] = useWidth(); const [pick, setPick] = useState<number | null>(null);
  const n = a.length; const q = pick === null || pick >= n ? at ?? n - 1 : pick;
  const h = w > 520 ? 248 : 212; const L = 40; const bot = 24; const t = 10;
  const top = Math.max(...a, ...b, 100); const u = 10 ** Math.floor(Math.log10(top / 4));
  const st = [1, 1.5, 2, 2.5, 3, 4, 5, 8, 10].map((k) => k * u).find((k) => k * 4 >= top * 1.12) || 10 * u;
  const Y = (v: number) => t + (1 - v / st / 4) * (h - t - bot); const sl = (w - L - 4) / n; const bw = Math.min(54, sl * 0.62); const X = (i: number) => L + sl * (i + 0.5);
  const R = (i: number, v: number) => { const y = Y(v); const H = Y(0) - y; const r = Math.min(8, bw / 2, Math.max(0, H)); return `M${X(i) - bw / 2} ${Y(0)}V${y + r}q0-${r} ${r}-${r}h${bw - 2 * r}q${r} 0 ${r} ${r}V${Y(0)}Z`; };
  const go = (e: React.PointerEvent<SVGSVGElement>) => setPick(Math.max(0, Math.min(n - 1, Math.floor((e.clientX - e.currentTarget.getBoundingClientRect().left - L) / sl))));
  return (
    <div className="pl" ref={box}>
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={x.map((l, i) => `${l} ${taka(a[i])}`).join(', ')} onPointerMove={go} onPointerDown={go}>
        <defs><linearGradient id="mxg" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#7a4dff" /><stop offset="1" stopColor="#a98dff" /></linearGradient><pattern id="mxh" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V7" stroke="#fff" strokeOpacity=".3" strokeWidth="3" /></pattern></defs>
        {[0, 1, 2, 3, 4].map((i) => <g key={i}><path d={`M${L} ${Y(st * i)}H${w}`} stroke="var(--line)" strokeDasharray={i ? '4 4' : undefined} /><text x={L - 7} y={Y(st * i) + 4} textAnchor="end">{axis(st * i)}</text></g>)}
        {a.map((v, i) => (
          <g key={i}>
            {b[i] > v && <path d={R(i, b[i])} fill="var(--bar2)" />}
            {v > 0 && <path d={R(i, v)} fill={i === q ? 'url(#mxg)' : 'var(--vs)'} />}{v > 0 && i === q && <path d={R(i, v)} fill="url(#mxh)" />}
            {b[i] > 0 && <path d={`M${X(i) - bw / 2 + 3} ${Y(b[i])}h${bw - 6}`} stroke={i === q && v > b[i] ? '#fff' : 'var(--mut)'} strokeWidth="2" strokeLinecap="round" opacity={i === q ? 0.9 : 0.55} />}
            {i === q && <circle cx={X(i)} cy={Y(v)} r="5.5" fill="var(--v)" stroke="var(--card)" strokeWidth="2.5" />}
            {(n < 10 || w > 430 || i % 2 === 1) && <text x={X(i)} y={h - 5} textAnchor="middle" className={i === q ? 'on' : ''}>{x[i]}</text>}
          </g>
        ))}
      </svg>
      <div className="tip" style={{ left: Math.max(84, Math.min(w - 66, X(q) + 9)), top: Math.max(76, Y(a[q]) - 4) }}><strong>{tip[q]}</strong><span>Sales<b className="n">{taka(a[q])}</b></span>{two && <span>{two}<b className="n">{taka(b[q])}</b></span>}</div>
    </div>
  );
};

const UpDown: React.FC<{ x: string[]; a: number[]; b: number[] }> = ({ x, a, b }) => {
  const [box, W] = useWidth(); const H = 190; const n = a.length; const hi = Math.max(...a, 0); const lo = Math.max(...b, 0); const k = (H - 40) / (hi + lo || 1);
  const z = 12 + hi * k; const s = (W - 8) / n; const w = Math.min(13, s * 0.4);
  return (
    <div className="pl" ref={box}><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={x.map((l, i) => `${l}: income ${taka(a[i])}, cost ${taka(b[i])}`).join('; ')}>
      <path d={`M0 ${z}H${W}`} stroke="var(--line)" />
      {a.map((v, i) => { const c = 4 + s * (i + 0.5); return <g key={i}><title>{`${x[i]} · income ${taka(v)} · cost ${taka(b[i])}`}</title>{v > 0 && <rect x={c - w / 2} y={z - v * k} width={w} height={Math.max(1, v * k - 1)} rx="4" fill="var(--v)" />}{b[i] > 0 && <rect x={c - w / 2} y={z + 1} width={w} height={Math.max(1, b[i] * k)} rx="4" fill="var(--o)" />}{(n < 8 || i % 2 === 1) && <text x={c} y={H - 4} textAnchor="middle">{n === 4 ? `W${i + 1}` : x[i]}</text>}</g>; })}
    </svg></div>
  );
};

export const MixHome: React.FC<MixProps> = ({ storeId, seeOrders, canConfirm, canPlan, orders, products, low, fresh, stuck, waiting, drafts, busy, note, onConfirm, onOpen, onView, onAdd }) => {
  const [p, setP] = useState<P>('Weekly');
  const [f, setF] = useState('All');
  const [ask, setAsk] = useState(false);
  const [cell, setCell] = useState<[number, number] | null>(null);
  const [visit, setVisit] = useState<MVisit | null | undefined>(undefined);
  const [spent, setSpent] = useState<Array<{ amount: number; spent_on: string }> | null>(null); // null = this person may not see money
  const [stars, setStars] = useState<Map<string, number>>(new Map());
  const vDays = p === 'Today' ? 1 : p === 'Weekly' ? 7 : p === 'Monthly' ? 28 : 90;

  useEffect(() => {
    let on = true; setVisit(undefined);
    void Promise.resolve(supabase.rpc('store_visitor_stats', { p_store: storeId, p_days: vDays })).then(({ data, error }) => { if (on) setVisit(error ? null : (data as MVisit)); }, () => { if (on) setVisit(null); });
    return () => { on = false; };
  }, [storeId, vDays]);
  useEffect(() => {
    let on = true;
    const day = new Date().toLocaleDateString('en-CA');
    // the server decides who may see money (the same rule as the MONEY page)
    if (seeOrders) void Promise.resolve(supabase.rpc('store_report', { p_store: storeId, p_from: day, p_to: day })).then(async ({ error }) => {
      if (error) return;
      const { data } = await supabase.from('store_expenses').select('amount,spent_on').eq('store_id', storeId).limit(1000);
      if (on) setSpent((data as Array<{ amount: number; spent_on: string }>) || []);
    }, () => undefined);
    void Promise.resolve(supabase.from('store_reviews').select('product_id,stars').eq('store_id', storeId).eq('approved', true).limit(1000)).then(({ data }) => {
      const m = new Map<string, number[]>(); ((data as Array<{ product_id: string | null; stars: number }>) || []).forEach((r) => { if (r.product_id) m.set(r.product_id, [...(m.get(r.product_id) || []), Number(r.stars)]); });
      if (on) setStars(new Map([...m].map(([k, l]) => [k, l.reduce((a, b) => a + b, 0) / l.length])));
    }, () => undefined);
    return () => { on = false; };
  }, [storeId, seeOrders]);

  const byKey = useMemo(() => { const m = new Map<string, MProd>(); products.forEach((x) => { m.set(x.id, x); m.set(`n:${x.name}`, x); }); return m; }, [products]);
  const prodOf = (i?: { id?: string; name: string }) => (i ? byKey.get(String(i.id || '')) || byKey.get(`n:${i.name}`) : undefined);

  const idOf = useCallback((i: { id?: string; name: string }) => (byKey.get(String(i.id || '')) || byKey.get(`n:${i.name}`))?.id || i.name, [byKey]);
  const [cats, setCats] = useState<Map<string, string>>(new Map());
  useEffect(() => { let on = true; void Promise.resolve(supabase.from('store_categories').select('id,name').eq('store_id', storeId)).then(({ data }) => { if (on) setCats(new Map(((data as Array<{ id: string; name: string }>) || []).map((c) => [c.id, c.name]))); }, () => undefined); return () => { on = false; }; }, [storeId]);
  const catOf = useCallback((i: { id?: string; name: string }) => cats.get(String((byKey.get(String(i.id || '')) || byKey.get(`n:${i.name}`))?.category_id || '')) || '', [byKey, cats]);
  const v = useMemo(() => {
    const S = spans(p); const live = orders.filter((o) => o.status !== 'cancelled'); const sale = live.filter((o) => o.status !== 'returned');
    const all: Span = [S.cur[0][0], S.cur[S.cur.length - 1][1]];
    // "was": the same time of the period before, not the whole of it, so a day that is not over yet is compared fairly
    const back = p === 'Yearly' ? (() => { const d = new Date(); d.setFullYear(d.getFullYear() - 1); return d.getTime(); })() : Date.now() - (p === 'Today' ? 1 : p === 'Weekly' ? 7 : 28) * DAY;
    const was: Span = [S.prev[0][0], back];
    const cur = inSpan(live, all); const old = inSpan(live, was); const sold = inSpan(sale, all);
    const cogs = (o: DOrder) => (o.items || []).reduce((s, i) => s + Number(i.q || 1) * (Number(i.cost || 0) || Number(prodOf(i)?.cost_price || 0)), 0);
    const exp = ([a, b]: Span) => (spent || []).filter((x) => { const t = new Date(`${x.spent_on}T00:00:00`).getTime(); return t >= a && t < b; }).reduce((s, x) => s + Number(x.amount || 0), 0);
    // the same sums as the MONEY page (store_report): delivered orders bring money, courier + buying + other costs take it
    const inn = (s: Span) => inSpan(live, s).filter((o) => o.status === 'delivered').reduce((a, o) => a + Number(o.total || 0), 0); // total = goods + delivery − discount
    const out = (s: Span) => { const l = inSpan(live, s); return l.filter((o) => o.status === 'delivered').reduce((a, o) => a + cogs(o), 0) + l.filter((o) => ['delivered', 'returned', 'shipped'].includes(o.status)).reduce((a, o) => a + Number(o.courier_cost || 0), 0) + exp(s); };
    const fine: Span[] = p === 'Monthly' ? Array.from({ length: 14 }, (_, i): Span => [all[0] + i * 2 * DAY, all[0] + (i + 1) * 2 * DAY]) : S.cur;
    const top = new Map<string, { name: string; q: number; tk: number }>();
    sold.forEach((o) => (o.items || []).forEach((i) => { const k = prodOf(i)?.id || i.name; const t = top.get(k) || { name: i.name, q: 0, tk: 0 }; t.q += Number(i.q || 1); t.tk += Number(i.q || 1) * Number(i.price || 0); top.set(k, t); }));
    const grid = WD.map(() => HOURS.map(() => 0)); let heatN = 0;
    live.filter((o) => at(o) >= Date.now() - 90 * DAY).forEach((o) => { const d = new Date(o.created_at); const h = d.getHours() - 8; if (h < 0) return; grid[(d.getDay() + 1) % 7][h] += 1; heatN += 1; });
    const byH = HOURS.map((_, i) => grid.reduce((a, r) => a + r[i], 0));
    const noCost = new Set(cur.filter((o) => o.status === 'delivered').flatMap((o) => o.items || []).filter((i) => !Number(i.cost || 0) && !Number(prodOf(i)?.cost_price || 0)).map((i) => i.name)).size;
    return {
      S, all, cur, a: S.cur.map((s) => add(inSpan(sale, s))), b: S.prev.map((s) => add(inSpan(sale, s))), sales: add(sold), was: add(inSpan(sale, was)), n: cur.length, wasN: old.length,
      inn: S.cur.map(inn), out: S.cur.map(out), profit: inn(all) - out(all), coming: cur.filter((o) => ['New', 'Processing'].includes(GROUP[o.status])).length, // no % here: money comes only after delivery
      noCost,
      sW: fine.map((s) => add(inSpan(sale, s))), oW: fine.map((s) => inSpan(live, s).length), pW: fine.map((s) => inn(s) - out(s)),
      top: [...top].sort((x, y) => y[1].tk - x[1].tk).slice(0, 4), grid, heatN, heatTop: Math.max(1, ...grid.flat()), peak: heatN >= 10 ? 8 + byH.indexOf(Math.max(...byH)) : 0,
      // the goal: 20% over the whole period before; a new shop aims 20% over what it has now
      goal: nice((add(inSpan(sale, [S.prev[0][0], S.prev[S.prev.length - 1][1]])) || add(sold)) * 1.2),
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p, orders, byKey, spent]);

  const list = orders.filter((o) => f === 'All' || GROUP[o.status] === f).slice(0, 5);
  const change = (a: number, b: number) => (b > 0 ? +(((a - b) / b) * 100).toFixed(Math.abs(a - b) / b >= 0.1 ? 0 : 1) : null);
  const chip = (c: number | null) => c !== null && <span className={`ch ${c < 0 ? 'd' : ''}`}>{c < 0 ? '↓' : '↑'} {Math.abs(c)}%</span>;
  const card = (Ic: React.FC<{ size?: number }>, col: string, l: string, n: string, c: number | null, s: string, w: number[], go: () => void, solid = false) => (
    <button type="button" className={`c k ${solid ? 'f' : ''}`} style={{ ['--c' as string]: `var(${col})` } as React.CSSProperties} onClick={go}><span className="ic"><Ic size={19} /></span><u>{l}</u><b className="n">{n}</b><small>{chip(c)}{s}</small><Wave v={w} c={solid ? '#fff' : `var(${col})`} solid={solid} /></button>
  );
  const dm = (t: number, y = false) => new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', ...(y ? { year: 'numeric' } : {}) });
  const sub = p === 'Today' ? dm(v.all[0], true) : p === 'Yearly' ? `${v.S.tip[0]} – ${v.S.tip[11]}` : `${dm(v.all[0])} – ${dm(v.all[1] - DAY, true)}`;
  const G = v.goal ? Math.round((v.sales / v.goal) * 100) : 0;
  const arc = Array.from({ length: 14 }, (_, i) => { const A = ((180 + (i * 180) / 14 + 1.2) * Math.PI) / 180; const Z = ((180 + ((i + 1) * 180) / 14 - 1.2) * Math.PI) / 180; const Q = (r: number, t: number) => `${(120 + r * Math.cos(t)).toFixed(1)} ${(118 + r * Math.sin(t)).toFixed(1)}`; const on = (i + 0.5) / 14 <= G / 100; const c = on ? 'var(--o)' : 'var(--bar)'; return <path key={i} d={`M${Q(110, A)}A110 110 0 0 1 ${Q(110, Z)}L${Q(78, Z)}A78 78 0 0 0 ${Q(78, A)}Z`} fill={c} stroke={c} strokeWidth="3" strokeLinejoin="round" opacity={on ? 0.55 + 0.45 * (1 - Math.abs(i / 14 - 0.35)) : 1} />; });
  const steps = visit?.full && visit.funnel?.visited ? visit.funnel : null;
  const src = (visit?.sources || []).filter((s) => s.n > 0); const srcN = src.reduce((a, s) => a + s.n, 0) || 1; const src4 = src.slice(0, 4);
  const srcName = (s: string) => BRAND_NAME[s as BrandKey] || (s === 'direct' ? 'Direct' : 'Other sites');

  const save = () => {
    const q = (x: unknown) => { const s = String(x ?? ''); return `"${(/^[=+\-@]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`; };
    const rows = v.cur.map((o) => [o.order_no, new Date(o.created_at).toLocaleString('en-GB'), GROUP[o.status] || o.status, o.customer_name, o.phone, (o.items || []).map((i) => `${i.name} x${i.q || 1}`).join('; '), Math.round(Number(o.total || 0)), PAYN[String(o.payment_method || 'cod').toLowerCase()] || o.payment_method].map(q).join(','));
    const url = URL.createObjectURL(new Blob([`\ufeff${[['Order', 'Date', 'Status', 'Customer', 'Phone', 'Products', 'Total (Tk)', 'Payment'].map(q).join(','), ...rows].join('\r\n')}`], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a'); a.href = url; a.download = `sales-${p.toLowerCase()}-${new Date().toLocaleDateString('en-CA')}.csv`; a.click(); window.setTimeout(() => URL.revokeObjectURL(url), 2000);
  };
  const pill = (s: string) => { const g = GROUP[s] || 'New'; return <span className={`pi ${g}`}>{g}</span>; };
  const say = (who: string, text: string, btn: React.ReactNode) => <div className="it"><img className="o" src={`/agents/sm/${who.toLowerCase()}.webp`} alt="" loading="lazy" /><div className="tx">{text}<span>{who}</span></div>{btn}</div>;
  const bt = (l: string, go: () => void, main = false) => <button type="button" className={`bt ${main ? 'p' : ''}`} disabled={busy} onClick={go}>{l}</button>;
  const quick: Array<[boolean, React.FC<{ size?: number }>, string, string, () => void]> = [[true, Plus, 'Add Product', '--v', onAdd], [true, Tag, 'Add Offer', '--p', () => onOpen('offers')], [seeOrders, Truck, 'Book Courier', '--o', () => onOpen('orders')], [seeOrders, CalendarDays, 'Calendar', '--g', () => onView('cal')], [seeOrders, Wallet, 'Money', '--v', () => onView('mon')], [true, Mail, 'Inbox', '--p', () => onView('inb')]];
  const best = v.top[0]?.[1];

  return (
    <div className="mx" data-testid="dash-home">
      <TodaysWork storeId={storeId} seeOrders={seeOrders} canConfirm={canConfirm} orders={orders} low={low} fresh={fresh} waiting={waiting} busy={busy} note={note} onConfirm={onConfirm} onOpen={onOpen} />
      <div className="hd"><div><h2>Sales Overview</h2><p>{sub}</p></div>
        <div className="seg">{(['Today', 'Weekly', 'Monthly', 'Yearly'] as P[]).map((k) => <button key={k} type="button" className={k === p ? 'on' : ''} onClick={() => setP(k)} data-testid={`mix-${k}`}>{k}</button>)}</div>
        {seeOrders && <button type="button" className="ex" onClick={save}><Upload size={16} />Export</button>}</div>

      <div className="k4">
        {seeOrders && card(ShoppingCart, '--v', 'Total Sales', taka(v.sales), change(v.sales, v.was), v.was ? `was ${short(v.was)}` : 'first sales here', v.sW, () => onView('mon'), true)}
        {seeOrders && card(Truck, '--p', 'Total Orders', num(v.n), change(v.n, v.wasN), v.wasN ? `was ${num(v.wasN)}` : `${num(fresh)} new`, v.oW, () => onView('ord'))}
        {visit !== null && card(Users, '--o', p === 'Yearly' ? 'Visitors, 90 days' : 'Total Visitors', visit ? num(visit.visitors || 0) : '…', visit && p !== 'Today' ? change(visit.visitors || 0, visit.prev?.visitors || 0) : null, p === 'Today' ? 'today so far' : visit?.prev?.visitors ? `was ${num(visit.prev.visitors)}` : 'your website', (visit?.daily || []).map((d) => d.v), () => onView('vis'))}
        {seeOrders && spent ? card(TrendingUp, '--g', v.profit < 0 ? 'Total Loss' : 'Total Profit', taka(Math.abs(v.profit)), null, v.noCost ? 'add buy prices' : v.coming ? `${num(v.coming)} still to deliver` : 'after costs', v.pW, () => onView('mon')) : card(Package, '--g', 'Products', num(products.length), null, low.length ? `${low.length} low stock` : 'stock is fine', [], () => onView('pro'))}
      </div>

      {seeOrders && <div className="r r1">
        <section className="c"><div className="h"><h3>Revenue</h3><div className="lg" style={{ marginLeft: 'auto' }}><span style={{ ['--c' as string]: 'var(--v)' } as React.CSSProperties}><i />Sales</span><span style={{ ['--c' as string]: 'var(--mut)' } as React.CSSProperties}><i className="ln" />Before</span></div></div>
          <div className="big"><b className="n">{taka(v.sales)}</b>{chip(change(v.sales, v.was))}</div><Bars x={v.S.x} tip={v.S.tip} a={v.a} b={v.b} at={p === 'Today' ? Math.floor(new Date().getHours() / 3) : undefined} /></section>
        <section className="c"><div className="h"><h3>Sales Goal</h3><small>{p === 'Today' ? 'Today' : p === 'Weekly' ? 'This week' : p === 'Monthly' ? '4 weeks' : '12 months'}</small></div>
          <div className="gg"><svg viewBox="0 0 240 126" role="img" aria-label={`${G}% of the goal`}>{arc}<text x="120" y="100" textAnchor="middle" className="g1">{G}%</text><text x="120" y="120" textAnchor="middle" className="g2">{v.goal ? `of ${taka(v.goal)}` : 'after your first sales'}</text></svg>
            <div className="two"><div>Done<b className="n">{taka(v.sales)}</b></div><div>Left<b className="n">{taka(Math.max(0, v.goal - v.sales))}</b></div></div></div></section>
      </div>}

      {seeOrders && <ShopCharts orders={orders} period={p} idOf={idOf} catOf={catOf} names={[...cats.values()]} onAll={() => onView('ord')} />}

      <div className={`r ${['', 'r3', 'r2'][Number(Boolean(seeOrders && spent)) + Number(Boolean(steps))]}`}>
        <section className="c"><div className="h"><h3>Visitors From</h3><small>{visit?.visitors ? num(visit.visitors) : ''}</small></div>
          {visit === undefined ? <p className="em">Loading…</p> : visit === null ? <p className="em">এই অংশ শুধু মালিক আর ম্যানেজার দেখতে পারেন।</p> : !visit.full ? <div className="em">কোথা থেকে মানুষ আসছে, তা বড় প্ল্যানে দেখা যায়।<br /><button type="button" className="bt" onClick={() => onOpen('visitors')}>See plans</button></div> : !src4.length ? <p className="em">এই সময়ে এখনও কেউ আসেননি।</p> :
            <div className="dn"><svg viewBox="0 0 140 140" role="img" aria-label={src4.map((s) => `${srcName(s.s)} ${Math.round((s.n / srcN) * 100)}%`).join(', ')}>{src4.map((s, i) => { const r = 63 - i * 14; const C = 2 * Math.PI * r; return <g key={s.s}><circle cx="70" cy="70" r={r} fill="none" stroke="var(--bar2)" strokeWidth="10" /><circle cx="70" cy="70" r={r} fill="none" stroke={`var(${SRC_COL[i]})`} strokeWidth="10" strokeLinecap="round" strokeDasharray={`${(s.n / srcN) * C} ${C}`} transform="rotate(-90 70 70)" /></g>; })}</svg>
              <div className="ls">{src4.map((s, i) => <div key={s.s} style={{ ['--c' as string]: `var(${SRC_COL[i]})` } as React.CSSProperties}><i /><BrandLogo k={s.s in BRAND_NAME ? s.s : 'website'} size={20} />{srcName(s.s)}<b className="n">{Math.round((s.n / srcN) * 100)}%</b></div>)}</div></div>}</section>
        {steps && <section className="c col"><div className="h"><h3>What They Did</h3><small>step by step</small></div><ShopSteps key={p} f={steps} /></section>}
        {seeOrders && spent && <section className="c"><div className="h"><h3>Income &amp; Cost</h3><small>delivered orders</small></div><div className="lg" style={{ padding: '8px 16px 0' }}><span style={{ ['--c' as string]: 'var(--v)' } as React.CSSProperties}><i />Income</span><span style={{ ['--c' as string]: 'var(--o)' } as React.CSSProperties}><i />Cost</span></div>
          {v.inn.some(Boolean) || v.out.some(Boolean) ? <UpDown x={v.S.x} a={v.inn} b={v.out} /> : <p className="em">অর্ডার পৌঁছালে আয় আর খরচ এখানে দেখাবে।</p>}
          <div className="two in"><div>Income<b className="n">{taka(v.inn.reduce((a, b) => a + b, 0))}</b></div><div>Cost<b className="n">{taka(v.out.reduce((a, b) => a + b, 0))}</b></div></div></section>}
      </div>

      <div className={`r ${seeOrders ? 'r4' : ''}`}>
        {seeOrders && <section className="c"><div className="h"><h3>Recent Orders</h3><button type="button" className="a" onClick={() => onOpen('orders')}>View all</button></div>
          <div className="tb">{FILTERS.map((x) => <button key={x} type="button" className={x === f ? 'on' : ''} onClick={() => setF(x)}>{x}</button>)}</div>
          {list.length ? <table><thead><tr><th>Product</th><th className="w">Order</th><th className="w">Customer</th><th className="w">Payment</th><th className="w">Status</th><th>Total</th></tr></thead><tbody>{list.map((o) => { const i = o.items?.[0]; const q = prodOf(i); return (
            <tr key={o.id || o.order_no} onClick={() => onOpen('orders')}><td><div className="cu"><Pic src={i?.img || q?.images?.[0]} emoji={q?.emoji} className="im" /><div className="tx">{i?.name || 'Order'}{(o.items?.length || 0) > 1 ? ` +${o.items.length - 1}` : ''}<span>#{o.order_no} · {o.customer_name}</span></div></div></td><td className="w">#{o.order_no}</td><td className="w">{o.customer_name}</td><td className="w">{PAYN[String(o.payment_method || 'cod').toLowerCase()] || o.payment_method}</td><td className="w">{pill(o.status)}</td><td><b className="n">{taka(Number(o.total))}</b><span className="mo">{pill(o.status)}</span></td></tr>); })}</tbody></table> : <p className="em">{f === 'All' ? 'এখনও কোনো অর্ডার আসেনি। এলে এখানে দেখাবে।' : 'এখানে কোনো অর্ডার নেই।'}</p>}</section>}
        <section className="c col"><div className="h" style={{ paddingBottom: 5 }}><h3>Top Products</h3><button type="button" className="a" onClick={() => onView('pro')}>View all</button></div>
          {v.top.length && seeOrders ? <div className="fill">{v.top.map(([k, t]) => { const q = byKey.get(k); const s = q ? stars.get(q.id) : undefined; return <div key={k} className="it"><Pic src={q?.images?.[0]} emoji={q?.emoji} className="im" /><div className="tx">{t.name}<span>{num(t.q)} sold{s ? <> · <b className="st">★</b> {s.toFixed(1)}</> : ''}</span></div><div className="e n">{taka(t.tk)}</div></div>; })}</div> : products.length && !seeOrders ? <div className="fill">{products.slice(0, 4).map((q) => <div key={q.id} className="it"><Pic src={q.images?.[0]} emoji={q.emoji} className="im" /><div className="tx">{q.name}</div></div>)}</div> : <p className="em">এই সময়ে কিছু বিক্রি হলে এখানে দেখাবে।</p>}</section>
      </div>

      <div className={`r ${seeOrders ? 'r4' : ''}`}>
        {seeOrders && <section className="c"><div className="h"><h3>Best Time to Sell</h3><small aria-live="polite">{cell ? `${WDB[cell[0]]} ${hourBn(HOURS[cell[1]])}: ${bn(v.grid[cell[0]][cell[1]])}টা অর্ডার` : 'Stronger colour = more orders'}</small></div>
          <div className="hm" onPointerLeave={() => setCell(null)}>{v.grid.map((r, d) => <React.Fragment key={d}><em>{WD[d]}</em>{r.map((n, h) => <button key={h} type="button" aria-label={`${WD[d]} ${HOURS[h]}:00, ${n} orders`} className={cell?.[0] === d && cell[1] === h ? 'on' : ''} style={{ ['--a' as string]: `${n ? Math.round(14 + (n / v.heatTop) * 86) : 0}%` } as React.CSSProperties} onPointerEnter={() => setCell([d, h])} onClick={() => setCell([d, h])} />)}</React.Fragment>)}
            <em />{HOURS.map((h) => <em key={h} className="x">{h % 4 === 0 ? `${h % 12 || 12}${h < 12 ? 'am' : 'pm'}` : ''}</em>)}</div>
          {v.heatN < 10 && <p className="em" style={{ paddingTop: 0 }}>{v.heatN ? 'আরও কিছু অর্ডার এলে ভালো সময়টা পরিষ্কার বোঝা যাবে।' : 'অর্ডার এলে ঘরগুলো নিজে নিজে রঙিন হবে।'}</p>}</section>}
        <section className="c col"><div className="h" style={{ paddingBottom: 5 }}><h3>Your Team Says</h3></div><div className="fill">
          {seeOrders && say('ARIN', note || (ask && fresh ? `${bn(fresh)}টা অর্ডার কনফার্ম করব?` : fresh ? `${bn(fresh)}টা নতুন অর্ডার অপেক্ষায়` : stuck ? `${bn(stuck)}টা পার্সেল ৫ দিনের বেশি পথে` : drafts ? `${bn(drafts)} জন অর্ডার শেষ করেননি` : 'কোনো অর্ডার আটকে নেই'),
            fresh && canConfirm ? (ask ? <span className="yn">{bt(busy ? '…' : 'Yes', () => { onConfirm(); setAsk(false); }, true)}{bt('No', () => setAsk(false))}</span> : bt('Confirm', () => setAsk(true), true)) : fresh || stuck ? bt('See', () => onOpen('orders')) : drafts ? bt('Call', () => onOpen('incomplete')) : null)}
          {say('MIRA', waiting ? `${bn(waiting)} জন উত্তরের অপেক্ষায়` : 'কেউ উত্তরের অপেক্ষায় নেই', waiting ? bt('Reply', () => onOpen('chat')) : null)}
          {say('NAIRA', low.length ? `${bn(low.length)}টা পণ্যের স্টক শেষের পথে` : 'সব পণ্যের স্টক ঠিক আছে', low.length ? bt('See', () => onView('pro')) : null)}
          {say('ZAYAN', best && seeOrders ? `${v.peak ? `${hourBn(v.peak)}য় ` : ''}"${best.name.slice(0, 24)}" পোস্ট দিন` : 'একটা নতুন ছবি পোস্ট করুন', canPlan && seeOrders ? bt('Plan', () => onView('cal')) : null)}
        </div></section>
      </div>

      <section className="c"><div className="h"><h3>Quick Actions</h3></div><div className="qk">{quick.filter((x) => x[0]).map(([, Ic, l, c, go]) => <button key={l} type="button" style={{ ['--c' as string]: `var(${c})` } as React.CSSProperties} onClick={go}><Ic size={22} />{l}</button>)}</div></section>
    </div>
  );
};
