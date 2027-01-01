/**
 * 🔒 Jan 1 2027 18:20 (owner MD YOUSUF KHAN, with a reel of moving charts: "পুরাটা খুব সুন্দর ভাবে তৈরি কর … কাস্টমারের দোকানে বসাও … সবগুলো ড্যাশবোর্ড সেম থাকবে").
 * Five moving charts on the shop DASHBOARD, our own drawing, only what the dashboard did not have yet:
 *  Now and Before (running total) · Product Mix · Order Journey · How They Pay (Side / Stacked / 100%) · Where Buyers Live.
 * Every number comes from the shop's own orders that ShopDash.tsx already loaded; nothing is a sample, no new right, table or call. The one place they stand is
 * MixHome.tsx, so customers' shops, Silkzo, the demo admin and ROSE › Shop dashboard always show the same. Look: shopCharts.css. Own file.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { DAY, dayStart, num, taka } from './parts';
import type { DItem, DOrder } from './ShopDash';
import './shopCharts.css';

type Period = 'Today' | 'Weekly' | 'Monthly' | 'Yearly';
export type Row = { k: string; n: number; tk: number };
const COL = ['--v', '--g', '--p', '--o', '--blu'];
const css = (c: string): React.CSSProperties => ({ ['--c' as string]: `var(${c})` }) as React.CSSProperties;
const at = (o: DOrder) => new Date(o.created_at).getTime();
export const axis = (v: number) => (v >= 1e5 ? `${+(v / 1e5).toFixed(1)}L` : v >= 1000 ? `${+(v / 1000).toFixed(1)}K` : String(Math.round(v)));
export const roof = (m: number, n = 4) => { const u = 10 ** Math.floor(Math.log10(Math.max(m, n) / n)); return n * ([1, 1.5, 2, 2.5, 3, 4, 5, 8, 10].map((k) => k * u).find((k) => k * n >= m) || 10 * u); };
const pay = (s?: string) => { const k = String(s || 'cod').toLowerCase(); return k.includes('bkash') ? 'bKash' : k.includes('nagad') ? 'Nagad' : k === 'cod' || k.includes('cash') ? 'Cash' : 'Others'; };

export const hr = (h: number) => `${h % 12 || 12}${h % 24 < 12 ? 'am' : 'pm'}`;
/** the days (or months) of the period, and the same ones just before */
function days(p: Period): { x: string[]; cur: Array<[number, number]>; prev: Array<[number, number]> } {
  if (p === 'Yearly') {
    const d = new Date(); const m = (k: number) => new Date(d.getFullYear(), d.getMonth() + k, 1).getTime(); const ix = Array.from({ length: 12 }, (_, i) => i - 11);
    return { x: ix.map((i) => new Date(m(i)).toLocaleDateString('en-GB', { month: 'short' })), cur: ix.map((i) => [m(i), m(i + 1)]), prev: ix.map((i) => [m(i - 12), m(i - 11)]) };
  }
  if (p === 'Today') { const t = dayStart(Date.now()); const H = DAY / 24; const cur = Array.from({ length: Math.max(2, new Date().getHours() + 1) }, (_, i): [number, number] => [t + i * H, t + (i + 1) * H]); return { x: cur.map((_, i) => hr(i + 1)), cur, prev: cur.map(([a, b]) => [a - DAY, b - DAY]) }; } // hour by hour up to now, and yesterday up to the same hour
  const n = p === 'Weekly' ? 7 : 28; const s = dayStart(Date.now()) - (n - 1) * DAY; const cur = Array.from({ length: n }, (_, i): [number, number] => [s + i * DAY, s + (i + 1) * DAY]);
  return { x: cur.map(([a]) => new Date(a).toLocaleDateString('en-GB', n === 7 ? { weekday: 'short' } : { day: 'numeric', month: 'short' })), cur, prev: cur.map(([a, b]) => [a - n * DAY, b - n * DAY]) };
}

