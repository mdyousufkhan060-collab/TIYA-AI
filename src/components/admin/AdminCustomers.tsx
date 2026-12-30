/**
 * ADMIN › CUSTOMERS — LOCKED (owner MD YOUSUF KHAN, Dec 2 2026 8:26 AM, approved admin-v2-customers-mockup).
 * One Gmail = one bar (logo or first letter, Gmail, place, small tags of what they took). Tap → under it:
 * ACCOUNT LOGIN · AI CREDITS (TOKEN) · WEBSITE · ROSE BUSINESS (yearly), each with ON/OFF, details and GIVE;
 * Dec 2 9:28 AM (owner, LOCKED): ALWAYS 3 long bars under the Gmail — ROSE · <MODE> · WEBSITE · AI · API KEY — each with a
 * small chip (FREE PLAN / 3 MONTHS · BUSINESS / FREE KEY / PREMIUM); tap = its plan details; no jump to their website.
 * price comes by itself (1 voice = 1.10 Tk, owner Dec 2). OPEN THEIR WEBSITE ADMIN / OPEN THEIR ROSE for support.
 * Search: Gmail, name, phone, order no, support ID, shop link. Server: admin_customers / admin_customer_switch.
 */
import { ShopReferralLines } from '../workspace/ShopReferral';
import { AdminShopVerify } from '../workspace/ShopVerify';
import { PREMIUM_CHANGED } from '../../lib/premiumSwitch';
import { serverAiOn } from '../../lib/serverAiSwitch'; // 🔒 Dec 27 2026
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronRight, Crown, Globe, Loader2, LogIn, Menu, MessageCircle, Search, Sparkles, Trash2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { planTotals } from '../../utils/yearOffer'; // 🔒 Dec 27 2026: 1-YEAR OFFER
import { AskHost, askType, askYes, tell } from './AskDialog';
import { STORE_PLANS, STORE_TOTALS, TRIAL_DAYS, type StorePlanId } from '../../utils/storePlans';
import { ReachBody, StageFilter, stageOf, type StageKey } from './CustomerReach';
import { SignInChips, signInText } from './SignInWith'; // 🔒 Dec 20 2026 (owner OK)
import { CustSection, CustomerTabs, inTab, savedTab, usedRose, type CustTab } from './CustomerTabs'; // 🔒 Dec 20 2026 (owner OK)
import { CustomerPageTop, GmailPic, shopHost } from './CustomerPageTop'; // 🔒 Dec 18 2026 (owner OK, Customers-page-mockup-v2): one Gmail = its own page
import { useBackHandler } from '../../lib/backStack';
import { PeopleHead, PeopleRow, PeopleSignIn, PeopleTop, ViewWebsite } from './AdminPeople'; // 🔒 Dec 30 2026 (owner OK): long rows + what he uses
import type { BoardPart } from './AdminBoard';
import { AdminBars } from './AdminBars';
import { ChannelMini, ConnectionsBody, channelsOn, useCustomerChannels } from './CustomerConnections'; // 🔒 Dec 18 2026 (owner OK, Admin-connections-mockup)
import { CustomerSummary, MadeWithRose, PaymentsBody, useCustomerMoney } from './CustomerMoney'; // 🔒 Dec 18 2026 (owner OK, PC-admin-customer-mockup) // 🔒 Dec 17 2026: contact + message + stage (own file)

export const VOICE_RATE_TK = 8; // 🔒 owner OK Dec 4 2026 12:03: 1 voice minute = 8 Tk (Gemini 3.8 Live ≈ 3.7 Tk + long-talk, VAT, card, bKash, server)
const TEXT_RATE_TK = 99 / 250; // from the Mini top-up (99 Tk = 250 texts, Dec 7 2026)

type Store = { id: string; name: string; slug: string; domain: string | null; suspended: boolean; published: boolean; logo: string; city: string | null; support_code: string | null };
type Cust = {
  id: string; email: string; name: string | null; avatar: string | null; mode: string | null; biz_access?: boolean | null; created_at: string; last_seen_at: string | null;
  blocked: boolean; ai_paused: boolean; voice_left: number; text_left: number; tokens?: number; used_voice?: number; used_text?: number; paid_until: string | null; plan: string | null; ai_gemini?: boolean; ai_groq?: boolean;
  website: { plan: string; ends_at: string; months: number; starts_at?: string; amount?: number | null; trial_used?: boolean; stores_limit?: number; products_limit?: number; staff_limit?: number } | null; stores: Store[];
  yearly: { status: string | null; ends_at: string | null; source?: string | null } | null;
  business: { name: string | null; logo: string | null; city: string | null } | null;
  providers?: string[] | null; last_sign_in_at?: string | null;
};
type Plan = { name: string; price_bdt: number; months: number; voice_credits: number; text_credits: number; tokens?: number | null };
/** 🔒 Dec 4 2026 12:11 (owner OK): ONE balance of ROSE tokens. 1 token = 10 paisa; voice 112 a minute (Dec 15, was 80), text 3 a reply */
export const TOKEN_TK = 0.1;
export const VOICE_TOKENS = 112; // 🔒 Dec 15 2026 (owner): voice 80 → 112 tokens a minute (+40%, measured cost ~11 Tk a billed minute)
export const TEXT_TOKENS = 3;
const planTokens = (p: Plan) => Number(p.tokens ?? (p.voice_credits * VOICE_TOKENS + p.text_credits * TEXT_TOKENS)) || 0;
const tkn = (n: number) => Math.round(n).toLocaleString('en-IN');

