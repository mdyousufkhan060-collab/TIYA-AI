/**
 * 🔒 Dec 18 2026 (owner OK, Payments-mockup-v2) — own file. 01 Money › 1.1 Income = ALL MONEY in one place.
 * - 4 colour cards on top: ALL · SHOPS · ROSE PREMIUM · ROSE BUSINESS (tap = only that money)
 * - big total + line chart against the year before (dashed), 7 DAYS · 30 DAYS · 12 MONTHS · ALL
 * - WHERE IT CAME FROM (ring) · TOP PAYING CUSTOMERS · BY YEAR · every payment
 * - tap a month → a bank-style statement, day by day, ⬇ EXCEL (CSV)
 * Data: admin_money() (admin only; rows come from the money_in book filled by triggers, see
 * supabase/migrations/20261218090000_money_in.sql). Nothing here writes anything.
 */
import { photoUrl } from '../../lib/photoUrl'; // 🔒 Dec 18 2026: Google photos always load
import { AdminBars } from './AdminBars';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useBackHandler } from '../../lib/backStack';

type Kind = 'shop' | 'premium' | 'business';
type Row = { id: number; kind: Kind; email: string | null; name: string | null; avatar: string | null; amount: number; method: string | null; months: number | null; note: string | null; created_at: string };
type Tab = 'all' | Kind;
type Range = '7d' | '30d' | '12m' | 'all';

const KINDS: { k: Tab; t: string; ic: string; c: string }[] = [
  { k: 'all', t: 'ALL', ic: '💰', c: '#14b8a6' },
  { k: 'shop', t: 'SHOPS', ic: '🏪', c: '#3b82f6' },
  { k: 'premium', t: 'ROSE PREMIUM', ic: '✨', c: '#a855f7' },
  { k: 'business', t: 'ROSE BUSINESS', ic: '👑', c: '#ec4899' },
];
const KC: Record<Kind, string> = { shop: '#3b82f6', premium: '#a855f7', business: '#ec4899' };
const KT: Record<Kind, string> = { shop: 'SHOPS', premium: 'ROSE PREMIUM', business: 'ROSE BUSINESS' };
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const BN_MON = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
const bn = (s: string | number) => String(s).replace(/\d/g, (x) => '০১২৩৪৫৬৭৮৯'[Number(x)]);
const tk = (n: number) => '৳' + Math.round(n).toLocaleString('en-IN');
const DHAKA = 6 * 3600 * 1000;
const local = (iso: string) => new Date(new Date(iso).getTime() + DHAKA); // read with getUTC*
const nowL = () => new Date(Date.now() + DHAKA);
const sum = (r: Row[]) => r.reduce((a, x) => a + Number(x.amount || 0), 0);
const METHOD_C = (m: string | null) => (/bkash/i.test(m || '') ? '#e2136e' : /nagad/i.test(m || '') ? '#f7941d' : /rocket/i.test(m || '') ? '#8c3494' : '#475569');
const card = 'rounded-[20px] border border-white/[0.07] bg-[#0f141d] p-3';
const h4 = 'mb-2 flex items-center justify-between text-[10.5px] font-extrabold tracking-wider text-slate-400';

/** growth chip: ▲ 12% / ▼ 5% / NEW */
const Grow: React.FC<{ now: number; prev: number; text?: string }> = ({ now, prev, text }) => {
  if (!now && !prev) return null;
  const up = now >= prev;
  const label = !prev ? 'NEW' : `${up ? '▲' : '▼'} ${Math.abs(Math.round(((now - prev) / prev) * 100))}%`;
  return (
    <span className="mt-1 inline-flex items-center gap-1.5">
      <span className={`rounded-full px-2 py-0.5 text-[11px] font-extrabold ${up ? 'bg-green-500/15 text-green-400' : 'bg-red-500/15 text-red-400'}`}>{label}</span>
      {text && <span className="font-['Hind_Siliguri'] text-[12px] text-slate-300">{text}</span>}
    </span>
  );
};

