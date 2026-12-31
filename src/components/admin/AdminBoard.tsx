/**
 * 🔒 Dec 30 2026 09:58 (owner OK, Admin-dashboard-first-mockup): the FIRST page of the main admin, phone and PC.
 * On top: DASHBOARD · WEBSITE · STUDENT · PERSONAL · BUSINESS · ALL GMAIL. DASHBOARD = income, websites, Gmails, visitors, where visitors
 * and payments come from (round logos), the payments, who uses what. The other five = that list of Gmails (AdminCustomers.tsx with `part`).
 * Numbers: admin_board (main admins only). The admins' own Gmails' payments are never counted as income. The old visits page = VISITORS IN DETAIL.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { Eye, Loader2, Store, User, Wallet } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useBackHandler } from '../../lib/backStack';
import { BrandLogo } from '../brand/BrandLogo';
import { AdminUse } from './AdminUse'; // 🔒 Dec 31 2026
import '../../styles/admin-board.css';

export type BoardPart = 'shops' | 'student' | 'personal' | 'business' | 'all';
type Tab = 'dash' | BoardPart;
type Day = { d: string; i: number; s: number; g: number; v: number };
type Pay = { uid: string | null; email: string; name: string; av: string | null; kind: string; amount: number; method: string | null; months: number | null; src: string; at: string };
type Board = {
  days: number; income: number; income_now: number; own: number; shops: number; shops_now: number; gmails: number; gmails_now: number; visitors: number; today: number; online: number;
  student: number; business: number; personal: number; website: number; from: Record<string, number>; paid_from: Record<string, number>; daily: Day[]; pays: Pay[]; pending: number;
  uses: { website: number; phone: number; web: number; mira: number };
};

export const PLACES: Array<[string, string, string]> = [['facebook', 'Facebook', '#1877f2'], ['google', 'Google', '#34a853'], ['tiktok', 'TikTok', '#8b5cf6'], ['youtube', 'YouTube', '#ff0033'], ['whatsapp', 'WhatsApp', '#25d366'], ['direct', 'Direct', '#94a3b8']];
const RANGES: Array<[string, number]> = [['Today', 1], ['7 days', 7], ['30 days', 30], ['1 year', 365]];
const tk = (n: number) => `৳${Math.round(Number(n) || 0).toLocaleString('en-IN')}`;
const num = (n: number) => (Number(n) || 0).toLocaleString('en-IN');
const day = (d: string) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'Asia/Dhaka' });
const KIND: Record<string, string> = { shop: 'WEBSITE', premium: 'ROSE PREMIUM', business: 'ROSE BUSINESS' };
export const PlaceLogo: React.FC<{ k: string; size: number }> = ({ k, size }) => (k && k !== 'direct' ? <BrandLogo k={k} size={size} /> : <span className="ab-dt" style={{ width: size, height: size, fontSize: size * 0.46 }}>{k ? '🔗' : '?'}</span>);

const curve = (v: number[], w: number, h: number) => {
  const mx = Math.max(1, ...v), st = w / Math.max(1, v.length - 1);
  const p = v.map((x, i) => [i * st, h - 3 - (x / mx) * (h - 8)]);
  return p.map(([x, y], i) => (i ? `C${((p[i - 1][0] + x) / 2).toFixed(1)},${p[i - 1][1].toFixed(1)} ${((p[i - 1][0] + x) / 2).toFixed(1)},${y.toFixed(1)} ${x.toFixed(1)},${y.toFixed(1)}` : `M${x},${y.toFixed(1)}`)).join(' ');
};

const Ring: React.FC<{ pct: number; c: string; name: string; value: string; note: string; onClick?: () => void; children: React.ReactNode }> = ({ pct, c, name, value, note, onClick, children }) => (
  <button type="button" className="ab-so" onClick={onClick} disabled={!onClick}>
    <span className="ab-ring" style={{ background: `conic-gradient(${c} ${Math.min(100, pct) * 3.6}deg, var(--ab-hold) 0)` }}><span>{children}</span></span>
    <b>{name}</b><strong>{value}</strong><small>{note}</small>
  </button>
);

export const AdminBoard: React.FC<{ onOpen: (view: string) => void; people: (part: BoardPart) => React.ReactNode; rest?: React.ReactNode }> = ({ onOpen, people, rest }) => {
  const [tab, setTab] = useState<Tab>('dash');
  const [days, setDays] = useState(30);
  const [b, setB] = useState<Board | null>(null);
  const [err, setErr] = useState('');
  const [pick, setPick] = useState<number | null>(null);
  // Back (on-screen and phone): an open Gmail → its list → DASHBOARD → out
  useBackHandler(tab !== 'dash', () => setTab('dash'), 6);
  useEffect(() => {
    let on = true;
    const load = async () => {
      const { data, error } = await supabase.rpc('admin_board', { p_days: days });
      if (!on) return;
      if (error) setErr(error.message); else { setErr(''); setB(data as Board); }
    };
    void load(); setPick(null);
    const again = () => void load();
    window.addEventListener('rose-admin-refresh', again);
    const t = window.setInterval(() => { if (!document.hidden && tab === 'dash') void load(); }, 60000);
    return () => { on = false; window.clearInterval(t); window.removeEventListener('rose-admin-refresh', again); };
  }, [days, tab]);

  const tabs: Array<[Tab, string, number | undefined]> = [['dash', 'DASHBOARD', undefined], ['shops', 'WEBSITE', b?.website], ['student', 'STUDENT', b?.student], ['personal', 'PERSONAL', b?.personal], ['business', 'BUSINESS', b?.business], ['all', 'ALL GMAIL', b?.gmails]];
  // one point a day; a long period = one point a week
  const pts = useMemo(() => {
    const d = b?.daily || [], step = d.length > 45 ? 7 : 1, o: Day[] = [];
    for (let i = 0; i < d.length; i += step) o.push(d.slice(i, i + step).reduce((a, x) => ({ d: a.d, i: a.i + Number(x.i), s: a.s + x.s, g: a.g + x.g, v: a.v + x.v }), { d: d[i].d, i: 0, s: 0, g: 0, v: 0 }));
    return o;
  }, [b]);
  const sum = (k: 'i' | 's' | 'g') => { let t = 0; return pts.map((x) => (t += x[k])); }; // the small lines on the cards grow with the total
  const range = RANGES.find(([, n]) => n === days)?.[0] || '';
  const inPeriod = days === 1 ? 'today' : `in ${range}`;

  return (
    <div className="ab" data-testid="admin-board">
      <div className="ab-tabs" role="tablist">
        {tabs.map(([k, t, n]) => <button key={k} type="button" role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)} data-testid={`board-${k}`}>{t}{n != null && <i>{n}</i>}</button>)}
      </div>
      {tab !== 'dash' ? <div key={tab}>{people(tab)}</div> : (
        <>
          <div className="ab-per">
            {RANGES.map(([l, n]) => <button key={n} type="button" className={days === n ? 'on' : ''} onClick={() => setDays(n)}>{l}</button>)}
            {b && <span className="ab-live">● {b.online} online</span>}
          </div>
          {err && <p className="ab-err">{err}</p>}
          {!b ? !err && <p className="ab-wait"><Loader2 className="h-4 w-4 animate-spin" /> Loading…</p> : (
            <>
              <div className="ab-kp">
                {([
                  [<Wallet key="w" size={22} />, '#e11d48', 'Total income', tk(b.income), `${tk(b.income_now)} ${inPeriod}`, sum('i'), () => onOpen('g_income')],
                  [<Store key="s" size={22} />, '#0d9488', 'Websites', num(b.shops), `+${b.shops_now} ${inPeriod}`, sum('s'), () => setTab('shops')],
                  [<User key="u" size={22} />, '#2563eb', 'All Gmails', num(b.gmails), `+${b.gmails_now} ${inPeriod}`, sum('g'), () => setTab('all')],
                  [<Eye key="e" size={22} />, '#c2620a', `Visitors · ${range}`, num(b.visitors), `${b.today} today`, pts.map((x) => x.v), () => onOpen('visit_board')],
                ] as Array<[React.ReactNode, string, string, string, string, number[], () => void]>).map(([ic, c, l, v, n, s, go]) => (
                  <button key={l} type="button" className="ab-c ab-k" onClick={go}>
                    <span className="ab-tl" style={{ background: c }}>{ic}</span>
                    <span className="ab-kt"><small>{l}</small><b>{v}</b><em>{n}</em></span>
                    {s.length > 2 && <svg className="ab-sp" viewBox="0 0 90 34" preserveAspectRatio="none" aria-hidden><path d={curve(s, 90, 34)} fill="none" stroke={c} strokeWidth="2.5" vectorEffect="non-scaling-stroke" strokeLinecap="round" /></svg>}
                  </button>
                ))}
              </div>
              {b.pending > 0 && <button type="button" className="ab-pend" onClick={() => onOpen('g_pay')}>{b.pending} payment{b.pending > 1 ? 's' : ''} to approve <b>OPEN ›</b></button>}
              <AdminUse />
              <div className="ab-g3">
                <section className="ab-c ab-wide">
                  <h3>Income<span>{pick != null && pts[pick] ? `${day(pts[pick].d)} · ${tk(pts[pick].i)}` : range}</span></h3>
                  {pts.length > 1 ? (
                    <>
                      <div className="ab-ch">
                        <svg viewBox="0 0 600 190" preserveAspectRatio="none" aria-label="Income chart">
                          <defs><linearGradient id="abInc" x2="0" y2="1"><stop stopColor="#e11d48" stopOpacity=".38" /><stop offset="1" stopColor="#e11d48" stopOpacity="0" /></linearGradient></defs>
                          {[45, 92, 140, 187].map((y) => <line key={y} x1="0" x2="600" y1={y} y2={y} stroke="var(--ab-line)" vectorEffect="non-scaling-stroke" />)}
                          <path d={`${curve(pts.map((x) => x.i), 600, 190)} L600,190 L0,190Z`} fill="url(#abInc)" />
                          <path d={curve(pts.map((x) => x.i), 600, 190)} fill="none" stroke="var(--ab-red)" strokeWidth="3" vectorEffect="non-scaling-stroke" />
                        </svg>
                        <div className="ab-hit">{pts.map((x, i) => <span key={x.d} className={pick === i ? 'on' : ''} onMouseEnter={() => setPick(i)} onClick={() => setPick(i)} />)}</div>
                      </div>
                      <p className="ab-ax"><span>{day(pts[0].d)}</span><span>{day(pts[Math.floor(pts.length / 2)].d)}</span><span>{day(pts[pts.length - 1].d)}</span></p>
                    </>
                  ) : <p className="ab-one">{tk(b.income_now)}<small>today</small></p>}
                </section>
                <section className="ab-c">
                  <h3>Visitors from<span>{range}</span></h3>
                  <div className="ab-sos">{PLACES.map(([k, n, c]) => { const v = b.from[k] || 0, p = b.visitors ? Math.round((v / b.visitors) * 100) : 0; return <Ring key={k} pct={p} c={c} name={n} value={num(v)} note={`${p}%`} onClick={() => onOpen('visit_board')}><PlaceLogo k={k} size={44} /></Ring>; })}</div>
                </section>
                <section className="ab-c">
                  <h3>Payments from<span>{range}</span></h3>
                  <div className="ab-sos">
                    {PLACES.map(([k, n, c]) => { const v = Number(b.paid_from[k]) || 0, p = b.income_now ? Math.round((v / b.income_now) * 100) : 0; return <Ring key={k} pct={p} c={c} name={n} value={tk(v)} note={`${p}%`}><PlaceLogo k={k} size={44} /></Ring>; })}
                  </div>
                  {b.paid_from[''] ? <p className="ab-tip"><b>Not known · {tk(b.paid_from[''])}</b> এই টাকা কোথা থেকে, আগে লেখা হতো না। ঐ Gmail খুলে CAME FROM-এ চাপলে এখানে বসে যাবে।</p> : null}
                </section>
              </div>
              <div className="ab-g2">
                <section className="ab-c">
                  <h3>Payment history<button type="button" onClick={() => onOpen('g_income')}>View all ›</button></h3>
                  {b.pays.map((p) => (
                    <div key={p.at + p.email} className="ab-row">
                      <span className="ab-pa">{p.av ? <img src={p.av} alt="" referrerPolicy="no-referrer" /> : <i>{(p.name || p.email || '?')[0].toUpperCase()}</i>}{p.src && <span className="ab-mini"><PlaceLogo k={p.src} size={18} /></span>}</span>
                      <span className="ab-rt"><b>{p.name}</b><small>{[KIND[p.kind] || p.kind, p.months ? `${p.months} months` : '', day(p.at), p.method].filter(Boolean).join(' · ')}</small></span>
                      <strong>{tk(p.amount)}</strong>
                    </div>
                  ))}
                  {!b.pays.length && <p className="ab-tip">No payment yet.</p>}
                  {b.own > 0 && <p className="ab-tip">আপনার নিজের Gmail-এ বসানো {tk(b.own)} আয়ে ধরা হয়নি।</p>}
                </section>
                <section className="ab-c">
                  <h3>Who is using what<span>last 7 days</span></h3>
                  <div className="ab-sos ab-s4">
                    {([['Website', b.uses.website, b.shops, '#0d9488', '🛍', 'open now'], ['ROSE phone', b.uses.phone, b.gmails, '#e11d48', '📱', 'people'], ['ROSE web · PC', b.uses.web, b.gmails, '#2563eb', '💻', 'people'], ['MIRA', b.uses.mira, b.shops, '#c2620a', '💬', 'business']] as Array<[string, number, number, string, string, string]>).map(([n, v, of, c, e, w]) => (
                      <Ring key={n} pct={of ? (v / of) * 100 : 0} c={c} name={n} value={num(v)} note={w}><span className="ab-dt" style={{ width: 44, height: 44, fontSize: 20 }}>{e}</span></Ring>
                    ))}
                  </div>
                </section>
              </div>
              <button type="button" className="ab-more" onClick={() => onOpen('visit_board')} data-testid="board-visits">VISITORS IN DETAIL <span>›</span></button>
            </>
          )}
          {rest}
        </>
      )}
    </div>
  );
};
