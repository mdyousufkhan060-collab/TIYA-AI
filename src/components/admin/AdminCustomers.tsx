/**
 * ADMIN › CUSTOMERS — LOCKED (owner MD YOUSUF KHAN, Dec 2 2026 8:26 AM, approved admin-v2-customers-mockup).
 * One Gmail = one bar (logo or first letter, Gmail, place, small tags of what they took). Tap → under it:
 * ACCOUNT LOGIN · AI CREDITS (TOKEN) · WEBSITE · ROSE BUSINESS (yearly), each with ON/OFF, details and GIVE;
 * price comes by itself (1 voice = 1.10 Tk, owner Dec 2). OPEN THEIR WEBSITE ADMIN / OPEN THEIR ROSE for support.
 * Search: Gmail, name, phone, order no, support ID, shop link. Server: admin_customers / admin_customer_switch.
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, Crown, Globe, Loader2, LogIn, Menu, Search, Sparkles, Trash2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';

export const VOICE_RATE_TK = 1.1; // owner, Dec 2 2026
const TEXT_RATE_TK = 79 / 250; // from the Text Pack (79 Tk = 250 texts)

type Store = { id: string; name: string; slug: string; domain: string | null; suspended: boolean; published: boolean; logo: string; city: string | null; support_code: string | null };
type Cust = {
  id: string; email: string; name: string | null; avatar: string | null; mode: string | null; created_at: string; last_seen_at: string | null;
  blocked: boolean; ai_paused: boolean; voice_left: number; text_left: number; paid_until: string | null; plan: string | null;
  website: { plan: string; ends_at: string; months: number } | null; stores: Store[];
  yearly: { status: string | null; ends_at: string | null } | null;
  business: { name: string | null; logo: string | null; city: string | null } | null;
};
type Plan = { name: string; price_bdt: number; months: number; voice_credits: number; text_credits: number };

const day = (d?: string | null) => (d ? new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—');
const live = (d?: string | null) => Boolean(d && new Date(d).getTime() > Date.now());

const Switch: React.FC<{ on: boolean; busy?: boolean; onChange: (v: boolean) => void; testId?: string }> = ({ on, busy, onChange, testId }) => (
  <button type="button" disabled={busy} onClick={() => onChange(!on)} data-testid={testId} className="flex shrink-0 items-center gap-2" aria-label={on ? 'ON' : 'OFF'}>
    <span className={`relative h-7 w-12 rounded-full transition ${on ? 'bg-emerald-500' : 'bg-slate-300'}`}>
      <span className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all ${on ? 'left-[22px]' : 'left-0.5'}`} />
    </span>
    <b className={`w-7 text-[11px] ${on ? 'text-emerald-600' : 'text-slate-500'}`}>{busy ? '…' : on ? 'ON' : 'OFF'}</b>
  </button>
);

const Part: React.FC<{ title: string; info: string; color: string; children?: React.ReactNode; right?: React.ReactNode }> = ({ title, info, color, children, right }) => (
  <div className="cust-part rounded-2xl border border-slate-200 bg-white p-3 shadow-[0_2px_8px_rgba(15,23,42,.05)]" style={{ borderLeft: `6px solid ${color}` }}>
    <div className="flex items-center gap-3">
      <div className="min-w-0 flex-1">
        <p className="text-[13.5px] font-extrabold tracking-wide text-slate-900">{title}</p>
        <p className="truncate text-[11.5px] text-slate-500">{info}</p>
      </div>
      {right}
    </div>
    {children}
  </div>
);

const GiveCredits: React.FC<{ c: Cust; plans: Plan[]; onDone: () => void }> = ({ c, plans, onDone }) => {
  const [pick, setPick] = useState<string>('custom');
  const [voice, setVoice] = useState('100');
  const [text, setText] = useState('0');
  const [months, setMonths] = useState(1);
  const [price, setPrice] = useState('');
  const [touched, setTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const auto = useMemo(() => {
    const p = plans.find((x) => x.name + x.months === pick);
    if (p) return Math.round(p.price_bdt);
    return Math.round((Number(voice) || 0) * VOICE_RATE_TK + (Number(text) || 0) * TEXT_RATE_TK);
  }, [pick, voice, text, plans]);
  useEffect(() => { if (!touched) setPrice(String(auto)); }, [auto, touched]);
  const choose = (k: string) => {
    setPick(k);
    setTouched(false);
    const p = plans.find((x) => x.name + x.months === k);
    if (p) { setVoice(String(p.voice_credits)); setText(String(p.text_credits)); setMonths(p.months || 1); }
  };
  const give = async () => {
    const v = Math.max(0, Math.floor(Number(voice) || 0));
    const t = Math.max(0, Math.floor(Number(text) || 0));
    if (!v && !t) return setMsg('Write voice or text credits.');
    if (!window.confirm(`Give ${v} voice + ${t} text (${months} month) to ${c.email} for ${price || 0} Tk?`)) return;
    setBusy(true);
    setMsg('');
    const { error } = await supabase.rpc('admin_grant_premium', { p_user: c.id, p_months: months, p_voice: v, p_text: t, p_amount: Number(price) || 0, p_method: 'Admin', p_trx: null, p_note: pick === 'custom' ? 'CUSTOMERS · custom' : `CUSTOMERS · ${pick}` });
    setBusy(false);
    if (error) return setMsg(error.message);
    setMsg('Given.');
    onDone();
  };
  return (
    <div className="mt-3 space-y-2 rounded-xl bg-violet-50 p-3">
      <div className="flex flex-wrap gap-1.5">
        {plans.map((p) => (
          <button key={p.name + p.months} type="button" onClick={() => choose(p.name + p.months)} className={`rounded-lg border px-2.5 py-1.5 text-[11.5px] font-bold ${pick === p.name + p.months ? 'border-violet-700 bg-violet-700 text-white' : 'border-violet-300 bg-white text-slate-800'}`}>
            {p.name} · {p.price_bdt} Tk
          </button>
        ))}
        <button type="button" onClick={() => choose('custom')} className={`rounded-lg border px-2.5 py-1.5 text-[11.5px] font-bold ${pick === 'custom' ? 'border-violet-700 bg-violet-700 text-white' : 'border-violet-300 bg-white text-slate-800'}`}>Custom</button>
      </div>
      <div className="grid grid-cols-4 gap-2">
        {([['VOICE', voice, (x: string) => { setVoice(x); setPick('custom'); }], ['TEXT', text, (x: string) => { setText(x); setPick('custom'); }]] as Array<[string, string, (x: string) => void]>).map(([l, v, set]) => (
          <label key={l} className="text-[10.5px] font-bold text-slate-500">{l}
            <input inputMode="numeric" value={v} onChange={(e) => set(e.target.value.replace(/\D/g, ''))} className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-2 text-[13px] font-bold text-slate-900" />
          </label>
        ))}
        <label className="text-[10.5px] font-bold text-slate-500">MONTHS
          <select value={months} onChange={(e) => setMonths(Number(e.target.value))} className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-1 text-[13px] font-bold text-slate-900">
            {[1, 3, 6, 12].map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
        </label>
        <label className="text-[10.5px] font-bold text-emerald-700">PRICE (auto)
          <input inputMode="numeric" value={price} onChange={(e) => { setTouched(true); setPrice(e.target.value.replace(/[^\d.]/g, '')); }} className="mt-1 h-10 w-full rounded-lg border border-emerald-400 bg-emerald-50 px-2 text-[13px] font-extrabold text-emerald-800" />
        </label>
      </div>
      <p className="text-[11px] text-slate-500">{pick === 'custom' ? `${voice || 0} voice × ${VOICE_RATE_TK.toFixed(2)} Tk + ${text || 0} text × ${TEXT_RATE_TK.toFixed(2)} Tk = ${auto} Tk` : 'Package price'}{touched ? ' · typed by hand' : ''}</p>
      <div className="flex items-center gap-2">
        <button type="button" disabled={busy} onClick={() => void give()} className="h-10 rounded-lg bg-violet-700 px-5 text-[12px] font-extrabold text-white disabled:opacity-60">{busy ? 'GIVING…' : 'GIVE'}</button>
        {msg && <span className="text-[12px] font-bold text-violet-800">{msg}</span>}
      </div>
    </div>
  );
};

/** the Gmail's picture; a broken picture falls back to the first letter (Dec 2: some logos did not show) */
const Avatar: React.FC<{ src: string; letter: string; size?: number }> = ({ src, letter, size = 48 }) => {
  const [bad, setBad] = useState(false);
  if (src && !bad) return <img src={src} alt="" referrerPolicy="no-referrer" onError={() => setBad(true)} style={{ width: size, height: size }} className="shrink-0 rounded-full bg-white object-cover ring-2 ring-slate-200" />;
  return <span style={{ width: size, height: size }} className="grid shrink-0 place-items-center rounded-full bg-blue-600 text-lg font-extrabold text-white">{letter}</span>;
};

