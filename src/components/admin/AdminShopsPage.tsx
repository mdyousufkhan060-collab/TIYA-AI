/**
 * 🔒 Dec 19 2026 20:23 (owner OK, shops_mockup) — Admin › 02 Customers & shops › 2.2 Shops › All stores.
 * Every shop is a card (name, owner, Gmail, mobile, address, plan + days left, Open website · Plan & invoice).
 * Tap a shop = everything open at once (nothing more to tap): owner card, website preview, shop info,
 * product limit (AdminProductLimit), plan, invoices (money_in book), give / change plan (GiveWebsiteForEmail).
 * PC: cards left · shop middle · plan & invoice right. Phone: cards; tap → the shop, back returns to the list.
 * Admin-only on the server: admin_store_list, admin_shop_detail, admin_customer_money, admin_customer_switch.
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ExternalLink, FileText, Mail, Phone, Search } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useBackHandler } from '../../lib/backStack';
import { AdminProductLimit } from './AdminProductLimit';
import { useCustomerMoney, type MoneyRow } from './CustomerMoney';
import { GiveWebsiteForEmail } from './AdminCustomers';
import { StorePanel } from '../workspace/StorePanel';

export type ShopRow = {
  id: string; slug: string; name: string; owner_email?: string; published: boolean; suspended: boolean; custom_domain?: string | null;
  plan?: string | null; ends_at?: string | null; products?: number; orders?: number; created_at: string; whatsapp?: string; phone?: string; address?: string;
};
type Web = { plan: string; months: number; starts_at?: string | null; ends_at: string; amount?: number | null; trial_used?: boolean } | null;
type Detail = { owner_id: string | null; owner_email: string | null; owner_name: string | null; owner_phone: string | null; website: Web; sales: number } | null;

const RED = '#E11D48';
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const day = (d?: string | null) => { if (!d) return '—'; const x = new Date(new Date(d).getTime() + 6 * 3600000); return `${x.getUTCDate()} ${MON[x.getUTCMonth()]} ${x.getUTCFullYear()}`; };
const daysLeft = (d?: string | null) => (d ? Math.max(0, Math.ceil((new Date(d).getTime() - Date.now()) / 86400000)) : 0);
const lifetime = (d?: string | null) => Boolean(d && new Date(d).getUTCFullYear() >= 2090);
const host = (s: ShopRow) => s.custom_domain || `${s.slug}.myrosebd.com`;
const tk = (n: number) => '৳ ' + Math.round(n).toLocaleString('en-IN');
const COLORS = ['#7C3AED', '#16A34A', '#111111', '#DB2777', '#0EA5E9', '#EA580C', '#0D9488'];
const colorOf = (s: string) => COLORS[[...s].reduce((a, c) => a + c.charCodeAt(0), 0) % COLORS.length];

const card = 'border border-[#E3E3E8] bg-[#F4F4F6] dark:border-[#2A2A2F] dark:bg-[#1C1C1F]';
const line = 'border-[#E3E3E8] dark:border-[#2A2A2F]';
const txt = 'text-slate-900 dark:text-slate-100';
const mute = 'text-slate-500 dark:text-slate-400';
const btnGhost = `flex items-center justify-center gap-1.5 border ${line} bg-white px-2 py-2.5 text-[12.5px] font-bold ${txt} dark:bg-[#0B0B0D]`;
const btnRed = 'flex items-center justify-center gap-1.5 bg-[#E11D48] px-2 py-2.5 text-[12.5px] font-bold text-white';

const Logo: React.FC<{ s: ShopRow; size?: number }> = ({ s, size = 44 }) => (
  <span className="grid shrink-0 place-items-center font-extrabold text-white" style={{ width: size, height: size, background: colorOf(s.name), fontSize: size / 2.4 }}>{(s.name || '?')[0].toUpperCase()}</span>
);
const Chip: React.FC<{ s: ShopRow }> = ({ s }) => (
  <span className="px-1.5 py-0.5 text-[10px] font-bold text-white" style={{ background: s.suspended ? '#64748B' : s.published ? '#16A34A' : '#D97706' }}>{s.suspended ? 'CLOSED' : s.published ? 'LIVE' : 'DRAFT'}</span>
);
const DaysBar: React.FC<{ ends?: string | null; months?: number }> = ({ ends, months }) => {
  if (!ends) return <p className={`text-[12px] ${mute}`}>No plan</p>;
  if (lifetime(ends)) return <p className="text-[12px] font-bold text-emerald-600">LIFETIME</p>;
  const left = daysLeft(ends);
  const total = Math.max((months || 1) * 30, left, 1);
  const col = left > 30 ? '#16A34A' : left > 7 ? '#D97706' : RED;
  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 flex-1 bg-slate-200 dark:bg-white/10"><div className="h-full" style={{ width: `${Math.max(4, Math.round((100 * left) / total))}%`, background: col }} /></div>
      <span className={`text-[12px] font-semibold ${txt}`}>{left} days left</span>
    </div>
  );
};
const KV: React.FC<{ rows: Array<[string, React.ReactNode]> }> = ({ rows }) => (
  <div className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 text-[13px]">
    {rows.map(([k, v]) => <React.Fragment key={k}><span className={mute}>{k}</span><span className={`min-w-0 truncate ${txt}`}>{v || '—'}</span></React.Fragment>)}
  </div>
);
const Head: React.FC<{ t: string }> = ({ t }) => <p className={`mb-2 mt-4 text-[11.5px] font-semibold tracking-[0.14em] ${mute}`}>{t}</p>;

const ShopCard: React.FC<{ s: ShopRow; on: boolean; onOpen: () => void; onPlan: () => void }> = ({ s, on, onOpen, onPlan }) => (
  <div className={`${on ? 'border-[#E11D48] bg-[#FFE4EA] dark:bg-[#3A1520]' : card} border`} data-testid={`shop-card-${s.slug}`}>
    <button type="button" onClick={onOpen} className="block w-full text-left">
      <div className="flex gap-3 px-3.5 pb-2 pt-3.5">
        <Logo s={s} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2"><b className={`truncate text-[16px] ${txt}`}>{s.name}</b><Chip s={s} /></div>
          <p className={`truncate text-[12.5px] ${mute}`}>{host(s)}</p>
        </div>
      </div>
      <div className="px-3.5 pb-2.5">
        <KV rows={[['Gmail', s.owner_email], ['Mobile', s.whatsapp || s.phone], ['Address', s.address]]} />
      </div>
      <div className={`border-t ${line} px-3.5 py-2.5`}>
        <div className={`mb-1.5 flex justify-between text-[12.5px] ${mute}`}><span>{(s.plan || 'no plan').toUpperCase()}</span><span>{s.products ?? 0} products · {s.orders ?? 0} orders</span></div>
        <DaysBar ends={s.ends_at} />
      </div>
    </button>
    <div className="grid grid-cols-2 gap-2 px-3.5 pb-3.5">
      <a href={`https://${host(s)}`} target="_blank" rel="noopener noreferrer" className={btnRed}><ExternalLink className="h-4 w-4" />Open website</a>
      <button type="button" onClick={onPlan} className={btnGhost}><FileText className="h-4 w-4" />Plan & invoice</button>
    </div>
  </div>
);

/** a printable invoice from one money_in row */
const openInvoice = (s: ShopRow, d: Detail, r: MoneyRow, i: number) => {
  const w = window.open('', '_blank', 'width=720,height=900');
  if (!w) return;
  const no = `INV-${new Date(r.created_at).getTime().toString().slice(-6)}${i}`;
  const esc = (x: unknown) => String(x ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] as string));
  w.document.write(`<!doctype html><meta charset="utf-8"><title>${no}</title><body style="font-family:Inter,Arial,sans-serif;padding:32px;color:#111">
<h2 style="margin:0">MY ROSE BD · Invoice</h2><p style="color:#666;margin:4px 0 20px">${no} · ${esc(day(r.created_at))}</p>
<p><b>Shop:</b> ${esc(s.name)} (${esc(host(s))})<br><b>Owner:</b> ${esc(d?.owner_name || '')} · ${esc(d?.owner_email || s.owner_email)}</p>
<table style="width:100%;border-collapse:collapse;margin-top:16px"><tr style="background:#f4f4f6"><th style="text-align:left;padding:8px">For</th><th style="text-align:left;padding:8px">Months</th><th style="text-align:right;padding:8px">Taka</th></tr>
<tr><td style="padding:8px;border-top:1px solid #ddd">${esc(r.kind.toUpperCase())}${r.note ? ' · ' + esc(r.note) : ''}</td><td style="padding:8px;border-top:1px solid #ddd">${esc(r.months ?? '')}</td><td style="padding:8px;border-top:1px solid #ddd;text-align:right">${esc(Math.round(r.amount).toLocaleString('en-IN'))}</td></tr></table>
<p style="margin-top:16px"><b>Paid by:</b> ${esc(r.method || '—')}</p><p style="color:#666;margin-top:40px">myrosebd.com · info@myrosebd.com · WhatsApp 01719188777</p>
<script>setTimeout(()=>print(),300)</script></body>`);
  w.document.close();
};

