/**
 * 🔒 Dec 13 2026 19:15 (owner MD YOUSUF KHAN OK, mockup meta-real-sales-exclude-mockup · ARIN's lane):
 * ORDER SHIELD › 08 FACEBOOK EXCLUDE LIST — blocked phones + returned-parcel buyers + ROSE high-risk buyers of this shop,
 * as one list for Meta (country code, one per line). DOWNLOAD FOR META (CSV) → Ads Manager › Audiences › Customer list →
 * EXCLUDE in the ad set. Phones only go in this file (owner / manager, RPC store_exclude_list checks it on the server).
 * Same bar look as the other ORDER SHIELD bars. Own file; OrderShieldTab shows it under 07 BLOCK LIST.
 */
import React, { useEffect, useState } from 'react';
import { ChevronDown, Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';

type L = { blocked: number; returned: number; risk: number; total: number; phones?: string[] | null };

export const ExcludeListBar: React.FC<{ storeId: string; storeName: string; open: boolean; toggle: () => void }> = ({ storeId, storeName, open, toggle }) => {
  const [l, setL] = useState<L | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  useEffect(() => {
    void supabase.rpc('store_exclude_list', { p_store: storeId, p_full: false }).then(({ data }) => setL((data as L) || null), () => undefined);
  }, [storeId]);
  const download = async () => {
    setBusy(true); setMsg('');
    const { data, error } = await supabase.rpc('store_exclude_list', { p_store: storeId, p_full: true });
    setBusy(false);
    const phones = ((data as L | null)?.phones || []) as string[];
    if (error) return setMsg(error.message);
    if (!phones.length) return setMsg('No phones yet — the list fills by itself from blocks, returns and risky buyers.');
    const blob = new Blob(['phone\n' + phones.join('\n') + '\n'], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${storeName.replace(/[^\w-]+/g, '-').toLowerCase() || 'shop'}-exclude-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  };
  const box = 'flex-1 rounded-[10px] bg-[#0f1320] px-2.5 py-2 text-[10.5px] text-slate-400';
  return (
    <div className="rounded-xl border border-white/[0.08] bg-[#11151E]" data-testid="exclude-list">
      <button type="button" onClick={toggle} className="flex w-full items-center gap-2 px-3 py-2.5 text-left">
        <span className="w-6 shrink-0 text-[11px] font-extrabold text-teal-300">08</span>
        <span className="min-w-0 flex-1">
          <span className="block text-[12.5px] font-extrabold tracking-wide text-white">FACEBOOK EXCLUDE LIST</span>
          <span className="block truncate text-[10.5px] text-slate-400">Fake & return customers — hide your ads from them</span>
        </span>
        {l && <span className="shrink-0 rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-bold text-slate-200">{l.total}</span>}
        <ChevronDown className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="border-t border-white/[0.06] px-3 pb-3">
          <div className="mt-2 flex gap-2">
            <div className={box}>Blocked<b className="block text-[17px] text-white">{l?.blocked ?? 0}</b></div>
            <div className={box}>Returned parcels<b className="block text-[17px] text-white">{l?.returned ?? 0}</b></div>
            <div className={box}>ROSE RISK<b className="block text-[17px] text-white">{l?.risk ?? 0}</b></div>
          </div>
          <p className="mt-2 text-[10.5px] text-slate-400">{l?.total ?? 0} phones ready · Meta needs at least 100 to use it · the list updates by itself</p>
          <button type="button" disabled={busy} onClick={() => void download()} className="mt-2 flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-pink-600 text-[13px] font-extrabold text-white disabled:opacity-60">
            {busy && <Loader2 className="h-4 w-4 animate-spin" />} ⬇ DOWNLOAD FOR META (CSV)
          </button>
          {msg && <p className="mt-1.5 text-[11px] text-teal-200">{msg}</p>}
          <p className="mt-1.5 text-[10.5px] text-slate-400">Ads Manager › Audiences › Create › Customer list → upload → in the ad set choose EXCLUDE. Phones are only in this file, never shown on the site.</p>
        </div>
      )}
    </div>
  );
};