/** smooth area line (this period) + dashed line (the one before) */
const Area: React.FC<{ vals: number[]; prev?: number[]; labels: string[]; color: string; onPick?: (i: number) => void }> = ({ vals, prev, labels, color, onPick }) => {
  const W = 380, H = 110, n = Math.max(vals.length, 2);
  const mx = Math.max(1, ...vals, ...(prev || [])) * 1.15;
  const x = (i: number) => (i * W) / (n - 1);
  const y = (v: number) => H - (v / mx) * H;
  const line = (a: number[]) => a.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  const id = 'ga' + color.slice(1);
  const show = labels.map((l, i) => ({ l, i })).filter(({ i }) => labels.length <= 6 || i % Math.ceil(labels.length / 5) === 0 || i === labels.length - 1);
  // Dec 18 2026 (owner: PC showed giant month names): the drawing stretches to any width at a fixed height; the month names
  // and the end dot are normal text/HTML, so they stay small on a big computer screen
  const last = vals.length - 1;
  return (
    <div className="mt-1 w-full">
      <div className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="block h-[130px] w-full md:h-[200px]">
        <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={color} stopOpacity=".45" /><stop offset="1" stopColor={color} stopOpacity="0" /></linearGradient></defs>
        {[1, 2].map((k) => <line key={k} x1="0" x2={W} y1={(H * k) / 3} y2={(H * k) / 3} stroke="#ffffff12" vectorEffect="non-scaling-stroke" />)}
        {prev && prev.some((v) => v > 0) && <path d={line(prev)} fill="none" stroke="#94a3b8" strokeWidth="1.6" strokeDasharray="4 4" opacity=".6" vectorEffect="non-scaling-stroke" />}
        <path d={`${line(vals)} L${W},${H} L0,${H}Z`} fill={`url(#${id})`} />
        <path d={line(vals)} fill="none" stroke={color} strokeWidth="2.6" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        {onPick && vals.map((_, i) => <rect key={'h' + i} x={x(i) - W / n / 2} y="0" width={W / n} height={H} fill="transparent" style={{ cursor: 'pointer' }} onClick={() => onPick(i)} />)}
      </svg>
      <span className="pointer-events-none absolute h-3 w-3 rounded-full bg-white" style={{ left: `calc(${(x(last) / W) * 100}% - 7px)`, top: `calc(${(y(vals[last] || 0) / H) * 100}% - 6px)`, border: `3px solid ${color}`, maxHeight: 12 }} />
      </div>
      <div className="relative mt-1 h-4">
        {show.map(({ l, i }) => (
          <span key={i} className="absolute text-[10px] font-bold text-slate-500" style={{ left: `${(x(i) / W) * 100}%`, transform: i === 0 ? 'none' : i === last ? 'translateX(-100%)' : 'translateX(-50%)' }}>{l}</span>
        ))}
      </div>
    </div>
  );
};

const Ring: React.FC<{ parts: { v: number; c: string }[]; mid: string; top: string }> = ({ parts, mid, top }) => {
  const r = 46, C = 2 * Math.PI * r, tot = parts.reduce((a, p) => a + p.v, 0) || 1;
  let off = 0;
  return (
    <svg viewBox="0 0 116 116" width="116" className="shrink-0">
      <circle cx="58" cy="58" r={r} fill="none" stroke="#1e293b" strokeWidth="16" />
      {parts.filter((p) => p.v > 0).map((p, i) => {
        const L = (p.v / tot) * C;
        const el = <circle key={i} cx="58" cy="58" r={r} fill="none" stroke={p.c} strokeWidth="16" strokeDasharray={`${Math.max(L - 3, 1)} ${C}`} strokeDashoffset={-off} transform="rotate(-90 58 58)" />;
        off += L;
        return el;
      })}
      <text x="58" y="54" textAnchor="middle" fontSize="9" fill="#94a3b8" fontWeight="800">{top}</text>
      <text x="58" y="70" textAnchor="middle" fontSize="13" fill="#fff" fontWeight="800">{mid}</text>
    </svg>
  );
};

const Spark: React.FC<{ vals: number[]; color: string }> = ({ vals, color }) => {
  const W = 100, H = 24, mx = Math.max(1, ...vals);
  const d = vals.map((v, i) => `${i ? 'L' : 'M'}${((i * W) / Math.max(vals.length - 1, 1)).toFixed(1)},${(H - (v / mx) * H).toFixed(1)}`).join(' ');
  return <svg viewBox={`0 0 ${W} ${H + 2}`} preserveAspectRatio="none" className="mt-1 block h-7 w-full md:h-9"><path d={d} fill="none" stroke={color} strokeWidth="2.2" vectorEffect="non-scaling-stroke" /></svg>; // Dec 18 2026: same height on any screen
};