const ShopReport: React.FC<{ s: ShopRow; d: Detail; onAdmin: () => void; onSwitched: () => void }> = ({ s, d, onAdmin, onSwitched }) => {
  const [busy, setBusy] = useState(false);
  const phone = (s.whatsapp || s.phone || d?.owner_phone || '').replace(/\D/g, '');
  const wa = phone ? `https://wa.me/${phone.startsWith('880') ? phone : '88' + phone}` : '';
  const flip = async () => {
    if (!d?.owner_id) return;
    const on = s.suspended;
    if (!on && !window.confirm(`Close ${s.name}'s website for buyers?`)) return;
    setBusy(true);
    await supabase.rpc('admin_customer_switch', { p_user: d.owner_id, p_part: 'website', p_on: on });
    setBusy(false);
    onSwitched();
  };
  return (
    <div data-testid="shop-report">
      <div className={`${card} p-4`}>
        <div className="flex items-center gap-3"><Logo s={s} size={54} /><div className="min-w-0"><div className="flex items-center gap-2"><b className={`truncate text-[19px] ${txt}`}>{s.name}</b><Chip s={s} /></div><p className={`text-[13px] ${mute}`}>opened {day(s.created_at)}</p></div></div>
        <div className="mt-3"><KV rows={[['Owner', d?.owner_name], ['Gmail', d?.owner_email || s.owner_email], ['Mobile', s.whatsapp || s.phone || d?.owner_phone], ['Address', s.address]]} /></div>
        <div className="mt-3 grid grid-cols-3 gap-2">
          <a href={phone ? `tel:${phone}` : undefined} className={btnGhost}><Phone className="h-4 w-4 text-emerald-600" />Call</a>
          <a href={wa || undefined} target="_blank" rel="noopener noreferrer" className={btnGhost}><svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#25D366" /><path d="M8.5 7.5c.3-.5 1-.6 1.3-.2l1 1.6c.2.4 0 .8-.3 1.1l-.4.4c.6 1.3 1.6 2.3 2.9 2.9l.4-.4c.3-.3.7-.5 1.1-.3l1.6 1c.4.3.3 1-.2 1.3-1 .6-2.2.7-3.3.2a8.6 8.6 0 0 1-4.3-4.3c-.5-1.1-.4-2.3.2-3.3z" fill="#fff" /></svg>WhatsApp</a>
          <a href={`mailto:${d?.owner_email || s.owner_email || ''}`} className={btnGhost}><Mail className="h-4 w-4" />Email</a>
        </div>
      </div>
      <Head t="WEBSITE" />
      <div className={`${card} overflow-hidden`}>
        <div className={`flex items-center gap-1.5 border-b ${line} px-2.5 py-1.5`}>
          <span className="h-2 w-2 rounded-full bg-[#ef4444]" /><span className="h-2 w-2 rounded-full bg-[#f59e0b]" /><span className="h-2 w-2 rounded-full bg-[#22c55e]" />
          <span className={`ml-1.5 truncate text-[11.5px] ${mute}`}>{host(s)}</span>
        </div>
        <div className="relative h-[260px] overflow-hidden bg-white">
          {/* the live shop, small and read-only */}
          <iframe title={`${s.name} website`} src={`https://${host(s)}`} loading="lazy" sandbox="allow-scripts allow-same-origin"
            className="pointer-events-none absolute left-0 top-0 origin-top-left border-0" style={{ width: '250%', height: '250%', transform: 'scale(0.4)' }} />
        </div>
      </div>
      <div className="mt-2 grid grid-cols-2 gap-2">
        <a href={`https://${host(s)}`} target="_blank" rel="noopener noreferrer" className={btnRed}><ExternalLink className="h-4 w-4" />Open website</a>
        <button type="button" onClick={onAdmin} className={btnGhost}>Open shop admin</button>
      </div>
      <Head t="SHOP INFO" />
      <div className={`${card} divide-y divide-[#E3E3E8] dark:divide-[#2A2A2F]`}>
        {([['Web address', host(s)], ['Products', String(s.products ?? 0)], ['Orders', `${s.orders ?? 0} · ${tk(d?.sales || 0)} sales`]] as Array<[string, string]>).map(([k, v]) => (
          <div key={k} className="flex items-center gap-3 px-3.5 py-2.5 text-[13px]"><span className={`w-28 ${mute}`}>{k}</span><span className={`flex-1 font-semibold ${txt}`}>{v}</span></div>
        ))}
        <div className="flex items-center gap-3 px-3.5 py-2.5 text-[13px]">
          <span className={`w-28 ${mute}`}>Website on/off</span><span className={`flex-1 font-semibold ${txt}`}>{s.suspended ? 'Closed' : 'Open for buyers'}</span>
          <button type="button" disabled={busy || !d?.owner_id} onClick={() => void flip()} aria-label="Website on or off" className={`flex items-center self-stretch border-l ${line} pl-3`}>
            <span className={`relative h-6 w-11 ${!s.suspended ? 'bg-[#16A34A]' : 'bg-slate-300 dark:bg-white/15'}`}><span className={`absolute top-[3px] h-[18px] w-[18px] bg-white ${!s.suspended ? 'left-[23px]' : 'left-[3px]'}`} /></span>
          </button>
        </div>
        <div className="px-3.5 py-2.5"><AdminProductLimit storeId={s.id} /></div>
      </div>
    </div>
  );
};

