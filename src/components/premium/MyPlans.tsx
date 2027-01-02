/**
 * MY PLAN — LOCKED (owner MD YOUSUF KHAN, Dec 2 2026 11:50 AM, approved demo). Own file.
 * The customer's own 3 plans, the same look as admin › CUSTOMERS: ROSE PREMIUM · YEARLY · WEBSITE · AI CREDITS.
 * Each bar shows its state by itself (FREE PLAN / 3 MONTHS · 20 DAYS LEFT / FREE KEY / PREMIUM); tap → choose and pay
 * right under it, with the change shown before paying (old → NEW). bKash only for now (owner, Dec 2): Send Money + TrxID,
 * the plan turns on by itself once the payment is matched (the admin's auto-payment SMS) or approved.
 * When the bKash merchant account is ready, PAY WITH bKash opens bKash checkout (edge function bkash-pay) — see docs/PENDING.md.
 */
import { usePlanColors } from './PlanLook';
import { LifetimeBreakdown } from './LifetimeBreakdown';
import { HostingRenew } from './HostingRenew';
import { useRefDiscount, withRef } from '../workspace/ShopReferral';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, Crown, Globe, Sparkles } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { onOfferEnd, planTotals } from '../../utils/yearOffer'; // 🔒 Dec 27 2026: 1-YEAR OFFER
import { YearOfferLine } from '../site/YearOfferCard';
import { YearlyPremiumCard } from './YearlyPremiumCard';
import { STORE_PLANS, STORE_TOTALS, type StorePlanId } from '../../utils/storePlans';

type Access = { plan: string; months: number; ends_at: string; amount?: number | null } | null;
type Pack = { id: string; name: string; price_bdt: number; months: number; voice_credits: number; text_credits: number; tokens?: number | null };
// 🔒 Dec 4 2026 12:11 (owner OK): one balance — ROSE tokens (voice 80 a minute, text 3 a reply)
const packTokens = (p: Pack) => Number(p.tokens ?? (p.voice_credits * 80 + p.text_credits * 3)) || 0;
const tk2 = (n: number) => Math.round(n).toLocaleString('en-IN');

