/**
 * 🔒 MAIN ADMIN › DASHBOARD, new look (owner MD YOUSUF KHAN, Jan 1 2027 18:31: "আমাদের যে ড্যাশবোর্ড … ঠিক করো … আগে আমারটায় যা আছে কিছু রাখা যায় কিনা", OK 18:38). Own file.
 * It is the DASHBOARD bar of the first page (AdminBoard.tsx keeps the bars WEBSITE · STUDENT · PERSONAL · BUSINESS · ALL GMAIL). Everything of that page of Dec 30 is here
 * (income without the admins' own Gmails, Gmails, payments from, payment history, who uses what, apps and downloads) and the good parts of the older two, in the same drawing as the shops' dashboard (mixHome.css, ShopCharts.tsx), white and dark.
 * Kept: income, shops, plans, ending plans, payments to approve, visitors, where they come from, steps, live feed, newest shops, places, devices, top shops and pages,
 * all shops today, voice cost, ROSE's words. Gone: the empty "our videos" card and the tap-sheets. Numbers: admin_board + admin_dash + admin_home_stats + admin_voice_cost (main admins only on the server).
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AlarmClock, CreditCard, Eye, Star, Store, User, Wallet } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { BrandLogo, BRAND_NAME, type BrandKey } from '../brand/BrandLogo';
import { PLACES, PlaceLogo, type Board, type BoardPart } from './AdminBoard';
import { AdminUse } from './AdminUse';
import { bn, num, taka } from '../workspace/dash/parts';
import { axis, line, Mix, Roll, roof, useBox, type Row } from '../workspace/dash/ShopCharts';
import { Wave } from '../workspace/dash/MixHome';
import { shopSite } from '../../lib/shopSite'; // Jan 1 2027: the address that really opens
import '../workspace/dash/mixHome.css';
import './mainDash.css';

type Dash = {
  visitors: number; today: number; yesterday: number; now: number; sources: { s: string; v: number; ad: number }[]; daily: { d: string; v: number }[]; hourly: { h: number; v: number }[];
  funnel: { visit: number; product: number; cart: number; checkout: number; order: number; shop_open: number; wa: number; start: number };
  devices: { d: string; v: number }[]; cities: { c: string; v: number }[]; shops: { name: string; v: number; o: number }[]; pages: { p: string; v: number }[];
  live: { ev: string; src: string; dev: string; city: string | null; shop: string | null; at: string }[];
};
type Shop = { name: string; slug: string; custom_domain: string | null; domain_ready: boolean; published: boolean; suspended: boolean; plan: string | null; amount: number | null; ends_at: string | null; orders_today: number };
type Home = {
  shops: number; shops_today: number; live: number; income: number; income_today: number; active: number; trial: number; ending: number; pay_pending: number; ended: number;
  plans: { plan: string; n: number }[]; daily: { day: string; shops: number; income: number }[]; newest: Shop[]; all_orders_today: number; all_sales_today: number; visitors_today: number;
};
type Voice = { today_usd: number; today_talks: number; month_usd: number; month_min: number };
const RANGES: Array<[string, number]> = [['Today', 1], ['7 Days', 7], ['30 Days', 30], ['1 Year', 365]];
const USD_TK = 123;
const EV: Record<string, [string, string]> = { view: ['--mut', 'looking'], product: ['--v', 'looks at a product'], cart: ['--o', 'put in the cart'], checkout: ['--o', 'in the order form'], order: ['--g', 'ordered'], shop_open: ['--blu', 'opened a design'], wa: ['--g', 'tapped WhatsApp'], start: ['--p', 'started free'], login: ['--blu', 'logged in'] };
const src = (s: string) => BRAND_NAME[s as BrandKey] || (s === 'direct' ? 'Direct' : 'Other sites');
const place = (c: string | null) => (c === 'বিদেশ' ? 'Abroad' : c || '');
const day = (d: string, long = false) => new Date(`${d.slice(0, 10)}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: long ? 'long' : 'short' });
const hour = (h: number) => `${h % 12 || 12}${h < 12 ? 'am' : 'pm'}`;
const css = (c: string): React.CSSProperties => ({ ['--c' as string]: `var(${c})` }) as React.CSSProperties;

/** one line over the time; the whole number of the chosen day stands under it */
const Flow: React.FC<{ x: string[]; v: number[]; word: string; c?: string; f?: (n: number) => string }> = ({ x, v, word, c = '--v', f = num }) => {
  const [box, w, on] = useBox(); const [q, setQ] = useState<number | null>(null); const n = v.length; const i = q === null || q >= n ? n - 1 : q; const id = `md${c.replace(/\W/g, '')}`;
  if (n < 2) return <div ref={box}><p className="em">এখনো দেখানোর মতো যথেষ্ট দিন হয়নি।</p></div>;
  const h = w > 520 ? 352 : 200; const L = 42; const R = 14; const top = roof(Math.max(...v, 4)); const Y = (a: number) => 12 + (1 - a / top) * (h - 38); const X = (k: number) => L + (k * (w - L - R)) / (n - 1); const p = v.map((a, k) => [X(k), Y(a)]); const every = Math.ceil(n / (w > 520 ? 8 : 5));
  const go = (e: React.PointerEvent<SVGSVGElement>) => setQ(Math.max(0, Math.min(n - 1, Math.round(((e.clientX - e.currentTarget.getBoundingClientRect().left - L) / (w - L - R)) * (n - 1)))));
  return (
    <div className={`sc-pl ${on ? 'on' : ''}`} ref={box}>
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={`${word}: ${f(v.reduce((a, b) => a + b, 0))}`} onPointerMove={go} onPointerDown={go} onPointerLeave={() => setQ(null)}>
        <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop stopColor={`var(${c})`} stopOpacity=".3" /><stop offset="1" stopColor={`var(${c})`} stopOpacity="0" /></linearGradient></defs>
        {[0, 1, 2, 3, 4].map((k) => <g key={k}><path d={`M${L} ${Y((top * k) / 4)}H${w - R}`} stroke="var(--line)" /><text x={L - 8} y={Y((top * k) / 4) + 4} textAnchor="end">{axis((top * k) / 4)}</text></g>)}
        <path className="sc-area" d={`${line(p)}V${Y(0)}H${L}Z`} fill={`url(#${id})`} /><path className="sc-a" d={line(p)} pathLength={1} fill="none" stroke={`var(${c})`} strokeWidth="2.6" strokeLinecap="round" />
        <path d={`M${X(i)} 12V${Y(0)}`} stroke={`var(${c})`} strokeOpacity=".35" /><circle cx={X(i)} cy={Y(v[i])} r="5.5" fill={`var(${c})`} stroke="var(--card)" strokeWidth="2.5" />
        {x.map((l, k) => ((n - 1 - k) % every === 0 || k === i) && (k === i || Math.abs(k - i) >= every * 0.7) && <text key={k} x={Math.min(w - R - 8, Math.max(L + 8, X(k)))} y={h - 6} textAnchor="middle" className={k === i ? 'on' : ''}>{l}</text>)}
      </svg>
      <div className="sc-tip" aria-live="polite"><span style={css(c)}><i />{x[i]}<b className="n">{f(v[i])}</b></span></div>
    </div>
  );
};
/** new shops as bars, income as its own view; never two scales in one picture */
const Columns: React.FC<{ x: string[]; v: number[]; c: string; f: (n: number) => string; word: string }> = ({ x, v, c, f, word }) => {
  const [box, w, on] = useBox(); const [q, setQ] = useState<number | null>(null); const n = v.length; const h = window.innerWidth >= 1180 ? 300 : 200; const L = 40; const top = roof(Math.max(...v, 4)); const H = h - 36; const sl = (w - L - 6) / Math.max(1, n); const bw = Math.min(30, sl * 0.66); const every = Math.ceil(n / 6); const sum = v.reduce((a, b) => a + b, 0);
  const go = (e: React.PointerEvent<SVGSVGElement>) => setQ(Math.max(0, Math.min(n - 1, Math.floor((e.clientX - e.currentTarget.getBoundingClientRect().left - L) / sl))));
  return (
    <div ref={box}><div className="sc-pl"><svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={`${word} ${f(sum)}`} onPointerMove={go} onPointerDown={go} onPointerLeave={() => setQ(null)}>
      {[0, 1, 2, 3, 4].map((k) => <g key={k}><path d={`M${L} ${10 + (H * (4 - k)) / 4}H${w - 4}`} stroke="var(--line)" /><text x={L - 7} y={14 + (H * (4 - k)) / 4} textAnchor="end">{axis((top * k) / 4)}</text></g>)}
      {v.map((a, k) => { const bh = on ? (a / top) * H : 0; return <g key={k} opacity={q === null || q === k ? 1 : 0.4}><rect className="sc-bar" x={L + sl * (k + 0.5) - bw / 2} y={10 + H - bh} width={Math.max(1.5, bw)} height={bh} rx={Math.min(4, bw / 2)} fill={`var(${c})`} style={{ transitionDelay: `${Math.min(k, 30) * 12}ms` }} />{(n - 1 - k) % every === 0 && <text x={Math.min(w - 20, L + sl * (k + 0.5))} y={h - 6} textAnchor="middle" className={q === k ? 'on' : ''}>{x[k]}</text>}</g>; })}
    </svg></div><div className="sc-ft"><div style={css(c)}><span><i />{q === null ? word : x[q]}</span><b className="n"><Roll n={q === null ? sum : v[q]} f={f} /></b></div></div></div>
  );
};
const Lines: React.FC<{ rows: Array<[string, number, string?]>; c?: string; hi?: number }> = ({ rows, c = '--v', hi }) => {
  const [box, , on] = useBox(); const top = hi || Math.max(1, ...rows.map((r) => r[1]));
  return <div className="sc-pc two2" ref={box}>{rows.map(([k, v, s], i) => <div key={k + i} style={css(c)}><p><span>{k}</span><b className="n">{num(v)}</b>{s !== undefined && <em className="n">{s}</em>}</p><u><i style={{ width: on ? `${v ? Math.max(2, (v / top) * 100) : 0}%` : 0, background: 'var(--c)', opacity: 1 - Math.min(i, 5) * 0.1, transitionDelay: `${i * 60}ms` }} /></u></div>)}</div>;
};

