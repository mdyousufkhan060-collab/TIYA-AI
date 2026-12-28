/**
 * 🔒 Dec 28 2026 18:10 (owner): SELL OUR PRODUCTS, what the owner of a connected shop sees. Own file. The bar is there only for a shop that the
 * main admin added in FASHION NETWORK. MY PROFIT = one amount added to every product; how many he sold, what he earned, what he will get and got.
 */
import React, { useCallback, useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { HandCoins, PackageCheck, ShoppingCart, TrendingUp, Truck, Wallet } from 'lucide-react';
import { Box, FFull, Pays, Sales, pic, tk } from './fashionParts';
import { FashionYear } from './FashionYear';
import { FashionSend } from './FashionSend';
import { FashionWeeks } from './FashionWeeks';

type Row = { id: string; name: string; price: number; stock: number; img: string; wp?: string; wm?: string; sample: boolean; taken: boolean };
type Cat = { total: number; rows: Row[]; cats: Array<{ id: string; name: string }> };

/** is this shop connected? (no bar otherwise) */
export function useFashionShop(storeId: string): boolean {
  const [on, setOn] = useState(false);
  useEffect(() => { let live = true; setOn(false); if (storeId && !storeId.startsWith('demo')) void supabase.rpc('fashion_shop', { p_store: storeId }).then(({ data }) => { if (live) setOn(Boolean(data)); }); return () => { live = false; }; }, [storeId]);
  return on;
}

export const SellOurProducts: React.FC<{ storeId: string }> = ({ storeId }) => {
  const [s, setS] = useState<FFull | null>(null), [c, setC] = useState<Cat | null>(null), [err, setErr] = useState(''), [msg, setMsg] = useState(''), [amt, setAmt] = useState(''), [q, setQ] = useState(''), [cat, setCat] = useState(''), [part, setPart] = useState<'send' | 'products' | 'sales' | 'payments' | 'year'>('send'), [busy, setBusy] = useState('');
  const load = useCallback(async () => { const { data, error } = await supabase.rpc('fashion_shop', { p_store: storeId }); if (error || !data) return setErr(error?.message || 'Not connected'); const f = data as FFull; setS(f); setAmt(String(Math.round(f.profit))); }, [storeId]);
  const list = useCallback(async (from = 0) => { const { data, error } = await supabase.rpc('fashion_catalog', { p_store: storeId, p_q: q, p_cat: cat || null, p_from: from }); if (error) return setErr(error.message); const d = data as Cat; setC((o) => (from && o ? { ...d, rows: [...o.rows, ...d.rows] } : d)); }, [storeId, q, cat]);
  useEffect(() => { void load(); }, [load]);
  useEffect(() => { const t = setTimeout(() => void list(0), 250); return () => clearTimeout(t); }, [list]);
  if (!s) return <div className="mx fnx"><section className="c"><p className="em">{err || 'Loading…'}</p></section></div>;
  const run = async (key: string, f: () => PromiseLike<{ error: { message: string } | null }>, ok: string) => { setBusy(key); setErr(''); setMsg(''); const { error } = await f(); setBusy(''); if (error) return setErr(error.message); setMsg(ok); await Promise.all([load(), list(0)]); };
  const plus = Number(amt) || 0, real = (c?.rows || []).filter((r) => !r.sample).length;
  return (
    <div className="mx fnx" data-testid="sell-our">
      <div className="hd"><div><h2>Sell Our Products</h2><p>{s.products} products of MY ROSE FASHION in your shop · MY ROSE FASHION can open this shop's admin</p></div></div>
      <div className="seg" style={{ marginLeft: 0 }}>{(['send', 'products', 'sales', 'payments', 'year'] as const).map((k) => <button type="button" key={k} className={part === k ? 'on' : ''} onClick={() => setPart(k)}>{k === 'send' ? 'Send' : k === 'products' ? 'Products' : k === 'sales' ? 'Sales' : k === 'payments' ? 'Payments' : 'Year'}</button>)}</div>
      {part === 'send' && <FashionSend storeId={storeId} onSent={() => void load()} />}
      <div className="k4 six">
        <Box ic={ShoppingCart} c="--v" l="Pieces Sold" n={s.pcs} s={`${s.orders} orders`} solid /><Box ic={PackageCheck} c="--g" l="Delivered" n={s.delivered} s={`${s.road} going · ${s.waiting} waiting`} /><Box ic={Truck} c="--p" l="Returned" n={s.returned} s="no profit" />
        <Box ic={TrendingUp} c="--g" l="Profit Earned" n={tk(s.earned)} s="after delivery" /><Box ic={Wallet} c="--o" l="Received" n={tk(s.paid)} s="paid to you" /><Box ic={HandCoins} c="--v" l={s.balance < 0 ? 'You Have to Pay' : 'You Will Get'} n={tk(Math.abs(s.balance))} s={s.coming > 0 ? `+ ${tk(s.coming)} coming` : 'now'} />
      </div>
      {(msg || err) && <p className={err ? 'er' : 'okm'} role="status" style={{ padding: '0 4px' }}>{err || msg}</p>}
      {part === 'sales' && <Sales list={s.list} title="My Sales" />}
      {part === 'year' && <FashionYear months={s.months} pays={s.pays} title="My Whole Year" mine />}
      {part === 'payments' && <><FashionWeeks id={storeId} mine /><Pays list={s.pays} /></>}
      {part === 'products' && s.can && <section className="c due"><div className="m"><b style={{ fontSize: 19 }}>My Profit</b><small>যত টাকা লিখবেন, সব পণ্যের দামে তত যোগ হবে</small></div><input inputMode="numeric" value={amt} onChange={(e) => setAmt(e.target.value.replace(/\D/g, '').slice(0, 4))} aria-label="My profit on every product" data-testid="so-amt" /><button type="button" className="bt xl" disabled={Boolean(busy) || plus === Number(s.profit)} onClick={() => void run('p', () => supabase.rpc('fashion_profit', { p_store: storeId, p_amount: plus }), 'সব দাম বদলে গেছে।')} data-testid="so-apply">Apply to all</button></section>}
      {part === 'products' && <section className="c">
        <div className="find"><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products" aria-label="Search products" /><select value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Category"><option value="">All categories</option>{(c?.cats || []).map((x) => <option key={x.id} value={x.id}>{x.name.split('|')[0].trim()}</option>)}</select>{s.can && <button type="button" className="bt xl" style={{ margin: 0 }} disabled={Boolean(busy) || (!real && !s.take_all)} onClick={() => { if (s.take_all && !window.confirm('Take all our products out of your shop?')) return; void run('all', () => supabase.rpc('fashion_take', { p_store: storeId, p_ids: [], p_on: !s.take_all, p_all: true }), s.take_all ? 'সব পণ্য আপনার দোকান থেকে সরে গেছে।' : 'সব পণ্য আপনার দোকানে গেছে। নতুন পণ্য নিজে নিজে আসবে।'); }} data-testid="so-all">{s.take_all ? 'Take all out' : 'Add all to my shop'}</button>}</div>
        {!c?.rows.length && <p className="em">{c ? 'কিছু পাওয়া যায়নি।' : 'Loading…'}</p>}
        {(c?.rows || []).map((r) => <div className="it" key={r.id}>{r.img ? <img className="im" src={pic(r.img)} alt="" loading="lazy" /> : <span className="im" aria-hidden="true" />}<div className="tx">{r.name}<span>our price {tk(r.price)} · stock {r.stock}{r.sample ? ' · sample, not for sale yet' : ''}</span></div><div className="e n">{tk(Number(r.price) + Number(s.profit))}<span className="gt">+{tk(s.profit)}</span></div><button type="button" className={`sw ${r.taken ? 'on' : ''}`} role="switch" aria-checked={r.taken} aria-label={`Sell ${r.name}`} disabled={!s.can || r.sample || Boolean(busy)} onClick={() => void run(r.id, () => supabase.rpc('fashion_take', { p_store: storeId, p_ids: [r.id], p_on: !r.taken, p_all: false }), r.taken ? 'আপনার দোকান থেকে সরানো হয়েছে।' : 'আপনার দোকানে গেছে।')} /></div>)}
        {c && c.rows.length < c.total && <div style={{ padding: 14, textAlign: 'center' }}><button type="button" className="bt" style={{ margin: 0 }} onClick={() => void list(c.rows.length)}>Show more</button></div>}
      </section>}
    </div>
  );
};
