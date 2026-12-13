// 🔒 Dec 13 2026 15:09 (owner OK, courier-mockup): ARIN · WHICH COURIER (ROSE premium). Orders › DELIVERY & COURIER ›
// COURIERS, under the courier tabs. "Ask me every time" = ARIN asks the owner which courier after the customer confirms
// on WhatsApp (he can split: these orders Pathao, the rest Steadfast). "Always send to <default>" = ARIN books them with
// the DEFAULT courier without asking (supabase/functions/courier-arin). Saved in stores.courier_mode.
import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

const NAMES: Record<string, string> = { steadfast: 'Steadfast', pathao: 'Pathao', redx: 'RedX', paperfly: 'Paperfly', ecourier: 'eCourier' };

export const CourierModeBox: React.FC<{ storeId: string }> = ({ storeId }) => {
  const [mode, setMode] = useState<'ask' | 'always'>('ask');
  const [def, setDef] = useState('');
  const [prem, setPrem] = useState<boolean | null>(null);
  const [msg, setMsg] = useState('');
  useEffect(() => {
    void supabase.from('stores').select('courier_mode').eq('id', storeId).maybeSingle().then(({ data }) => setMode(((data as { courier_mode?: string } | null)?.courier_mode as 'ask' | 'always') || 'ask'));
    void supabase.rpc('courier_status', { p_store: storeId }).then(({ data }) => {
      const rows = (data as Array<{ courier: string; is_default: boolean }>) || [];
      setDef((rows.find((r) => r.is_default) || rows[0])?.courier || '');
    });
    void supabase.rpc('store_owner_premium', { p_store: storeId }).then(({ data }) => setPrem(data === true));
  }, [storeId]);
  const save = async (m: 'ask' | 'always') => {
    if (m === 'always' && !def) return setMsg('Connect a courier above first.');
    const { error } = await supabase.rpc('set_courier_mode', { p_store: storeId, p_mode: m });
    if (error) return setMsg(error.message);
    setMode(m);
    setMsg('✓ Saved');
  };
  const dot = (on: boolean) => `mt-0.5 h-3.5 w-3.5 shrink-0 rounded-full border-2 ${on ? 'border-pink-400 bg-[radial-gradient(#f472b6_40%,transparent_45%)]' : 'border-slate-400'}`;
  return (
    <div className="space-y-1.5 border-[1.5px] border-pink-400/80 bg-pink-500/5 p-2.5" data-testid="courier-arin-mode">
      <p className="text-[11px] font-extrabold tracking-wider text-pink-300">🚚 ARIN · WHICH COURIER <span className="text-pink-300/70">(PREMIUM)</span></p>
      <button type="button" onClick={() => void save('ask')} className="flex w-full items-start gap-2 text-left">
        <span className={dot(mode === 'ask')} />
        <span className="text-[12.5px] leading-snug text-white"><b>Ask me every time</b><span className="block text-slate-400">ARIN জিজ্ঞেস করবে কোন কুরিয়ারে দেবে (ভাগ করেও বলতে পারবেন)</span></span>
      </button>
      <button type="button" onClick={() => void save('always')} className="flex w-full items-start gap-2 text-left">
        <span className={dot(mode === 'always')} />
        <span className="text-[12.5px] leading-snug text-white"><b>Always send to {NAMES[def] || 'the default courier'}</b>{def ? ' (default)' : ''}<span className="block text-slate-400">ARIN আর জিজ্ঞেস করবে না, WhatsApp-এ নিশ্চিত হলেই সরাসরি পাঠাবে</span></span>
      </button>
      {prem === false && <p className="text-[11px] text-amber-300">ROSE premium ছাড়া ARIN নিজে কাজ করে না — তখন Orders › 🚚 COURIER ▾ থেকে নিজে পাঠান।</p>}
      {msg && <p className="text-[11px] text-teal-300">{msg}</p>}
    </div>
  );
};