const Pic: React.FC<{ r: { avatar: string | null; email: string | null; name: string | null } }> = ({ r }) => {
  const [bad, setBad] = useState(false);
  const letter = ((r.email || r.name || '?')[0] || '?').toUpperCase();
  if (r.avatar && !bad) return <img src={photoUrl(r.avatar)} alt="" referrerPolicy="no-referrer" onError={() => setBad(true)} className="h-8 w-8 shrink-0 rounded-full object-cover ring-2 ring-white/15" />;
  return <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gradient-to-br from-teal-500 to-indigo-600 text-[12px] font-extrabold text-white ring-2 ring-white/15">{letter}</span>;
};

const PayRow: React.FC<{ r: Row; time?: boolean }> = ({ r, time }) => {
  const d = local(r.created_at);
  const when = time
    ? `${d.getUTCHours() % 12 || 12}:${String(d.getUTCMinutes()).padStart(2, '0')} ${d.getUTCHours() < 12 ? 'AM' : 'PM'}`
    : `${d.getUTCDate()} ${MON[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
  const what = [r.months ? (r.note && /LIFETIME/i.test(r.note) ? 'LIFETIME' : `${r.months} month${r.months > 1 ? 's' : ''}`) : r.note, when].filter(Boolean).join(' · ');
  return (
    <div className="flex items-center gap-2.5 border-b border-white/[0.05] py-2 last:border-0">
      <Pic r={r} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[12px] font-bold text-slate-100">{r.email || r.name || '—'}</p>
        <p className="truncate text-[10px] text-slate-400"><span className="mr-1 rounded px-1.5 py-px text-[9px] font-extrabold text-white" style={{ background: METHOD_C(r.method) }}>{r.method || 'Admin'}</span>{what}</p>
      </div>
      <div className="shrink-0 text-right">
        <p className="text-[13px] font-extrabold text-white">{tk(r.amount)}</p>
        <p className="text-[9px] font-extrabold" style={{ color: KC[r.kind] }}>{KT[r.kind]}</p>
      </div>
    </div>
  );
};

const csv = (rows: Row[], name: string) => {
  const esc = (s: unknown) => `"${String(s ?? '').replace(/"/g, '""')}"`;
  const lines = [['Date', 'Gmail', 'Kind', 'Amount (Tk)', 'Method', 'Months', 'Note'].join(',')].concat(
    rows.map((r) => { const d = local(r.created_at); return [`${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`, r.email, KT[r.kind], r.amount, r.method, r.months, r.note].map(esc).join(','); }));
  const url = URL.createObjectURL(new Blob(['\ufeff' + lines.join('\n')], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url; a.download = name; a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 2000);
};