const day = (d?: string | null) => (d ? new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—');
const live = (d?: string | null) => Boolean(d && new Date(d).getTime() > Date.now());
const daysLeft = (d?: string | null) => (d ? Math.max(0, Math.ceil((new Date(d).getTime() - Date.now()) / 86400000)) : 0);
const isLife = (d?: string | null) => Boolean(d && new Date(d).getFullYear() >= 2099);

// 🔒 Dec 19 2026 (owner OK, myplan_mockup.png): plain look — square, plain icon, colour only on the status tag
const Bar: React.FC<{ icon: React.ReactNode; color: string; title: string; info: string; chip: string; chipOn?: boolean; children: React.ReactNode; testId: string }> = ({ icon, title, info, chip, chipOn, children, testId }) => {
  const [o, setO] = useState(false);
  const C = usePlanColors();
  const tagCol = chipOn ? '#16A34A' : /ENDED/.test(chip) ? '#E11D48' : C.mute;
  const nice = title.charAt(0) + title.slice(1).toLowerCase().replace(/rose/g, 'ROSE').replace('· yearly', '· Yearly');
  return (
    <div>
      <button type="button" onClick={() => setO(!o)} data-testid={testId} className="flex min-h-[60px] w-full items-center gap-3 border px-3.5 py-2 text-left" style={{ background: C.card, borderColor: o ? C.ink : C.line }}>
        <span className="shrink-0 [&>svg]:h-[18px] [&>svg]:w-[18px]" style={{ color: C.ink }}>{icon}</span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-2">
            <span className="text-[14px] font-semibold" style={{ color: C.ink }}>{nice}</span>
            <span className="border px-1.5 py-[1px] text-[9.5px] font-bold tracking-wide" style={{ borderColor: tagCol, color: tagCol }}>{chip}</span>
          </span>
          <span className="block truncate text-[11.5px]" style={{ color: C.mute }}>{info}</span>
        </span>
        {o ? <ChevronDown className="h-4 w-4 shrink-0" style={{ color: C.mute }} /> : <ChevronRight className="h-4 w-4 shrink-0" style={{ color: C.mute }} />}
      </button>
      {o && <div className="space-y-2 border border-t-0 p-3 text-[12px] text-slate-700 dark:text-slate-200" style={{ background: C.card, borderColor: C.line }}>{children}</div>}
    </div>
  );
};

const Line: React.FC<{ k: string; v: React.ReactNode; to?: React.ReactNode }> = ({ k, v, to }) => (
  <div className="flex items-center gap-2 border-b border-slate-200 pb-1.5 last:border-0">
    <span className="w-24 shrink-0 text-[11px] font-bold tracking-wide text-slate-500">{k}</span>
    <span className="min-w-0 flex-1 font-semibold text-slate-900">
      {to != null ? <><span className="text-slate-400 line-through">{v}</span> <span className="text-slate-400">→</span> <b className="rounded bg-emerald-100 px-1.5 py-0.5 text-emerald-700">{to}</b></> : v}
    </span>
  </div>
);

/** bKash pay box: Send Money to the number, then the TrxID (bKash only for now) */
export const PayBkash: React.FC<{ amount: number; number: string; busy: boolean; onSend: (sender: string, trx: string) => void; msg: string }> = ({ amount, number, busy, onSend, msg }) => {
  const [sender, setSender] = useState('');
  const [trx, setTrx] = useState('');
  const inp = 'h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-[13px] text-slate-900';
  if (!number) return <p className="text-[11.5px] font-bold text-amber-700">bKash number is not set yet. Please try a little later.</p>;
  return (
    <div className="space-y-2 rounded-xl border-2 border-[#E2136E]/40 bg-white p-3">
      <p className="text-[12px] text-slate-800">
        <b className="text-[#E2136E]">bKash</b> → Send Money <b>{amount.toLocaleString('en-US')} Tk</b> to <b className="select-all font-mono text-[#E2136E]">{number}</b>, then write your number and the TrxID.
      </p>
      <input className={inp} value={sender} onChange={(e) => setSender(e.target.value.replace(/\D/g, '').slice(0, 11))} placeholder="Your bKash number 01XXXXXXXXX" inputMode="numeric" />
      <input className={inp + ' font-mono uppercase'} value={trx} onChange={(e) => setTrx(e.target.value.trim())} placeholder="Transaction ID (TrxID)" />
      <button type="button" disabled={busy || !trx} onClick={() => onSend(sender, trx)} className="h-11 w-full rounded-xl bg-[#E2136E] text-[12.5px] font-extrabold text-white disabled:opacity-50" data-testid="myplan-pay">
        {busy ? '…' : `PAY ${amount.toLocaleString('en-US')} Tk WITH bKash`}
      </button>
      {msg && <p className="text-[12px] font-semibold text-slate-800">{msg}</p>}
      <p className="text-[10.5px] text-slate-500">The plan turns on by itself as soon as the payment is matched.</p>
    </div>
  );
};

const WEB_MONTHS = [3, 6, 9, 12, 1]; // 🔒 Jan 2 2027: 3 months first

/** Dec 2 2026 12:34 (owner): the WEBSITE plan chooser — the same in ROSE › MY PLAN and in every shop admin (22 HELP · PLANS ›
 *  PLAN & PAYMENT, Go Pro): plan, months with their discount, old → NEW preview, bKash pay. */
export const WebsitePlanBox: React.FC<{ web: Access; bkash: string; totals: Record<string, number>; lifePrice: number; onPaid?: () => void; showGmail?: boolean }> = ({ web, bkash, totals, lifePrice, onPaid, showGmail = false }) => {
  const [email, setEmail] = useState('');
  useEffect(() => { if (showGmail) void supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email || '')); }, [showGmail]);
  // ---------- WEBSITE ----------
  const [wPlan, setWPlan] = useState<StorePlanId>('starter');
  const [wMonths, setWMonths] = useState(3);
  const [wLife, setWLife] = useState(false);
  const [wBusy, setWBusy] = useState(false);
  const [wMsg, setWMsg] = useState('');
  useEffect(() => { if (web && (web.plan === 'business' || web.plan === 'starter')) setWPlan(web.plan as StorePlanId); }, [web]);
  const wFull = wLife ? lifePrice : totals[`${wPlan}:${wMonths}`] ?? STORE_PLANS[wPlan].monthly * wMonths;
  const refPct = useRefDiscount(); // 🔒 Dec 13 2026: REFER & EARN discount
  const refOn = !wLife && wMonths === 12 ? refPct : 0; // only the 12-month plan gets the friend discount
  const wPrice = withRef(wFull, refOn);
  const wKeep = !wLife && Boolean(web && live(web.ends_at) && web.plan === wPlan && !isLife(web.ends_at));
  const wEnds = useMemo(() => {
    if (wLife) return 'Never (lifetime)';
    const e = new Date(wKeep ? web!.ends_at : Date.now());
    e.setMonth(e.getMonth() + wMonths);
    return `${day(e.toISOString())} · ${daysLeft(e.toISOString())} days`;
  }, [wLife, wKeep, wMonths, web]);
  const payWeb = async (sender: string, trx: string) => {
    setWBusy(true);
    setWMsg('');
    const { data, error } = await supabase.rpc('submit_store_payment', { p_plan: wLife ? 'lifetime' : wPlan, p_months: wLife ? 0 : wMonths, p_method: 'bKash', p_sender: sender, p_trx: trx });
    setWBusy(false);
    const r = data as { ok?: boolean; message?: string } | null;
    setWMsg(error ? error.message : r?.message || '');
    if (r?.ok) onPaid?.();
  };

  const chip = (on: boolean) => `h-9 rounded-xl px-3 text-[11.5px] font-extrabold ${on ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900' : 'border border-slate-300 bg-white text-slate-700 dark:border-white/15 dark:bg-transparent dark:text-slate-200'}`;
  const offOf = (m: number) => {
    const one = totals[`${wPlan}:1`] ?? STORE_PLANS[wPlan].monthly;
    const t = totals[`${wPlan}:${m}`] ?? one * m;
    return one * m > 0 ? Math.max(0, Math.round((1 - t / (one * m)) * 100)) : 0;
  };
  // 🔒 Dec 14 2026 (owner OK): a LIFETIME website pays only the yearly domain & hosting (HostingRenew.tsx)
  if (isLife(web?.ends_at)) return (web as Access & { hosting_until?: string | null })?.hosting_until ? <HostingRenew hostingUntil={(web as Access & { hosting_until?: string | null }).hosting_until as string} onPaid={onPaid} /> : <p className="font-semibold text-emerald-700">Lifetime website — nothing to pay.</p>;
  return (
    <div className="space-y-2 text-[12px] text-slate-700">
      {showGmail && email && <p className="rounded-lg bg-white px-3 py-2 text-[12px] text-slate-700">Gmail: <b className="text-slate-900">{email}</b> · the plan is added to this Gmail's shop.</p>}
      <div className="flex gap-2">
        <button type="button" className={chip(wPlan === 'starter' && !wLife) + ' flex-1'} onClick={() => { setWPlan('starter'); setWLife(false); }}>1 SHOP</button>
        <button type="button" className={chip(wPlan === 'business' && !wLife) + ' flex-1'} onClick={() => { setWPlan('business'); setWLife(false); }}>3 SHOPS</button>
      </div>
      {!wLife && <YearOfferLine plan={wPlan === 'business' ? 'business' : 'starter'} />}
      <div className="grid grid-cols-3 gap-1.5">
        {WEB_MONTHS.map((m) => (
          <button key={m} type="button" className={chip(!wLife && wMonths === m) + ' h-auto px-0 py-1.5'} onClick={() => { setWMonths(m); setWLife(false); }}>
            <span className="block">{m} MONTH{m > 1 ? 'S' : ''}</span>
            <span className="block text-[10px] font-bold opacity-80">{Math.round((totals[`${wPlan}:${m}`] ?? STORE_PLANS[wPlan].monthly * m) / m).toLocaleString('en-US')} Tk/mo</span>
            {offOf(m) > 0 && <span className="block text-[10px] font-bold opacity-80">save {((totals[`${wPlan}:1`] ?? STORE_PLANS[wPlan].monthly) * m - (totals[`${wPlan}:${m}`] ?? 0)).toLocaleString('en-US')} Tk</span>}
          </button>
        ))}
        {lifePrice > 0 && <button type="button" className={chip(wLife) + ' h-auto px-0 py-1.5'} onClick={() => setWLife(true)}><span className="block">LIFETIME</span><span className="block text-[10px] font-bold opacity-80">{lifePrice.toLocaleString('en-US')} Tk once</span></button>}
      </div>
      <Line k="PLAN" v={web ? `${(STORE_PLANS[web.plan as StorePlanId]?.label || web.plan).toUpperCase()}` : 'none'} to={wLife ? 'LIFETIME WEBSITE' : `${STORE_PLANS[wPlan].label} · ${wMonths} M`} />
      <Line k="ENDS" v={web ? day(web.ends_at) : '—'} to={wEnds} />
      <Line k="TOTAL TO PAY" v="—" to={`${wPrice.toLocaleString('en-US')} Tk${!wLife && offOf(wMonths) ? ` (-${offOf(wMonths)}%)` : ''}`} />
      {refOn > 0 && <Line k="FRIEND DISCOUNT" v="—" to={`-${refOn}% (was ${wFull.toLocaleString('en-US')} Tk)`} />}
      {refPct > 0 && !refOn && <p className="text-[11.5px] font-bold text-emerald-700">Choose 12 months to get your {refPct}% friend discount.</p>}
      {wLife && <LifetimeBreakdown lifePrice={lifePrice} />}{/* 🔒 Dec 14 2026 (owner OK) */}
      <PayBkash amount={wPrice} number={bkash} busy={wBusy} onSend={(sx, t) => void payWeb(sx, t)} msg={wMsg} />
    </div>
  );
};