/** a plan bar under the Gmail: same look as the Gmail bar; tap = open its details; only shown when the plan is taken */
const PlanBar: React.FC<{ icon: React.ReactNode; color: string; title: string; info: string; right?: React.ReactNode; children?: React.ReactNode; testId?: string }> = ({ icon, color, title, info, right, children, testId }) => {
  const [o, setO] = useState(false);
  return (
    <div>
      <div className={`flex items-center gap-3 rounded-2xl border-2 bg-white p-2.5 shadow-[0_3px_10px_rgba(15,23,42,.06)] ${o ? 'border-slate-400' : 'border-slate-100'}`} data-testid={testId}>
        <button type="button" onClick={() => setO(!o)} className="flex min-w-0 flex-1 items-center gap-3 text-left" disabled={!children}>
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-white shadow-md" style={{ background: color }}>{icon}</span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[13.5px] font-extrabold tracking-wide text-slate-900">{title}</span>
            <span className="block truncate text-[11.5px] text-slate-500">{info}</span>
          </span>
          {children ? (o ? <ChevronDown className="h-5 w-5 shrink-0" style={{ color }} /> : <ChevronRight className="h-5 w-5 shrink-0" style={{ color }} />) : null}
        </button>
        {right}
      </div>
      {o && children && <div className="mt-1.5 ml-4">{children}</div>}
    </div>
  );
};

