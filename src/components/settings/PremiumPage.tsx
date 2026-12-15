import { MyPlans } from '../premium/MyPlans';
import { isPlayApp, PLAY_NO_BUY } from '../../lib/playApp';
import { AccountCard } from '../ui/AccountCard';
import React, { useCallback, useEffect, useState } from 'react';
import { Gift, Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { UserProfile } from '../../types/tiya';
import { SettingsBar, SettingsShell, InfoRow } from './SettingsShell';

interface PremiumPageProps {
  profile: UserProfile | null;
  isAdmin?: boolean;
  onBack: () => void;
  /** reload the profile after a gift code turns Premium on */
  onRefreshProfile?: () => void;
  /** plan chosen on the website (GET STANDARD…) — opened ready to pay */
  initialPlanId?: string | null;
}

interface PlanRow {
  id: string;
  name: string;
  price_bdt: number;
  months: number;
  voice_credits: number;
  text_credits: number;
}

export function isProfilePremium(profile: UserProfile | null): boolean {
  if (!profile) return false;
  if ((profile.plan || '').toLowerCase() !== 'premium') return false;
  if (profile.paid_until) {
    const expiry = new Date(profile.paid_until).getTime();
    if (!Number.isNaN(expiry) && expiry < Date.now()) {
      return false;
    }
  }
  return true;
}

function formatValidUntil(paidUntil: string | null | undefined, isPremium: boolean): string {
  if (!isPremium || !paidUntil) return '—';
  const date = new Date(paidUntil);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function formatRepliesLeft(profile: UserProfile | null): string {
  if (!profile) return '—';
  if (typeof profile.daily_limit === 'number') {
    const remaining = Math.max(0, profile.daily_limit - (profile.used_today ?? 0));
    return `${remaining} / ${profile.daily_limit}`;
  }
  return 'Unlimited';
}

export const PremiumPage: React.FC<PremiumPageProps> = ({ profile, isAdmin = false, onBack, onRefreshProfile, initialPlanId = null }) => {
  const [plans, setPlans] = useState<PlanRow[]>([]);
  const [payInfo, setPayInfo] = useState<{ bkash?: string; nagad?: string; rocket?: string; note?: string } | null>(null);
  const [myReqs, setMyReqs] = useState<any[]>([]);
  const [buying, setBuying] = useState<PlanRow | null>(null);
  const [method, setMethod] = useState('bKash');
  const [sender, setSender] = useState('');
  const [trx, setTrx] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);
  // Admin can open the CUSTOMER PANEL to see exactly what buyers see
  const [customerView, setCustomerView] = useState(false);
  const showCustomer = !isAdmin || customerView;

  const load = useCallback(async () => {
    const [{ data: p }, { data: info }, { data: reqs }] = await Promise.all([
      supabase.from('premium_plans').select('id,name,price_bdt,months,voice_credits,text_credits').eq('is_active', true).order('sort'),
      supabase.rpc('get_payment_info'),
      supabase.from('payment_requests').select('id,plan_name,amount_bdt,trx_id,status,admin_note,created_at').order('created_at', { ascending: false }).limit(5),
    ]);
    setPlans((p || []) as PlanRow[]);
    setPayInfo((info as any) || null);
    setMyReqs(reqs || []);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const numberFor = (m: string) => (m === 'bKash' ? payInfo?.bkash : m === 'Nagad' ? payInfo?.nagad : payInfo?.rocket) || '';
  const methods = (['bKash', 'Nagad', 'Rocket'] as const).filter((m) => numberFor(m));

  // open the plan picked on the website, once the plans are loaded
  const [autoPicked, setAutoPicked] = useState(false);
  useEffect(() => {
    if (autoPicked || !initialPlanId || isAdmin || plans.length === 0) return;
    const pl = plans.find((x) => x.id === initialPlanId);
    if (pl) {
      setBuying(pl);
      setMethod(methods[0] || 'bKash');
    }
    setAutoPicked(true);
  }, [autoPicked, initialPlanId, isAdmin, plans, methods]);

  const submit = async () => {
    if (!buying) return;
    setBusy(true);
    setMsg(null);
    const { data, error } = await supabase.rpc('submit_payment_request', {
      p_plan: buying.id,
      p_method: method,
      p_sender: sender.trim(),
      p_trx: trx.trim(),
    });
    setBusy(false);
    const ok = !error && (data as any)?.ok;
    setMsg({ text: error?.message || (data as any)?.message || '', ok: Boolean(ok) });
    if (ok) {
      setBuying(null);
      setTrx('');
      setSender('');
      void load();
    }
  };

  const redeem = async () => {
    if (!code.trim()) return;
    setBusy(true);
    setMsg(null);
    const { data, error } = await supabase.rpc('redeem_gift_code', { p_code: code.trim() });
    setBusy(false);
    const ok = !error && (data as any)?.ok;
    setMsg({ text: error?.message || (data as any)?.message || '', ok: Boolean(ok) });
    if (ok) {
      setCode('');
      onRefreshProfile?.();
    }
  };

  const inputCls =
    'h-10 w-full rounded-xl border border-white/10 bg-[#090B10] px-3 text-xs text-white placeholder:text-slate-500 focus:border-teal-500 focus:outline-none';
  const isPremium = isProfilePremium(profile);
  const planLabel = isAdmin ? 'ADMIN' : isPremium ? 'PREMIUM' : 'FREE';
  const validUntil = formatValidUntil(profile?.paid_until, isPremium);
  const repliesLeft = formatRepliesLeft(profile);
  // 🔒 Dec 4 2026 12:11 (owner OK): one balance — ROSE tokens (voice + text)
  const tokensLeft = isAdmin ? 'Unlimited' : isPremium ? Math.max(0, Number((profile as { premium_tokens?: number } | null)?.premium_tokens ?? 0)).toLocaleString('en-IN') : '—';

  const rows = [
    { id: 'plan', label: 'PLAN', value: planLabel, accent: isPremium || isAdmin },
    { id: 'valid_until', label: 'VALID UNTIL', value: validUntil, accent: false },
    { id: 'tokens_left', label: 'ROSE TOKENS LEFT', value: tokensLeft, accent: false },
    { id: 'daily', label: 'DAILY LIMIT', value: repliesLeft, accent: false },
  ];

  // Dec 5 2026 (Play rules): the Play app shows the plan, no buying (playApp.ts)
  if (isPlayApp()) return (
    <SettingsShell title="MY PLAN" onBack={onBack}>
      <div className="space-y-2 pb-3">
        {rows.map((s) => (<div key={s.id} className="flex justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-[14px] text-slate-900"><span className="font-bold">{s.label}</span><span>{s.value}</span></div>))}
        <p className="px-1 text-[13px] text-slate-500">{PLAY_NO_BUY}</p>
      </div>
    </SettingsShell>
  );
  return (
    <SettingsShell title="MY PLAN" onBack={onBack}>
      <div className="space-y-3 pb-3">
        {/* LOCKED (owner, Dec 2 2026 11:50 AM, approved demo): MY PLAN = the Gmail card + 3 plan bars (ROSE PREMIUM · YEARLY,
            WEBSITE, AI CREDITS), chosen and paid with bKash right under each bar (MyPlans.tsx). The old BUY PREMIUM list is inside AI CREDITS. */}
        <AccountCard admin={isAdmin} />
        <MyPlans isAdmin={isAdmin} profile={profile as never} onChanged={() => onRefreshProfile?.()} showBiz={isAdmin || (profile as { account_mode?: string | null } | null)?.account_mode === 'business'} />
        <p className="rounded-[4px] border border-white/[0.08] bg-[#11151E] px-3 py-2 text-[10.5px] leading-relaxed text-slate-300">
          <b className="text-amber-300">How credits work:</b> 1 typed reply = 1 text credit, 1 voice reply = 1 voice credit. If text runs out you can still talk by voice, and if voice runs out you can still type.
        </p>
        <div className="space-y-1.5">
          {rows.map((row, i) => (
            <InfoRow
              key={row.id}
              n={i + 1}
              label={row.label}
              value={row.value}
              color={['#facc15', '#94a3b8', '#f472b6', '#38bdf8', '#34d399'][i]}
              testId={`premium-row-${row.id}`}
            />
          ))}
        </div>

        {isAdmin && (
          <SettingsBar
            badge="CP"
            title="CUSTOMER PANEL"
            value={customerView ? 'OPEN' : 'VIEW'}
            tone={customerView ? 'accent' : 'default'}
            onClick={() => {
              setCustomerView((v) => !v);
              setBuying(null);
              setMsg(null);
            }}
            testId="premium-customer-panel"
          />
        )}

        {showCustomer && (
          <div className="rounded-xl border border-teal-500/25 bg-teal-500/[0.06] px-3 py-2 text-[10.5px] leading-relaxed text-teal-200">
            <b>AUTO:</b> Pay, then send your TrxID. Premium turns on by itself as soon as it is approved, and you get a notification.
            {isAdmin && <span className="block text-amber-300">Preview only: you are Admin, buttons are off.</span>}
          </div>
        )}

        {msg && (
          <p className={`rounded-xl border px-3 py-2 text-[11px] ${msg.ok ? 'border-teal-500/30 text-teal-300' : 'border-rose-500/30 text-rose-300'}`}>
            {msg.text}
          </p>
        )}

        {false && showCustomer && plans.length > 0 && (
          <>
            <p className="px-1 pt-1 text-[10px] font-semibold tracking-wider text-slate-400">BUY PREMIUM</p>
            <div className="space-y-1.5">
              {plans.map((pl, i) => (
                <SettingsBar
                  key={pl.id}
                  badge={String(i + 1).padStart(2, '0')}
                  title={`${pl.name} · ${pl.text_credits ? `T${pl.text_credits}` : ''}${pl.text_credits && pl.voice_credits ? ' · ' : ''}${pl.voice_credits ? `V${pl.voice_credits}` : ''}`}
                  value={`৳${pl.price_bdt}`}
                  tone={buying?.id === pl.id ? 'accent' : 'default'}
                  onClick={() => {
                    setBuying(buying?.id === pl.id ? null : pl);
                    setMethod(methods[0] || 'bKash');
                    setMsg(null);
                  }}
                />
              ))}
            </div>
          </>
        )}

        {false && buying && (
          <div className="space-y-2 rounded-2xl border border-teal-500/40 bg-[#0B1A1C] p-3.5">
            <p className="text-[11px] text-slate-300">
              {buying.text_credits} text credits (typing) + {buying.voice_credits} voice credits, valid {buying.months} month
            </p>
            {methods.length === 0 ? (
              <p className="text-[11px] text-amber-300">Payment numbers are not set yet. Please try later.</p>
            ) : (
              <>
                <div className="grid grid-cols-3 gap-1">
                  {methods.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setMethod(m)}
                      className={`h-10 rounded-xl border text-[11px] font-semibold ${
                        method === m ? 'border-teal-500 bg-teal-500/15 text-teal-300' : 'border-white/[0.08] bg-[#11151E] text-slate-300'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
                <p className="text-[11px] text-slate-200">
                  Send Money <b className="text-teal-300">৳{buying.price_bdt}</b> to {method}{' '}
                  <b className="font-mono-code text-teal-300">{numberFor(method)}</b>
                </p>
                {payInfo?.note && <p className="text-[10.5px] text-slate-400">{payInfo.note}</p>}
                <input className={inputCls} inputMode="tel" value={sender} onChange={(e) => setSender(e.target.value)} placeholder="Your number (sent from)" />
                <input className={`${inputCls} font-mono-code uppercase`} value={trx} onChange={(e) => setTrx(e.target.value)} placeholder="Transaction ID (TrxID)" />
                <button
                  type="button"
                  disabled={busy || !trx.trim() || isAdmin}
                  onClick={submit}
                  className="flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-teal-600 text-[11px] font-semibold text-white disabled:opacity-50"
                >
                  {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />} SUBMIT PAYMENT
                </button>
              </>
            )}
          </div>
        )}

        {showCustomer && (
          <>
            <p className="px-1 pt-1 text-[10px] font-semibold tracking-wider text-slate-400">GIFT CODE</p>
            <div className="flex gap-2">
              <input className={`${inputCls} font-mono-code uppercase`} value={code} onChange={(e) => setCode(e.target.value)} placeholder="ROSE-XXXXXX" />
              <button
                type="button"
                disabled={busy || !code.trim() || isAdmin}
                onClick={redeem}
                className="flex h-10 shrink-0 items-center gap-1 rounded-xl bg-teal-600 px-3 text-[11px] font-semibold text-white disabled:opacity-50"
              >
                <Gift className="h-3.5 w-3.5" /> REDEEM
              </button>
            </div>
          </>
        )}

        {showCustomer && myReqs.length > 0 && (
          <>
            <p className="px-1 pt-1 text-[10px] font-semibold tracking-wider text-slate-400">MY PAYMENTS</p>
            <div className="space-y-1.5">
              {myReqs.map((r, i) => (
                <InfoRow
                  key={r.id}
                  n={i + 1}
                  label={`${r.plan_name} · ৳${r.amount_bdt}`}
                  value={r.status}
                  color={r.status === 'approved' ? '#2dd4bf' : r.status === 'rejected' ? '#fb7185' : '#fbbf24'}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </SettingsShell>
  );
};