export const MyPlans: React.FC<{ email?: string | null; isAdmin?: boolean; profile: { paid_until?: string | null; premium_voice_left?: number | null; premium_text_left?: number | null; premium_tokens?: number | null } | null; onChanged?: () => void; showBiz?: boolean }> = ({ isAdmin = false, profile, onChanged, showBiz = true }) => {
  const [web, setWeb] = useState<Access>(null);
  const [year, setYear] = useState<{ active?: boolean; status?: string; ends_at?: string; days_left?: number } | null>(null);
  const [bkash, setBkash] = useState('');
  const [packs, setPacks] = useState<Pack[]>([]);
  const [totals, setTotals] = useState<Record<string, number>>(STORE_TOTALS);
  const [lifePrice, setLifePrice] = useState(0);
  const load = useCallback(async () => {
    const [w, y, p, k, t, l] = await Promise.all([
      supabase.rpc('my_website_access'),
      supabase.rpc('app_yearly_info'),
      supabase.rpc('get_payment_info'),
      supabase.from('premium_plans').select('id,name,price_bdt,months,voice_credits,text_credits,tokens').eq('is_active', true).order('sort'),
      planTotals(), // 🔒 Dec 27 2026: 1-YEAR OFFER
      supabase.from('store_plan_prices').select('plan,monthly').eq('plan', 'lifetime').maybeSingle(),
    ]);
    const wa = (Array.isArray(w.data) ? w.data[0] : w.data) as Access;
    setWeb(wa && wa.ends_at ? wa : null);
    setYear((y.data as typeof year) || null);
    setBkash(String((p.data as { bkash?: string } | null)?.bkash || ''));
    setPacks((k.data as Pack[]) || []);
    const r = (t.data as Array<{ plan: string; months: number; price: number }>) || [];
    if (r.length) setTotals((x) => ({ ...x, ...Object.fromEntries(r.map((z) => [`${z.plan}:${z.months}`, Number(z.price)])) }));
    setLifePrice(Number((l.data as { monthly?: number } | null)?.monthly) || 0);
  }, []);
  useEffect(() => { void load(); return onOfferEnd(() => void load()); }, [load]);

  // ---------- AI CREDITS ----------
  const [pick, setPick] = useState<Pack | null>(null);
  const [cBusy, setCBusy] = useState(false);
  const [cMsg, setCMsg] = useState('');
  const myTokens = Number(profile?.premium_tokens ?? 0);
  const aiOn = live(profile?.paid_until) || myTokens > 0;
  const payCredits = async (sender: string, trx: string) => {
    if (!pick) return;
    setCBusy(true);
    setCMsg('');
    const { data, error } = await supabase.rpc('submit_payment_request', { p_plan: pick.id, p_method: 'bKash', p_sender: sender, p_trx: trx });
    setCBusy(false);
    const r = data as { ok?: boolean; message?: string } | null;
    setCMsg(error ? error.message : r?.message || '');
    if (r?.ok) { void load(); onChanged?.(); }
  };
  const chip = (on: boolean) => `h-9 rounded-xl px-3 text-[11.5px] font-extrabold ${on ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900' : 'border border-slate-300 bg-white text-slate-700 dark:border-white/15 dark:bg-transparent dark:text-slate-200'}`;

  return (
    <div className="space-y-0 [&>*+*]:-mt-px" data-testid="my-plans">
      {/* 🔒 Dec 15 2026 (owner OK, mockup rose_my_plan_by_mode_mockup): Personal / Student see only ROSE TOKENS (+ WEBSITE
          if they already own one, to renew); Business and admin see all three */}
      {/* 1 · ROSE PREMIUM · YEARLY */}
      {showBiz && <Bar icon={<Crown className="h-6 w-6" />} color="#db2777" testId="myplan-rose" title="ROSE PREMIUM · YEARLY"
        chip={isAdmin ? 'ADMIN' : year?.active ? `${year.status === 'gift' ? 'FREE GIFT' : year.status === 'trial' ? 'FREE TRIAL' : 'PREMIUM'} · ${year.days_left ?? daysLeft(year.ends_at)} DAYS LEFT` : 'FREE PLAN'}
        chipOn={isAdmin || Boolean(year?.active)}
        info={year?.active ? `ends ${day(year.ends_at)}` : 'business features in ROSE'}>
        <YearlyPremiumCard />
      </Bar>}

      {/* 2 · WEBSITE */}
      {(showBiz || web) && <Bar icon={<Globe className="h-6 w-6" />} color="#2563eb" testId="myplan-website" title="WEBSITE"
        chip={!web ? 'NO WEBSITE' : isLife(web.ends_at) ? 'LIFETIME' : !live(web.ends_at) ? 'ENDED' : /trial/i.test(web.plan) ? `FREE TRIAL · ${daysLeft(web.ends_at)} DAYS LEFT` : `${web.months} MONTHS · ${daysLeft(web.ends_at)} DAYS LEFT`}
        chipOn={Boolean(web && live(web.ends_at))}
        info={web ? `${(STORE_PLANS[web.plan as StorePlanId]?.label || web.plan).toUpperCase()} · ends ${isLife(web.ends_at) ? 'never' : day(web.ends_at)}` : 'your own online shop with ROSE'}>
        <WebsitePlanBox web={web} bkash={bkash} totals={totals} lifePrice={lifePrice} onPaid={() => { void load(); onChanged?.(); }} />
      </Bar>}

      {/* 3 · ROSE TOKENS (Dec 4 2026 12:11, owner OK) */}
      <Bar icon={<Sparkles className="h-6 w-6" />} color="#7c3aed" testId="myplan-credits" title="ROSE TOKENS"
        chip={isAdmin ? 'ADMIN' : aiOn ? `PREMIUM${live(profile?.paid_until) ? ` · ${daysLeft(profile?.paid_until)} DAYS LEFT` : ''}` : 'FREE KEY'}
        chipOn={isAdmin || aiOn}
        info={aiOn ? `${tk2(myTokens)} tokens left · voice + typing` : 'uses your own free Gemini / Groq key'}>
        <div className="flex flex-wrap gap-1.5">
          {packs.map((p) => (
            <button key={p.id} type="button" onClick={() => setPick(pick?.id === p.id ? null : p)} className={chip(pick?.id === p.id)}>
              {p.name} · {tk2(packTokens(p))} tokens · {p.price_bdt} Tk
            </button>
          ))}
        </div>
        {pick && (
          <>
            <Line k="TOKENS" v={tk2(myTokens)} to={tk2(myTokens + packTokens(pick))} />
            <Line k="VALID" v={live(profile?.paid_until) ? day(profile?.paid_until) : '—'} to={`${pick.months} month${pick.months > 1 ? 's' : ''}`} />
            <PayBkash amount={pick.price_bdt} number={bkash} busy={cBusy} onSend={(s, t) => void payCredits(s, t)} msg={cMsg} />
          </>
        )}
      </Bar>
    </div>
  );
};