const CustomerCard: React.FC<{
  c: Cust; plans: Plan[]; isAdmin: boolean; open: boolean; onToggle: () => void; busy: string;
  flip: (c: Cust, part: 'login' | 'credits' | 'website' | 'yearly', on: boolean) => Promise<void>; giveYear: (c: Cust) => Promise<void>; reload: () => void;
  onOpenStore: (id: string) => void; onOpenRose: (email: string) => void; onOpenWebsitePlans: () => void; onDeleted: (msg: string) => void;
}> = ({ c, plans, isAdmin, open, onToggle, busy, flip, giveYear, reload, onOpenStore, onOpenRose, onOpenWebsitePlans, onDeleted }) => {
  const [menu, setMenu] = useState(false);
  const [showCredits, setShowCredits] = useState(false);
  const [delBusy, setDelBusy] = useState(false);
  const logo = c.business?.logo || c.stores[0]?.logo || c.avatar || '';
  const place = c.business?.city || c.stores[0]?.city || '';
  const credits = live(c.paid_until) || c.voice_left + c.text_left > 0;
  const web = Boolean(c.website) || c.stores.length > 0;
  const yearTaken = Boolean(c.yearly?.ends_at);
  const year = Boolean(c.yearly && live(c.yearly.ends_at) && c.yearly.status !== 'off');
  const webOn = c.stores.length ? c.stores.some((s) => !s.suspended) : false;
  const del = async () => {
    setMenu(false);
    const typed = window.prompt(`DELETE ${c.email} from the server and everywhere (ROSE, website, credits, chats)? This cannot be undone.\n\nType the Gmail to confirm:`);
    if (!typed) return;
    setDelBusy(true);
    const { data, error } = await supabase.rpc('admin_delete_customer', { p_user: c.id, p_email_confirm: typed });
    setDelBusy(false);
    const d = data as { ok?: boolean; message?: string } | null;
    if (error || !d?.ok) return window.alert(error?.message || d?.message || 'Could not delete');
    onDeleted(`${c.email} deleted from the server.`);
  };
  const item = 'flex w-full items-center gap-2 px-3 py-2.5 text-left text-[12.5px] font-bold text-slate-800 hover:bg-slate-100';
  return (
    <div>
      <div className={`relative flex w-full items-center gap-3 rounded-2xl border-2 bg-white p-3 shadow-[0_3px_10px_rgba(15,23,42,.06)] ${open ? 'border-pink-500 bg-pink-50' : 'border-slate-100'}`}>
        <button type="button" onClick={onToggle} data-testid={`customer-${c.email}`} className="flex min-w-0 flex-1 items-center gap-3 text-left">
          <Avatar src={logo} letter={(c.email[0] || '?').toUpperCase()} />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[14px] font-extrabold text-slate-900">{c.email}</span>
            <span className="block truncate text-[11.5px] text-slate-500">{[c.name, place, `since ${day(c.created_at)}`].filter(Boolean).join(' · ')}{c.blocked ? ' · BLOCKED' : ''}</span>
            <span className="mt-1 flex flex-wrap gap-1">
              {isAdmin && <span className="rounded-full bg-slate-900 px-2 py-0.5 text-[9.5px] font-extrabold text-white">ADMIN</span>}
              {credits && <span className="rounded-full bg-violet-600 px-2 py-0.5 text-[9.5px] font-extrabold text-white">CREDITS</span>}
              {web && <span className="rounded-full bg-blue-600 px-2 py-0.5 text-[9.5px] font-extrabold text-white">WEBSITE</span>}
              {year && <span className="rounded-full bg-pink-600 px-2 py-0.5 text-[9.5px] font-extrabold text-white">BUSINESS</span>}
            </span>
          </span>
          {open ? <ChevronDown className="h-5 w-5 shrink-0 text-pink-600" /> : <ChevronRight className="h-5 w-5 shrink-0 text-pink-600" />}
        </button>
        <button type="button" onClick={() => setMenu(!menu)} aria-label="Menu" data-testid="customer-menu" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-slate-700 hover:bg-slate-100">
          {delBusy ? <Loader2 className="h-5 w-5 animate-spin" /> : <Menu className="h-5 w-5" />}
        </button>
        {menu && (
          <div className="absolute top-14 right-2 z-20 w-56 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
            <button type="button" className={item} onClick={() => { setMenu(false); setShowCredits(true); if (!open) onToggle(); }}><Sparkles className="h-4 w-4 text-violet-600" /> GIVE AI CREDITS</button>
            <button type="button" className={item} onClick={() => { setMenu(false); onOpenWebsitePlans(); }}><Globe className="h-4 w-4 text-blue-600" /> GIVE WEBSITE</button>
            <button type="button" className={item} onClick={() => { setMenu(false); void giveYear(c); }}><Crown className="h-4 w-4 text-pink-600" /> GIVE ROSE BUSINESS · 1 YEAR</button>
            {!isAdmin && <button type="button" className={item + ' text-rose-600'} onClick={() => void del()} data-testid="customer-delete"><Trash2 className="h-4 w-4" /> DELETE GMAIL</button>}
          </div>
        )}
      </div>
      {open && (
        <div className="mt-2 ml-3 space-y-2 border-l-2 border-pink-300 pl-3">
          <PlanBar icon={<LogIn className="h-5 w-5" />} color="#475569" title="ACCOUNT LOGIN" info={c.blocked ? 'Blocked — cannot use ROSE' : `Can sign in · last seen ${day(c.last_seen_at)}`}
            right={<Switch on={!c.blocked} busy={busy === c.id + 'login'} onChange={(v) => void flip(c, 'login', v)} testId="cust-login" />} />
          {(credits || showCredits) && (
            <PlanBar icon={<Sparkles className="h-5 w-5" />} color="#7c3aed" title="AI CREDITS (TOKEN)" testId="cust-credits-bar"
              info={`${c.voice_left} voice + ${c.text_left} text left · ${live(c.paid_until) ? 'ends ' + day(c.paid_until) : 'no plan'}${c.ai_paused ? ' · PAUSED' : ''}`}
              right={credits ? <Switch on={!c.ai_paused} busy={busy === c.id + 'credits'} onChange={(v) => void flip(c, 'credits', v)} testId="cust-credits" /> : undefined}>
              <GiveCredits c={c} plans={plans} onDone={reload} />
            </PlanBar>
          )}
          {web && (
            <PlanBar icon={<Globe className="h-5 w-5" />} color="#2563eb" title="WEBSITE" testId="cust-website-bar"
              info={c.stores.length ? c.stores.map((s) => `${s.domain || s.slug + '.myrosebd.com'}${s.suspended ? ' (OFF)' : ''}`).join(', ') + (c.website ? ` · ${c.website.plan} · ends ${day(c.website.ends_at)}` : '') : `${c.website?.plan} · ends ${day(c.website?.ends_at)} · no shop yet`}
              right={c.stores.length ? <Switch on={webOn} busy={busy === c.id + 'website'} onChange={(v) => void flip(c, 'website', v)} testId="cust-website" /> : undefined}>
              <div className="space-y-1.5 rounded-xl bg-blue-50 p-3 text-[12px] text-slate-700">
                {c.stores.map((s) => <p key={s.id}><b className="text-slate-900">{s.name}</b> · {s.domain || s.slug + '.myrosebd.com'} · {s.suspended ? 'OFF' : s.published ? 'LIVE' : 'DRAFT'}{s.support_code ? ` · ${s.support_code}` : ''}</p>)}
                {c.website && <p>Plan <b>{c.website.plan}</b> · ends {day(c.website.ends_at)}</p>}
                <button type="button" onClick={onOpenWebsitePlans} className="rounded-lg bg-blue-600 px-3 py-2 text-[11px] font-extrabold text-white">CHANGE PLAN ›</button>
              </div>
            </PlanBar>
          )}
          {yearTaken && (
            <PlanBar icon={<Crown className="h-5 w-5" />} color="#db2777" title="ROSE BUSINESS (yearly)" testId="cust-yearly-bar"
              info={`${c.yearly?.status === 'off' ? 'OFF' : live(c.yearly?.ends_at) ? 'Active' : 'Ended'} · ends ${day(c.yearly?.ends_at)}`}
              right={live(c.yearly?.ends_at) ? <Switch on={c.yearly?.status !== 'off'} busy={busy === c.id + 'yearly'} onChange={(v) => void flip(c, 'yearly', v)} testId="cust-yearly" />
                : <button type="button" onClick={() => void giveYear(c)} className="rounded-lg bg-pink-600 px-3 py-2 text-[11px] font-extrabold text-white">GIVE 1 YEAR</button>} />
          )}
          {!credits && !web && !yearTaken && !showCredits && <p className="px-1 text-[11.5px] text-slate-500">No plan yet — ☰ to give one.</p>}
          <div className="grid grid-cols-2 gap-2 pt-1">
            <button type="button" disabled={!c.stores.length} onClick={() => c.stores[0] && onOpenStore(c.stores[0].id)} className="h-12 rounded-xl bg-blue-600 text-[12px] font-extrabold text-white disabled:opacity-40">OPEN THEIR WEBSITE ADMIN</button>
            <button type="button" onClick={() => onOpenRose(c.email)} className="h-12 rounded-xl bg-pink-600 text-[12px] font-extrabold text-white">OPEN THEIR ROSE</button>
          </div>
        </div>
      )}
    </div>
  );
};