const KIND: Record<string, string> = { shop: 'Website', premium: 'ROSE Premium', business: 'ROSE Business' };

const kept: { w: Board['daily'] | null; d: Dash | null; s: Home | null } = { w: null, d: null, s: null }; // 🔒 Jan 1 2027: Back shows the same page at once

export const MainDash: React.FC<{ b: Board | null; span: number; setSpan: (n: number) => void; onOpen: (view: string) => void; onTab: (t: BoardPart) => void }> = ({ b, span, setSpan, onOpen, onTab }) => {
  const days = span === 1 ? 0 : span; const [week, setWeek] = useState<Board['daily'] | null>(kept.w); const [two, setTwo] = useState<{ n: number; b: Board } | null>(null); const [d, setD] = useState<Dash | null>(kept.d); const [s, setS] = useState<Home | null>(kept.s); const [vc, setVc] = useState<Voice | null>(null); const [err, setErr] = useState(''); const [by, setBy] = useState<'Shops' | 'Income'>('Shops');
  useEffect(() => { if (span < 2 || span > 180) return undefined; let on = true; void supabase.rpc('admin_board', { p_days: span * 2 }).then(({ data }) => { if (on && data) setTwo({ n: span, b: data as Board }); }); return () => { on = false; }; }, [span]);
  const load = useCallback(async () => {
    const [a, h, w] = await Promise.all([supabase.rpc('admin_dash', { p_days: days }), supabase.rpc('admin_home_stats', { p_days: 7 }), days ? Promise.resolve(null) : supabase.rpc('admin_board', { p_days: 7 })]);
    if (a.error || h.error) { setErr((a.error || h.error)!.message); return; }
    setErr(''); setD(a.data as Dash); setS(h.data as Home); setWeek((w?.data as Board | undefined)?.daily || null); kept.d = a.data as Dash; kept.s = h.data as Home; kept.w = (w?.data as Board | undefined)?.daily || null; // one day alone makes no picture: Today shows the last 7 days as bars
  }, [days]);
  useEffect(() => { void load(); const again = () => void load(); window.addEventListener('rose-admin-refresh', again); const t = window.setInterval(() => { if (!document.hidden) void load(); }, 30000); return () => { window.clearInterval(t); window.removeEventListener('rose-admin-refresh', again); }; }, [load]);
  useEffect(() => { void supabase.rpc('admin_voice_cost').then(({ data }) => setVc((data as Voice) || null)); }, []);

  const v = useMemo(() => {
    if (!d || !s || !b) return null;
    const total = d.sources.reduce((a, x) => a + x.v, 0) || 1; const daily = (days === 0 ? week : b.daily) || [];
    // a year is shown by month, so the bars stay readable
    const months = new Map<string, { shops: number; income: number }>(); daily.forEach((x) => { const k = new Date(`${String(x.d).slice(0, 10)}T00:00:00`).toLocaleDateString('en-GB', { month: 'short', year: '2-digit' }); const m = months.get(k) || { shops: 0, income: 0 }; m.shops += Number(x.s); m.income += Number(x.i); months.set(k, m); });
    const cols = days > 90 ? [...months].map(([k, m]) => ({ x: k.split(' ')[0], ...m })) : daily.map((x) => ({ x: day(String(x.d)), shops: Number(x.s), income: Number(x.i) }));
    const paid: Row[] = [...PLACES.map(([k, n]) => ({ k: n, n: 0, tk: Number(b.paid_from[k]) || 0 })), { k: 'Not known', n: 0, tk: Number(b.paid_from['']) || 0 }].filter((x) => x.tk > 0).sort((x, y) => y.tk - x.tk);
    const mix: Row[] = d.sources.slice(0, 4).map((x) => ({ k: src(x.s), n: x.ad, tk: x.v })); const rest = d.sources.slice(4).reduce((a, x) => a + x.v, 0); if (rest) mix.push({ k: 'Others', n: 0, tk: rest });
    const say: string[] = []; const top = d.sources[0]; const f = d.funnel;
    if (b.pending) say.push(`${bn(b.pending)}টা পেমেন্ট আপনার অনুমোদনের অপেক্ষায়।`);
    if (s.ending) say.push(`${bn(s.ending)} জনের প্ল্যান ৭ দিনের মধ্যে শেষ হবে, আজই ফোন দিলে ভালো।`);
    if (top) say.push(`${bn(Math.round((top.v / total) * 100))}% মানুষ আসছে ${src(top.s)} থেকে${top.ad ? `, এর মধ্যে ${bn(num(top.ad))} জন অ্যাড দেখে` : ''}।`);
    const st = d.pages.find((p) => p.p === '/start')?.v || 0; if (st > 20) say.push(`দোকান খোলার পাতায় এসেছে ${bn(num(st))} জন, শুরু করেছে ${bn(num(f.start))} জন।`);
    if (f.cart > f.order) say.push(`${bn(num(f.cart))} জন কার্টে রেখেছে, অর্ডার দিয়েছে ${bn(num(f.order))} জন।`);
    return { cols, mix, paid: paid.length > 5 ? [...paid.slice(0, 4), { k: 'Others', n: 0, tk: paid.slice(4).reduce((a, x) => a + x.tk, 0) }] : paid, say: say.slice(0, 4), fx: days === 0 ? d.hourly.map((h) => hour(h.h)) : d.daily.map((x) => day(x.d)), fv: days === 0 ? d.hourly.map((h) => h.v) : d.daily.map((x) => x.v) };
  }, [d, s, b, week, days]);

  const word = days === 0 ? 'today' : days === 365 ? 'in 1 year' : `in ${days} days`;
  const card = (Ic: React.FC<{ size?: number }>, c: string, l: string, n: React.ReactNode, sub: string, go: () => void, solid = false, w: number[] = [], c2: number | null = null) => <button type="button" className={`c k md-k ${solid ? 'f' : ''}`} style={css(c)} onClick={go}><span className="ic"><Ic size={19} /></span><u>{l}</u><b className="n">{n}</b><small>{c2 !== null && <span className={`ch ${c2 < 0 ? 'd' : ''}`}>{c2 < 0 ? '↓' : '↑'} {Math.abs(c2)}%</span>}{sub}</small><Wave v={w} c={solid ? '#fff' : `var(${c})`} solid={solid} /></button>;
  // against the same number of days before (two calls of the same function; not for Today, a day that is not over, nor for a year)
  const up = (k: 'income_now' | 'shops_now' | 'gmails_now') => { if (!b || !two || two.n !== span) return null; const p = two.b[k] - b[k]; const c = p > 0 ? Math.round(((b[k] - p) / p) * 100) : null; return c !== null && c <= 300 ? c : null; }; // almost nothing before = no honest %
  const wave = (k: 'i' | 's' | 'g') => (span > 1 && b ? b.daily.map((x) => Number(x[k])) : []);
  const state = (r: Shop): [string, string] => { const left = r.ends_at ? (new Date(r.ends_at).getTime() - Date.now()) / 864e5 : 999; return r.suspended ? ['Suspended', 'Returned'] : left < 0 ? ['Ended', 'Returned'] : left < 7 ? [`${Math.ceil(left)} days left`, 'Processing'] : r.plan === 'trial' ? ['Trial', 'New'] : r.published ? ['Live', 'Delivered'] : ['Draft', 'Cancelled']; };

  return (
    <div className="mx md" data-testid="admin-dashboard">
      <div className="hd"><div><h2>Main Dashboard</h2><p>myrosebd.com and all shops</p></div>{d && <span className="md-now"><i />{num(d.now)} here now</span>}
        <div className="seg">{RANGES.map(([l, n]) => <button key={n} type="button" className={n === span ? 'on' : ''} onClick={() => setSpan(n)}>{l}</button>)}</div></div>
      {err && <section className="c"><p className="em">{err}</p></section>}
      {!d || !s || !b || !v ? !err && <section className="c"><p className="em">Loading…</p></section> : <>
        {(b.pending > 0 || s.ending > 0) && <section className="c md-need">
          {b.pending > 0 && <button type="button" style={css('--p')} onClick={() => onOpen('g_pay')}><CreditCard size={19} /><span><b>{num(b.pending)} {b.pending === 1 ? 'payment' : 'payments'} to approve</b>someone is waiting</span><em>Open</em></button>}
          {s.ending > 0 && <button type="button" style={css('--o')} onClick={() => onOpen('website_access')}><AlarmClock size={19} /><span><b>{num(s.ending)} {s.ending === 1 ? 'plan ends' : 'plans end'} in 7 days</b>call them first</span><em>Open</em></button>}</section>}
        <div className="k4 md-5">
          {card(Wallet, '--v', 'My Income', <Roll n={b.income_now} f={taka} />, `${word} · ${taka(b.income)} in all`, () => onOpen('g_income'), true, wave('i'), up('income_now'))}
          {card(Store, '--p', 'New Shops', <Roll n={b.shops_now} f={num} />, `${word} · ${num(b.shops)} in all`, () => onTab('shops'), false, wave('s'), up('shops_now'))}
          {card(Star, '--g', 'Active Plans', <Roll n={s.active} f={num} />, `${num(s.trial)} on free trial`, () => onOpen('website_access'))
          }{card(User, '--blu', 'All Gmails', <Roll n={b.gmails} f={num} />, `+${num(b.gmails_now)} ${word}`, () => onTab('all'), false, wave('g'), up('gmails_now'))}
          {card(Eye, '--o', 'Visitors', <Roll n={d.visitors} f={num} />, `today ${num(d.today)} · yesterday ${num(d.yesterday)}`, () => document.getElementById('md-visitors')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), false, days ? d.daily.map((x) => Number(x.v)) : [])}
        </div>
        <div className="r r1">
          <section className="c" id="md-visitors"><div className="h"><h3>{days === 0 ? 'Visitors by Hour' : 'Visitors by Day'}</h3><small>each person once a {days === 0 ? 'hour' : 'day'}</small></div><Flow key={days} x={v.fx} v={v.fv} word="Visitors" /></section>
          <section className="c"><div className="h"><h3>Where They Come From</h3><small>{d.sources.some((x) => x.ad) ? `${num(d.sources.reduce((a, x) => a + x.ad, 0))} from adverts` : ''}</small></div>{v.mix.length ? <Mix key={days} rows={v.mix} f={num} all="people" mark={(r) => { const k = d.sources.find((x) => src(x.s) === r.k)?.s || ''; return k in BRAND_NAME ? <BrandLogo k={k} size={18} /> : null; }} /> : <p className="em">এই সময়ে এখনো কেউ আসেনি।</p>}</section>
        </div>
        <div className="r r2">
          <section className="c"><div className="h"><h3>{by === 'Shops' ? 'New Shops' : 'Income'}</h3><div className="sc-sg">{(['Shops', 'Income'] as const).map((k) => <button key={k} type="button" className={k === by ? 'on' : ''} aria-pressed={k === by} onClick={() => setBy(k)}>{k}</button>)}</div></div><Columns key={`${days}${by}`} x={v.cols.map((x) => x.x)} v={v.cols.map((x) => (by === 'Shops' ? x.shops : x.income))} c={by === 'Shops' ? '--p' : '--g'} f={by === 'Shops' ? num : taka} word={days === 0 ? 'last 7 days' : word} /></section>
          <section className="c col"><div className="h"><h3>What They Did</h3><small>people, step by step</small></div><Lines key={days} hi={d.funnel.visit || 1} rows={([['Came', d.funnel.visit], ['Looked at a product', d.funnel.product], ['Put in the cart', d.funnel.cart], ['Opened the order form', d.funnel.checkout], ['Ordered', d.funnel.order]] as Array<[string, number]>).map(([k, n]): [string, number, string] => [k, n, `${d.funnel.visit ? Math.round((n / d.funnel.visit) * 100) : 0}%`])} />
            <div className="md-t3"><div>Designs opened<b className="n">{num(d.funnel.shop_open)}</b></div><div>WhatsApp taps<b className="n">{num(d.funnel.wa)}</b></div><div>Started free<b className="n">{num(d.funnel.start)}</b></div></div></section>
          <section className="c"><div className="h"><h3>Plans Now</h3><small>{num(s.ended)} ended</small></div>{s.plans.length ? <Mix rows={s.plans.slice(0, 5).map((p) => ({ k: p.plan === 'trial' ? 'Free trial' : p.plan[0].toUpperCase() + p.plan.slice(1), n: p.n, tk: p.n }))} f={num} all="active" /> : <p className="em">এখনো কোনো প্ল্যান চালু নেই।</p>}</section>
        </div>
        <div className="r r2">
          <section className="c"><div className="h"><h3>Payments From</h3><small>{word}</small></div>{v.paid.length ? <Mix key={days} rows={v.paid} all="paid" mark={(r) => { const k = PLACES.find((x) => x[1] === r.k)?.[0]; return k && k !== 'direct' ? <PlaceLogo k={k} size={18} /> : null; }} /> : <p className="em">এই সময়ে এখনো কোনো পেমেন্ট আসেনি।</p>}
            {b.paid_from[''] ? <p className="md-n">যে টাকার উৎস জানা নেই, ঐ Gmail খুলে CAME FROM-এ চাপলে এখানে বসে যাবে।</p> : null}</section>
          <section className="c col"><div className="h" style={{ paddingBottom: 5 }}><h3>Payment History</h3><button type="button" className="a" onClick={() => onOpen('g_income')}>View all</button></div><div className="fill">{b.pays.slice(0, 6).map((p) => <div key={p.at + p.email} className="it md-p"><span className="md-av">{p.av ? <img src={p.av} alt="" referrerPolicy="no-referrer" /> : <i>{(p.name || p.email || '?')[0].toUpperCase()}</i>}</span><div className="tx">{p.name}<span>{[KIND[p.kind] || p.kind, p.months ? `${p.months} ${p.months === 1 ? 'month' : 'months'}` : '', day(new Date(p.at).toLocaleDateString('en-CA')), p.method].filter(Boolean).join(' · ')}</span></div><div className="e n">{taka(p.amount)}</div></div>)}{!b.pays.length && <p className="em">এখনো কোনো পেমেন্ট আসেনি।</p>}</div>{b.own > 0 && <p className="md-n">আপনার নিজের Gmail-এ বসানো {taka(b.own)} আয়ে ধরা হয়নি।</p>}</section>
          <section className="c col"><div className="h"><h3>Who Uses What</h3><small>last 7 days</small></div><Lines c="--g" rows={[['Shops open now', b.uses.website], ['ROSE on phone', b.uses.phone], ['ROSE on web and PC', b.uses.web], ['MIRA answers for', b.uses.mira]]} /></section>
        </div>
        <div className="r r4">
          <section className="c"><div className="h"><h3>Newest Shops</h3><button type="button" className="a" onClick={() => onOpen('website_access')}>View all</button></div>
            <table><thead><tr><th>Shop</th><th className="w">Plan</th><th className="w">Paid</th><th className="w">Orders today</th><th>State</th></tr></thead><tbody>{s.newest.slice(0, 7).map((r) => { const [t, c] = state(r); return <tr key={r.slug}><td><div className="cu"><div className="tx">{r.name}<span>{r.custom_domain && r.domain_ready ? r.custom_domain : `${shopSite(r)}`}</span></div></div></td><td className="w">{r.plan === 'trial' ? 'Free trial' : r.plan || '—'}</td><td className="w n">{r.amount ? taka(Number(r.amount)) : '—'}</td><td className="w n">{num(r.orders_today)}</td><td><span className={`pi ${c}`}>{t}</span></td></tr>; })}</tbody></table></section>
          <section className="c col"><div className="h" style={{ paddingBottom: 5 }}><h3>Live Now</h3><small>new every 30 seconds</small></div><div className="fill">{d.live.slice(0, 7).map((e, i) => { const k = EV[e.ev] || ['--mut', e.ev]; return <div key={i} className="it md-i" style={css(k[0])}><i /><div className="tx">{e.shop || 'myrosebd.com'}<span>{[k[1], src(e.src), place(e.city), e.dev === 'phone' ? 'phone' : 'computer'].filter(Boolean).join(' · ')}</span></div><div className="e n">{new Date(e.at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}</div></div>; })}</div></section>
        </div>
        <div className="r r2">
          <section className="c"><div className="h"><h3>Top Shops</h3><small>visitors</small></div>{d.shops.length ? <Lines key={days} c="--v" rows={d.shops.slice(0, 5).map((x) => [x.name, x.v])} /> : <p className="em">এই সময়ে দোকানে কেউ আসেনি।</p>}</section>
          <section className="c"><div className="h"><h3>Top Pages</h3><small>myrosebd.com</small></div><Lines key={days} c="--blu" rows={d.pages.slice(0, 5).map((x) => [x.p === '/' ? 'Home page' : x.p, x.v])} /></section>
          <section className="c"><div className="h"><h3>Places</h3><small>{d.devices.map((x) => `${x.d} ${Math.round((x.v / Math.max(1, d.devices.reduce((a, y) => a + y.v, 0))) * 100)}%`).slice(0, 2).join(' · ')}</small></div>{d.cities.length ? <Lines key={days} c="--o" rows={d.cities.slice(0, 5).map((x) => [place(x.c), x.v])} /> : <p className="em">শুধু দোকানের ভিজিটরের জায়গা জানা যায়।</p>}</section>
        </div>
        <div className="r r3">
          <section className="c"><div className="h"><h3>All Shops Today</h3></div><div className="md-t3 q"><div>Orders<b className="n">{num(s.all_orders_today)}</b></div><div>Sales<b className="n">{taka(Number(s.all_sales_today))}</b></div><div>Visitors<b className="n">{num(s.visitors_today)}</b></div></div>
            {vc && <><div className="h"><h3>Fast Voice Cost</h3><small>server key · customer pays ৳8 a minute</small></div><div className="md-t3 q"><div>Today<b className="n">{taka(Number(vc.today_usd) * USD_TK)}</b></div><div>30 days<b className="n">{taka(Number(vc.month_usd) * USD_TK)}</b></div><div>One minute<b className="n">{vc.month_min ? `৳${((Number(vc.month_usd) * USD_TK) / vc.month_min).toFixed(2)}` : '—'}</b></div></div></>}</section>
          <section className="c"><div className="h"><h3>ROSE Says</h3></div><div className="md-say"><img src="/agents/sm/rose.webp" alt="" loading="lazy" onError={(e) => { e.currentTarget.style.display = 'none'; }} /><ul>{(v.say.length ? v.say : ['আজ আটকে থাকা কিছু নেই।']).map((x) => <li key={x}>{x}</li>)}</ul></div></section>
        </div>
        <AdminUse />
      </>}
    </div>
  );
};