/** the shop admin's plan page (22 HELP · PLANS › PLAN & PAYMENT, Go Pro): the same WEBSITE chooser as ROSE › MY PLAN */
export const ShopPlanPage: React.FC<{ onPaid?: () => void }> = ({ onPaid }) => {
  const [web, setWeb] = useState<Access>(null);
  const [bkash, setBkash] = useState('');
  const [totals, setTotals] = useState<Record<string, number>>(STORE_TOTALS);
  const [lifePrice, setLifePrice] = useState(0);
  const load = useCallback(async () => {
    const [w, p, t, l] = await Promise.all([
      supabase.rpc('my_website_access'),
      supabase.rpc('get_payment_info'),
      planTotals(), // 🔒 Dec 27 2026: 1-YEAR OFFER
      supabase.from('store_plan_prices').select('plan,monthly').eq('plan', 'lifetime').maybeSingle(),
    ]);
    const wa = (Array.isArray(w.data) ? w.data[0] : w.data) as Access;
    setWeb(wa && wa.ends_at ? wa : null);
    setBkash(String((p.data as { bkash?: string } | null)?.bkash || ''));
    const r = (t.data as Array<{ plan: string; months: number; price: number }>) || [];
    if (r.length) setTotals((x) => ({ ...x, ...Object.fromEntries(r.map((z) => [`${z.plan}:${z.months}`, Number(z.price)])) }));
    setLifePrice(Number((l.data as { monthly?: number } | null)?.monthly) || 0);
  }, []);
  useEffect(() => { void load(); return onOfferEnd(() => void load()); }, [load]);
  return (
    <div className="space-y-2 rounded-2xl border-2 border-blue-600 bg-slate-50 p-3" data-testid="shop-plan-page">
      <div className="flex items-center gap-3">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-blue-600 text-white"><Globe className="h-6 w-6" /></span>
        <span className="min-w-0 flex-1">
          <span className="block text-[14px] font-extrabold tracking-wide text-slate-900">WEBSITE PLAN</span>
          <span className="block text-[11.5px] text-slate-500">{web ? (isLife(web.ends_at) ? 'LIFETIME' : `${web.plan.toUpperCase()} · ends ${day(web.ends_at)} · ${daysLeft(web.ends_at)} days left`) : 'no plan yet'}</span>
        </span>
      </div>
      <WebsitePlanBox web={web} bkash={bkash} totals={totals} lifePrice={lifePrice} showGmail onPaid={() => { void load(); onPaid?.(); }} />
    </div>
  );
};