export const AdminCustomers: React.FC<{ onOpenStore: (storeId: string) => void; onOpenRose: (email: string) => void; onOpenWebsitePlans: () => void }> = ({ onOpenStore, onOpenRose, onOpenWebsitePlans }) => {
  const [q, setQ] = useState('');
  const [rows, setRows] = useState<Cust[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [open, setOpen] = useState('');
  const [busy, setBusy] = useState('');
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [admins, setAdmins] = useState<string[]>([]);
  useEffect(() => { void supabase.rpc('admin_list_admins').then(({ data }) => setAdmins(((data as string[]) || []).map((e) => e.toLowerCase()))); }, []);

  const load = useCallback(async (query: string) => {
    setLoading(true);
    const { data, error } = await supabase.rpc('admin_customers', { p_q: query });
    setLoading(false);
    if (error) return setMsg(error.message);
    setRows((data as Cust[]) || []);
  }, []);
  useEffect(() => { void load(''); }, [load]);
  useEffect(() => {
    void supabase.from('premium_plans').select('name,price_bdt,months,voice_credits,text_credits').eq('is_active', true).order('sort').then(({ data }) => setPlans((data as Plan[]) || []));
  }, []);
  useEffect(() => {
    const t = window.setTimeout(() => void load(q), 400);
    return () => window.clearTimeout(t);
  }, [q, load]);

  const flip = async (c: Cust, part: 'login' | 'credits' | 'website' | 'yearly', on: boolean) => {
    if (!on && !window.confirm(`Turn OFF ${part === 'login' ? 'ACCOUNT LOGIN (they are signed out)' : part === 'credits' ? 'AI CREDITS' : part === 'website' ? 'their WEBSITE' : 'ROSE BUSINESS'} for ${c.email}?`)) return;
    setBusy(c.id + part);
    const { data, error } = await supabase.rpc('admin_customer_switch', { p_user: c.id, p_part: part, p_on: on });
    setBusy('');
    if (error || (data as { ok?: boolean })?.ok === false) return setMsg(error?.message || (data as { message?: string }).message || 'Failed');
    void load(q);
  };
  const giveYear = async (c: Cust) => {
    if (!window.confirm(`Give ROSE BUSINESS for 1 year to ${c.email}?`)) return;
    setBusy(c.id + 'yearly');
    const { error } = await supabase.rpc('admin_app_yearly_grant', { p_email: c.email, p_months: 12, p_note: 'CUSTOMERS' });
    setBusy('');
    if (error) return setMsg(error.message);
    void load(q);
  };

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search: Gmail · name · phone · order no · support ID" data-testid="customers-search"
          className="h-12 w-full rounded-2xl border border-slate-300 bg-white pr-3 pl-9 text-[13px] text-slate-900 focus:border-blue-500 focus:outline-none" />
      </div>
      {msg && <p className="rounded-lg bg-rose-50 p-2 text-[12px] text-rose-700">{msg}</p>}
      {loading && <p className="flex items-center gap-2 text-[12px] text-slate-500"><Loader2 className="h-4 w-4 animate-spin" /> Loading…</p>}
      {!loading && !rows.length && <p className="text-[12.5px] text-slate-500">No customer found.</p>}
      {rows.map((c) => (
        <CustomerCard
          key={c.id}
          c={c}
          plans={plans}
          isAdmin={admins.includes(c.email.toLowerCase())}
          open={open === c.id}
          onToggle={() => setOpen(open === c.id ? '' : c.id)}
          busy={busy}
          flip={flip}
          giveYear={giveYear}
          reload={() => void load(q)}
          onOpenStore={onOpenStore}
          onOpenRose={onOpenRose}
          onOpenWebsitePlans={onOpenWebsitePlans}
          onDeleted={(m) => { setMsg(m); setOpen(''); void load(q); }}
        />
      ))}
    </div>
  );
};