const still = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return true; } };
/** the box's width, and true once it has come into view (then the charts grow) */
export function useBox(): [React.RefObject<HTMLDivElement | null>, number, boolean] {
  const ref = useRef<HTMLDivElement>(null); const [w, setW] = useState(320); const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return undefined;
    const fit = () => setW(Math.max(220, el.clientWidth)); fit();
    const r = new ResizeObserver(fit); r.observe(el);
    if (still() || !('IntersectionObserver' in window)) { setSeen(true); return () => r.disconnect(); }
    const i = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { setSeen(true); i.disconnect(); } }, { threshold: 0.15 }); i.observe(el);
    return () => { r.disconnect(); i.disconnect(); };
  }, []);
  return [ref, w, seen];
}
/** a number that rolls to its new value */
export const Roll: React.FC<{ n: number; f: (n: number) => string }> = ({ n, f }) => {
  const [v, setV] = useState(n); const was = useRef(n);
  useEffect(() => {
    const a = was.current; was.current = n; if (a === n || still()) { setV(n); return undefined; }
    const t0 = performance.now(); let id = 0; const go = (t: number) => { const k = Math.min(1, Math.max(0, (t - t0) / 380)); setV(k < 1 ? a + (n - a) * (1 - (1 - k) ** 3) : n); if (k < 1) id = requestAnimationFrame(go); };
    id = requestAnimationFrame(go); return () => cancelAnimationFrame(id);
  }, [n]);
  return <>{f(v)}</>;
};
export const line = (p: number[][]) => p.map((a, i) => { if (!i) return `M${a[0].toFixed(1)} ${a[1].toFixed(1)}`; const b = p[i - 1]; const m = ((a[0] + b[0]) / 2).toFixed(1); return `C${m} ${b[1].toFixed(1)} ${m} ${a[1].toFixed(1)} ${a[0].toFixed(1)} ${a[1].toFixed(1)}`; }).join('');

const Running: React.FC<{ x: string[]; a: number[]; b: number[] }> = ({ x, a, b }) => {
  const [box, w, on] = useBox(); const [q, setQ] = useState<number | null>(null); const n = a.length; const i = q === null || q >= n ? n - 1 : q;
  const h = w > 520 ? 336 : 204; const L = 42; const R = 14; const top = roof(Math.max(...a, ...b, 40)); const Y = (v: number) => 12 + (1 - v / top) * (h - 38); const X = (k: number) => L + (k * (w - L - R)) / (n - 1);
  const pa = a.map((v, k) => [X(k), Y(v)]); const pb = b.map((v, k) => [X(k), Y(v)]); const every = Math.ceil(n / (w > 520 ? 7 : 5)); const d = a[i] - b[i];
  const go = (e: React.PointerEvent<SVGSVGElement>) => setQ(Math.max(0, Math.min(n - 1, Math.round(((e.clientX - e.currentTarget.getBoundingClientRect().left - L) / (w - L - R)) * (n - 1)))));
  return (
    <div className={`sc-pl ${on ? 'on' : ''}`} ref={box}>
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={`Sales added up: now ${taka(a[n - 1])}, before ${taka(b[n - 1])}`} onPointerMove={go} onPointerDown={go} onPointerLeave={() => setQ(null)}>
        <defs><linearGradient id="scg" x1="0" y1="0" x2="0" y2="1"><stop stopColor="var(--v)" stopOpacity=".3" /><stop offset="1" stopColor="var(--v)" stopOpacity="0" /></linearGradient></defs>
        {[0, 1, 2, 3, 4].map((k) => <g key={k}><path d={`M${L} ${Y((top * k) / 4)}H${w - R}`} stroke="var(--line)" /><text x={L - 8} y={Y((top * k) / 4) + 4} textAnchor="end">{axis((top * k) / 4)}</text></g>)}
        <path className="sc-area" d={`${line(pa)}V${Y(0)}H${L}Z`} fill="url(#scg)" />
        <path className="sc-b" d={line(pb)} fill="none" stroke="var(--mut)" strokeWidth="2" strokeDasharray="5 5" />
        <path className="sc-a" d={line(pa)} pathLength={1} fill="none" stroke="var(--v)" strokeWidth="2.6" strokeLinecap="round" />
        <path d={`M${X(i)} 12V${Y(0)}`} stroke="var(--v)" strokeOpacity=".35" />
        <circle cx={X(i)} cy={Y(b[i])} r="4" fill="var(--card)" stroke="var(--mut)" strokeWidth="2" /><circle cx={X(i)} cy={Y(a[i])} r="5.5" fill="var(--v)" stroke="var(--card)" strokeWidth="2.5" />
        {x.map((l, k) => ((n - 1 - k) % every === 0 || k === i) && (k === i || Math.abs(k - i) >= every * 0.7) && <text key={k} x={Math.min(w - R - 8, Math.max(L + 8, X(k)))} y={h - 6} textAnchor="middle" className={k === i ? 'on' : ''}>{l}</text>)}
      </svg>
      <div className="sc-tip" aria-live="polite"><span style={css('--v')}><i />Now<b className="n">{taka(a[i])}</b></span><span style={css('--mut')}><i />Before<b className="n">{taka(b[i])}</b></span>{b[i] > 0 && <span className={d < 0 ? 'dn' : 'up'}>{d < 0 ? '↓' : '↑'} {taka(Math.abs(d))}</span>}</div>
    </div>
  );
};

