import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import type { ProductQuota } from '../../hooks/useProductQuota';

/**
 * 🔒 Dec 19 2026 (owner): Admin › 2.2 Shops — each shop's product limit (default 250).
 * Shows used / limit / left; the admin types a new number and taps SET. Only admin_set_product_limit
 * (admin-only in the database) can change it; shop owners can never raise their own.
 */
export const AdminProductLimit: React.FC<{ storeId: string }> = ({ storeId }) => {
  const [q, setQ] = useState<ProductQuota | null>(null);
  const [val, setVal] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  useEffect(() => {
    void supabase.rpc('store_product_quota', { p_store: storeId }).then(({ data }) => { if (data) { setQ(data as ProductQuota); setVal(String((data as ProductQuota).limit)); } });
  }, [storeId]);
  const save = async () => {
    const n = Math.round(Number(val));
    if (!(n >= 1 && n <= 100000)) return setMsg('1 to 100000');
    setBusy(true); setMsg('');
    const { data, error } = await supabase.rpc('admin_set_product_limit', { p_store: storeId, p_limit: n });
    setBusy(false);
    if (error) return setMsg(error.message);
    setQ(data as ProductQuota); setMsg('Saved');
  };
  const pct = q ? Math.min(100, Math.round((100 * q.used) / Math.max(q.limit, 1))) : 0;
  return (
    <div className="space-y-1.5 border-t border-slate-200/60 pt-2 dark:border-white/10" data-testid="admin-product-limit">
      <div className="flex items-center gap-2 text-[11.5px]">
        <b className="text-slate-600 dark:text-slate-300">PRODUCT LIMIT</b>
        <span className="flex-1 text-slate-500">{q ? `${q.used} / ${q.limit} used · ${q.left} left` : '…'}</span>
      </div>
      <div className="h-1.5 w-full bg-slate-200 dark:bg-white/10"><div className="h-full" style={{ width: `${pct}%`, background: pct >= 90 ? '#E11D48' : pct >= 70 ? '#D97706' : '#16A34A' }} /></div>
      <div className="flex items-center gap-2">
        <input type="number" min={1} max={100000} value={val} onChange={(e) => setVal(e.target.value)} aria-label="Product limit"
          className="h-9 w-28 border border-slate-300 bg-white px-2 text-[13px] text-slate-900 dark:border-white/15 dark:bg-black/30 dark:text-white" />
        <button type="button" disabled={busy} onClick={() => void save()} className="h-9 bg-[#E11D48] px-4 text-[12px] font-bold text-white disabled:opacity-60">{busy ? '…' : 'SET LIMIT'}</button>
        {msg && <span className="text-[11px] text-slate-500">{msg}</span>}
      </div>
    </div>
  );
};