const day = (d?: string | null) => (d ? new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—');
const live = (d?: string | null) => Boolean(d && new Date(d).getTime() > Date.now());

const Switch: React.FC<{ on: boolean; busy?: boolean; onChange: (v: boolean) => void; testId?: string }> = ({ on, busy, onChange, testId }) => (
  <button type="button" disabled={busy} onClick={() => onChange(!on)} data-testid={testId} className="flex shrink-0 items-center gap-2" aria-label={on ? 'ON' : 'OFF'}>
    <span className={`relative h-6 w-11 transition ${on ? 'bg-[#16A34A]' : 'bg-slate-300 dark:bg-white/15'}`}>
      <span className={`absolute top-[3px] h-[18px] w-[18px] bg-white shadow transition-all ${on ? 'left-[23px]' : 'left-[3px]'}`} />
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

type CreditPrev = { tokens: number; ends: string; price: number } | null;
/** 🔒 Dec 4 2026 12:11 (owner OK): give ROSE tokens — one number for voice + text; the price is tokens × 10 paisa.
 *  It shows what the tokens are worth in voice (80 a minute) and in text (3 a reply). */
const GiveCredits: React.FC<{ c: Cust; plans: Plan[]; onDone: () => void; onPreview?: (p: CreditPrev) => void }> = ({ c, plans, onDone, onPreview }) => {
  const [pick, setPick] = useState<string>('custom');
  const [tokens, setTokens] = useState('1000');
  const [months, setMonths] = useState(1);
  const [price, setPrice] = useState('');
  const [touched, setTouched] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const n = Math.max(0, Math.floor(Number(tokens) || 0));
  const auto = useMemo(() => {
    const p = plans.find((x) => x.name + x.months === pick);
    if (p) return Math.round(p.price_bdt);
    return Math.round(n * TOKEN_TK);
  }, [pick, n, plans]);
  useEffect(() => { if (!touched) setPrice(String(auto)); }, [auto, touched]);
  useEffect(() => {
    if (!onPreview) return;
    if (!dirty || !n) return onPreview(null);
    const e = new Date(live(c.paid_until) ? c.paid_until! : Date.now());
    e.setMonth(e.getMonth() + months);
    onPreview({ tokens: (c.tokens ?? 0) + n, ends: e.toISOString(), price: Number(price) || 0 });
  }, [dirty, n, months, price, c.paid_until, c.tokens, onPreview]);
  useEffect(() => () => onPreview?.(null), [onPreview]);
  const choose = (k: string) => {
    setDirty(true);
    setPick(k);
    setTouched(false);
    const p = plans.find((x) => x.name + x.months === k);
    if (p) { setTokens(String(planTokens(p))); setMonths(p.months || 1); }
  };
  const give = async () => {
    if (!n) return setMsg('Write how many tokens.');
    if (!await askYes(`Give ${tkn(n)} ROSE tokens (${months} month) to ${c.email} for ${price || 0} Tk?`)) return;
    setBusy(true);
    setMsg('');
    const { error } = await supabase.rpc('admin_grant_tokens', { p_user: c.id, p_months: months, p_tokens: n, p_amount: Number(price) || 0, p_note: pick === 'custom' ? 'CUSTOMERS · custom' : `CUSTOMERS · ${pick}` });
    setBusy(false);
    if (error) return setMsg(error.message);
    setMsg('Given.');
    onDone();
  };
  return (
    <div className="mt-3 space-y-2 rounded-xl bg-violet-50 p-3" data-testid="give-tokens">
      <p className="text-[11px] font-extrabold tracking-wide text-violet-800">GIVE ROSE TOKENS (voice + text, one balance)</p>
      <div className="flex flex-wrap gap-1.5">
        {plans.map((p) => (
          <button key={p.name + p.months} type="button" onClick={() => choose(p.name + p.months)} className={`rounded-lg border px-2.5 py-1.5 text-[11.5px] font-bold ${pick === p.name + p.months ? 'border-violet-700 bg-violet-700 text-white' : 'border-violet-300 bg-white text-slate-800'}`}>
            {p.name} · {tkn(planTokens(p))} tokens · {p.price_bdt} Tk
          </button>
        ))}
        <button type="button" onClick={() => choose('custom')} className={`rounded-lg border px-2.5 py-1.5 text-[11.5px] font-bold ${pick === 'custom' ? 'border-violet-700 bg-violet-700 text-white' : 'border-violet-300 bg-white text-slate-800'}`}>Custom</button>
      </div>
      {/* 🔒 Dec 4 2026 12:27 (owner): write the TAKA first — at once it shows how many tokens, how many minutes of voice
          and how many typed replies the customer gets, and the rate. Tokens can still be typed by hand. */}
      <div className="grid grid-cols-[1.4fr_1fr_0.8fr] gap-2">
        <label className="text-[10.5px] font-bold text-emerald-700">① TAKA (customer pays)
          <div className="relative mt-1">
            <span className="absolute top-1/2 left-2.5 -translate-y-1/2 text-[15px] font-extrabold text-emerald-700">৳</span>
            <input inputMode="numeric" value={price} data-testid="give-taka" onChange={(e) => { const v = e.target.value.replace(/[^\d.]/g, ''); setPrice(v); if (pick === 'custom') { setTokens(String(Math.round((Number(v) || 0) / TOKEN_TK))); setDirty(true); setTouched(false); } else setTouched(true); }}
              className="h-12 w-full rounded-lg border-2 border-emerald-500 bg-white pl-7 pr-2 text-[18px] font-extrabold text-emerald-800" />
          </div>
        </label>
        <label className="text-[10.5px] font-bold text-slate-500">② TOKENS
          <input inputMode="numeric" value={tokens} onChange={(e) => { setTokens(e.target.value.replace(/\D/g, '')); setPick('custom'); setDirty(true); }} className="mt-1 h-12 w-full rounded-lg border border-slate-300 bg-white px-2 text-[16px] font-bold text-slate-900" />
        </label>
        <label className="text-[10.5px] font-bold text-slate-500">MONTHS
          <select value={months} onChange={(e) => { setMonths(Number(e.target.value)); setDirty(true); }} className="mt-1 h-12 w-full rounded-lg border border-slate-300 bg-white px-1 text-[15px] font-bold text-slate-900">
            {[1, 3, 6, 12].map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
        </label>
      </div>
      {(() => {
        const paid = Number(price) || 0;
        const mins = n / VOICE_TOKENS;
        const reps = Math.floor(n / TEXT_TOKENS);
        const one = (x: number) => (x >= 10 ? tkn(x) : (Math.round(x * 10) / 10).toLocaleString('en-IN'));
        return (
          <div className="rounded-xl border border-violet-200 bg-white p-3 text-slate-800" data-testid="give-summary">
            <p className="text-[12px] font-bold text-slate-500">③ THE CUSTOMER GETS</p>
            <p className="mt-1 text-[15px] font-extrabold">৳ {tkn(paid)} → <span className="text-violet-700">{tkn(n)} ROSE tokens</span></p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <div className="rounded-lg bg-violet-50 px-2.5 py-2">
                <p className="text-[11px] text-slate-500">🎙 Talk only</p>
                <p className="text-[17px] font-extrabold">{one(mins)} min</p>
                <p className="text-[10.5px] text-slate-500">rate ৳ 8 / minute</p>
              </div>
              <div className="rounded-lg bg-violet-50 px-2.5 py-2">
                <p className="text-[11px] text-slate-500">⌨️ Type only</p>
                <p className="text-[17px] font-extrabold">{tkn(reps)} replies</p>
                <p className="text-[10.5px] text-slate-500">rate ৳ 0.30 / reply</p>
              </div>
            </div>
            <p className="mt-2 text-[11px] text-slate-500">Mixed use: talking and typing come from the same tokens. ৳ 1 = 10 tokens.{pick !== 'custom' ? ` Package price ৳ ${tkn(paid)}.` : ''}{touched ? ' Price typed by hand.' : ''}</p>
          </div>
        );
      })()}
      <div className="flex items-center gap-2">
        <button type="button" disabled={busy} onClick={() => void give()} data-testid="give-tokens-btn" className="h-10 rounded-lg bg-violet-700 px-5 text-[12px] font-extrabold text-white disabled:opacity-60">{busy ? 'GIVING…' : 'GIVE TOKENS'}</button>
        {msg && <span className="text-[12px] font-bold text-violet-800">{msg}</span>}
      </div>
    </div>
  );
};

/** Dec 2 9:28 AM (owner): the 3 bars under a Gmail are as long as the Gmail bar, one under the other; a small chip
 *  says FREE PLAN / 3 MONTHS / PREMIUM by itself; tap = its plan details right under it (never jumps to the website) */
// 🔒 Dec 19 2026 20:23 (owner OK, customer_page_mockup): every part is always open — one under another, square
// cards, no tap to open/close; each ON/OFF sits in its own column (Line right side)
const PlanBar: React.FC<{ icon: React.ReactNode; color: string; title: string; info: string; chip: string; chipOn?: boolean; children?: React.ReactNode; testId?: string; n?: number; defaultOpen?: boolean }> = ({ color, title, info, chip, chipOn, children, testId, n }) => (
  <section data-testid={testId} className="border border-[#E3E3E8] bg-[#F4F4F6] dark:border-[#2A2A2F] dark:bg-[#1C1C1F]">
    <div className="flex items-center gap-2.5 border-b border-[#E3E3E8] px-3.5 py-3 dark:border-[#2A2A2F]">
      {n != null && <span className="w-5 shrink-0 text-[11px] font-semibold text-slate-400">{String(n).padStart(2, '0')}</span>}
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15px] font-bold text-slate-900 dark:text-slate-100">{title}</span>
        <span className="block truncate text-[11.5px] text-slate-500 dark:text-slate-400">{info}</span>
      </span>
      <span className={`shrink-0 border px-2 py-0.5 text-[10px] font-bold tracking-wide ${chipOn ? '' : 'border-slate-300 text-slate-500 dark:border-white/15 dark:text-slate-400'}`} style={chipOn ? { borderColor: color, color } : undefined}>{chip}</span>
    </div>
    {children && <div className="space-y-2 px-3.5 py-3 text-[12.5px] text-slate-700 dark:text-slate-300">{children}</div>}
  </section>
);

/** one line inside a plan: label · value (and an optional switch) */
/** Dec 2 9:53 AM (owner): while a new plan is being picked, the line shows "old → NEW" so the change is clear before GIVE */
const Line: React.FC<{ k: string; v: React.ReactNode; to?: React.ReactNode; right?: React.ReactNode }> = ({ k, v, to, right }) => (
  <div className="flex min-h-[40px] items-center gap-3 border-b border-[#E3E3E8] pb-2 last:border-0 last:pb-0 dark:border-[#2A2A2F]">
    <span className="w-28 shrink-0 text-[12px] text-slate-500 dark:text-slate-400">{k}</span>
    <span className="min-w-0 flex-1 font-semibold text-slate-900 dark:text-slate-100">
      {to != null ? <><span className="text-slate-400 line-through">{v}</span> <span className="text-slate-400">→</span> <b className="rounded bg-emerald-100 px-1.5 py-0.5 text-emerald-700">{to}</b></> : <span className="[overflow-wrap:anywhere]">{v}</span>}
    </span>
    {right && <span className="flex shrink-0 items-center self-stretch border-l border-[#E3E3E8] pl-3 dark:border-[#2A2A2F]">{right}</span>}
  </div>
);

const bnNum = (n: number) => String(n).replace(/\d/g, (x) => '০১২৩৪৫৬৭৮৯'[Number(x)]);
const daysLeft = (d?: string | null) => (d ? Math.max(0, Math.ceil((new Date(d).getTime() - Date.now()) / 86400000)) : 0);

/** Dec 2 9:39 AM (owner): give or extend a website plan right under the Gmail — pick plan + months, GIVE; it adds to the
 *  days they still have (same plan), and their ROSE / shop admin shows it after a refresh. Same table as 4.2 (website_access). */
const WEB_MONTHS = [1, 2, 3, 6, 9, 12, 24];
const isLifetime = (d?: string | null) => Boolean(d && new Date(d).getFullYear() >= 2099);
type WebPrev = { plan: string; ends: string; paid: number; total: number } | null;
const GiveWebsite: React.FC<{ c: Cust; onDone: () => void; onPreview?: (p: WebPrev) => void }> = ({ c, onDone, onPreview }) => {
  const cur = c.website;
  const [plan, setPlan] = useState<StorePlanId>(cur && cur.plan === 'business' ? 'business' : 'starter');
  const [months, setMonths] = useState(1);
  const [paid, setPaid] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [totals, setTotals] = useState<Record<string, number>>(STORE_TOTALS);
  const [show, setShow] = useState(!cur || !live(cur.ends_at));
  const [life, setLife] = useState(false);
  const [lifePrice, setLifePrice] = useState(0);
  useEffect(() => {
    void supabase.from('store_plan_prices').select('plan,monthly').eq('plan', 'lifetime').maybeSingle().then(({ data }) => setLifePrice(Number((data as { monthly?: number } | null)?.monthly) || 0));
  }, []);
  useEffect(() => {
    void planTotals().then(({ data }) => {
      const r = (data as Array<{ plan: string; months: number; price: number }>) || [];
      if (r.length) setTotals((x) => ({ ...x, ...Object.fromEntries(r.map((y) => [`${y.plan}:${y.months}`, Number(y.price)])) }));
    });
  }, []);
  const auto = life ? lifePrice : totals[`${plan}:${months}`] ?? (months === 24 && totals[`${plan}:12`] ? totals[`${plan}:12`] + Math.max(totals[`${plan}:12`], STORE_TOTALS[`${plan}:12`] || 0) : STORE_PLANS[plan].monthly * months);
  const keep = !life && Boolean(cur && live(cur.ends_at) && cur.plan === plan && !isLifetime(cur.ends_at));
  const pay = Number(paid) || auto;
  const newEnds = useMemo(() => {
    if (life) return new Date(Date.UTC(2099, 11, 31)).toISOString();
    const e = new Date(keep ? cur!.ends_at : Date.now());
    e.setMonth(e.getMonth() + months);
    return e.toISOString();
  }, [life, keep, months, cur]);
  useEffect(() => {
    if (!onPreview) return;
    if (!show) return onPreview(null);
    const label = life ? `${plan.toUpperCase()} · LIFETIME` : `${plan.toUpperCase()} · ${keep ? (cur!.months || 0) + months : months} months`;
    onPreview({ plan: label, ends: newEnds, paid: pay, total: (keep ? Number(cur!.amount) || 0 : 0) + pay });
  }, [show, life, plan, months, keep, newEnds, pay, cur, onPreview]);
  useEffect(() => () => onPreview?.(null), [onPreview]);
  const give = async (trial = false) => {
    const pl: StorePlanId = trial ? 'trial' : plan;
    const p = STORE_PLANS[pl];
    const base = !trial && keep ? new Date(cur!.ends_at) : new Date();
    const ends = new Date(base);
    if (trial) ends.setDate(ends.getDate() + TRIAL_DAYS);
    else if (life) ends.setTime(Date.UTC(2099, 11, 31));
    else ends.setMonth(ends.getMonth() + months);
    if (!await askYes(`${c.email}\n${p.label} · ${trial ? TRIAL_DAYS + ' days' : life ? 'LIFETIME (+ ROSE PREMIUM free by itself)' : months + ' month(s)'}${keep && !trial ? ' (added to the days left)' : ''}${life ? '' : '\nEnds ' + day(ends.toISOString())}${trial ? '' : ' · ' + (Number(paid) || auto) + ' Tk'}\n\nGIVE?`)) return;
    setBusy(true);
    const { data: u } = await supabase.auth.getUser();
    const { error } = await supabase.from('website_access').upsert({
      email: c.email.toLowerCase(), plan: pl, months: trial || life ? 0 : keep ? (cur!.months || 0) + months : months,
      stores_limit: p.stores, products_limit: p.products, storage_gb: p.storageGb, staff_limit: p.staff,
      ...(keep && !trial ? {} : { starts_at: new Date().toISOString() }),
      ends_at: ends.toISOString(), trial_used: true, amount: trial ? 0 : (keep ? Number(cur!.amount) || 0 : 0) + (Number(paid) || auto),
      granted_by: u.user?.id ?? null, updated_at: new Date().toISOString(),
    });
    setBusy(false);
    setMsg(error ? error.message : life ? `Done: LIFETIME website. ROSE PREMIUM free is added by itself.` : `Done: ${p.label} until ${day(ends.toISOString())}.`);
    if (!error) setShow(false);
    if (!error) onDone();
  };
  const chip = (on: boolean) => `h-9 rounded-xl px-3 text-[11.5px] font-extrabold ${on ? 'bg-blue-600 text-white' : 'border border-slate-300 bg-white text-slate-700'}`;
  // Dec 2 9:46 AM (owner): tidy — a running plan shows one button at the bottom; a FREE / no plan shows the choices open
  if (!show)
    return (
      <>
        <button type="button" onClick={() => setShow(true)} data-testid="cust-add-months" className="h-11 w-full rounded-xl border-2 border-blue-600 bg-white text-[12px] font-extrabold text-blue-700">
          + ADD MONTHS · LIFETIME
        </button>
        {msg && <p className="text-[11.5px] font-semibold text-slate-700">{msg}</p>}
      </>
    );
  return (
    <div className="space-y-2 rounded-xl border-2 border-blue-200 bg-white p-3" data-testid="cust-give-website">
      <div className="flex items-center">
        <p className="flex-1 text-[11px] font-extrabold tracking-wide text-blue-700">{cur && live(cur.ends_at) ? 'ADD MORE MONTHS' : 'GIVE A WEBSITE PLAN'}</p>
        {cur && live(cur.ends_at) && <button type="button" onClick={() => setShow(false)} className="text-[11px] font-bold text-slate-500">CLOSE ✕</button>}
      </div>
      <div className="flex gap-2">
        <button type="button" className={chip(plan === 'starter') + ' flex-1'} onClick={() => setPlan('starter')}>1 SHOP</button>
        <button type="button" className={chip(plan === 'business') + ' flex-1'} onClick={() => setPlan('business')}>3 SHOPS</button>
      </div>
      <div className="grid grid-cols-4 gap-1.5">
        {WEB_MONTHS.map((m) => <button key={m} type="button" className={chip(!life && months === m) + ' px-0'} onClick={() => { setMonths(m); setLife(false); setPaid(''); }}>{m}M</button>)}
        <button type="button" data-testid="cust-lifetime" className={chip(life) + ' px-0'} onClick={() => { setLife(true); setPaid(''); }}>LIFETIME</button>
      </div>
      {life && <p className="rounded-lg bg-emerald-50 px-2 py-1.5 text-[11px] font-semibold text-emerald-700">LIFETIME website → ROSE PREMIUM 1 year free is added by itself (no extra step).</p>}
      <div className="flex items-center gap-2">
        <span className="text-[11px] font-bold text-slate-500">PAID Tk</span>
        <input value={paid} onChange={(e) => setPaid(e.target.value.replace(/[^0-9]/g, ''))} placeholder={String(auto)} inputMode="numeric" className="h-9 min-w-0 flex-1 rounded-lg border border-slate-300 px-2 text-[13px] font-bold text-slate-900" />
      </div>
      <button type="button" disabled={busy} onClick={() => void give()} className="h-11 w-full rounded-xl bg-blue-600 text-[12.5px] font-extrabold text-white disabled:opacity-50">
        {busy ? '…' : life ? `GIVE LIFETIME · ${Number(paid) || auto} Tk` : `${keep ? 'ADD' : 'GIVE'} ${months} MONTH${months > 1 ? 'S' : ''} · ${Number(paid) || auto} Tk`}
      </button>
      {!cur && <button type="button" disabled={busy} onClick={() => void give(true)} className="h-9 w-full rounded-xl border border-blue-300 text-[11.5px] font-extrabold text-blue-700">GIVE {TRIAL_DAYS}-DAY FREE TRIAL</button>}
      {msg && <p className="text-[11.5px] font-semibold text-slate-700">{msg}</p>}
    </div>
  );
};

const MODES = ['personal', 'student', 'business'] as const;

const CustomerCard: React.FC<{
  c: Cust; plans: Plan[]; isAdmin: boolean; open: boolean; onToggle: () => void; busy: string; hi?: boolean; wide?: boolean;
  flip: (c: Cust, part: 'login' | 'credits' | 'website' | 'yearly', on: boolean) => Promise<void>; flipKey: (c: Cust, col: 'ai_gemini' | 'ai_groq', on: boolean) => Promise<void>; giveYear: (c: Cust) => Promise<void>; reload: () => void; flipBiz: (c: Cust, on: boolean) => Promise<void>;
  onOpenStore: (id: string) => void; onOpenRose: (email: string) => void; onOpenWebsitePlans: () => void; onDeleted: (msg: string) => void; people?: boolean;
}> = ({ people, c, plans, isAdmin, open, onToggle, hi, wide, busy, flip, flipKey, flipBiz, giveYear, reload, onOpenStore, onOpenRose, onOpenWebsitePlans, onDeleted }) => {
  void onOpenStore; // Dec 20 2026 (owner): shop admin opens only through the Support ID bar, not from this list
  const [menu, setMenu] = useState(false);
  const [delBusy, setDelBusy] = useState(false);
  const logo = c.business?.logo || c.stores[0]?.logo || c.avatar || '';
  const place = c.business?.city || c.stores[0]?.city || '';
  const credits = live(c.paid_until) || (c.tokens ?? c.voice_left + c.text_left) > 0;
  const web = Boolean(c.website) || c.stores.length > 0;
  const yearTaken = Boolean(c.yearly?.ends_at);
  const year = Boolean(c.yearly && live(c.yearly.ends_at) && c.yearly.status !== 'off');
  const webOn = c.stores.length ? c.stores.some((s) => !s.suspended) : false;
  const aiPaid = credits || Boolean(c.ai_gemini) || Boolean(c.ai_groq);
  // 🔒 Dec 27 2026 13:09 (owner): Premium really runs only with the switch ON *and* tokens left in a running month (premium_consume_own)
  const aiSwitch = Boolean(c.ai_gemini) || Boolean(c.ai_groq);
  const aiRuns = aiSwitch && !c.ai_paused && (isAdmin || (live(c.paid_until) && (c.tokens ?? 0) > 0));
  const aiWord = aiRuns ? (serverAiOn() ? 'PREMIUM' : 'MAIN SWITCH OFF · FREE KEY') : c.ai_paused && aiPaid ? 'PAUSED' : aiSwitch ? 'NO TOKENS · FREE KEY' : (c.tokens ?? 0) > 0 ? 'SWITCH OFF · FREE KEY' : 'FREE KEY';
  const [modeBusy, setModeBusy] = useState(false);
  const [webPrev, setWebPrev] = useState<WebPrev>(null);
  const [aiPrev, setAiPrev] = useState<CreditPrev>(null);
  // 🔒 Dec 18 2026 (owner): ROSE PREMIUM when they took ROSE (tokens / server key / ROSE Business year), else ROSE FREE;
  // the WEBSITE · SHOP bar shows only for BUSINESS (or Business access / a shop / a website plan) — PERSONAL shows none
  // 🔒 Dec 18 2026 (owner): ROSE free month = ROSE TRIAL, website free days = WEBSITE TRIAL — shown apart from paid
  const yTrial = year && c.yearly?.status === 'trial';
  const webTrial = Boolean(c.website && /trial/i.test(c.website.plan) && live(c.website.ends_at));
  const rosePrem = aiPaid || (year && !yTrial);
  const showWeb = c.mode === 'business' || c.biz_access === true || c.stores.length > 0 || Boolean(c.website);
  const [bizNote, setBizNote] = useState(false);
  // 🔒 Dec 30 2026 10:56 (owner): a Gmail's page is split into bars, only the chosen part is shown (admin-board.css: .cs[data-sec])
  const [sec, setSec] = useState('Overview');
  const money = useCustomerMoney(c.id, c.email, open);
  const chans = useCustomerChannels(c.id, open && showWeb);
  const setMode = async (m: string) => {
    if (m === c.mode) return;
    if (!await askYes(`${c.email}: change ROSE to ${m.toUpperCase()}?`)) return;
    setModeBusy(true);
    const { data, error } = await supabase.rpc('admin_set_account_mode', { p_user: c.id, p_mode: m });
    setModeBusy(false);
    const d = data as { ok?: boolean; error?: string } | null;
    if (error || !d?.ok) return void tell(error?.message || d?.error || 'Could not change');
    setBizNote(m === 'business');
    if (m === 'business' && !year && await askYes('Also give ROSE BUSINESS · 1 YEAR (premium)?')) await giveYear(c);
    reload();
  };
  const del = async () => {
    setMenu(false);
    const typed = await askType(`DELETE ${c.email} from the server and everywhere (ROSE, website, credits, chats)?\nThis cannot be undone. If they sign in again later, they come back as a new Gmail.\n\nType the Gmail to confirm:`, c.email);
    if (!typed) return;
    setDelBusy(true);
    const { data, error } = await supabase.rpc('admin_delete_customer', { p_user: c.id, p_email_confirm: typed });
    setDelBusy(false);
    const d = data as { ok?: boolean; message?: string } | null;
    if (error || !d?.ok) return void tell(error?.message || d?.message || 'Could not delete');
    onDeleted(`${c.email} deleted from the server.`);
  };
  const item = 'flex w-full items-center gap-2 px-3 py-2.5 text-left text-[12.5px] font-bold text-slate-800 hover:bg-slate-100';
  const menuEl = (
    <div className="relative">
        <button type="button" onClick={() => setMenu(!menu)} aria-label="Menu" data-testid="customer-menu" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-slate-700 hover:bg-slate-100">
          {delBusy ? <Loader2 className="h-5 w-5 animate-spin" /> : <Menu className="h-5 w-5" />}
        </button>
        {menu && (
          <div className="absolute top-11 right-0 z-20 w-56 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
            <button type="button" className={item} onClick={() => { setMenu(false); if (!open) onToggle(); }}><Sparkles className="h-4 w-4 text-violet-600" /> GIVE ROSE TOKENS</button>
            <button type="button" className={item} onClick={() => { setMenu(false); if (!open) onToggle(); }}><Globe className="h-4 w-4 text-blue-600" /> GIVE WEBSITE</button>
            <button type="button" className={item} onClick={() => { setMenu(false); void giveYear(c); }}><Crown className="h-4 w-4 text-pink-600" /> GIVE ROSE BUSINESS · 1 YEAR</button>
            {!isAdmin && <button type="button" className={item + ' text-rose-600'} onClick={() => void del()} data-testid="customer-delete"><Trash2 className="h-4 w-4" /> DELETE GMAIL</button>}
          </div>
        )}
    </div>
  );
  const shop = c.stores[0];
  if (!open)
    return (
      <div id={`cust-row-${c.id}`} className={`flex w-full flex-wrap items-center gap-3 border-2 bg-white p-3 shadow-[0_3px_10px_rgba(15,23,42,.06)] transition-all duration-500 ${hi ? 'border-pink-500 bg-pink-50 ring-4 ring-pink-300/40' : 'border-slate-100'}`}>
        <button type="button" onClick={onToggle} data-testid={`customer-${c.email}`} className="flex min-w-0 flex-1 items-center gap-3 text-left">
          <GmailPic src={c.avatar || logo} letter={(c.email[0] || '?').toUpperCase()} size={46} />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[14px] font-extrabold text-slate-900">{c.email}</span>
            <span className="block truncate text-[11.5px] text-slate-500">{[c.name, place].filter(Boolean).join(' · ')}{c.blocked ? ' · BLOCKED' : ''}</span>
            {shop
              ? <span className="mt-0.5 block truncate text-[11.5px] font-bold text-blue-700">🛍 {shop.name} · {shopHost(shop)}{c.stores.length > 1 ? ` +${c.stores.length - 1}` : ''}</span>
              : <span className="mt-0.5 inline-block rounded-md bg-slate-100 px-1.5 text-[11px] font-extrabold text-slate-400">🛍 NO SHOP</span>}
            <span className="mt-1 flex flex-wrap gap-1">
              {isAdmin && <span className="rounded-full bg-slate-900 px-2 py-0.5 text-[9.5px] font-extrabold text-white">ADMIN</span>}
              <span className={`rounded-full px-2 py-0.5 text-[9.5px] font-extrabold text-white ${c.mode === 'business' ? 'bg-amber-600' : c.mode === 'student' ? 'bg-indigo-600' : c.mode === 'personal' ? 'bg-teal-600' : 'bg-slate-400'}`}>{(c.mode || 'NOT CHOSEN').toUpperCase()}</span>
              {c.mode !== 'business' && c.biz_access === true && <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[9.5px] font-extrabold text-white">BUSINESS ACCESS</span>}
              <span className={`rounded-full px-2 py-0.5 text-[9.5px] font-extrabold ${rosePrem ? 'bg-pink-600 text-white' : yTrial ? 'bg-amber-200 text-amber-900' : 'bg-slate-500 text-white'}`}>{rosePrem ? 'ROSE PREMIUM' : yTrial ? `ROSE TRIAL · ${daysLeft(c.yearly?.ends_at)}D` : 'ROSE FREE'}</span>
              {web && <span className={`rounded-full px-2 py-0.5 text-[9.5px] font-extrabold ${webTrial ? 'bg-amber-200 text-amber-900' : 'bg-blue-600 text-white'}`}>{webTrial ? `WEBSITE TRIAL · ${daysLeft(c.website?.ends_at)}D` : 'WEBSITE'}</span>}
              {showWeb && <ChannelMini userId={c.id} />}
              {!isAdmin && (() => { const st = stageOf(c); if (st.key === 'trial' || st.key === 'ending' || (st.key === 'paid' && (rosePrem || web))) return null; return <span className={`rounded-full px-2 py-0.5 text-[9.5px] font-extrabold ${st.cls}`}>{st.label}</span>; })()}
              <SignInChips providers={c.providers} />
            </span>
          </span>
          <ChevronRight className="h-5 w-5 shrink-0 text-pink-600" />
        </button>
        {/* 🔒 Dec 20 2026 16:05 (owner): at the very bottom, green — what this Gmail has taken, and ONE button that opens
            the owner's own shop panel for the main admin (no owner password needed). Everything above stays where it was. */}
        {(shop || rosePrem || yTrial || c.website) && (
          <div className="flex w-full items-center gap-2 border-t border-emerald-200 bg-emerald-50 px-2 py-1.5" data-testid={`cust-taken-${c.email}`}>
            <span className="min-w-0 flex-1 truncate text-[11px] font-bold text-emerald-800">
              ✓ {[rosePrem ? 'ROSE PREMIUM' : yTrial ? 'ROSE TRIAL' : '', c.website ? (webTrial ? 'WEBSITE TRIAL' : 'WEBSITE PLAN') : '', shop ? `SHOP: ${shop.name}${c.stores.length > 1 ? ` +${c.stores.length - 1}` : ''}` : ''].filter(Boolean).join(' · ')}
            </span>
            {/* 🔒 Dec 20 2026 16:30 (owner): from this list the main admin only SEES the shop as visitors see it (a new tab).
                Entering a shop's admin stays ONLY through the shop owner's Support ID bar. */}
            {shop && <a href={`https://${shopHost(shop)}`} target="_blank" rel="noopener noreferrer" data-testid={`cust-shop-view-${c.email}`} className="shrink-0 bg-[#16A34A] px-2.5 py-1.5 text-[11px] font-extrabold text-white">VIEW SHOP ↗</a>}
          </div>
        )}
      </div>
    );
  let n = 0;
  return (
    <div>
      <CustomerPageTop c={c} place={place} onBack={onToggle} onOpenRose={() => onOpenRose(c.email)} menu={menuEl} wide={wide}
        mode={c.mode} modeBusy={modeBusy} onMode={(m) => void setMode(m)} showModes={!people || sec === 'Overview'}
        summary={people ? <>{c.stores.length > 0 && <ViewWebsite stores={c.stores} />}<AdminBars id="gmail" value={sec} onPick={setSec} bars={[{ t: 'Overview' }, { t: 'ROSE' }, ...(showWeb ? [{ t: 'Website' }] : []), { t: 'AI key' }, { t: 'Payments', n: money?.n || undefined }, ...(!isAdmin ? [{ t: 'Message' }] : []), ...(showWeb ? [{ t: 'Connections', n: chans ? channelsOn(chans) || undefined : undefined }] : [])]} />{sec === 'Overview' && <PeopleTop onGo={setSec} c={c} paid={money ? money.total : null} aiWord={aiWord} aiOn={aiRuns && serverAiOn()} premium={rosePrem} channels={showWeb ? (chans ? [chans.pages.length ? 'Facebook Page' : '', chans.last.messenger ? 'Messenger' : '', chans.last.whatsapp ? 'WhatsApp' : '', chans.last.instagram ? 'Instagram' : '', chans.last.email ? 'Email' : ''].filter(Boolean) : []) : null} />}</> : <CustomerSummary money={money} tiles={[
          { k: 'ROSE', color: '#db2777', v: `${(c.mode || 'not chosen').toUpperCase()} · ${rosePrem ? 'PREMIUM' : yTrial ? 'FREE TRIAL' : 'FREE'}`,
            sub: yTrial ? `ROSE Business ফ্রি মাস · ${bnNum(daysLeft(c.yearly?.ends_at))} দিন বাকি` : year ? (c.yearly?.source === 'lifetime' ? `ROSE Business ১ বছর ফ্রি (লাইফটাইম গিফট) · ${bnNum(daysLeft(c.yearly?.ends_at))} দিন বাকি` : `ROSE Business · ${bnNum(daysLeft(c.yearly?.ends_at))} দিন বাকি`) : rosePrem ? 'টোকেন / সার্ভার কী নেওয়া' : 'ফ্রি চালান' },
          { k: 'SHOP', color: '#2563eb', v: c.stores.length ? `${(c.stores[0].name || 'SHOP').toUpperCase()} · ${c.website ? (isLifetime(c.website.ends_at) ? 'LIFETIME' : !live(c.website.ends_at) ? 'ENDED' : /trial/i.test(c.website.plan) ? 'FREE TRIAL' : `${c.website.months} MONTHS`) : 'NO PLAN'}` : 'NO SHOP',
            sub: c.stores.length ? `দোকান নিয়েছেন · ${c.stores.some((x) => !x.suspended && x.published) ? 'চালু আছে' : 'বন্ধ'}` : c.website ? 'প্ল্যান আছে, দোকান এখনো বানাননি' : 'দোকান নেননি' },
          { k: 'AI', color: '#7c3aed', v: aiWord, sub: aiPaid ? `${tkn(c.tokens ?? 0)} টোকেন বাকি` : 'নিজের ফ্রি Gemini কী দিয়ে চালান' },
        ]} />} />
      {bizNote && c.mode === 'business' && (
        <p className="mt-2 rounded-xl bg-amber-100 px-3 py-2 text-[12.5px] font-bold text-amber-800">✓ BUSINESS চালু — নিচে বিজনেসের বার এসে গেছে, তার ROSE-এও বিজনেস বাটন চলে গেছে</p>
      )}
      {open && (
        <div className={`mt-3 space-y-3 ${people ? 'cs' : ''}`} data-sec={people ? sec : undefined} data-testid="customer-report">{/* 🔒 Dec 19 2026: one column, all open */}
          {/* 1 · ROSE APP: which mode they use, ROSE BUSINESS yearly plan, login */}
          <PlanBar n={++n} icon={<Crown className="h-6 w-6" />} color="#db2777" testId="cust-rose-bar" defaultOpen={wide}
            title={`ROSE · ${(c.mode || 'not chosen').toUpperCase()}`}
            chip={!yearTaken && !rosePrem ? 'ROSE FREE' : yearTaken ? (c.yearly?.status === 'off' ? 'OFF' : live(c.yearly?.ends_at) ? `${c.yearly?.status === 'trial' ? 'FREE TRIAL' : c.yearly?.source === 'lifetime' ? 'FREE 1 YEAR · LIFETIME' : 'PREMIUM'} · ${daysLeft(c.yearly?.ends_at)}D LEFT` : 'ENDED') : 'FREE PLAN'} chipOn={year}
            info={`${c.blocked ? 'LOGIN BLOCKED · ' : ''}last seen ${day(c.last_seen_at)}`}>
            {/* 🔒 Dec 18 2026: MODE buttons moved to the top of the Gmail's page (CustomerPageTop.tsx) */}
            <Line k="SIGNED IN WITH" v={signInText(c.providers, c.last_sign_in_at)} />
            {c.mode !== 'business' && (
              <Line k="BUSINESS ACCESS" v={c.biz_access === true ? `Shop + Business bar ON · ROSE stays ${(c.mode || 'personal').toUpperCase()}` : 'Off · only ROSE buttons'}
                right={<Switch on={c.biz_access === true} busy={busy === c.id + 'biz'} onChange={(v) => void flipBiz(c, v)} testId="cust-biz-access" />} />
            )}
            <Line k="ACCOUNT LOGIN" v={c.blocked ? 'Blocked' : 'Can sign in'} right={<Switch on={!c.blocked} busy={busy === c.id + 'login'} onChange={(v) => void flip(c, 'login', v)} testId="cust-login" />} />
            <Line k="ROSE BUSINESS" v={yearTaken ? `${c.yearly?.status === 'off' ? 'OFF' : live(c.yearly?.ends_at) ? (c.yearly?.status === 'trial' ? 'Free trial (1 month)' : c.yearly?.source === 'lifetime' ? 'Free 1 year (lifetime website gift)' : 'Premium · 1 year') : 'Ended'} · ends ${day(c.yearly?.ends_at)}` : 'FREE PLAN (not taken)'}
              right={yearTaken && live(c.yearly?.ends_at) ? <Switch on={c.yearly?.status !== 'off'} busy={busy === c.id + 'yearly'} onChange={(v) => void flip(c, 'yearly', v)} testId="cust-yearly" /> : undefined} />
            <div className="flex gap-2 pt-1">
              <button type="button" onClick={() => void giveYear(c)} className="h-10 flex-1 rounded-xl bg-pink-600 text-[11.5px] font-extrabold text-white">GIVE 1 YEAR</button>
              <button type="button" onClick={() => onOpenRose(c.email)} className="h-10 flex-1 rounded-xl border-2 border-pink-600 text-[11.5px] font-extrabold text-pink-700">OPEN THEIR ROSE</button>
            </div>
          </PlanBar>
          {/* 2 · WEBSITE: its plan here (never opens their website); 🔒 Dec 18 2026: only for BUSINESS */}
          {showWeb && <PlanBar n={++n} icon={<Globe className="h-6 w-6" />} color="#2563eb" testId="cust-website-bar" defaultOpen={wide}
            title={`WEBSITE · ${c.stores[0]?.name?.toUpperCase() || 'SHOP'}`}
            chip={!web ? 'NO WEBSITE' : c.website ? (isLifetime(c.website.ends_at) ? 'LIFETIME' : !live(c.website.ends_at) ? 'ENDED' : /trial/i.test(c.website.plan) ? 'FREE TRIAL' : `${c.website.months} MONTHS · ${String(c.website.plan).toUpperCase()}`) : 'NO PLAN'}
            chipOn={Boolean(c.website && live(c.website.ends_at))}
            info={c.stores.length ? c.stores.map((s) => `${s.domain || s.slug + '.myrosebd.com'}${s.suspended ? ' (OFF)' : ''}`).join(', ') : web ? 'no shop yet' : 'not taken'}>
            {c.website ? (
              <>
                <Line k="PLAN" v={isLifetime(c.website.ends_at) ? `${String(c.website.plan).toUpperCase()} · LIFETIME` : `${String(c.website.plan).toUpperCase()} · ${c.website.months} months`} to={webPrev?.plan} />
                <Line k="STARTED" v={day(c.website.starts_at)} />
                <Line k="ENDS" v={isLifetime(c.website.ends_at) ? 'Never (lifetime)' : `${day(c.website.ends_at)} · ${daysLeft(c.website.ends_at)} days left`} to={webPrev ? (isLifetime(webPrev.ends) ? 'Never (lifetime)' : `${day(webPrev.ends)} · ${daysLeft(webPrev.ends)} days left`) : undefined} />
                <Line k="PAID" v={c.website.amount ? `${c.website.amount} Tk` : 'Free (trial / gift)'} to={webPrev ? `${webPrev.total} Tk (+${webPrev.paid})` : undefined} />
                <Line k="LIMITS" v={`${c.website.stores_limit ?? '—'} shops · ${c.website.staff_limit ?? '—'} staff`} />
              </>
            ) : webPrev ? (
              <>
                <Line k="PLAN" v="FREE / none" to={webPrev.plan} />
                <Line k="ENDS" v="—" to={isLifetime(webPrev.ends) ? 'Never (lifetime)' : `${day(webPrev.ends)} · ${daysLeft(webPrev.ends)} days left`} />
                <Line k="PAID" v="0 Tk" to={`${webPrev.total} Tk`} />
              </>
            ) : <p className="text-slate-500">No website plan.</p>}
            {c.stores.map((s) => (
              <Line key={s.id} k="SHOP" v={`${s.name} · ${s.domain || s.slug + '.myrosebd.com'} · ${s.suspended ? 'OFF' : s.published ? 'LIVE' : 'DRAFT'}`} />
            ))}
            {/* 🔒 Dec 13 2026 (owner): REFERRALS + VERIFIED SHOP under the Gmail, for each of their shops (ShopReferral.tsx, ShopVerify.tsx) */}
            {c.stores.map((s) => (
              <div key={'rv' + s.id} className="mt-1.5 space-y-1.5">
                <ShopReferralLines storeId={s.id} box="bg-slate-800 px-2.5 py-2" />
                <AdminShopVerify storeId={s.id} box="bg-slate-800 px-2.5 py-2" />
              </div>
            ))}
            {c.stores.length > 0 && <MadeWithRose email={c.email} storeIds={c.stores.map((x) => x.id)} />}
            {c.stores.length > 0 && <Line k="WEBSITE ON/OFF" v={webOn ? 'Open for buyers' : 'Closed'} right={<Switch on={webOn} busy={busy === c.id + 'website'} onChange={(v) => void flip(c, 'website', v)} testId="cust-website" />} />}
            <GiveWebsite c={c} onDone={reload} onPreview={setWebPrev} />
          </PlanBar>}
          {/* 3 · AI (API): free own key or ROSE PREMIUM (server key + credits) */}
          <PlanBar n={++n} icon={<Sparkles className="h-6 w-6" />} color="#7c3aed" testId="cust-credits-bar" defaultOpen={wide}
            title="AI · API KEY"
            chip={aiWord} chipOn={aiRuns && serverAiOn()}
            info={aiPaid ? `${tkn(c.tokens ?? 0)} ROSE tokens left${live(c.paid_until) ? ' · ends ' + day(c.paid_until) : ''}` : 'uses their own free Gemini / Groq key'}>
            <Line k="KEY" v={aiRuns && serverAiOn() ? 'ROSE server key (paid)' : 'Their own free key'} />
            {/* Dec 3 2026 11:29 PM (owner): GEMINI and GROQ have their own switches here; OFF keeps the days and credits */}
            <Line k="SERVER GEMINI" v="voice + chat" right={<Switch on={!!c.ai_gemini} busy={busy === c.id + 'gemini'} onChange={(v) => void flipKey(c, 'ai_gemini', v)} testId="cust-gemini" />} />
            <Line k="SERVER GROQ" v="fast chat" right={<Switch on={!!c.ai_groq} busy={busy === c.id + 'groq'} onChange={(v) => void flipKey(c, 'ai_groq', v)} testId="cust-groq" />} />
            <Line k="TOKENS LEFT" v={`${tkn(c.tokens ?? 0)} · ৳ ${tkn((c.tokens ?? 0) * TOKEN_TK)}`} to={aiPrev ? `${tkn(aiPrev.tokens)} tokens` : undefined} />
            {/* 🔒 Dec 4 2026 12:11 (owner OK): what this Gmail spent on voice and on text, in tokens and Tk */}
            <Line k="SPENT · VOICE" v={`${tkn(c.used_voice ?? 0)} tokens · ৳ ${tkn((c.used_voice ?? 0) * TOKEN_TK)} (${tkn((c.used_voice ?? 0) / VOICE_TOKENS)} min)`} />
            <Line k="SPENT · TEXT" v={`${tkn(c.used_text ?? 0)} tokens · ৳ ${tkn((c.used_text ?? 0) * TOKEN_TK)} (${tkn((c.used_text ?? 0) / TEXT_TOKENS)} replies)`} />
            <Line k="PREMIUM ENDS" v={live(c.paid_until) ? `${day(c.paid_until)} · ${daysLeft(c.paid_until)} days left` : '—'} to={aiPrev ? `${day(aiPrev.ends)} · ${daysLeft(aiPrev.ends)} days left` : undefined} />
            {aiPrev && <Line k="PRICE" v="—" to={`${aiPrev.price} Tk`} />}
            {aiPaid && <Line k="AI ON/OFF" v={c.ai_paused ? 'Paused' : 'Working'} right={<Switch on={!c.ai_paused} busy={busy === c.id + 'credits'} onChange={(v) => void flip(c, 'credits', v)} testId="cust-credits" />} />}
            <GiveCredits c={c} plans={plans} onDone={reload} onPreview={setAiPrev} />
          </PlanBar>
          {/* 4 · 🔒 Dec 17 2026 (owner OK, Customers-Message-mockup): CONTACT + MESSAGE (MIRA's text, sent only on SEND) */}
          {!isAdmin && (
            <PlanBar n={++n} icon={<MessageCircle className="h-6 w-6" />} color="#e11d48" testId="cust-reach-bar" defaultOpen={wide}
              title="CONTACT · MESSAGE" chip={stageOf(c).label} chipOn
              info={`last seen ${day(c.last_seen_at)} · WhatsApp / Email / App`}>
              <ReachBody c={c} />
            </PlanBar>
          )}
          {/* 🔒 Dec 18 2026 (owner OK): this Gmail's payments (money_in book) */}
          <PlanBar n={++n} icon={<span className="text-[20px]">💳</span>} color="#0d9488" testId="cust-pay-bar" defaultOpen={wide}
            title="PAYMENTS" chip={money ? '৳' + tkn(money.total) : '…'} chipOn={Boolean(money?.total)}
            info={money ? (money.n ? `${money.n} payments` : 'no money yet') : 'loading…'}>
            <PaymentsBody money={money} />
          </PlanBar>
          {/* 🔒 Dec 18 2026 (owner OK, Admin-connections-mockup): where this business gets its messages (read only) */}
          {showWeb && (
            <PlanBar n={++n} icon={<span className="text-[20px]">🔗</span>} color="#7c3aed" testId="cust-conn-bar" defaultOpen={wide}
              title="CONNECTIONS" chip={chans ? `${channelsOn(chans)}/7` : '…'} chipOn={Boolean(chans && channelsOn(chans))}
              info={chans ? (chans.noreply ? `${chans.noreply} not answered yet` : 'WhatsApp · Facebook · Website · Email') : 'loading…'}>
              <ConnectionsBody d={chans} userId={c.id} />
            </PlanBar>
          )}
        </div>
      )}
    </div>
  );
};

export const AdminCustomers: React.FC<{ onOpenStore: (storeId: string) => void; onOpenRose: (email: string) => void; onOpenWebsitePlans: () => void; /** Dec 30 2026: opened from the admin's first page — only this part, long rows */ part?: BoardPart }> = ({ onOpenStore, onOpenRose, onOpenWebsitePlans, part }) => {
  const [q, setQ] = useState('');
  const [rows, setRows] = useState<Cust[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [open, setOpen] = useState('');
  const [busy, setBusy] = useState('');
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [admins, setAdmins] = useState<string[]>([]);
  const [stage, setStage] = useState<StageKey | 'all'>('all');
  const [tab, setTab] = useState<CustTab>(savedTab);
  // 🔒 Dec 18 2026 (owner): a Gmail opens as its own page; back (on-screen or phone) returns to the list at that Gmail, lit up
  const [last, setLast] = useState('');
  // PC: the admin page is wide enough for list + page side by side
  const boxRef = React.useRef<HTMLDivElement | null>(null);
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const el = boxRef.current?.parentElement;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(() => setWide(el.clientWidth >= 1050));
    ro.observe(el);
    setWide(el.clientWidth >= 1050);
    return () => ro.disconnect();
  }, []);
  const back = useCallback(() => { setOpen((o) => { if (o) setLast(o); return ''; }); }, []);
  useBackHandler(open !== '', back, part ? 7 : 5);
  useEffect(() => {
    if (open) { if (!wide) requestAnimationFrame(() => document.querySelector('[data-testid="customer-page"]')?.scrollIntoView({ block: 'start' })); return undefined; }
    if (!last) return undefined;
    requestAnimationFrame(() => document.getElementById(`cust-row-${last}`)?.scrollIntoView({ block: 'center' }));
    const t = window.setTimeout(() => setLast(''), 2600);
    return () => window.clearTimeout(t);
  }, [open, last, wide]);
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
    void supabase.from('premium_plans').select('name,price_bdt,months,voice_credits,text_credits,tokens').eq('is_active', true).order('sort').then(({ data }) => setPlans((data as Plan[]) || []));
  }, []);
  useEffect(() => {
    const t = window.setTimeout(() => void load(q), 400);
    return () => window.clearTimeout(t);
  }, [q, load]);

  const flip = async (c: Cust, part: 'login' | 'credits' | 'website' | 'yearly', on: boolean) => {
    if (!on && !await askYes(`Turn OFF ${part === 'login' ? 'ACCOUNT LOGIN (they are signed out)' : part === 'credits' ? 'AI CREDITS' : part === 'website' ? 'their WEBSITE' : 'ROSE BUSINESS'} for ${c.email}?`)) return;
    setBusy(c.id + part);
    const { data, error } = await supabase.rpc('admin_customer_switch', { p_user: c.id, p_part: part, p_on: on });
    setBusy('');
    if (error || (data as { ok?: boolean })?.ok === false) return setMsg(error?.message || (data as { message?: string }).message || 'Failed');
    void load(q);
  };
  // Dec 4 2026 11:41 (owner OK, personal_demo2): BUSINESS ACCESS — shop + Business bar for a Personal / Student Gmail;
  // their ROSE category stays as it is (MODE buttons change the category itself)
  const flipBiz = async (c: Cust, on: boolean) => {
    if (!on && !await askYes(`Turn OFF BUSINESS ACCESS for ${c.email}? Their ROSE stays ${(c.mode || 'personal').toUpperCase()}.`)) return;
    setBusy(c.id + 'biz');
    const { data, error } = await supabase.rpc('admin_set_business_access', { p_user: c.id, p_on: on });
    setBusy('');
    if (error || (data as { ok?: boolean })?.ok === false) return setMsg(error?.message || 'Could not change');
    void load(q);
  };
  // Dec 3 2026 11:29 PM (owner): SERVER GEMINI / GROQ for one Gmail; OFF keeps its days and credits
  const flipKey = async (c: Cust, col: 'ai_gemini' | 'ai_groq', on: boolean) => {
    if (!on && !await askYes(`Turn OFF SERVER ${col === 'ai_gemini' ? 'GEMINI (voice)' : 'GROQ'} for ${c.email}? Days and credits stay.`)) return;
    setBusy(c.id + (col === 'ai_gemini' ? 'gemini' : 'groq'));
    // Dec 3 2026 11:52 PM (owner: "চাপ দিলে কিছুই হচ্ছে না"): the switch now really reaches the card, and a save that
    // changed no row is shown as an error instead of silently doing nothing
    const { data, error } = await supabase.from('profiles').update({ [col]: on }).eq('id', c.id).select('id');
    setBusy('');
    if (error) return setMsg(error.message);
    if (!data || !data.length) return setMsg('Not saved: this Gmail could not be changed (admin login needed).');
    window.dispatchEvent(new Event(PREMIUM_CHANGED));
    if (on && !(live(c.paid_until) && (c.tokens ?? 0) > 0) && !admins.includes(c.email.toLowerCase())) setMsg('Switch is ON, but there are no tokens: still on their own free key. Give tokens below.');
    void load(q);
  };
  const giveYear = async (c: Cust) => {
    if (!await askYes(`Give ROSE BUSINESS for 1 year to ${c.email}?`)) return;
    setBusy(c.id + 'yearly');
    const { error } = await supabase.rpc('admin_app_yearly_grant', { p_email: c.email, p_months: 12, p_note: 'CUSTOMERS' });
    setBusy('');
    if (error) return setMsg(error.message);
    void load(q);
  };

  // 🔒 Dec 18 2026 (owner OK, PC-admin-customer-mockup): PC (wide admin page) = Gmail list on the left, ONLY the tapped
  // Gmail's page on the right; phone = list, tap → its own page, back → the same Gmail lit up (as before)
  const list = [...rows].filter((r) => (part ? part === 'all' || inTab(r, part) : inTab(r, tab)) && (stage === 'all' || stageOf(r).key === stage)).sort((a, b) => Number(admins.includes(b.email.toLowerCase())) - Number(admins.includes(a.email.toLowerCase())));
  const card = (c: Cust, isOpen: boolean, w: boolean) => (
    <CustomerCard
      key={c.id + (isOpen ? ':page' : '')}
      c={c}
      plans={plans}
      isAdmin={admins.includes(c.email.toLowerCase())}
      open={isOpen}
      wide={w}
      hi={w ? open === c.id : last === c.id}
      onToggle={() => (open === c.id ? back() : setOpen(c.id))}
      busy={busy}
      flip={flip}
      flipKey={flipKey}
      flipBiz={flipBiz}
      giveYear={giveYear}
      reload={() => void load(q)}
      people={Boolean(part)}
      onOpenStore={onOpenStore}
      onOpenRose={onOpenRose}
      onOpenWebsitePlans={onOpenWebsitePlans}
      onDeleted={(m) => { setMsg(m); setOpen(''); void load(q); }}
    />
  );
  const head = (
    <>
      {!part && <CustomerTabs rows={rows} value={tab} onChange={setTab} />}
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search: Gmail · name · phone · order no · support ID" data-testid="customers-search"
          className="h-12 w-full rounded-2xl border border-slate-300 bg-white pr-3 pl-9 text-[13px] text-slate-900 focus:border-blue-500 focus:outline-none" />
      </div>
      <StageFilter rows={part && part !== 'all' ? rows.filter((r) => inTab(r, part)) : rows} value={stage} onChange={setStage} />
    </>
  );
  const status = (
    <>
      {msg && <p className="rounded-lg bg-rose-50 p-2 text-[12px] text-rose-700">{msg}</p>}
      {loading && <p className="flex items-center gap-2 text-[12px] text-slate-500"><Loader2 className="h-4 w-4 animate-spin" /> Loading…</p>}
      {!loading && !rows.length && <p className="text-[12.5px] text-slate-500">No customer found.</p>}
    </>
  );
  // Personal / Student: who uses ROSE, then who only signed up
  const listEl = (w: boolean) => {
    if (part) return <div className="abp abp-list"><PeopleHead />{list.map((c) => <PeopleRow key={c.id} c={c} on={w ? open === c.id : last === c.id} onClick={() => (open === c.id ? back() : setOpen(c.id))} rose={(live(c.paid_until) && (c.tokens ?? 0) > 0) || Boolean(c.ai_gemini) || Boolean(c.ai_groq) ? 'PREMIUM' : c.yearly && live(c.yearly.ends_at) && c.yearly.status !== 'off' ? (c.yearly.status === 'trial' ? 'TRIAL' : 'BUSINESS') : 'FREE'} admin={admins.includes(c.email.toLowerCase())} />)}</div>;
    if (tab !== 'personal' && tab !== 'student') return list.map((c) => card(c, false, w));
    const used = list.filter(usedRose), not = list.filter((c) => !usedRose(c));
    return (
      <>
        <CustSection label="✓ USING ROSE" n={used.length} />
        {used.map((c) => card(c, false, w))}
        {not.length > 0 && <CustSection label="○ SIGNED UP · NOT OPENED YET" n={not.length} />}
        {not.map((c) => card(c, false, w))}
      </>
    );
  };
  const sel = rows.find((r) => r.id === open);
  // 🔒 Dec 30 2026 10:32 (owner): opened from the bars = the list over the full width; a Gmail = its own page, Back = the same list
  if (part)
    return (
      <div ref={boxRef} className="space-y-3">
        <AskHost />
        {!open && <PeopleSignIn rows={part === 'all' ? rows : rows.filter((r) => inTab(r, part))} />}
        {!open && head}
        {status}
        {open ? (sel ? <div data-testid="people-page">{wide && <button type="button" onClick={back} className="abp-back">← BACK TO THE LIST</button>}{card(sel, true, wide)}</div> : null) : listEl(false)}
      </div>
    );
  if (wide)
    return (
      <div ref={boxRef} className="grid grid-cols-[minmax(300px,360px)_minmax(0,1fr)] items-start gap-4" data-testid="customers-wide">
        <AskHost />
        <div className="sticky top-0 flex max-h-[calc(100dvh-170px)] flex-col gap-2">
          {head}
          {status}
          <div className="min-h-0 flex-1 space-y-2 overflow-y-auto pr-1">{listEl(true)}</div>
        </div>
        <div className="min-w-0">
          {sel ? card(sel, true, true) : (
            <div className="grid h-64 place-items-center rounded-3xl border-2 border-dashed border-slate-300 text-center font-['Hind_Siliguri'] text-[14px] text-slate-400">
              বাঁ পাশের তালিকা থেকে একটা Gmail-এ চাপুন — শুধু তার পাতা এখানে খুলবে
            </div>
          )}
        </div>
      </div>
    );

  return (
    <div ref={boxRef} className="space-y-3">
      <AskHost />
      {!open && head}
      {status}
      {/* 🔒 Dec 2 2026 21:28 (owner): the admin Gmails always stay at the top, so the admin can give plans to himself too */}
      {open ? (sel ? card(sel, true, false) : null) : listEl(false)}
    </div>
  );
};

/** 🔒 Dec 19 2026 (owner OK, shops_mockup): the same GIVE A WEBSITE PLAN box, used inside Admin › 2.2 Shops (AdminShopsPage.tsx) */
export const GiveWebsiteForEmail: React.FC<{ email: string; website: Cust['website'] | null; onDone: () => void }> = ({ email, website, onDone }) => (
  <GiveWebsite c={{ email, website } as unknown as Cust} onDone={onDone} />
);
