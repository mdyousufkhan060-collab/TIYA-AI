/**
 * 🔒 Dec 28 2026 18:10 (owner): SELL OUR PRODUCTS, what the owner of a connected shop sees. Own file. The bar is there only for a shop that the
 * main admin added in FASHION NETWORK. MY PROFIT = one amount added to every product; how many he sold, what he earned, what he will get and got.
 */
import React, { useCallback, useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { FFull, Pays, Sales, pic, tk } from './fashionParts';

type Row = { id: string; name: string; price: number; stock: number; img: string; wp?: string; wm?: string; sample: boolean; taken: boolean };
type Cat = { total: number; rows: Row[]; cats: Array<{ id: string; name: string }> };

/** is this shop connected? (no bar otherwise) */
export function useFashionShop(storeId: string): boolean {
  const [on, setOn] = useState(false);
  useEffect(() => { let live = true; setOn(false); if (storeId && !storeId.startsWith('demo')) void supabase.rpc('fashion_shop', { p_store: storeId }).then(({ data }) => { if (live) setOn(Boolean(data)); }); return () => { live = false; }; }, [storeId]);
  return on;
}

export const SellOurProducts: React.FC<{ storeId: string }> = ({ storeId }) => {
  const [s, setS] = useState<FFull | null>(null), [c, setC] = useState<Cat | null>(null), [err, setErr] = useState(''), [msg, setMsg] = useState(''), [amt, setAmt] = useState(''), [q, setQ] = useState(''), [cat, setCat] = useState(''), [part, setPart] = useState<'products' | 'sales' | 'payments'>('products'), [busy, setBusy] = useState('');
  const load = useCallback(async () => { const { data, error } = await supabase.rpc('fashion_shop', { p_store: storeId }); if (error || !data) return setErr(error?.message || 'Not connected'); const f = data as FFull; setS(f); setAmt(String(Math.round(f.profit))); }, [storeId]);
  const list = useCallback(async (from = 0) => { const { data, error } = await supabase.rpc('fashion_catalog', { p_store: storeId, p_q: q, p_cat: cat || null, p_from: from }); if (error) return setErr(error.message); const d = data as Cat; setC((o) => (from && o ? { ...d, rows: [...o.rows, ...d.rows] } : d)); }, [storeId, q, cat]);
  useEffect(() => { void load(); }, [load]);
  useEffect(() => { const t = setTimeout(() => void list(0), 250); return () => clearTimeout(t); }, [list]);
  if (!s) return <div className="fn"><p className="no">{err || 'Loading…'}</p></div>;
  const run = async (key: string, f: () => PromiseLike<{ error: { message: string } | null }>, ok: string) => { setBusy(key); setErr(''); setMsg(''); const { error } = await f(); setBusy(''); if (error) return setErr(error.message); setMsg(ok); await Promise.all([load(), list(0)]); };
  const plus = Number(amt) || 0, real = (c?.rows || []).filter((r) => !r.sample).length;
  return (
    <div className="fn" data-testid="sell-our">
      <div className="ts">
        <div><small>Pieces sold</small><b>{s.pcs}</b></div><div><small>Delivered</small><b>{s.delivered}</b></div><div><small>Returned</small><b>{s.returned}</b></div><div className="g"><small>Profit earned</small><b>{tk(s.earned)}</b></div><div><small>Received</small><b>{tk(s.paid)}</b></div><div className="a"><small>{s.balance < 0 ? 'You have to pay' : 'You will get'}</small><b>{tk(Math.abs(s.balance))}</b></div>
      </div>
      {s.coming > 0 && <p className="bx" style={{ padding: '10px 14px' }}><b className="ok">{tk(s.coming)}</b> more when the parcels on the way are delivered.</p>}
      {s.can && <div className="mp"><div className="m"><h3>MY PROFIT</h3><small>added to every product</small></div><input inputMode="numeric" value={amt} onChange={(e) => setAmt(e.target.value.replace(/\D/g, '').slice(0, 4))} aria-label="My profit on every product" data-testid="so-amt" /><button type="button" className="bt p" disabled={Boolean(busy) || plus === Number(s.profit)} onClick={() => void run('p', () => supabase.rpc('fashion_profit', { p_store: storeId, p_amount: plus }), 'All prices are changed.')} data-testid="so-apply">APPLY TO ALL</button></div>}
      {(msg || err) && <p className={err ? 'er' : 'ok'} role="status" style={err ? undefined : { padding: '0 2px 10px' }}>{err || msg}</p>}
      <div className="tb">{(['products', 'sales', 'payments'] as const).map((k) => <button type="button" key={k} className={'bt' + (part === k ? ' on' : '')} onClick={() => setPart(k)}>{k === 'products' ? 'PRODUCTS' : k === 'sales' ? 'MY SALES' : 'PAYMENTS'}</button>)}</div>
      {part === 'sales' && <Sales list={s.list} title="MY SALES" />}
      {part === 'payments' && <Pays list={s.pays} />}
      {part === 'products' && <div className="bx">
        <div className="hd"><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products" aria-label="Search products" style={{ flex: '1 1 160px' }} /><select value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Category"><option value="">All categories</option>{(c?.cats || []).map((x) => <option key={x.id} value={x.id}>{x.name.split('|')[0].trim()}</option>)}</select>{s.can && <button type="button" className="bt" disabled={Boolean(busy) || (!real && !s.take_all)} onClick={() => { if (s.take_all && !window.confirm('Take all our products out of your shop?')) return; void run('all', () => supabase.rpc('fashion_take', { p_store: storeId, p_ids: [], p_on: !s.take_all, p_all: true }), s.take_all ? 'Our products are out of your shop.' : 'All products are in your shop. New ones come by themselves.'); }} data-testid="so-all">{s.take_all ? 'TAKE ALL OUT' : 'ADD ALL TO MY SHOP'}</button>}</div>
        {!c?.rows.length && <p className="no">{c ? 'Nothing found.' : 'Loading…'}</p>}
        {(c?.rows || []).map((r) => <div className="ro" key={r.id}><img className="ph" src={pic(r.img)} alt="" loading="lazy" /><div className="m"><b>{r.name}</b><small>our price {tk(r.price)} · stock {r.stock}{r.sample ? ' · SAMPLE, not for sale yet' : ''}</small></div><div className="v">{tk(Number(r.price) + Number(s.profit))}<small className="ok">+{tk(s.profit)}</small></div><button type="button" className={'sw' + (r.taken ? ' on' : '')} role="switch" aria-checked={r.taken} aria-label={`Sell ${r.name}`} disabled={!s.can || r.sample || Boolean(busy)} onClick={() => void run(r.id, () => supabase.rpc('fashion_take', { p_store: storeId, p_ids: [r.id], p_on: !r.taken, p_all: false }), r.taken ? 'Taken out of your shop.' : 'It is in your shop now.')} /></div>)}
        {c && c.rows.length < c.total && <div style={{ padding: 12, textAlign: 'center' }}><button type="button" className="bt" onClick={() => void list(c.rows.length)}>SHOW MORE</button></div>}
      </div>}
    </div>
  );
};
