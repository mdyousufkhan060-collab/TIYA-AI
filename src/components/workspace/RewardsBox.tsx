/**
 * 🔒 Dec 12 2026 (owner OK, rewards-mockup) — own file. LOCKED.
 * ADMIN › OFFERS & COUPONS › REWARDS: review coupon + refer a friend, one switch and one chip each, nothing to type.
 * Saved in stores.rewards = { review:{on,kind,value}, refer:{on, friend:{kind,value}, giver:{kind,value}} }.
 * The server does the rest (migration store_rewards): coupon after a review of a DELIVERED order (any stars, once per
 * order), refer code per buyer (friend's first order only, never one's own), giver coupon when the friend's order is
 * delivered, phone-bound coupons (30 days). Coupons only for reviews on the shop's own site — Google forbids rewards
 * for Google reviews.
 */
import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

type Val = { kind: 'pct' | 'tk'; value: number };
type Rewards = { review?: { on?: boolean } & Partial<Val>; refer?: { on?: boolean; friend?: Val; giver?: Val } };
const CHIPS: Val[] = [{ kind: 'pct', value: 5 }, { kind: 'pct', value: 10 }, { kind: 'tk', value: 50 }, { kind: 'tk', value: 100 }];
const label = (v: Val) => (v.kind === 'pct' ? `${v.value}%` : `${v.value} Tk`);
const same = (a?: Partial<Val>, b?: Val) => !!a && !!b && a.kind === b.kind && Number(a.value) === b.value;

const chip = (on: boolean) =>
  `rounded-full border px-3 py-1.5 text-[12px] font-bold transition ${on ? 'border-teal-500 bg-teal-600 text-white' : 'border-white/15 text-slate-300 hover:border-teal-500/60'}`;

const Switch: React.FC<{ on: boolean; onChange: (v: boolean) => void; label: string }> = ({ on, onChange, label: l }) => (
  <button type="button" role="switch" aria-checked={on} aria-label={l} onClick={() => onChange(!on)}
    className={`relative h-5 w-9 rounded-full transition ${on ? 'bg-teal-600' : 'bg-white/15'}`}>
    <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all ${on ? 'left-[18px]' : 'left-0.5'}`} />
  </button>
);

const Chips: React.FC<{ value?: Partial<Val>; onPick: (v: Val) => void }> = ({ value, onPick }) => (
  <div className="flex flex-wrap gap-1.5">
    {CHIPS.map((c) => <button key={label(c)} type="button" className={chip(same(value, c))} onClick={() => onPick(c)}>{label(c)}</button>)}
  </div>
);

export const RewardsBox: React.FC<{ storeId: string; box: string; btn: string }> = ({ storeId, box, btn }) => {
  const [r, setR] = useState<Rewards>({});
  const [rep, setRep] = useState<Record<string, number> | null>(null);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    void supabase.from('stores').select('rewards').eq('id', storeId).maybeSingle().then(({ data }) => {
      const cur = ((data as { rewards?: Rewards } | null)?.rewards || {}) as Rewards;
      setR({
        review: { on: false, kind: 'pct', value: 10, ...(cur.review || {}) },
        refer: { on: false, friend: { kind: 'tk', value: 100 }, giver: { kind: 'tk', value: 100 }, ...(cur.refer || {}) },
      });
    });
    void supabase.rpc('store_rewards_report', { p_store: storeId }).then(({ data }) => setRep((data as Record<string, number>) || null), () => undefined);
  }, [storeId]);
  const save = async () => {
    setBusy(true);
    const { error } = await supabase.from('stores').update({ rewards: r, updated_at: new Date().toISOString() }).eq('id', storeId);
    setBusy(false);
    setMsg(error ? error.message : 'Saved. Customers see it on the shop now.');
  };
  const rv = r.review || {}, rf = r.refer || {};
  return (
    <div className="space-y-2" data-testid="rewards-box">
      <div className={box + ' space-y-2'}>
        <div className="flex items-center justify-between"><p className="text-[13.5px] font-extrabold text-white">⭐ Review coupon</p><Switch label="Review coupon" on={!!rv.on} onChange={(on) => setR({ ...r, review: { ...rv, on } })} /></div>
        <Chips value={rv} onPick={(v) => setR({ ...r, review: { ...rv, ...v } })} />
        <p className="text-[11px] leading-relaxed text-slate-400">After delivery, a buyer who reviews on your shop gets a coupon for the next order — for any review, good or bad. Once per order, 30 days, only for that buyer's phone.</p>
        <p className="text-[11px] font-bold text-amber-300">⚠ Only reviews on your own shop. Giving anything for a Google review is against Google's rules.</p>
      </div>
      <div className={box + ' space-y-2'}>
        <div className="flex items-center justify-between"><p className="text-[13.5px] font-extrabold text-white">🤝 Refer a friend</p><Switch label="Refer a friend" on={!!rf.on} onChange={(on) => setR({ ...r, refer: { ...rf, on } })} /></div>
        <p className="text-[11px] text-slate-400">Friend gets on the first order</p>
        <Chips value={rf.friend} onPick={(v) => setR({ ...r, refer: { ...rf, friend: v } })} />
        <p className="text-[11px] text-slate-400">The one who shared gets (when the friend's order is delivered)</p>
        <Chips value={rf.giver} onPick={(v) => setR({ ...r, refer: { ...rf, giver: v } })} />
        <p className="text-[11px] leading-relaxed text-slate-400">Every buyer gets their own link in MY ACCOUNT › Coupons. Nobody can use their own link; Order Shield still checks fake orders.</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className={btn} disabled={busy} onClick={() => void save()}>SAVE REWARDS</button>
        {msg && <span className="text-[11.5px] text-teal-200">{msg}</span>}
      </div>
      {rep && (
        <div className={box}>
          <p className="text-[11px] font-bold tracking-wider text-teal-300">REWARD REPORT · 30 DAYS</p>
          <p className="mt-1 text-[12px] text-slate-300">Review coupons given {rep.review_given} · used {rep.review_used} · orders from refer links {rep.refer_orders} · ৳ {Number(rep.refer_sales || 0).toLocaleString('en-IN')} sales · refer gifts {rep.giver_given}</p>
        </div>
      )}
    </div>
  );
};
