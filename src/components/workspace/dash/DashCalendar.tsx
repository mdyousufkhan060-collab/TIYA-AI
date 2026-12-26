/**
 * 🔒 Dec 24 2026 (owner OK, Shop-dashboard-demo 2): CALENDAR of the shop DASHBOARD. Real things only: the day's orders, coupons that
 * run or end, and the plans the shop writes itself (＋ NEW PLAN → table store_plans, only this shop's own people). Own file.
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Gift, Megaphone, Package, StickyNote, Truck } from 'lucide-react';
import { supabase } from '../../../lib/supabase';
import { bn, DAY, dayStart, Mate, Pic, taka } from './parts';
import type { DOrder, DCoupon } from './ShopDash';

type Kind = 'post' | 'courier' | 'offer' | 'stock' | 'other';
type Plan = { id: string; title: string; kind: Kind; at: string; done: boolean };
const KIND: Record<Kind, [string, string, React.FC<{ size?: number }>]> = {
  post: ['POST', 'xd', Megaphone], courier: ['COURIER', 'xb', Truck], offer: ['OFFER', 'xc', Gift], stock: ['STOCK', 'xa', Package], other: ['NOTE', 'xa', StickyNote],
};
const WD = ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
const wk0 = (t: number) => { const d = new Date(dayStart(t)); d.setDate(d.getDate() - ((d.getDay() + 1) % 7)); return dayStart(d); };
const add = (t: number, n: number) => { const d = new Date(t); d.setDate(d.getDate() + n); return dayStart(d); };
const clock = (iso: string) => new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
const pad = (n: number) => String(n).padStart(2, '0');
const ymd = (t: number) => { const d = new Date(t); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };

export const DashCalendar: React.FC<{ storeId: string; orders: DOrder[]; coupons: DCoupon[]; canWrite: boolean; pic: (o: DOrder) => { src?: string; emoji?: string }; best?: string; onOpen: (t: string) => void }> = ({ storeId, orders, coupons, canWrite, pic, best, onOpen }) => {
  const today = dayStart(Date.now());
  const [sel, setSel] = useState(today);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [form, setForm] = useState(false);
  const [f, setF] = useState({ title: '', kind: 'post' as Kind, day: ymd(today), time: '20:30' });
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const { data } = await supabase.from('store_plans').select('id,title,kind,at,done').eq('store_id', storeId).gte('at', new Date(Date.now() - 120 * DAY).toISOString()).order('at').limit(500);
    setPlans((data as Plan[]) || []);
  }, [storeId]);
  useEffect(() => { void load(); }, [load]);

  const byDay = useMemo(() => {
    const m = new Map<number, DOrder[]>();
    orders.forEach((o) => { if (o.status === 'cancelled') return; const k = dayStart(new Date(o.created_at)); m.set(k, [...(m.get(k) || []), o]); });
    return m;
  }, [orders]);
  const plansOf = (d: number) => plans.filter((p) => dayStart(new Date(p.at)) === d);
  const start = wk0(sel);
  const week = Array.from({ length: 7 }, (_, i) => add(start, i));
  const runs = coupons.filter((c) => c.active && c.source !== 'rose' && c.ends_at).map((c) => ({ c, from: dayStart(new Date(c.created_at)), to: dayStart(new Date(c.ends_at as string)) })).filter((r) => r.to >= start && r.from <= week[6]).slice(0, 4);
  const colors = ['linear-gradient(90deg,#a85200,#c96a00)', 'linear-gradient(90deg,#0a7a4e,#128a5b)', 'linear-gradient(90deg,#1b56c4,#2f6fe0)', 'linear-gradient(90deg,#5a35c9,#7450dd)'];

  const m0 = new Date(sel); m0.setDate(1);
  const lead = (m0.getDay() + 1) % 7;
  const len = new Date(m0.getFullYear(), m0.getMonth() + 1, 0).getDate();
  const month = Array.from({ length: len }, (_, i) => add(dayStart(m0), i));
  const top = Math.max(1, ...month.map((d) => (byDay.get(d) || []).length));
  const goMonth = (n: number) => { const d = new Date(m0); d.setMonth(d.getMonth() + n); setSel(d.getMonth() === new Date().getMonth() && d.getFullYear() === new Date().getFullYear() ? today : dayStart(d)); };

  const open = (day: number, title = '', kind: Kind = 'post') => { setF({ title, kind, day: ymd(Math.max(day, today)), time: '20:30' }); setMsg(''); setForm(true); };
  const save = async () => {
    const at = new Date(`${f.day}T${f.time || '09:00'}`);
    if (!f.title.trim()) return setMsg('কী করবেন, সেটা লিখুন।');
    if (Number.isNaN(at.getTime())) return setMsg('তারিখ আর সময় ঠিক করে দিন।');
    setBusy(true);
    const { error } = await supabase.from('store_plans').insert({ store_id: storeId, title: f.title.trim().slice(0, 90), kind: f.kind, at: at.toISOString() });
    setBusy(false);
    if (error) return setMsg('সেভ হলো না, আবার চাপ দিন।');
    setForm(false); setSel(dayStart(at)); void load();
  };
  const mark = async (p: Plan) => { const { error } = await supabase.from('store_plans').update({ done: !p.done }).eq('id', p.id); if (!error) setPlans((l) => l.map((x) => (x.id === p.id ? { ...x, done: !p.done } : x))); };
  const drop = async (p: Plan) => { const { error } = await supabase.from('store_plans').delete().eq('id', p.id); if (!error) setPlans((l) => l.filter((x) => x.id !== p.id)); };

  const dayOrders = byDay.get(sel) || [];
  const dayPlans = plansOf(sel);
  const ending = coupons.filter((c) => c.active && c.ends_at && c.source !== 'rose' && dayStart(new Date(c.ends_at)) === sel);
  const weekN = week.reduce((a, d) => a + (byDay.get(d) || []).length, 0);
  const weekP = week.reduce((a, d) => a + plansOf(d).filter((p) => !p.done).length, 0);
  const dots = (d: number) => { const l: string[] = []; if ((byDay.get(d) || []).length) l.push('var(--rose)'); if (plansOf(d).length) l.push('var(--blu)'); if (coupons.some((c) => c.active && c.ends_at && c.source !== 'rose' && dayStart(new Date(c.ends_at)) === d)) l.push('var(--amb)'); return l; };

  const dayCard = (
    <section className="sd-c">
      <h3>{new Date(sel).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }).toUpperCase()} <small>{sel === today ? 'আজ' : new Date(sel).toLocaleDateString('en-GB', { weekday: 'long' })}</small></h3>
      <div style={{ padding: '4px 15px 15px' }}>
        {dayOrders.length > 0 && <div className="sd-ev xa"><span className="ic"><Package size={21} /></span><div className="t"><b>{bn(dayOrders.length)}টা অর্ডার</b><span>{taka(dayOrders.reduce((a, o) => a + Number(o.total || 0), 0))}</span></div><button type="button" className="sd-do" onClick={() => onOpen('orders')}>OPEN</button></div>}
        {ending.map((c) => <div key={c.id} className="sd-ev xc"><span className="ic"><Gift size={21} /></span><div className="t"><b>{c.code} কুপন শেষ</b><span>{clock(c.ends_at as string)}</span></div><button type="button" className="sd-do" onClick={() => onOpen('offers')}>OPEN</button></div>)}
        {dayPlans.map((p) => { const [l, x, Ic] = KIND[p.kind] || KIND.other; return (
          <div key={p.id} className={`sd-ev ${x} ${p.done ? 'done' : ''}`}><span className="ic"><Ic size={21} /></span><div className="t"><b>{p.title}</b><span>{clock(p.at)} · {l}</span></div>
            {canWrite && <><button type="button" className="sd-do" onClick={() => void mark(p)}>{p.done ? 'UNDO' : 'DONE'}</button><button type="button" className="sd-do" aria-label={`Delete ${p.title}`} onClick={() => void drop(p)}>✕</button></>}
          </div>); })}
        {!dayOrders.length && !ending.length && !dayPlans.length && <p style={{ padding: '14px 0 4px' }} className="mut">এই দিনে কিছু নেই।</p>}
      </div>
    </section>
  );
  const nav = <div className="sd-nav"><button type="button" aria-label="Previous month" onClick={() => goMonth(-1)}><ChevronLeft size={17} /></button><button type="button" aria-label="Next month" onClick={() => goMonth(1)}><ChevronRight size={17} /></button></div>;

  return (
    <div className="sd-v" data-testid="dash-calendar">
      <div className="sd-head"><div><h2>{new Date(sel).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</h2><p>এই সপ্তাহে {bn(weekN)}টা অর্ডার{weekP ? `, ${bn(weekP)}টা কাজ বাকি` : ''}</p></div>
        {canWrite && <button type="button" className="sd-do p r" style={{ minHeight: 40 }} onClick={() => (form ? setForm(false) : open(sel))} data-testid="dash-new-plan">{form ? 'CLOSE' : '＋ NEW PLAN'}</button>}</div>
      {form && (
        <section className="sd-c"><h3>NEW PLAN</h3><div className="sd-f">
          <div className="ks">{(Object.keys(KIND) as Kind[]).map((k) => <button key={k} type="button" className={f.kind === k ? 'on' : ''} onClick={() => setF({ ...f, kind: k })}>{KIND[k][0]}</button>)}</div>
          <input value={f.title} maxLength={90} placeholder="যেমন: নতুন পণ্যের পোস্ট" aria-label="Plan" onChange={(e) => setF({ ...f, title: e.target.value })} />
          <div className="two"><input type="date" aria-label="Date" value={f.day} onChange={(e) => setF({ ...f, day: e.target.value })} /><input type="time" aria-label="Time" value={f.time} onChange={(e) => setF({ ...f, time: e.target.value })} /></div>
          {msg && <p style={{ color: 'var(--red)' }}>{msg}</p>}
          <button type="button" className="sd-do p" style={{ minHeight: 42, textAlign: 'center' }} disabled={busy} onClick={() => void save()} data-testid="dash-plan-save">{busy ? '…' : 'SAVE'}</button>
        </div></section>
      )}
      <div className="sd-wk sd-ph">{week.map((d, i) => <button key={d} type="button" className={`${d === sel ? 'on' : ''} ${d === today ? 'td' : ''}`} onClick={() => setSel(d)}>{WD[i]}<b>{new Date(d).getDate()}</b><span className="d">{dots(d).map((c) => <i key={c} style={{ background: c }} />)}</span></button>)}</div>
      {runs.length > 0 && <div className="sd-lane sd-ph">{runs.map((r, i) => <div key={r.c.id} style={{ background: colors[i] }}>{r.c.code} কুপন চলছে<span>ends {new Date(r.to).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span></div>)}</div>}
      <div className="sd-ph">{dayCard}</div>
      <div className="sd-g sd-cg">
        <section className="sd-c sd-wv">
          <div className="sd-wh">{week.map((d, i) => <button key={d} type="button" className={`${d === today ? 'td' : ''} ${d === sel ? 'on' : ''}`} onClick={() => setSel(d)}>{WD[i]}<b>{new Date(d).getDate()}</b></button>)}</div>
          {runs.length > 0 && <div className="sd-bars">{runs.map((r, i) => { const a = Math.max(0, Math.round((r.from - start) / DAY)); const b = Math.min(6, Math.round((r.to - start) / DAY)); return <div key={r.c.id} style={{ gridColumn: `${a + 1}/${b + 2}`, background: colors[i] }}>{r.c.code}</div>; })}</div>}
          <div className="sd-wb">{week.map((d) => { const os = byDay.get(d) || []; return (
            <div key={d}>
              {plansOf(d).map((p) => { const [l, x] = KIND[p.kind] || KIND.other; return <button key={p.id} type="button" className={`sd-we ${x}`} style={{ opacity: p.done ? 0.55 : 1 }} onClick={() => setSel(d)}><p>{p.title}</p><span>{clock(p.at)} · {p.done ? 'DONE' : l}</span></button>; })}
              {os.slice(0, 3).map((o) => { const q = pic(o); return <button key={o.order_no} type="button" className="sd-we xa" onClick={() => onOpen('orders')}><Pic src={q.src} emoji={q.emoji} className="im" /><p>{o.items?.[0]?.name || o.customer_name}</p><span>{taka(Number(o.total))}</span></button>; })}
              {os.length > 3 && <button type="button" className="sd-we xa" onClick={() => onOpen('orders')}>＋{os.length - 3} orders</button>}
            </div>); })}</div>
        </section>
        <div className="sd-g">
          <section className="sd-c"><h3>{new Date(sel).toLocaleDateString('en-GB', { month: 'long' }).toUpperCase()} {nav}</h3>
            <div className="sd-mo">{WD.map((w) => <em key={w}>{w[0]}</em>)}{Array.from({ length: lead }, (_, i) => <span key={`e${i}`} />)}
              {month.map((d) => { const n = (byDay.get(d) || []).length; return <button key={d} type="button" title={`${n} orders`} className={`${d === sel ? 'on' : ''} ${plansOf(d).length ? 'p' : ''}`} style={{ ['--o' as string]: n ? `${14 + (n / top) * 40}%` : '0%' } as React.CSSProperties} onClick={() => setSel(d)}>{new Date(d).getDate()}</button>; })}</div>
            <p className="mut" style={{ padding: '0 15px 13px', fontSize: 12.5 }}>রঙ যত গাঢ়, অর্ডার তত বেশি। নীল ফোঁটা মানে কাজ আছে।</p>
          </section>
          <div className="sd-wv" style={{ padding: 0 }}>{dayCard}</div>
          {best && canWrite && <section className="sd-c"><Mate who="zayan" title={`"${best.slice(0, 40)}" নিয়ে পোস্ট দিন`} sub="এটাই সবচেয়ে বেশি বিক্রি হচ্ছে" btn="ADD" onClick={() => open(sel, `${best.slice(0, 60)} নিয়ে পোস্ট`)} /></section>}
        </div>
      </div>
    </div>
  );
};