const tone = (r: Row, i: number) => (r.k === 'Others' ? '--rest' : COL[i]); // the rest together is grey, so the real products stand out
/** f = how a number is written, all = the word in the middle, mark = a small logo instead of the colour square (used by the main admin, MainDash.tsx) */
export const Mix: React.FC<{ rows: Row[]; f?: (n: number) => string; all?: string; mark?: (r: Row) => React.ReactNode }> = ({ rows, f = taka, all = 'Goods sold', mark }) => {
  const [box, , on] = useBox(); const [q, setQ] = useState<number | null>(null); const sum = rows.reduce((s, r) => s + r.tk, 0) || 1; const C = 2 * Math.PI * 58; let off = 0;
  const now = q !== null && rows[q] ? rows[q] : null;
  return (
    <div className={`sc-mix ${on ? 'on' : ''}`} ref={box} onPointerLeave={() => setQ(null)}>
      <svg viewBox="0 0 160 160" role="img" aria-label={rows.map((r) => `${r.k} ${Math.round((r.tk / sum) * 100)}%`).join(', ')}>
        <circle cx="80" cy="80" r="58" fill="none" stroke="var(--bar2)" strokeWidth="18" />
        {!rows.some((r) => r.tk) && rows.map((r, i) => <circle key={`w${r.k}`} cx="80" cy="80" r="58" fill="none" stroke={`var(${COL[i]})`} strokeWidth="18" opacity=".26" strokeDasharray={`${C / rows.length - (rows.length > 1 ? 3 : 0)} ${C}`} strokeDashoffset={-(i * C) / rows.length} transform="rotate(-90 80 80)" />)}
        {rows.map((r, i) => { if (!r.tk) return null; const s = (r.tk / sum) * C; const e = <circle key={r.k} className="sc-arc" cx="80" cy="80" r="58" fill="none" stroke={`var(${tone(r, i)})`} strokeWidth={q === i ? 23 : 18} opacity={q === null || q === i ? 1 : 0.28} strokeDasharray={on ? `${Math.max(1.5, s - (rows.length > 1 ? 3 : 0))} ${C}` : `0 ${C}`} strokeDashoffset={-off} transform="rotate(-90 80 80)" onPointerEnter={() => setQ(i)} onClick={() => setQ(i)} />; off += s; return e; })}
        <text x="80" y="74" textAnchor="middle" className="sc-s">{now ? now.k.slice(0, 13) : all}</text><text x="80" y="94" textAnchor="middle" className="sc-l"><Roll n={now ? now.tk : rows.reduce((s, r) => s + r.tk, 0)} f={f} /></text>
      </svg>
      <div className="sc-ls">{rows.map((r, i) => <button key={r.k} type="button" className={q === i ? 'on' : ''} style={css(tone(r, i))} onPointerEnter={() => setQ(i)} onClick={() => setQ(q === i ? null : i)}><i /><span>{mark?.(r)}{r.k}</span><b className="n">{f(r.tk)}</b><em>{Math.round((r.tk / sum) * 100)}%</em></button>)}</div>
    </div>
  );
};

