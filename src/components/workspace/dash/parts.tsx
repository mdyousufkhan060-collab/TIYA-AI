/** 🔒 Dec 24 2026 (owner OK, Shop-dashboard-demo 2): small drawing pieces of the shop DASHBOARD (charts, rings, pictures). Own file. */
import React, { useEffect, useRef, useState } from 'react';

export const DAY = 864e5;
export const bn = (s: string | number) => String(s).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
export const taka = (n: number) => `${n < 0 ? '−' : ''}৳${Math.abs(Math.round(n)).toLocaleString('en-IN')}`;
export const num = (n: number) => Math.round(n).toLocaleString('en-IN');
export const dayStart = (t: number | Date) => new Date(new Date(t).setHours(0, 0, 0, 0)).getTime();
export const agoBn = (iso: string | number) => {
  const m = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  return m < 60 ? `${bn(m)} মিনিট` : m < 1440 ? `${bn(Math.floor(m / 60))} ঘণ্টা` : `${bn(Math.floor(m / 1440))} দিন`;
};

const curve = (p: number[][]) => p.map((a, i) => {
  if (!i) return `M${a[0]} ${a[1]}`;
  const b = p[i - 1]; const m = (a[0] + b[0]) / 2;
  return `C${m} ${b[1]} ${m} ${a[1]} ${a[0]} ${a[1]}`;
}).join('');

export const Spark: React.FC<{ v: number[] }> = ({ v }) => {
  const max = Math.max(...v, 1);
  const p = v.map((y, i) => [(i * 100) / Math.max(1, v.length - 1), 38 - (y / max) * 32]);
  const d = curve(p);
  return (
    <svg className="sk" viewBox="0 0 100 42" preserveAspectRatio="none" aria-hidden="true">
      <path d={`${d}L100 42L0 42Z`} fill="var(--xc)" opacity=".18" />
      <path d={d} fill="none" stroke="var(--xc)" strokeWidth="2.2" vectorEffect="non-scaling-stroke" />
    </svg>
  );
};