export const MoneyDashboard: React.FC<{ onPending?: () => void }> = ({ onPending }) => {
  // 🔒 Dec 18 2026 (owner: "সাদা সিলেক্ট করলে পুরোটা সাদা"): follow the admin's ☀️ / 🌙 switch (the rest is in index.css .money-dash)
  // a callback ref: the page first shows "loading" without this box, so the check runs when the box really appears
  const [rootEl, rootRef] = useState<HTMLDivElement | null>(null);
  const [lightUi, setLightUi] = useState(false);
  useEffect(() => {
    const el = rootEl;
    if (!el) return undefined;
    const read = () => setLightUi(Boolean(el.closest('.adm-light')));
    read();
    const mo = new MutationObserver(read);
    let p: HTMLElement | null = el.parentElement;
    while (p) { mo.observe(p, { attributes: true, attributeFilter: ['class'] }); p = p.parentElement; }
    return () => mo.disconnect();
  }, [rootEl]);
  const cardBg = lightUi ? '#ffffff' : '#0f141d';
  const [rows, setRows] = useState<Row[] | null>(null);
  const [pending, setPending] = useState({ n: 0, amount: 0 });
  const [err, setErr] = useState('');
  const [tab, setTab] = useState<Tab>('all');
  const [range, setRange] = useState<Range>('12m');
  const [year, setYear] = useState(nowL().getUTCFullYear());
  const [month, setMonth] = useState<number | null>(null); // month index of `year` → statement
  const [allPays, setAllPays] = useState(false);

  const load = useCallback(async () => {
    const { data, error } = await supabase.rpc('admin_money');
    if (error) { setErr(error.message); setRows([]); return; }
    const d = data as { rows: Row[]; pending: { n: number; amount: number } };
    setRows((d?.rows || []).map((r) => ({ ...r, amount: Number(r.amount) || 0 })));
    setPending({ n: Number(d?.pending?.n) || 0, amount: Number(d?.pending?.amount) || 0 });
  }, []);
  useEffect(() => { void load(); }, [load]);

  useBackHandler(month !== null, () => setMonth(null), 7);
  useBackHandler(tab !== 'all' && month === null, () => setTab('all'), 6);

  const all = rows || [];
  const mine = useMemo(() => (tab === 'all' ? all : all.filter((r) => r.kind === tab)), [all, tab]);
  const years = useMemo(() => {
    const s = new Set(all.map((r) => local(r.created_at).getUTCFullYear()));
    s.add(nowL().getUTCFullYear());
    return [...s].sort((a, b) => b - a);
  }, [all]);
  const color = KINDS.find((k) => k.k === tab)!.c;

  const byMonth = (list: Row[], y: number) => {
    const m = Array(12).fill(0) as number[];
    list.forEach((r) => { const d = local(r.created_at); if (d.getUTCFullYear() === y) m[d.getUTCMonth()] += r.amount; });
    return m;
  };
  const thisM = nowL().getUTCMonth();
  const thisY = nowL().getUTCFullYear();
  const monthSum = (list: Row[], y: number, m: number) => byMonth(list, y)[m];

  // the chart + the big number for the chosen range
  const view = useMemo(() => {
    const now = Date.now();
    const inDays = (list: Row[], from: number, to: number) => list.filter((r) => { const t = new Date(r.created_at).getTime(); return t >= from && t < to; });
    if (range === '7d' || range === '30d') {
      const n = range === '7d' ? 7 : 30;
      const day0 = new Date(nowL().toISOString().slice(0, 10) + 'T00:00:00Z').getTime() - DHAKA - (n - 1) * 86400000;
      const vals = Array(n).fill(0) as number[], prev = Array(n).fill(0) as number[];
      inDays(mine, day0, now + 1).forEach((r) => { vals[Math.floor((new Date(r.created_at).getTime() - day0) / 86400000)] += r.amount; });
      inDays(mine, day0 - n * 86400000, day0).forEach((r) => { prev[Math.floor((new Date(r.created_at).getTime() - (day0 - n * 86400000)) / 86400000)] += r.amount; });
      const labels = vals.map((_, i) => { const d = new Date(day0 + DHAKA + i * 86400000); return `${d.getUTCDate()} ${MON[d.getUTCMonth()]}`; });
      return { title: n === 7 ? 'LAST 7 DAYS' : 'LAST 30 DAYS', total: sum(vals.map((v) => ({ amount: v }) as Row)), prevTotal: sum(prev.map((v) => ({ amount: v }) as Row)), vals, prev, labels, vs: `আগের ${bn(n)} দিনের চেয়ে`, pickMonth: false };
    }
    if (range === 'all') {
      const ys = [...years].reverse();
      const vals = ys.map((y) => byMonth(mine, y).reduce((a, b) => a + b, 0));
      return { title: 'ALL TIME', total: sum(mine), prevTotal: 0, vals: vals.length > 1 ? vals : [0, ...vals], prev: undefined, labels: vals.length > 1 ? ys.map(String) : ['', String(ys[0])], vs: '', pickMonth: false };
    }
    const vals = byMonth(mine, year), prev = byMonth(mine, year - 1);
    const upto = year === thisY ? thisM : 11; // compare the same part of the year
    const prevTotal = prev.slice(0, upto + 1).reduce((a, b) => a + b, 0);
    return { title: `TOTAL MONEY IN · ${year}`, total: vals.reduce((a, b) => a + b, 0), prevTotal, vals, prev, labels: MON, vs: 'গত বছরের এই সময়ের চেয়ে', pickMonth: true };
  }, [range, mine, year, years, thisM, thisY]); // eslint-disable-line react-hooks/exhaustive-deps

  const inRange = useMemo(() => {
    if (range === 'all') return mine;
    if (range === '12m') return mine.filter((r) => local(r.created_at).getUTCFullYear() === year);
    const from = Date.now() - (range === '7d' ? 7 : 30) * 86400000;
    return mine.filter((r) => new Date(r.created_at).getTime() >= from);
  }, [mine, range, year]);

  if (!rows) return <p className="py-8 text-center text-[12px] text-slate-400">Loading money…</p>;

  const cards = (
    // Dec 18 2026 (owner: "কম্পিউটারে কম্পিউটারের সেট"): phone = swipe row, computer = 4 equal cards across
    <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 md:grid md:grid-cols-4 md:overflow-visible" style={{ scrollbarWidth: 'none' }}>
      {KINDS.map((k) => {
        const list = k.k === 'all' ? all : all.filter((r) => r.kind === k.k);
        const yv = byMonth(list, year);
        const on = tab === k.k;
        return (
          <button key={k.k} type="button" data-testid={`money-tab-${k.k}`} onClick={() => { setTab(k.k); setMonth(null); setAllPays(false); }}
            className="w-[120px] shrink-0 rounded-[18px] border-[1.5px] p-2.5 text-left transition md:w-auto md:p-3.5" style={on ? { borderColor: k.c, background: lightUi ? `linear-gradient(150deg, ${k.c}, ${k.c}b3)` : `linear-gradient(160deg, ${k.c}40, ${cardBg} 75%)`, boxShadow: lightUi ? `0 10px 24px -10px ${k.c}` : undefined } : { borderColor: lightUi ? '#e2e8f0' : '#ffffff14', background: cardBg }}>
            <span className="grid h-8 w-8 place-items-center rounded-[10px] text-[15px]" style={{ background: k.c + '30' }}>{k.ic}</span>
            <span className="mt-1.5 block text-[10.5px] font-extrabold text-slate-200">{k.t}</span>
            <span className="block text-[15px] font-extrabold text-white">{tk(yv.reduce((a, b) => a + b, 0))}</span>
            <Grow now={monthSum(list, thisY, thisM)} prev={thisM ? monthSum(list, thisY, thisM - 1) : monthSum(list, thisY - 1, 11)} />
            <Spark vals={yv} color={on && lightUi ? '#ffffff' : k.c} />
          </button>
        );
      })}
    </div>
  );

  // ---------- month statement ----------
  if (month !== null) {
    const list = mine.filter((r) => { const d = local(r.created_at); return d.getUTCFullYear() === year && d.getUTCMonth() === month; });
    const prevM = month ? monthSum(mine, year, month - 1) : monthSum(mine, year - 1, 11);
    const days: { key: string; label: string; rows: Row[] }[] = [];
    const today = nowL().toISOString().slice(0, 10);
    list.forEach((r) => {
      const d = local(r.created_at), key = d.toISOString().slice(0, 10);
      let g = days.find((x) => x.key === key);
      if (!g) { g = { key, label: `${key === today ? 'TODAY · ' : ''}${d.getUTCDate()} ${MON[d.getUTCMonth()].toUpperCase()}`, rows: [] }; days.push(g); }
      g.rows.push(r);
    });
    const kinds = (['premium', 'shop', 'business'] as Kind[]).map((k) => ({ k, v: sum(list.filter((r) => r.kind === k)) })).filter((x) => x.v > 0);
    return (
      <div className="space-y-3" data-testid="money-month">
        <button type="button" onClick={() => setMonth(null)} className="text-[13px] font-extrabold text-teal-300">← {tab === 'all' ? 'ALL MONEY' : KT[tab as Kind]}</button>
        <div className="flex gap-1.5 overflow-x-auto" style={{ scrollbarWidth: 'none' }}>
          {MON.map((m, i) => ({ m, i })).reverse().map(({ m, i }) => (year < thisY || i <= thisM) && (
            <button key={m} type="button" onClick={() => setMonth(i)} className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-extrabold ${i === month ? 'bg-blue-600 text-white' : 'bg-white/[0.06] text-slate-400'}`}>{m}{i === month ? ` ${year}` : ''}</button>
          ))}
        </div>
        <div className="rounded-3xl border border-white/[0.08] p-4" style={{ background: lightUi ? 'linear-gradient(135deg,#0d9488,#4f46e5)' : 'radial-gradient(120% 90% at 0% 0%, #134e4a 0%, #0f172a 55%, #1e1b4b 100%)' }}>
          <p className="text-[10.5px] font-extrabold tracking-wider text-teal-200">{MON[month].toUpperCase()} {year}{tab !== 'all' ? ` · ${KT[tab as Kind]}` : ''}</p>
          <p className="text-[32px] leading-tight font-extrabold text-white">{tk(sum(list))}</p>
          <Grow now={sum(list)} prev={prevM} text={`${BN_MON[month ? month - 1 : 11]}ের চেয়ে · ${bn(list.length)}টা পেমেন্ট`} />
        </div>
        <div className={card}>
          <p className={h4}>STATEMENT {list.length > 0 && <button type="button" onClick={() => csv(list, `ROSE-money-${year}-${String(month + 1).padStart(2, '0')}.csv`)} className="text-teal-300">⬇ EXCEL</button>}</p>
          {!list.length && <p className="py-4 text-center font-['Hind_Siliguri'] text-[12.5px] text-slate-400">এই মাসে কোনো টাকা আসেনি</p>}
          {days.map((g) => (
            <div key={g.key}>
              <p className="pt-2 text-[10px] font-extrabold text-slate-500">{g.label}</p>
              {g.rows.map((r) => <PayRow key={r.id} r={r} time />)}
            </div>
          ))}
        </div>
        {tab === 'all' && kinds.length > 0 && (
          <div className={card}>
            <p className={h4}>{MON[month].toUpperCase()} BY KIND</p>
            {kinds.map((x) => (
              <div key={x.k} className="flex items-center gap-2 py-1.5"><span className="h-2.5 w-2.5 rounded-[3px]" style={{ background: KC[x.k] }} /><span className="flex-1 text-[12px] font-bold text-slate-200">{KT[x.k]}</span><b className="text-[13px] text-white">{tk(x.v)}</b></div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // ---------- main ----------
  const parts = (['premium', 'shop', 'business'] as Kind[]).map((k) => ({ k, v: sum(inRange.filter((r) => r.kind === k)), n: inRange.filter((r) => r.kind === k).length }));
  const totIn = parts.reduce((a, p) => a + p.v, 0);
  const top = Object.values(inRange.reduce<Record<string, { r: Row; v: number; n: number; kinds: Set<Kind> }>>((acc, r) => {
    const key = (r.email || r.name || '?').toLowerCase();
    acc[key] = acc[key] || { r, v: 0, n: 0, kinds: new Set() };
    acc[key].v += r.amount; acc[key].n += 1; acc[key].kinds.add(r.kind);
    return acc;
  }, {})).sort((a, b) => b.v - a.v).slice(0, 5);
  const payers = new Set(inRange.map((r) => (r.email || '').toLowerCase())).size;
  const periodName = range === '12m' ? String(year) : range === 'all' ? 'ALL TIME' : range === '7d' ? '7 DAYS' : '30 DAYS';
  const pays = allPays ? inRange : inRange.slice(0, 8);

  return (
    <div ref={rootRef} className="money-dash space-y-3" data-testid="money-dashboard">
      {err && <p className="rounded-lg bg-red-500/10 p-2 text-[12px] text-red-300">{err}</p>}
      <div className="flex items-center gap-2">
        {tab !== 'all'
          ? <button type="button" onClick={() => setTab('all')} className="text-[13px] font-extrabold text-teal-300">← ALL MONEY</button>
          : <span className="text-[13px] font-extrabold text-white">ALL MONEY</span>}
        <select value={year} onChange={(e) => { setYear(Number(e.target.value)); setRange('12m'); }} data-testid="money-year"
          className="ml-auto rounded-full border border-white/10 bg-white/[0.06] px-3 py-1 text-[11px] font-extrabold text-slate-200">
          {years.map((y) => <option key={y} value={y} className="bg-slate-900">{y}</option>)}
        </select>
      </div>
      {cards}

      <div className="rounded-3xl border border-white/[0.08] p-4 pb-3" style={{ background: lightUi ? (tab === 'all' ? 'linear-gradient(135deg,#0d9488,#4f46e5)' : `linear-gradient(135deg, ${color}, #4f46e5)`) : tab === 'all' ? 'radial-gradient(120% 90% at 0% 0%, #134e4a 0%, #0f172a 55%, #1e1b4b 100%)' : `radial-gradient(120% 90% at 0% 0%, ${color}55 0%, #0f172a 60%)` }}>
        <p className="text-[10.5px] font-extrabold tracking-wider" data-on-colour style={{ color: tab === 'all' ? '#99f6e4' : '#cbd5e1' }}>{tab === 'all' ? view.title : `${KT[tab as Kind]} · ${periodName}`}</p>
        <p className="text-[32px] leading-tight font-extrabold text-white" data-testid="money-total">{tk(view.total)}</p>
        {view.vs && <Grow now={view.total} prev={view.prevTotal} text={view.vs} />}
        <Area vals={view.vals} prev={view.prev} labels={view.labels} color={tab === 'all' ? '#2dd4bf' : color} onPick={view.pickMonth ? (i) => { if (year < thisY || i <= thisM) setMonth(i); } : undefined} />
        {range === '12m' && <p className="flex gap-3 text-[9.5px] font-bold text-slate-400"><span><b style={{ color: tab === 'all' ? '#2dd4bf' : color }}>━</b> {year}</span><span>┅ {year - 1}</span><span className="ml-auto font-['Hind_Siliguri'] text-[11px]">মাসে চাপলে সেই মাসের হিসাব</span></p>}
        <div className="mt-2 flex gap-1">
          {([['7d', '7 DAYS'], ['30d', '30 DAYS'], ['12m', '12 MONTHS'], ['all', 'ALL']] as [Range, string][]).map(([k, t]) => (
            <button key={k} type="button" onClick={() => setRange(k)} className={`flex-1 rounded-[10px] py-1.5 text-[10.5px] font-extrabold ${range === k ? 'bg-white text-slate-900' : 'bg-white/[0.06] text-slate-400'}`}>{t}</button>
          ))}
        </div>
      </div>

      {range === '12m' && (
        <div className="flex gap-1.5 overflow-x-auto" style={{ scrollbarWidth: 'none' }}>
          {MON.map((m, i) => ({ m, i })).reverse().map(({ m, i }) => (year < thisY || i <= thisM) && (
            <button key={m} type="button" data-testid={`money-month-${i}`} onClick={() => setMonth(i)} className="shrink-0 rounded-full bg-white/[0.06] px-3 py-1.5 text-[11px] font-extrabold text-slate-300">
              {m} <span className="text-slate-500">{tk(byMonth(mine, year)[i])}</span>
            </button>
          ))}
        </div>
      )}

      {tab === 'all' && pending.n > 0 && (
        <button type="button" onClick={onPending} className="flex w-full items-center gap-3 rounded-2xl border border-amber-400/30 bg-amber-500/10 p-3 text-left">
          <span className="text-[20px]">⏳</span>
          <span className="flex-1"><b className="block text-[12.5px] text-amber-200">WAITING TO APPROVE · {pending.n}</b><span className="font-['Hind_Siliguri'] text-[12px] text-amber-100/80">{tk(pending.amount)} মঞ্জুরের অপেক্ষায় — চাপলে মঞ্জুরের পাতা</span></span>
          <span className="text-amber-300">›</span>
        </button>
      )}

      {/* 🔒 Dec 30 2026 10:59 (owner): the parts under the chart are thin bars, one seen at a time */}
      <AdminBars small id="money" bars={[
        { t: tab === 'all' ? 'Where it came from' : 'Overview', el: tab === 'all' ? (
        <div className={card}>
          <p className={h4}>WHERE IT CAME FROM <span className="text-teal-300">{periodName}</span></p>
          <div className="flex items-center gap-3">
            <Ring parts={parts.map((p) => ({ v: p.v, c: KC[p.k] }))} top={periodName} mid={totIn >= 100000 ? `৳${(totIn / 100000).toFixed(1)}L` : totIn >= 1000 ? `৳${(totIn / 1000).toFixed(1)}K` : tk(totIn)} />
            <div className="min-w-0 flex-1">
              {[...parts].sort((a, b) => b.v - a.v).map((p) => (
                <button key={p.k} type="button" onClick={() => setTab(p.k)} className="flex w-full items-center gap-2 border-b border-white/[0.05] py-1.5 text-left last:border-0">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-[3px]" style={{ background: KC[p.k] }} />
                  <span className="min-w-0 flex-1"><b className="block text-[11.5px] text-slate-100">{KT[p.k]}</b><span className="text-[9.5px] text-slate-400">{p.n} payments · {tk(p.v)}</span></span>
                  <b className="text-[12.5px] text-white">{totIn ? Math.round((p.v / totIn) * 100) : 0}%</b>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-1.5">
          {[['PAID BY', `${payers} Gmail${payers === 1 ? '' : 's'}`], ['PAYMENTS', String(inRange.length)], ['AVERAGE', tk(inRange.length ? sum(inRange) / inRange.length : 0)]].map(([a, b]) => (
            <div key={a} className="rounded-2xl border border-white/[0.07] bg-[#0f141d] px-2.5 py-2"><p className="text-[9px] font-extrabold text-slate-400">{a}</p><b className="text-[14px] text-white">{b}</b></div>
          ))}
        </div>
      ) },
        { t: 'Top customers', el: top.length > 0 && (
        <div className={card}>
          <p className={h4}>TOP PAYING CUSTOMERS <span className="text-teal-300">{periodName}</span></p>
          {top.map((t) => (
            <div key={t.r.email || t.r.name || t.r.id} className="flex items-center gap-2.5 border-b border-white/[0.05] py-2 last:border-0">
              <Pic r={t.r} />
              <div className="min-w-0 flex-1"><p className="truncate text-[12px] font-bold text-slate-100">{t.r.email || t.r.name}</p><p className="text-[10px] text-slate-400">{t.n} payment{t.n > 1 ? 's' : ''}</p></div>
              <div className="text-right"><p className="text-[13px] font-extrabold text-white">{tk(t.v)}</p><p className="text-[9px] font-extrabold" style={{ color: KC[[...t.kinds][0]] }}>{[...t.kinds].map((k) => KT[k]).join(' · ')}</p></div>
            </div>
          ))}
        </div>
      ) || null },
        { t: 'Every year', el: <div className={card}>
        <p className={h4}>EVERY YEAR</p>
        {years.map((y) => {
          const ys = byMonth(mine, y).reduce((a, b) => a + b, 0);
          const n = mine.filter((r) => local(r.created_at).getUTCFullYear() === y).length;
          return (
            <button key={y} type="button" onClick={() => { setYear(y); setRange('12m'); }} className="flex w-full items-center gap-2.5 border-b border-white/[0.05] py-2 text-left last:border-0">
              <span className="grid h-8 w-8 place-items-center rounded-[10px] text-[14px]" style={{ background: color + '30' }}>📅</span>
              <span className="flex-1"><b className="block text-[13px] text-slate-100">{y}</b><span className="text-[10px] text-slate-400">{n} payments</span></span>
              <b className="text-[13px] text-white">{tk(ys)}</b>
            </button>
          );
        })}
      </div> },
        { t: 'Every payment', n: inRange.length || null, el: <div className={card}>
        <p className={h4}>{tab === 'all' ? 'EVERY PAYMENT' : `${KT[tab as Kind]} PAYMENTS`} <span className="flex items-center gap-3">{inRange.length > 0 && <button type="button" onClick={() => csv(inRange, `ROSE-money-${periodName.replace(/\s/g, '')}.csv`)} className="text-teal-300">⬇ EXCEL</button>}<span className="text-slate-500">newest first</span></span></p>
        {!inRange.length && <p className="py-4 text-center font-['Hind_Siliguri'] text-[12.5px] text-slate-400">এই সময়ে কোনো টাকা আসেনি</p>}
        {pays.map((r) => <PayRow key={r.id} r={r} />)}
        {!allPays && inRange.length > pays.length && (
          <button type="button" onClick={() => setAllPays(true)} className="mt-1 h-9 w-full rounded-xl bg-white/[0.06] text-[11.5px] font-extrabold text-teal-300">SHOW ALL {inRange.length}</button>
        )}
      </div> },
      ]} />
    </div>
  );
};