const Journey: React.FC<{ all: number; rows: Array<[string, string, number]> }> = ({ all, rows }) => {
  const [box, , on] = useBox(); const [q, setQ] = useState<number | null>(null); const now = q === null ? null : rows[q];
  return (
    <div className={`sc-mix j ${on ? 'on' : ''}`} ref={box} onPointerLeave={() => setQ(null)}>
      <svg viewBox="0 0 160 160" role="img" aria-label={rows.map((r) => `${r[0]} ${r[2]} of ${all}`).join(', ')}>
        {rows.map(([l, c, n], i) => { const r = 73 - i * 12; const C = 2 * Math.PI * r; return <g key={l} opacity={q === null || q === i ? 1 : 0.28} onPointerEnter={() => setQ(i)} onClick={() => setQ(i)}><circle cx="80" cy="80" r={r} fill="none" stroke={all ? 'var(--bar2)' : `var(${c})`} opacity={all ? 1 : 0.24} strokeWidth="8" />{n > 0 && <circle className="sc-arc" cx="80" cy="80" r={r} fill="none" stroke={`var(${c})`} strokeWidth="8" strokeLinecap="round" strokeDasharray={on ? `${(n / (all || 1)) * C} ${C}` : `0 ${C}`} transform="rotate(-90 80 80)" style={{ transitionDelay: `${i * 90}ms` }} />}</g>; })}
        <text x="80" y="83" textAnchor="middle" className="sc-l"><Roll n={now ? now[2] : all} f={num} /></text><text x="80" y="96" textAnchor="middle" className="sc-s xs">{now ? now[0] : 'orders'}</text>
      </svg>
      <div className="sc-ls">{rows.map(([l, c, n], i) => <button key={l} type="button" className={q === i ? 'on' : ''} style={css(c)} onPointerEnter={() => setQ(i)} onClick={() => setQ(q === i ? null : i)}><i /><span>{l}</span><b className="n">{num(n)}</b><em>{all ? Math.round((n / all) * 100) : 0}%</em></button>)}</div>
    </div>
  );
};

type Way = 'Side' | 'Stacked' | '100%';
const Pays: React.FC<{ x: string[]; s: Array<{ k: string; v: number[] }>; way: Way }> = ({ x, s, way }) => {
  const [box, w, on] = useBox(); const [q, setQ] = useState<number | null>(null); const n = x.length; const i = q !== null && q < n ? q : null; const h = window.innerWidth >= 1180 ? 290 : 204; const L = 40;
  const sums = x.map((_, k) => s.reduce((t, r) => t + r.v[k], 0)); const top = way === '100%' ? 100 : roof(way === 'Side' ? Math.max(...s.flatMap((r) => r.v), 40) : Math.max(...sums, 40)); const H = h - 36; const sl = (w - L - 6) / n; const wide = Math.min(way === 'Side' ? 42 : 30, sl * 0.72); const one = way === 'Side' ? (wide - (s.length - 1) * 2) / s.length : wide;
  const go = (e: React.PointerEvent<SVGSVGElement>) => setQ(Math.max(0, Math.min(n - 1, Math.floor((e.clientX - e.currentTarget.getBoundingClientRect().left - L) / sl))));
  return (
    <div ref={box}>
      <div className="sc-pl"><svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={s.map((r) => `${r.k} ${taka(r.v.reduce((a, b) => a + b, 0))}`).join(', ')} onPointerMove={go} onPointerDown={go} onPointerLeave={() => setQ(null)}>
        {[0, 1, 2, 3, 4].map((k) => <g key={k}><path d={`M${L} ${10 + (H * (4 - k)) / 4}H${w - 4}`} stroke="var(--line)" /><text x={L - 7} y={14 + (H * (4 - k)) / 4} textAnchor="end">{way === '100%' ? `${k * 25}%` : axis((top * k) / 4)}</text></g>)}
        {x.map((l, k) => { let y = 10 + H; return <g key={k} opacity={i === null || i === k ? 1 : 0.35}>{s.map((r, j) => {
          const v = way === '100%' ? (sums[k] ? (r.v[k] / sums[k]) * 100 : 0) : r.v[k]; const bh = on ? (v / top) * H : 0; const left = L + sl * (k + 0.5) - wide / 2 + (way === 'Side' ? j * (one + 2) : 0); if (way !== 'Side') y -= bh;
          return <rect key={r.k} className="sc-bar" x={left} y={way === 'Side' ? 10 + H - bh : y} width={Math.max(1.5, one)} height={Math.max(0, bh - (way !== 'Side' && j ? 2 : 0))} rx={Math.min(4, one / 2)} fill={`var(${COL[j]})`} style={{ transitionDelay: `${k * 18}ms` }} />; })}
          {(n < 8 || k % 2 === 1) && <text x={L + sl * (k + 0.5)} y={h - 6} textAnchor="middle" className={i === k ? 'on' : ''}>{l}</text>}</g>; })}
      </svg></div>
      <div className="sc-ft">{s.map((r, j) => <div key={r.k} style={css(COL[j])}><span><i />{r.k}</span><b className="n"><Roll n={i === null ? r.v.reduce((a, b) => a + b, 0) : r.v[i]} f={taka} /></b></div>)}</div>
    </div>
  );
};