const PlanInvoice: React.FC<{ s: ShopRow; d: Detail; onDone: () => void }> = ({ s, d, onDone }) => {
  const money = useCustomerMoney(d?.owner_id || '', d?.owner_email || s.owner_email || '', Boolean(d));
  const w = d?.website || null;
  const life = lifetime(w?.ends_at);
  const rows = (money?.rows || []).filter((r) => r.kind === 'shop');
  const paid = rows.reduce((t, r) => t + r.amount, 0);
  const box = (k: string, v: string) => <div key={k} className={`border ${line} bg-white px-2.5 py-2 dark:bg-[#0B0B0D]`}><p className={`text-[11.5px] ${mute}`}>{k}</p><p className={`text-[14px] font-semibold ${txt}`}>{v}</p></div>;
  return (
    <div data-testid="shop-plan-invoice">
      <div className={`${card} p-4`}>
        <p className={`text-[11.5px] font-semibold tracking-[0.14em] ${mute}`}>PLAN</p>
        <p className={`mt-1 text-[20px] font-bold ${txt}`}>{w ? `${String(w.plan).toUpperCase()}${life ? ' · LIFETIME' : /trial/i.test(w.plan) ? '' : ` · ${w.months} month${w.months > 1 ? 's' : ''}`}` : 'No plan'}</p>
        <div className="mt-2.5"><DaysBar ends={w?.ends_at} months={w?.months} /></div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {box('Started', day(w?.starts_at))}{box('Ends', life ? 'Never' : day(w?.ends_at))}
          {box('Plan days', life ? '∞' : w ? String(Math.max(w.months, 0) * 30 || daysLeft(w.ends_at)) : '—')}{box('Days left', life ? '∞' : w ? String(daysLeft(w.ends_at)) : '—')}
          {box('Free trial', w?.trial_used ? 'used' : 'not used')}{box('Total paid', tk(paid))}
        </div>
      </div>
      <Head t="INVOICES" />
      <div className={card}>
        <div className={`grid grid-cols-[1.2fr_2fr_1fr_auto] gap-2 px-3.5 py-2 text-[11.5px] font-semibold ${mute}`}><span>Date</span><span>Plan</span><span className="text-right">Taka</span><span /></div>
        {!money && <p className={`border-t ${line} px-3.5 py-2.5 text-[13px] ${mute}`}>…</p>}
        {money && !rows.length && <p className={`border-t ${line} px-3.5 py-2.5 text-[13px] ${mute}`}>No shop payment yet.</p>}
        {rows.map((r, i) => (
          <div key={r.created_at + i} className={`grid grid-cols-[1.2fr_2fr_1fr_auto] items-center gap-2 border-t ${line} px-3.5 py-2.5 text-[13px] ${txt}`}>
            <span>{day(r.created_at)}</span><span className="truncate">{r.months ? `${r.months} month${r.months > 1 ? 's' : ''}` : 'Shop'}{r.note ? ` · ${r.note}` : ''}</span><span className="text-right">{Math.round(r.amount).toLocaleString('en-IN')}</span>
            <button type="button" onClick={() => openInvoice(s, d, r, i)} className="text-[12px] font-bold" style={{ color: RED }}>View</button>
          </div>
        ))}
      </div>
      <Head t="GIVE / CHANGE PLAN" />
      {d?.owner_email ? <div className={`${card} p-3`}><GiveWebsiteForEmail email={d.owner_email} website={w} onDone={onDone} /></div> : <p className={`text-[13px] ${mute}`}>No owner Gmail.</p>}
    </div>
  );
};

