import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

/**
 * Dec 13 2026 (owner MD YOUSUF KHAN OK 21:47, mockup shop_staff_full_access_premium_mockup). Own file.
 * STAFF extras, the same in the demo admin, the customers' own admin and the admin inside ROSE (one StorePanel):
 *  · OwnerLockRow — the shop's first Gmail is the OWNER, fixed: nobody (FULL ACCESS included) can change or remove it.
 *  · StaffPremiumSwitch — under a MANAGER / FULL ACCESS Gmail: SHARE ROSE PREMIUM. ON = that person's ROSE runs on the
 *    owner's ROSE Premium tokens (server: premium_consume → _premium_sharer); OFF, or no Premium on the owner = their own
 *    free key. Only the owner can switch it (rpc set_staff_premium, owner-only).
 */
export const roleLabel = (r: string) => (r === 'full' ? 'FULL ACCESS' : String(r || '').toUpperCase());

export const OwnerLockRow: React.FC<{ ownerId: string }> = ({ ownerId }) => {
  const [email, setEmail] = useState('');
  useEffect(() => {
    void supabase.auth.getUser().then(({ data }) => { if (data.user?.id === ownerId) setEmail(data.user.email || ''); });
  }, [ownerId]);
  return (
  <div className="flex items-center gap-2 rounded-lg border border-pink-500/30 bg-pink-500/5 p-2" data-testid="staff-owner-row">
    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-pink-600 text-[13px] font-bold text-white">{(email || 'O').charAt(0).toUpperCase()}</span>
    <div className="min-w-0 flex-1">
      <p className="truncate text-[12.5px] font-bold text-white">{email || 'Owner'}</p>
      <p className="text-[10.5px] font-bold tracking-wider text-pink-300">OWNER · FIXED · CAN'T BE CHANGED OR REMOVED</p>
    </div>
    <span className="text-[14px]" aria-label="locked">🔒</span>
  </div>
  );
};

const shared: Record<string, Record<string, boolean>> = {};

export const StaffPremiumSwitch: React.FC<{ storeId: string; email: string; role: string; owner: boolean }> = ({ storeId, email, role, owner }) => {
  const [on, setOn] = useState<boolean | null>(shared[storeId]?.[email] ?? null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  useEffect(() => {
    if (!owner || (role !== 'manager' && role !== 'full')) return;
    let gone = false;
    void supabase.rpc('store_staff_premium_list', { p_store: storeId }).then(({ data }) => {
      if (gone) return;
      const m: Record<string, boolean> = {};
      ((data as Array<{ email: string; premium_share: boolean }>) || []).forEach((r) => { m[r.email] = r.premium_share; });
      shared[storeId] = m;
      setOn(Boolean(m[email]));
    });
    return () => { gone = true; };
  }, [storeId, email, role, owner]);
  if (!owner || (role !== 'manager' && role !== 'full')) return null;
  const flip = async () => {
    const next = !on;
    setBusy(true); setErr('');
    const { error } = await supabase.rpc('set_staff_premium', { p_store: storeId, p_email: email, p_on: next });
    setBusy(false);
    if (error) return setErr(error.message);
    shared[storeId] = { ...(shared[storeId] || {}), [email]: next };
    setOn(next);
  };
  return (
    <div className="rounded-md border border-white/10 bg-black/20 p-2" data-testid="staff-premium">
      <button type="button" disabled={busy || on === null} onClick={() => void flip()} className="flex w-full items-center justify-between text-left">
        <span className="text-[12px] font-bold tracking-wider text-white">SHARE ROSE PREMIUM</span>
        <span className={'relative h-[22px] w-[40px] rounded-full transition-colors ' + (on ? 'bg-emerald-600' : 'bg-slate-600')}>
          <span className={'absolute top-[2px] h-[18px] w-[18px] rounded-full bg-white transition-all ' + (on ? 'right-[2px]' : 'left-[2px]')} />
        </span>
      </button>
      <p className="mt-1 text-[10.5px] text-slate-400">ON = uses your ROSE Premium · OFF = their own free key</p>
      {err && <p className="mt-1 text-[11px] text-rose-300">{err}</p>}
    </div>
  );
};