const Places: React.FC<{ rows: Row[] }> = ({ rows }) => {
  const [box, , on] = useBox(); const hi = Math.max(...rows.map((r) => r.n), 1);
  return <div className="sc-pc" ref={box}>{rows.map((r, i) => <div key={r.k}><p><span>{r.k}</span><b className="n">{num(r.n)}</b><em className="n">{taka(r.tk)}</em></p><u><i style={{ width: on && r.n ? `${Math.max(3, (r.n / hi) * 100)}%` : 0, opacity: r.k === 'Others' ? 0.35 : 1 - i * 0.11, transitionDelay: `${i * 70}ms` }} /></u></div>)}</div>;
};

/** the biggest four, the rest together */
const five = (m: Map<string, Row>, by: 'n' | 'tk', keep = 4): Row[] => { const l = [...m.values()].filter((r) => r[by] > 0).sort((a, b) => b[by] - a[by]); const rest = l.slice(keep); return rest.length > 1 ? [...l.slice(0, keep), rest.reduce((s, r) => ({ k: 'Others', n: s.n + r.n, tk: s.tk + r.tk }), { k: 'Others', n: 0, tk: 0 })] : l; };

export const ShopCharts: React.FC<{ orders: DOrder[]; period: Period; idOf: (i: DItem) => string; /** the category of a sold product, '' = none */ catOf: (i: DItem) => string; /** the shop's own category names, for the empty ring */ names?: string[]; onAll: () => void }> = ({ orders, period, idOf, catOf, names = [], onAll }) => {
  const [way, setWay] = useState<Way>('Stacked');
  const d = useMemo(() => {
    const D = days(period); const from = D.cur[0][0]; const live = orders.filter((o) => o.status !== 'cancelled'); const sale = live.filter((o) => o.status !== 'returned');
    const part = (l: DOrder[], [a, b]: [number, number]) => l.filter((o) => at(o) >= a && at(o) < b); const tk = (l: DOrder[]) => l.reduce((s, o) => s + Number(o.total || 0), 0);
    const run = (r: Array<[number, number]>) => { let s = 0; return r.map((x) => (s += tk(part(sale, x)))); };
    const cur = live.filter((o) => at(o) >= from); const sold = sale.filter((o) => at(o) >= from);
    const mix = new Map<string, Row>(); sold.forEach((o) => (o.items || []).forEach((i) => { const k = idOf(i); const r = mix.get(k) || { k: i.name, n: 0, tk: 0 }; const q = Number(i.q || 1); r.n += q; r.tk += q * Number(i.price || 0); mix.set(k, r); }));
    // by category when the shop sells from two or more (single products would leave most of the money in "Others")
    const cat = new Map<string, Row>(); sold.forEach((o) => (o.items || []).forEach((i) => { const k = catOf(i) || 'No category'; const r = cat.get(k) || { k, n: 0, tk: 0 }; const q = Number(i.q || 1); r.n += q; r.tk += q * Number(i.price || 0); cat.set(k, r); }));
    const byCat = [...cat.keys()].filter((k) => k !== 'No category').length > 1;
    const pl = new Map<string, Row>(); cur.forEach((o) => { const k = String(o.district || '').trim() || 'Not given'; const r = pl.get(k) || { k, n: 0, tk: 0 }; r.n += 1; r.tk += Number(o.total || 0); pl.set(k, r); });
    const is = (...s: string[]) => cur.filter((o) => s.includes(o.status)).length;
    const wk = period === 'Monthly' ? [0, 1, 2, 3].map((k): [number, number] => [D.cur[k * 7][0], D.cur[k * 7 + 6][1]]) : period === 'Today' ? Array.from({ length: 8 }, (_, k): [number, number] => [from + (k * DAY) / 8, from + ((k + 1) * DAY) / 8]) : D.cur;
    const ways = ['Cash', 'bKash', 'Nagad', 'Others'].map((k) => ({ k, v: wk.map((r) => tk(part(sale, r).filter((o) => pay(o.payment_method) === k))) })).filter((r) => r.v.some((x) => x > 0));
    return { D, n: cur.length, a: run(D.cur), b: run(D.prev), mix: five(byCat ? cat : mix, 'tk'), byCat, fresh: is('new'), work: is('confirmed', 'packed', 'shipped'), pl: five(pl, 'n', 5), ways, wx: period === 'Monthly' ? ['Week 1', 'Week 2', 'Week 3', 'Week 4'] : period === 'Today' ? Array.from({ length: 8 }, (_, k) => hr(k * 3)) : D.x,
      road: [['Confirmed', '--v', is('confirmed', 'packed', 'shipped', 'delivered', 'returned')], ['Sent', '--blu', is('shipped', 'delivered', 'returned')], ['Delivered', '--g', is('delivered')], ['Returned', '--p', is('returned')]] as Array<[string, string, number]> };
  }, [orders, period, idOf, catOf]);
  // Jan 1 2027 22:00 (owner, SILKZO with no sale yet: "ওগুলোর মতন তৈরি কর"): no order in this time = the same five charts, empty (0 everywhere), never away.
  const none = !d.n; const mix: Row[] = d.mix.length ? d.mix : (names.length ? names.slice(0, 4) : ['Your products']).map((k) => ({ k, n: 0, tk: 0 }));
  const ways = d.ways.length ? d.ways : ['Cash', 'bKash', 'Nagad'].map((k) => ({ k, v: d.wx.map(() => 0) })); const pl: Row[] = d.pl.length ? d.pl : ['Dhaka', 'Chattogram', 'Other districts'].map((k) => ({ k, n: 0, tk: 0 }));
  const wait = (t: string) => none && <p className="sc-say">{t}</p>;
  return (
    <>
      <div className="r r1" data-testid="shop-charts">
        <section className="c"><div className="h"><h3>Now and Before</h3><small>{period === 'Today' ? 'today and yesterday, same hours' : period === 'Weekly' ? 'this 7 days and the 7 before' : period === 'Monthly' ? 'this 4 weeks and the 4 before' : 'this year and the year before'}</small></div><Running key={period} x={d.D.x} a={d.a} b={d.b} />{wait('অর্ডার এলে দাগটা নিজে নিজে ওপরে উঠবে।')}</section>
        <section className="c"><div className="h"><h3>Product Mix</h3><small>{d.byCat ? 'money by category' : 'what brings the money'}</small></div><Mix key={period} rows={mix} />{wait('কোন পণ্যে বেশি টাকা আসে, এখানে রঙে রঙে দেখাবে।')}</section>
      </div>
      <div className="r r2">
        <section className="c"><div className="h"><h3>Order Journey</h3><button type="button" className="a" onClick={onAll}>View all</button></div><Journey key={period} all={d.n} rows={d.road} /><div className="two in"><div>New<b className="n">{num(d.fresh)}</b></div><div>Processing<b className="n">{num(d.work)}</b></div></div></section>
        <section className="c"><div className="h"><h3>How They Pay</h3><div className="sc-sg">{(['Side', 'Stacked', '100%'] as Way[]).map((k) => <button key={k} type="button" className={k === way ? 'on' : ''} aria-pressed={k === way} onClick={() => setWay(k)}>{k}</button>)}</div></div><Pays key={period} x={d.wx} s={ways} way={way} /></section>
        <section className="c col"><div className="h"><h3>Where Buyers Live</h3><small>orders · taka</small></div><Places key={period} rows={pl} />{wait('কোন জেলা থেকে অর্ডার আসে, এখানে দেখাবে।')}</section>
      </div>
    </>
  );
};
