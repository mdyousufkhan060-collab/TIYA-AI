import React, { useCallback, useEffect, useState } from 'react';
import { ExcludeListBar } from './ExcludeListBar';
import { Loader2, ShieldCheck, Trash2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { ChevronDown } from 'lucide-react';
import { ShieldLookup } from './ShieldLookup';

/**
 * ORDER SHIELD (store admin bar): stops fake, duplicate and robot orders on the shop's website.
 * Own file, so the rest of the admin never breaks. The same screen runs in the demo admin, the shop's own admin
 * and ROSE's WEBSITE ADMIN. Every rule is checked again on the server (store-shield + place_store_order_v5),
 * so nothing here can be skipped from the browser.
 * Dec 2 2026 (owner OK): CHECK A CUSTOMER on top (ShieldLookup.tsx), today's numbers, then 7 numbered bars that open
 * under themselves (all closed at start). Same settings and rules as before; only the layout changed.
 * Dec 7 2026 22:24 (owner OK, orders_mockup_v2): bar 08 ONE IP, MANY NUMBERS (limit per IP in 24 h, auto block for N days,
 * ROSE voice alert) and the BLOCK LIST shows how long a block lasts (ROSE auto blocks end by themselves). LOCKED.
 * Dec 7 2026 23:14 (owner OK, shield_mockup): title + SHIELD ON, 4 small number cards, CHECK A CUSTOMER with WhatsApp ·
 * Call · BLOCK · SEE ORDERS, RISKY & BLOCKED ORDERS as a table on top (ORDER › opens that order), settings bars in two
 * columns on PC (01 on · 02 robots · 03 risk · 04 when risky · 05 SMS · 06 one IP · 07 block list). LOCKED.
 * 🔒 Dec 19 2026 (owner OK, order_shield_mockup_2): inside the same bars, no new bar — 02 STRONG PHONE CHECK, 03 VPN → SMS
 * code (on), BAD WORDS STOP, RIVAL FAKE ORDERS, 07 HOW LONG (7 / 30 days / forever) + BLOCK THE WHOLE PERSON; the risky list
 * shows "same phone: N more numbers" and BLOCK ALL FOREVER (shield_block_person). Server: _shield_score (shield_person migration).
 */
type Settings = Record<string, any>;
type Check = { id: string; at: string; phone: string; email: string; name: string; ip: string; device: string; country: string; total: number; payment: string; risk: number; action: string; reasons: string[]; order_no: number | null; reviewed: string; linked?: number };
type Block = { id: string; kind: string; value: string; reason: string; shared: boolean; added_by: string; created_at: string; until?: string | null };
type Info = { settings: Settings; sms: { provider?: string; sender_id?: string; has_key: boolean; key_end?: string; custom_url?: string }; courier: boolean; today: Record<string, number>; boss: boolean };

const box = 'rounded-xl border border-white/[0.08] bg-[#11151E] p-3';
const input = 'w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm text-white';
const btn = 'flex h-10 items-center justify-center gap-1.5 rounded-lg bg-teal-600 px-3 text-[11px] font-bold text-white disabled:opacity-60';
const cap = 'text-[11px] font-bold tracking-wider text-teal-300';
const tk = (n: number) => `${Math.round(n).toLocaleString('en-IN')} Tk`;

const ACTION: Record<string, [string, string]> = {
  block: ['BLOCKED', 'bg-rose-600 text-white'],
  duplicate: ['DUPLICATE', 'bg-rose-600 text-white'],
  otp: ['SMS CODE SENT', 'bg-amber-500 text-black'],
  otp_ok: ['SMS VERIFIED', 'bg-emerald-600 text-white'],
  advance: ['ADVANCE ASKED', 'bg-amber-500 text-black'],
  allow: ['ALLOWED', 'bg-white/10 text-slate-200'],
};

const Toggle: React.FC<{ on: boolean; set: (v: boolean) => void; label: string; sub?: string; off?: boolean }> = ({ on, set, label, sub, off }) => (
  <button type="button" disabled={off} onClick={() => set(!on)} className="flex w-full items-center gap-3 border-b border-white/[0.06] py-2.5 text-left disabled:opacity-60">
    <span className="min-w-0 flex-1">
      <span className="block text-[13px] font-bold text-white">{label}</span>
      {sub && <span className="block text-[11px] text-slate-400">{sub}</span>}
    </span>
    <span className={`relative h-6 w-11 shrink-0 rounded-full ${on ? 'bg-teal-500' : 'bg-white/15'}`}>
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${on ? 'left-[22px]' : 'left-0.5'}`} />
    </span>
  </button>
);

const Num: React.FC<{ label: string; value: number; set: (v: number) => void; suffix?: string; off?: boolean }> = ({ label, value, set, suffix, off }) => (
  <label className="flex items-center gap-3 border-b border-white/[0.06] py-2">
    <span className="flex-1 text-[13px] font-bold text-white">{label}</span>
    <input type="number" disabled={off} className={input + ' !w-24 text-right'} value={value} onChange={(e) => set(Math.max(0, Number(e.target.value) || 0))} />
    {suffix && <span className="w-10 text-[11px] text-slate-400">{suffix}</span>}
  </label>
);

const Bar: React.FC<{ n: string; title: string; sub?: string; chip?: React.ReactNode; open: boolean; toggle: () => void; children: React.ReactNode }> = ({ n, title, sub, chip, open, toggle, children }) => (
  <div className="rounded-xl border border-white/[0.08] bg-[#11151E]">
    <button type="button" onClick={toggle} className="flex w-full items-center gap-2 px-3 py-2.5 text-left">
      <span className="w-6 shrink-0 text-[11px] font-extrabold text-teal-300">{n}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-[12.5px] font-extrabold tracking-wide text-white">{title}</span>
        {sub && <span className="block truncate text-[10.5px] text-slate-400">{sub}</span>}
      </span>
      {chip}
      <ChevronDown className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
    </button>
    {open && <div className="border-t border-white/[0.06] px-3 pb-3">{children}</div>}
  </div>
);
const chipCls = 'shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold';

export const OrderShieldTab: React.FC<{ store: { id: string; name: string } }> = ({ store }) => {
  const [info, setInfo] = useState<Info | null>(null);
  const [s, setS] = useState<Settings>({});
  const [checks, setChecks] = useState<Check[]>([]);
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [sms, setSms] = useState({ provider: 'alpha', key: '', sender: '', url: '', test: '' });
  const [add, setAdd] = useState({ kind: 'phone', value: '', reason: '', shared: true });
  const [showAll, setShowAll] = useState(false);
  const [days, setDays] = useState<number | null>(null); // BLOCK LIST › How long (null = forever)
  const [openBar, setOpenBar] = useState('');
  const tg = (k: string) => () => setOpenBar((x) => (x === k ? '' : k));

  const load = useCallback(async () => {
    const [{ data: g, error }, { data: c }, { data: b }] = await Promise.all([
      supabase.rpc('shield_get', { p_store: store.id }),
      supabase.rpc('shield_checks', { p_store: store.id, p_all: showAll }),
      supabase.rpc('shield_blocklist', { p_store: store.id }),
    ]);
    if (error) return setMsg(error.message);
    const i = g as Info;
    setInfo(i);
    setS(i.settings || {});
    setSms((x) => ({ ...x, provider: i.sms?.provider || 'alpha', sender: i.sms?.sender_id || '', url: i.sms?.custom_url || '' }));
    setChecks(((c as Check[]) || []).filter(Boolean));
    setBlocks((b as Block[]) || []);
  }, [store.id, showAll]);
  useEffect(() => { void load(); }, [load]);

  const boss = Boolean(info?.boss);
  const set = (k: string, v: unknown) => setS((x) => ({ ...x, [k]: v }));
  const save = async () => {
    setBusy(true);
    const { error } = await supabase.rpc('shield_save', { p_store: store.id, p_settings: s });
    setBusy(false);
    setMsg(error ? error.message : 'Saved. The shield works on the next order.');
    if (!error) void load();
  };
  const saveSms = async () => {
    setBusy(true);
    const { error } = await supabase.rpc('store_sms_save', { p_store: store.id, p_provider: sms.provider, p_key: sms.key, p_sender: sms.sender, p_url: sms.url });
    setBusy(false);
    setSms((x) => ({ ...x, key: '' }));
    setMsg(error ? error.message : 'SMS account saved. Send a test SMS to check it.');
    if (!error) void load();
  };
  const testSms = async () => {
    if (!/^01[3-9]\d{8}$/.test(sms.test)) return setMsg('Write your 11-digit mobile number for the test.');
    setBusy(true);
    const { data, error } = await supabase.functions.invoke('store-shield', { body: { action: 'sms_test', store_id: store.id, to: sms.test } });
    setBusy(false);
    const r = (data || {}) as { ok?: boolean; error?: string };
    setMsg(error ? error.message : r.ok ? 'Test SMS sent. Check your phone.' : `SMS did not go: ${r.error || 'unknown'}`);
  };
  const block = async (kind: string, value: string, reason: string, shared = true) => {
    const { error } = await supabase.rpc('shield_block', { p_store: store.id, p_kind: kind, p_value: value, p_reason: reason, p_shared: shared });
    setMsg(error ? error.message : `Blocked ${kind}: ${value}`);
    if (!error) void load();
  };
  // Dec 19 2026: BLOCK ALL FOREVER — every number, Gmail and phone code seen on the same phone
  const blockAll = async (phone: string, reason: string) => {
    const { data, error } = await supabase.rpc('shield_block_person', { p_store: store.id, p_phone: phone, p_reason: reason, p_shared: true, p_days: null });
    setMsg(error ? error.message : `Blocked forever: ${(data as { blocked?: number })?.blocked ?? 0} numbers / Gmails / phone codes of this person`);
    if (!error) void load();
  };
  const unblock = async (id: string) => {
    const { error } = await supabase.rpc('shield_unblock', { p_store: store.id, p_id: id });
    setMsg(error ? error.message : 'Block removed.');
    if (!error) void load();
  };
  const review = async (id: string, mark: string) => {
    await supabase.rpc('shield_review', { p_store: store.id, p_id: id, p_mark: mark });
    void load();
  };

  if (!info) return <div className={box}>{msg ? <p className="text-[12px] text-rose-300">{msg}</p> : <Loader2 className="h-5 w-5 animate-spin text-teal-300" />}</div>;
  const off = !boss;

  const saveBtn = boss ? (
    <button type="button" className={btn + ' mt-2 w-full'} disabled={busy} onClick={() => void save()}>
      {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} SAVE SHIELD
    </button>
  ) : null;

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <p className="flex-1 px-1 text-[17px] font-extrabold text-white">🛡 Order Shield</p>
        <span className={`px-2.5 py-1 text-[11px] font-extrabold ${s.on ? 'bg-emerald-600 text-white' : 'bg-white/10 text-slate-300'}`}>● SHIELD {s.on ? 'ON' : 'OFF'}</span>
      </div>
      <div className="grid grid-cols-4 gap-1.5">
        {([['CHECKED TODAY', info.today.checked, '#2563eb'], ['BLOCKED', info.today.blocked, '#e11d48'], ['SMS CODE', info.today.otp, '#d97706'], ['ADVANCE', info.today.advance, '#7c3aed']] as Array<[string, number, string]>).map(([l, n, c]) => (
          <div key={l} className="odc px-2 py-1" style={{ ['--c' as string]: c } as React.CSSProperties}>
            <p className="odl truncate text-[9.5px] font-extrabold tracking-wider">{l}</p>
            <p className="text-[17px] font-extrabold leading-tight">{n ?? 0}</p>
          </div>
        ))}
      </div>
      {!boss && <p className="px-1 text-[11px] text-amber-500">Only the shop owner can change the settings. You can block numbers and mark orders.</p>}
      <ShieldLookup storeId={store.id} onBlock={(ph) => void block('phone', ph, 'checked by the shop')} />

      {msg && <p className="px-1 text-[12px] text-teal-200">{msg}</p>}

      {/* RISKY & BLOCKED ORDERS — a table on top (was bar 06) */}
      <div className={box + ' !p-0'} data-testid="shield-risky">
        <div className="flex items-center gap-2 px-3 py-2">
          <p className={cap + ' flex-1'}>⚠ {showAll ? 'ALL CHECKED ORDERS' : 'RISKY & BLOCKED ORDERS'} · {checks.length}</p>
          <button type="button" className="text-[11px] font-bold text-teal-600 underline" onClick={() => setShowAll((x) => !x)}>{showAll ? 'ONLY RISKY' : 'SHOW ALL'}</button>
        </div>
        {checks.length === 0 && <p className="px-3 pb-3 text-[12px] text-slate-400">Nothing risky yet.</p>}
        {checks.length > 0 && <div className="hidden grid-cols-[52px_1.3fr_1fr_1.4fr_80px_auto] gap-2 border-y border-white/[0.08] px-3 py-1.5 text-[9.5px] font-extrabold tracking-wider text-slate-400 lg:grid"><span>RISK</span><span>CUSTOMER</span><span>IP</span><span>WHY</span><span>AMOUNT</span><span /></div>}
        {checks.map((c) => {
          const a = ACTION[c.action] || [c.action.toUpperCase(), 'bg-white/10 text-white'];
          const tone = c.risk >= 80 ? '#e11d48' : c.risk >= 40 ? '#d97706' : '#059669';
          const sb = 'border border-white/20 px-1.5 py-0.5 text-[10px] font-extrabold text-slate-300';
          return (
            <div key={c.id} className="grid grid-cols-[44px_1fr] items-center gap-2 border-b border-white/[0.06] px-3 py-2 last:border-b-0 lg:grid-cols-[52px_1.3fr_1fr_1.4fr_80px_auto]">
              <span className="w-fit px-1.5 py-0.5 text-[11px] font-extrabold text-[#fff]" style={{ background: tone }}>{c.risk}</span>
              <span className="min-w-0">
                <b className="block truncate text-[12.5px] text-white">{c.name || '—'} · {c.phone}</b>
                <span className="block text-[10.5px] text-slate-400">{new Date(c.at).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })} · <span className={`px-1 text-[9.5px] font-bold ${a[1]}`}>{a[0]}</span></span>
              </span>
              <span className="col-span-2 truncate text-[11.5px] text-slate-300 lg:col-span-1">{c.ip ? `🌐 ${c.ip}` : '—'}{c.country ? ` · ${c.country}` : ''}</span>
              <span className="col-span-2 text-[11px] text-amber-600 lg:col-span-1">{(c.reasons || []).join(' · ') || '—'}
                {(c.linked || 0) > 0 && <span className="mt-1 block rounded border border-dashed border-violet-400 px-1.5 py-0.5 text-[10.5px] font-bold text-violet-500">📱 Same phone: {c.linked} more number{c.linked === 1 ? '' : 's'}</span>}
              </span>
              <span className="col-span-2 text-[12px] font-bold text-white lg:col-span-1">{tk(c.total)} <span className="text-[10px] font-normal text-slate-400">{c.payment.toUpperCase()}</span></span>
              <span className="col-span-2 flex flex-wrap gap-1 lg:col-span-1 lg:justify-end">
                {c.ip && <button type="button" className={sb + ' text-rose-500'} onClick={() => void block('ip', c.ip, 'fake order', false)}>⛔ IP</button>}
                <button type="button" className={sb + ' text-rose-500'} onClick={() => void block('phone', c.phone, (c.reasons || []).join(', ') || 'fake order')}>⛔ PHONE</button>
                {c.device && <button type="button" className={sb + ' text-rose-500'} onClick={() => void block('device', c.device, 'fake order')}>⛔ DEVICE</button>}
                {(c.linked || 0) > 0 && <button type="button" className="rounded bg-rose-600 px-1.5 py-0.5 text-[10px] font-extrabold text-white" onClick={() => void blockAll(c.phone, (c.reasons || []).join(', ') || 'one person, many numbers')}>⛔ BLOCK ALL FOREVER ({(c.linked || 0) + 1})</button>}
                {c.reviewed !== 'ok' ? <button type="button" className={sb + ' text-emerald-600'} onClick={() => void review(c.id, 'ok')}>✓ REAL</button> : <span className="px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-600">✓ MARKED REAL</span>}
                {c.order_no ? <button type="button" className={sb} onClick={() => window.dispatchEvent(new CustomEvent('rose-store-tab', { detail: `orders:${c.order_no}` }))}>ORDER ›</button> : null}
              </span>
            </div>
          );
        })}
      </div>

      <p className="px-1 pt-1 text-[11px] font-extrabold tracking-wider text-slate-400">SETTINGS</p>
      <div className="grid items-start gap-2 lg:grid-cols-2">
      <Bar n="01" title="SHIELD ON / OFF" sub="Check every website order" open={openBar === 'on'} toggle={tg('on')}
        chip={<span className={`${chipCls} ${s.on ? 'bg-emerald-600 text-white' : 'bg-white/10 text-slate-300'}`}>{s.on ? 'ON' : 'OFF'}</span>}>
        <Toggle off={off} on={!!s.on} set={(v) => set('on', v)} label="Order Shield" sub="Check every website order" />
        {saveBtn}
      </Bar>

      <Bar n="02" title="ROBOTS & REPEAT ORDERS" sub="Robot trap · too fast · 1 per phone · per device" open={openBar === 'robots'} toggle={tg('robots')}
        chip={<span className={`${chipCls} bg-white/10 text-slate-200`}>{[s.trap !== false, s.speed !== false, (s.one_per_hours ?? 24) > 0, (s.max_per_hour ?? 3) > 0].filter(Boolean).length}</span>}>
        <Toggle off={off} on={s.trap !== false} set={(v) => set('trap', v)} label="Robot trap" sub="A hidden field only robots fill" />
        <Toggle off={off} on={s.speed !== false} set={(v) => set('speed', v)} label="Too-fast form" sub="Filled in under 6 seconds = robot" />
        <Toggle off={off} on={s.hw_check !== false} set={(v) => set('hw_check', v)} label="Strong phone check" sub="Same phone found even after clearing data, Incognito, a new Gmail or another SIM" />
        {/* Dec 8 2026 (owner OK, rose_four_free_features_mockup): ADDRESS CHECK — no house/road number or landmark → buyer is asked to add it */}
        <Toggle off={off} on={s.address_check !== false} set={(v) => set('address_check', v)} label="Address check" sub="No house / road number or landmark → buyer is asked to add it" />
        <Num off={off} label="One running order per phone / Gmail" value={s.one_per_hours ?? 24} set={(v) => set('one_per_hours', v)} suffix="hours" />
        <Num off={off} label="Most orders per device / IP in an hour" value={s.max_per_hour ?? 3} set={(v) => set('max_per_hour', v)} />
        {saveBtn}
      </Bar>

      <Bar n="03" title="RISK CHECKS" sub="Courier · ROSE network · VPN · abroad · big COD · trusted" open={openBar === 'risk'} toggle={tg('risk')}
        chip={<span className={`${chipCls} bg-white/10 text-slate-200`}>{[s.network !== false, s.courier !== false, !!s.vpn, s.foreign_cod !== false, s.trusted !== false].filter(Boolean).length + 1}</span>}>
        <Toggle off={off} on={s.courier !== false} set={(v) => set('courier', v)} label="Courier history" sub={info.courier ? 'Steadfast keys found in DELIVERY & COURIER' : 'Add Steadfast keys in DELIVERY & COURIER to use it'} />
        <Num off={off} label="Risky below this delivery rate" value={s.courier_min ?? 60} set={(v) => set('courier_min', v)} suffix="%" />
        <Toggle off={off} on={s.network !== false} set={(v) => set('network', v)} label="ROSE network" sub="Returns and blocks from every ROSE shop (numbers stay private)" />
        <Toggle off={off} on={s.vpn !== false} set={(v) => set('vpn', v)} label="VPN / proxy check → SMS code" sub="Hidden IP, or Bangladesh phone time with a foreign internet, asks the SMS code" />
        <Toggle off={off} on={s.bad_words !== false} set={(v) => set('bad_words', v)} label="Bad words stop" sub="Bad words in name or address stop the order · twice = number blocked forever" />
        <Toggle off={off} on={s.rival !== false} set={(v) => set('rival', v)} label="Rival fake orders" sub="3+ numbers from one phone in 24 hours → stopped, phone blocked 30 days, ARIN tells you" />
        <Toggle off={off} on={s.foreign_cod !== false} set={(v) => set('foreign_cod', v)} label="Cash on delivery from abroad" sub="Order from an IP outside Bangladesh adds risk" />
        <Num off={off} label="Big cash-on-delivery order above" value={s.max_cod ?? 5000} set={(v) => set('max_cod', v)} suffix="Tk" />
        <Toggle off={off} on={s.trusted !== false} set={(v) => set('trusted', v)} label="Trusted buyers skip checks" sub="2+ delivered here and never returned" />
        {saveBtn}
      </Bar>

      <Bar n="04" title="WHEN RISKY" sub="SMS code · advance · block score · messages" open={openBar === 'when'} toggle={tg('when')}
        chip={<span className={`${chipCls} bg-white/10 text-slate-200`}>{String(s.otp || 'off').toUpperCase()}</span>}>
        <Num off={off} label="Ask SMS code / advance from risk" value={s.otp_score ?? 40} set={(v) => set('otp_score', v)} suffix="/100" />
        <Num off={off} label="Block from risk" value={s.block_score ?? 80} set={(v) => set('block_score', v)} suffix="/100" />
        <div className="flex items-center gap-2 border-b border-white/[0.06] py-2.5">
          <span className="flex-1 text-[13px] font-bold text-white">SMS code (OTP)</span>
          {(['off', 'risky', 'all'] as const).map((k) => (
            <button key={k} type="button" disabled={off} onClick={() => set('otp', k)} className={`rounded-full border px-3 py-1 text-[11px] font-bold ${s.otp === k ? 'border-teal-400 bg-teal-500/15 text-teal-200' : 'border-white/10 text-slate-300'}`}>
              {k.toUpperCase()}
            </button>
          ))}
        </div>
        <Toggle off={off} on={s.advance !== false} set={(v) => set('advance', v)} label="Ask an advance when risky" sub="Cash on delivery is closed; buyer pays by bKash / Nagad" />
        <Num off={off} label="Advance amount" value={s.advance_amount ?? 150} set={(v) => set('advance_amount', v)} suffix="Tk" />
        <label className="block py-2">
          <span className="text-[12px] font-bold text-white">Message for a blocked buyer (Bangla)</span>
          <input disabled={off} className={input + ' mt-1'} value={s.block_msg_bn || ''} onChange={(e) => set('block_msg_bn', e.target.value)} />
        </label>
        <label className="block py-1">
          <span className="text-[12px] font-bold text-white">Message for a blocked buyer (English)</span>
          <input disabled={off} className={input + ' mt-1'} value={s.block_msg_en || ''} onChange={(e) => set('block_msg_en', e.target.value)} />
        </label>
        {saveBtn}
      </Bar>

      <Bar n="05" title="SMS ACCOUNT" sub="Your own SMS company for the order code" open={openBar === 'sms'} toggle={tg('sms')}
        chip={<span className={`${chipCls} ${info.sms.has_key ? 'bg-emerald-600 text-white' : 'bg-white/10 text-slate-300'}`}>{info.sms.has_key ? 'ON' : 'OFF'}</span>}>
        <p className="mt-2 text-[11.5px] text-slate-400">
          The SMS code goes from your own SMS account (your shop pays the SMS company, about 0.30–0.40 Tk per SMS). Without it, risky cash orders are asked for an advance instead.
        </p>
        <p className="mt-2 text-[12px] text-white">
          {info.sms.has_key ? `Connected: ${String(info.sms.provider).toUpperCase()} · key …${info.sms.key_end || ''}` : 'Not connected yet'}
        </p>
        {boss && (
          <div className="mt-2 space-y-2">
            <div className="flex gap-2">
              {[['alpha', 'ALPHA SMS'], ['bulksmsbd', 'BULKSMSBD'], ['custom', 'OTHER (LINK)']].map(([k, l]) => (
                <button key={k} type="button" onClick={() => setSms((x) => ({ ...x, provider: k }))} className={`flex-1 rounded-lg border px-2 py-2 text-[11px] font-bold ${sms.provider === k ? 'border-teal-400 bg-teal-500/15 text-teal-200' : 'border-white/10 text-slate-300'}`}>
                  {l}
                </button>
              ))}
            </div>
            <input className={input} placeholder={info.sms.has_key ? 'API key (leave empty to keep the saved one)' : 'API key from your SMS company'} value={sms.key} onChange={(e) => setSms((x) => ({ ...x, key: e.target.value }))} autoComplete="off" />
            <input className={input} placeholder="Sender ID (masking name, if you have one)" value={sms.sender} onChange={(e) => setSms((x) => ({ ...x, sender: e.target.value }))} />
            {sms.provider === 'custom' && (
              <input className={input} placeholder="https://…?to={to}&msg={msg}&key={key}" value={sms.url} onChange={(e) => setSms((x) => ({ ...x, url: e.target.value }))} />
            )}
            <p className="text-[11px] text-slate-400">
              {sms.provider === 'alpha' ? 'Get the key at sms.net.bd → API.' : sms.provider === 'bulksmsbd' ? 'Get the key at bulksmsbd.net → API.' : 'Any SMS company with a link: put {to}, {msg} and {key} in it.'} The key is kept hidden; nobody can read it back.
            </p>
            <button type="button" className={btn + ' w-full'} disabled={busy} onClick={() => void saveSms()}>SAVE SMS ACCOUNT</button>
            <div className="flex gap-2">
              <input className={input} placeholder="Your mobile number" inputMode="numeric" value={sms.test} onChange={(e) => setSms((x) => ({ ...x, test: e.target.value.replace(/\D/g, '').slice(0, 11) }))} />
              <button type="button" className={btn + ' shrink-0 bg-white/10'} disabled={busy || !info.sms.has_key} onClick={() => void testSms()}>TEST SMS</button>
            </div>
          </div>
        )}
      </Bar>

      <Bar n="06" title="ONE IP, MANY NUMBERS" sub="Many phones / Gmails from one IP" open={openBar === 'oneip'} toggle={tg('oneip')}
        chip={<span className={`${chipCls} bg-white/10 text-slate-200`}>{(s.ip_ids ?? 4) > 0 ? `${s.ip_ids ?? 4} / 24h` : 'OFF'}</span>}>
        <Num off={off} label="Most different numbers / Gmails from one IP in 24 hours (0 = off)" value={s.ip_ids ?? 4} set={(v) => set('ip_ids', v)} />
        <Toggle off={off} on={s.ip_auto !== false} set={(v) => set('ip_auto', v)} label="Block that IP by itself" sub="Off = the order only gets more risk" />
        <Num off={off} label="Block lasts (many people share one mobile IP, so not forever)" value={s.ip_days ?? 7} set={(v) => set('ip_days', v)} suffix="days" />
        <Toggle off={off} on={s.ip_voice !== false} set={(v) => set('ip_voice', v)} label="ROSE tells you by voice" sub="Say “হ্যাঁ, ব্লক করো” to block when auto block is off" />
        {saveBtn}
        <p className="mt-2 text-[10.5px] text-slate-400">Blocked IPs are in 07 BLOCK LIST with the end date. Tap 🗑 to unblock.</p>
      </Bar>

      <Bar n="07" title="BLOCK LIST" sub="Phone · Gmail · IP · device" open={openBar === 'block'} toggle={tg('block')}
        chip={<span className={`${chipCls} bg-white/10 text-slate-200`}>{blocks.length}</span>}>
        <div className="mt-2 flex gap-1.5">
          {['phone', 'email', 'ip', 'device'].map((k) => (
            <button key={k} type="button" onClick={() => setAdd((x) => ({ ...x, kind: k }))} className={`flex-1 rounded-lg border px-1 py-1.5 text-[10.5px] font-bold ${add.kind === k ? 'border-teal-400 bg-teal-500/15 text-teal-200' : 'border-white/10 text-slate-300'}`}>
              {k === 'email' ? 'GMAIL' : k.toUpperCase()}
            </button>
          ))}
        </div>
        <input className={input + ' mt-2'} placeholder={add.kind === 'phone' ? '01XXXXXXXXX' : add.kind === 'email' ? 'name@gmail.com' : add.kind === 'ip' ? '103.xx.xx.xx' : 'device code from the list above'} value={add.value} onChange={(e) => setAdd((x) => ({ ...x, value: e.target.value }))} />
        <input className={input + ' mt-2'} placeholder="Reason (fake order, returned 3 times…)" value={add.reason} onChange={(e) => setAdd((x) => ({ ...x, reason: e.target.value }))} />
        <p className="mt-2 text-[11px] font-bold text-slate-400">How long</p>
        <div className="mt-1 flex gap-1.5">
          {([[7, '7 DAYS'], [30, '30 DAYS'], [null, 'FOREVER']] as Array<[number | null, string]>).map(([d, l]) => (
            <button key={l} type="button" onClick={() => setDays(d)} className={`flex-1 rounded-lg border px-1 py-1.5 text-[10.5px] font-bold ${days === d ? 'border-teal-400 bg-teal-500/15 text-teal-200' : 'border-white/10 text-slate-300'}`}>{l}</button>
          ))}
        </div>
        {add.kind === 'ip' && days === null && <p className="mt-1 text-[10.5px] text-amber-500">Many people share one mobile IP, so an IP block lasts 7 days.</p>}
        <Toggle on={add.shared} set={(v) => setAdd((x) => ({ ...x, shared: v }))} label="Warn other ROSE shops" sub="They see a warning, never the number" />
        <button type="button" className={btn + ' mt-2 w-full bg-rose-600'} disabled={!add.value.trim()} onClick={() => void (async () => {
          const { error } = await supabase.rpc('shield_block_for', { p_store: store.id, p_kind: add.kind, p_value: add.value, p_reason: add.reason, p_shared: add.shared, p_days: days });
          setMsg(error ? error.message : `Blocked ${add.kind}: ${add.value}${days ? ` for ${days} days` : add.kind === 'ip' ? ' for 7 days' : ' forever'}`);
          if (!error) { setAdd((x) => ({ ...x, value: '', reason: '' })); void load(); }
        })()}>
          ADD TO BLOCKLIST
        </button>
        <div className="mt-2 divide-y divide-white/[0.06]">
          {blocks.map((b) => (
            <div key={b.id} className="flex items-center gap-2 py-2">
              <span className="w-14 shrink-0 text-[10px] font-bold text-slate-400">{b.kind === 'email' ? 'GMAIL' : b.kind === 'device' && b.value.startsWith('hw:') ? 'PHONE ID' : b.kind.toUpperCase()}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[12.5px] font-bold text-white">{b.value}</span>
                <span className="block truncate text-[10.5px] text-slate-400">{b.reason || '—'}{b.shared ? ' · shared' : ''}{b.until ? ` · until ${new Date(b.until).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}` : ' · forever'}</span>
              </span>
              {boss && (
                <button type="button" aria-label="Remove block" className="rounded-md bg-white/10 p-1.5 text-slate-200" onClick={() => void unblock(b.id)}>
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}
          {blocks.length === 0 && <p className="py-2 text-[12px] text-slate-400">No one is blocked.</p>}
        </div>
        <Toggle off={off} on={s.block_person !== false} set={(v) => set('block_person', v)} label="Block the whole person" sub="Any number or Gmail from the same phone as a blocked buyer is stopped too" />
        {saveBtn}
      </Bar>
      {/* 🔒 Dec 13 2026 (owner OK): 08 FACEBOOK EXCLUDE LIST (ExcludeListBar.tsx) */}
      <ExcludeListBar storeId={store.id} storeName={store.name} open={openBar === 'exclude'} toggle={tg('exclude')} />
      </div>
    </div>
  );
};