/** numbers climb up once when the page opens */
export const Count: React.FC<{ n: number; money?: boolean }> = ({ n, money }) => {
  const [v, setV] = useState(n);
  const first = useRef(true);
  useEffect(() => {
    if (!first.current || n < 5 || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { first.current = false; setV(n); return; }
    first.current = false;
    const t0 = performance.now(); let id = 0;
    const step = (t: number) => { const k = Math.min(1, (t - t0) / 700); setV(n * (1 - (1 - k) ** 3)); if (k < 1) id = requestAnimationFrame(step); };
    id = requestAnimationFrame(step);
    const end = window.setTimeout(() => setV(n), 900);
    return () => { cancelAnimationFrame(id); window.clearTimeout(end); setV(n); };
  }, [n]);
  return <>{money ? taka(v) : num(v)}</>;
};

export type Bucket = { label: string; v: number; n?: number };
export const AreaChart: React.FC<{ data: Bucket[]; color?: string; id: string }> = ({ data, color = '--rose', id }) => {
  const box = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(600);
  const [at, setAt] = useState<number | null>(null);
  useEffect(() => {
    const el = box.current; if (!el) return;
    const fit = () => setW(Math.max(260, el.clientWidth - 16));
    fit(); const o = new ResizeObserver(fit); o.observe(el); return () => o.disconnect();
  }, []);
  const H = W < 520 ? 200 : 246;
  const max = Math.max(1, ...data.map((b) => b.v)) * 1.12;
  const min = Math.min(0, ...data.map((b) => b.v)) * 1.12;
  const n = Math.max(1, data.length - 1);
  const p = data.map((b, i) => [14 + (i * (W - 28)) / n, 14 + ((max - b.v) / (max - min || 1)) * (H - 46)]);
  const d = curve(p); const base = 14 + (max / (max - min || 1)) * (H - 46);
  const every = Math.ceil(data.length / (W < 520 ? 5 : 8));
  const pick = (x: number) => { const r = box.current!.getBoundingClientRect(); setAt(Math.max(0, Math.min(n, Math.round(((x - r.left - 22) / (W - 28)) * n)))); };
  const i = at === null || at > n ? null : at;
  const dot = p[i ?? data.length - 1];
  return (
    <div className="sd-pl" ref={box} onPointerMove={(e) => pick(e.clientX)} onPointerDown={(e) => pick(e.clientX)} onPointerLeave={() => setAt(null)}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label={data.map((b) => `${b.label} ${taka(b.v)}`).join(', ')}>
        <defs><linearGradient id={`sdg-${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={`var(${color})`} stopOpacity=".38" /><stop offset="1" stopColor={`var(${color})`} stopOpacity="0" /></linearGradient></defs>
        <path d={`${d}L${p[p.length - 1][0]} ${base}L${p[0][0]} ${base}Z`} fill={`url(#sdg-${id})`} />
        <path d={`M14 ${base}H${W - 14}`} stroke="var(--line)" />
        <path className="sd-ln" d={d} fill="none" stroke={`var(${color})`} strokeWidth="3" strokeLinecap="round" />
        {data.map((b, k) => (k % every === 0 || k === data.length - 1) && !(k !== data.length - 1 && data.length - 1 - k < every) && (
          <text key={k} x={p[k][0]} y={H - 6} fontSize="11.5" fill="var(--mut)" textAnchor={k === 0 ? 'start' : k === data.length - 1 ? 'end' : 'middle'}>{b.label}</text>
        ))}
        {i !== null && <line x1={dot[0]} x2={dot[0]} y1="8" y2={H - 28} stroke="var(--mut)" strokeDasharray="3 4" />}
        <circle cx={dot[0]} cy={dot[1]} r="6" fill={`var(${color})`} stroke="var(--card)" strokeWidth="3" />
      </svg>
      {i !== null && <div className="sd-tip num" style={{ left: Math.max(70, Math.min(W - 60, dot[0] + 8)), top: Math.max(44, dot[1]) }}>{data[i].label} · <b>{taka(data[i].v)}</b>{data[i].n !== undefined ? ` · ${data[i].n} orders` : ''}</div>}
    </div>
  );
};

export const Ring: React.FC<{ pct: number; r: number; w: number; color: string; children?: React.ReactNode }> = ({ pct, r, w, color, children }) => {
  const C = 2 * Math.PI * r; const s = (r + w) * 2;
  const [on, setOn] = useState(false);
  useEffect(() => { const t = window.setTimeout(() => setOn(true), 60); return () => window.clearTimeout(t); }, []);
  return (
    <svg viewBox={`0 0 ${s} ${s}`}>
      <circle cx={s / 2} cy={s / 2} r={r} fill="none" stroke="var(--line)" strokeWidth={w} />
      {pct > 0 && <circle className="sd-ring" cx={s / 2} cy={s / 2} r={r} fill="none" stroke={color} strokeWidth={w} strokeDasharray={C} strokeDashoffset={on ? C * (1 - Math.min(100, pct) / 100) : C} transform={`rotate(-90 ${s / 2} ${s / 2})`} />}
      {children}
    </svg>
  );
};

export const Donut: React.FC<{ parts: Array<[number, string]>; mid: string; sub: string }> = ({ parts, mid, sub }) => {
  const all = parts.reduce((a, p) => a + Math.max(0, p[0]), 0) || 1; const C = 2 * Math.PI * 62; let off = 0;
  return (
    <svg viewBox="0 0 160 160" style={{ width: '100%', maxWidth: 210 }}>
      <circle cx="80" cy="80" r="62" fill="none" stroke="var(--line)" strokeWidth="25" />
      {parts.map(([v, c], i) => { const f = (Math.max(0, v) / all) * C; const el = f > 0 && <circle key={i} cx="80" cy="80" r="62" fill="none" stroke={c} strokeWidth="25" strokeDasharray={`${Math.max(0.5, f - (f < C ? 2 : 0))} ${C}`} strokeDashoffset={-off} transform="rotate(-90 80 80)" />; off += f; return el; })}
      <text x="80" y="83" textAnchor="middle" fontSize="21" fontWeight="800" fill="var(--ink)">{mid}</text>
      <text x="80" y="101" textAnchor="middle" fontSize="12" fill="var(--mut)">{sub}</text>
    </svg>
  );
};

export const Pic: React.FC<{ src?: string; emoji?: string; className: string }> = ({ src, emoji, className }) => {
  const [bad, setBad] = useState(false);
  return src && !bad ? <img src={src} alt="" loading="lazy" className={className} onError={() => setBad(true)} /> : <span className={className} aria-hidden="true">{emoji || '🛍️'}</span>;
};

const FACE: Record<string, string> = { mira: '#36c24a', arin: '#2f74ff', zayan: '#ff8a1f', naira: '#8b46f0' };
/** one line from a team member: her face, what she found, one button */
export const Mate: React.FC<{ who: 'mira' | 'arin' | 'zayan' | 'naira'; title: string; sub: string; btn?: string; onClick?: () => void }> = ({ who, title, sub, btn, onClick }) => (
  <div className="sd-a" style={{ ['--c' as string]: FACE[who] } as React.CSSProperties}>
    <img src={`/agents/sm/${who}.webp`} alt={who.toUpperCase()} loading="lazy" />
    <div className="t"><b>{title}</b><span>{who.toUpperCase()} · {sub}</span></div>
    {btn && <button type="button" className="sd-do" onClick={onClick}>{btn}</button>}
  </div>
);
