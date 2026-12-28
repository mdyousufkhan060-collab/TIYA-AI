/** 🔒 Dec 29 2026 00:17 (owner): the RESELLER bar comes by itself only for a shop that sells MY ROSE FASHION's products; a shop that took only its own website never sees it.
 *  A connected shop without our products yet gets one small card on its Products page; "Add All Products" = the products come and the RESELLER bar appears. Own file. */
import React, { useCallback, useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import './fashion-net.css';

const EV = 'rose-reseller';
export const resellerChanged = () => window.dispatchEvent(new Event(EV));
type S = { linked: boolean; on: boolean };
/** linked = we added this shop; on = our products are in it (or it already sold some, so its money page stays) */
export function useReseller(storeId: string): S {
  const [s, setS] = useState<S>({ linked: false, on: false });
  const load = useCallback(async (live: () => boolean) => {
    const { data } = await supabase.rpc('fashion_shop', { p_store: storeId }); if (!live()) return;
    const f = data as { products?: number; take_all?: boolean; all?: number } | null;
    setS({ linked: Boolean(f), on: Boolean(f && ((f.products || 0) > 0 || f.take_all || (f.all || 0) > 0)) });
  }, [storeId]);
  useEffect(() => {
    let on = true; setS({ linked: false, on: false }); if (!storeId || storeId.startsWith('demo')) return;
    const go = () => void load(() => on); go(); window.addEventListener(EV, go); return () => { on = false; window.removeEventListener(EV, go); };
  }, [storeId, load]);
  return s;
}
export const giveAll = (storeId: string) => supabase.rpc('fashion_take', { p_store: storeId, p_ids: [], p_on: true, p_all: true });

export const ResellerStart: React.FC<{ storeId: string; onDone: () => void }> = ({ storeId, onDone }) => {
  const [busy, setBusy] = useState(false), [err, setErr] = useState('');
  const go = async () => { setBusy(true); setErr(''); const { error } = await giveAll(storeId); setBusy(false); if (error) return setErr(error.message); resellerChanged(); onDone(); };
  return (
    <div className="mx fnx" style={{ minHeight: 0, marginBottom: 12 }} data-testid="reseller-start"><section className="c due"><div className="m"><b style={{ fontSize: 18 }}>Sell MY ROSE FASHION products</b><small>আমাদের সব পণ্য এক চাপে আপনার দোকানে। কুরিয়ার আমরা করবো, লাভ আপনার।</small>{err && <small className="er" role="alert">{err}</small>}</div>
      <button type="button" className="bt xl" disabled={busy} onClick={() => void go()} data-testid="reseller-go">{busy ? 'Adding…' : 'Add All Products'}</button></section></div>
  );
};
