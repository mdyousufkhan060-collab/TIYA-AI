/** 🔒 Dec 28 2026 23:17 (owner: "কোন জায়গা থেকে এড করবো"): add a shop to FASHION NETWORK by its name, Gmail, website, phone or code; it shows while he writes, one tap adds it.
 *  Searching all shops is only for the MAIN owner and ROSE's admin (fashion_find); the other owners add with the full RS code. Own file. */
import React, { useEffect, useRef, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { Face } from './fashionParts';

type Hit = { id: string; name: string; logo: string; city: string; gmail: string; code: string; slug: string; in: boolean };
export const FashionAddShop: React.FC<{ empty: boolean; onAdded: () => Promise<void>; onOpen: (id: string) => void }> = ({ empty, onAdded, onOpen }) => {
  const [q, setQ] = useState(''), [hits, setHits] = useState<Hit[] | null>(null), [err, setErr] = useState(''), [ok, setOk] = useState(''), [busy, setBusy] = useState(''); const turn = useRef(0);
  const code = /^(RS-?)?\d{6}$/i.test(q.trim());
  useEffect(() => {
    const me = ++turn.current, t = q.trim(); setErr(''); if (t.length < 3) { setHits(null); return; }
    const w = window.setTimeout(() => { void supabase.rpc('fashion_find', { p_q: t }).then(({ data, error }) => { if (me !== turn.current) return; if (error) { setHits(null); if (!code) setErr('দোকানের RS কোড লিখুন, যেমন RS-123456।'); } else setHits(data as Hit[]); }); }, 300);
    return () => window.clearTimeout(w);
  }, [q, code]);
  const add = async (c: string, name?: string) => {
    if (name && !window.confirm(`Add ${name} to Fashion Network?`)) return;
    setBusy(c); setErr(''); setOk(''); const { data, error } = await supabase.rpc('fashion_add_shop', { p_code: c }); setBusy('');
    const r = data as { ok?: boolean; why?: string; name?: string } | null; if (error || !r?.ok) return setErr(error?.message || r?.why || 'Try again.');
    setQ(''); setHits(null); setOk(`${r.name || name} যোগ হয়েছে, সবসময় এখানে থাকবে।`); await onAdded();
  };
  // 🔒 Dec 29 2026 00:08 (owner: "বাটন কোথায়"): the button always stands beside the box; one shop found = it adds it, more = he chooses below
  const press = () => { const free = (hits || []).filter((h) => !h.in); if (code) return void add(q); if (hits?.length === 1 && free.length === 1) return void add(free[0].code, free[0].name); if (hits?.length === 1) return onOpen(hits[0].id); if (free.length > 1) return setErr('নিচ থেকে দোকানটা বেছে Add চাপুন।'); setErr(q.trim().length < 3 ? 'আগে দোকানের নাম, Gmail বা RS কোড লিখুন।' : 'এই নামে কোনো দোকান নেই। বানান দেখুন, বা Gmail লিখুন।'); };
  return (
    <section className="c fa" data-testid="fn-add-box">
      <div className="h"><h3>Add Shop</h3></div>
      <div className="far"><label className="fas"><Search size={19} /><input value={q} onChange={(e) => { setQ(e.target.value.slice(0, 80)); setOk(''); }} onKeyDown={(e) => { if (e.key === 'Enter') press(); }} placeholder="দোকানের নাম, Gmail বা RS কোড" aria-label="Find a shop" autoCapitalize="none" autoComplete="off" data-testid="fn-code" />
</label>
        <button type="button" className="bt p xl" disabled={Boolean(busy)} onClick={press} data-testid="fn-add"><Plus size={17} /> Add shop</button></div>
      {hits && hits.map((h) => <div className="it" key={h.id} data-testid="fn-hit"><Face s={h} /><div className="tx">{h.name}<span>{h.gmail}</span><span>{[h.code, h.city].filter(Boolean).join(' · ')}</span></div>
        {h.in ? <button type="button" className="bt" onClick={() => onOpen(h.id)}>Open</button> : <button type="button" className="bt p" disabled={Boolean(busy)} onClick={() => void add(h.code, h.name)}><Plus size={15} style={{ display: 'inline', verticalAlign: '-3px' }} /> Add</button>}</div>)}
      {hits && !hits.length && !code && !err && <p className="em">এই নামে কোনো দোকান নেই। বানান দেখুন, বা Gmail লিখুন।</p>}
      {err && <p className="er" role="alert">{err}</p>}{ok && <p className="okm" role="status">{ok}</p>}
      {empty && !q && <ol className="fah"><li>উপরের ঘরে দোকানের নাম বা Gmail লিখুন, দোকানটা চলে আসবে।</li><li><b>Add</b> চাপুন। দোকানটা নিচে কার্ড হয়ে বসবে।</li><li>তার নিজের অ্যাডমিনে <b>Sell Our Products</b> বার চলে আসবে। সেখান থেকে সে আমাদের পণ্য নেবে আর কনফার্ম অর্ডার <b>Send</b> করবে।</li><li>কার্ডের <b>Dashboard</b> চাপলে তার বিক্রি ও পাওনা, <b>Open admin</b> চাপলে তার পুরো দোকান।</li></ol>}
    </section>
  );
};