export const AdminShopsPage: React.FC<{ stores: ShopRow[]; loading: boolean; onReload: () => void }> = ({ stores, loading, onReload }) => {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState('');
  const [adminOf, setAdminOf] = useState('');
  const [detail, setDetail] = useState<Detail>(null);
  const [tick, setTick] = useState(0);
  const boxRef = useRef<HTMLDivElement | null>(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    const el = boxRef.current?.parentElement;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el); setW(el.clientWidth);
    return () => ro.disconnect();
  }, []);
  const wide = w >= 1050;
  const three = w >= 1320;
  const ql = q.trim().toLowerCase();
  const list = stores.filter((s) => !ql || [s.name, s.slug, s.owner_email, s.phone, s.whatsapp, s.address, s.custom_domain].some((x) => String(x ?? '').toLowerCase().includes(ql)));
  const cur = stores.find((s) => s.id === open) || (wide ? list[0] : undefined);
  useEffect(() => {
    if (!cur) return;
    setDetail(null);
    void supabase.rpc('admin_shop_detail', { p_store: cur.id }).then(({ data }) => setDetail((data as Detail) || null));
  }, [cur?.id, tick]); // eslint-disable-line react-hooks/exhaustive-deps
  const back = useCallback(() => { if (adminOf) setAdminOf(''); else setOpen(''); }, [adminOf]);
  useBackHandler(Boolean(adminOf) || (!wide && open !== ''), back, 5);
  const reload = () => { onReload(); setTick((t) => t + 1); };
  const goPlan = (id: string) => { setOpen(id); requestAnimationFrame(() => document.querySelector('[data-testid="shop-plan-invoice"]')?.scrollIntoView({ block: 'start', behavior: 'smooth' })); };

  if (adminOf) {
    return (
      <div ref={boxRef}>
        <button type="button" onClick={() => setAdminOf('')} className="mb-2 flex items-center gap-1.5 text-[13px] font-bold" style={{ color: RED }}><ArrowLeft className="h-4 w-4" />Shops</button>
        <StorePanel userId="" forceStoreId={adminOf} onExit={() => setAdminOf('')} />
      </div>
    );
  }
  const live = stores.filter((s) => s.published && !s.suspended).length;
  const trial = stores.filter((s) => /trial/i.test(s.plan || '')).length;
  const ending = stores.filter((s) => s.ends_at && !lifetime(s.ends_at) && daysLeft(s.ends_at) <= 7).length;
  const listEl = (
    <div className="space-y-2.5">
      <label className={`flex h-11 items-center gap-2 border ${line} bg-white px-3 dark:bg-[#1C1C1F]`}>
        <Search className={`h-4 w-4 ${mute}`} />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Shop · owner · Gmail · mobile" className={`h-full flex-1 bg-transparent text-[13px] outline-none ${txt}`} />
      </label>
      <div className="grid grid-cols-4 gap-2">
        {([['Shops', stores.length], ['Live', live], ['Trial', trial], ['Ending soon', ending]] as Array<[string, number]>).map(([k, v]) => (
          <div key={k} className={`${card} px-2.5 py-2`}><b className={`block text-[17px] ${txt}`}>{loading ? '…' : v}</b><span className={`text-[11.5px] ${mute}`}>{k}</span></div>
        ))}
      </div>
      {!list.length && <p className={`text-[13px] ${mute}`}>{loading ? 'Loading…' : 'No shop.'}</p>}
      {list.map((s) => <ShopCard key={s.id} s={s} on={wide && cur?.id === s.id} onOpen={() => setOpen(s.id)} onPlan={() => goPlan(s.id)} />)}
    </div>
  );
  if (!wide && !open) return <div ref={boxRef} data-testid="admin-shops">{listEl}</div>;
  if (!wide && cur) {
    return (
      <div ref={boxRef} data-testid="admin-shops">
        <button type="button" onClick={() => setOpen('')} className="mb-2 flex items-center gap-1.5 text-[13px] font-bold" style={{ color: RED }}><ArrowLeft className="h-4 w-4" />Shops</button>
        <ShopReport s={cur} d={detail} onAdmin={() => setAdminOf(cur.id)} onSwitched={reload} />
        <div className="mt-4"><PlanInvoice s={cur} d={detail} onDone={reload} /></div>
      </div>
    );
  }
  return (
    <div ref={boxRef} data-testid="admin-shops" className="flex items-start gap-4">
      <div className="w-[400px] shrink-0">{listEl}</div>
      {cur && (three ? (
        <>
          <div className="min-w-0 flex-1"><ShopReport s={cur} d={detail} onAdmin={() => setAdminOf(cur.id)} onSwitched={reload} /></div>
          <div className="w-[360px] shrink-0"><PlanInvoice s={cur} d={detail} onDone={reload} /></div>
        </>
      ) : (
        <div className="min-w-0 flex-1"><ShopReport s={cur} d={detail} onAdmin={() => setAdminOf(cur.id)} onSwitched={reload} /><div className="mt-4"><PlanInvoice s={cur} d={detail} onDone={reload} /></div></div>
      ))}
    </div>
  );
};
