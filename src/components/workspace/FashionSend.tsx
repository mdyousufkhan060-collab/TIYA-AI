/** 🔒 Dec 28 2026 23:29 (owner, reseller system): the partner shop talks to the customer, then presses SEND. Only then the order comes to MY ROSE FASHION, and
 *  only our courier takes it. This list = the shop's new orders that hold our products (fashion_to_send / fashion_send check who is asking). Own file. */
import React, { useCallback, useEffect, useState } from 'react';
import { Phone, Send, X } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { day, pic, tk } from './fashionParts';
import './fashion-cards.css';

type Wait = { id: string; no: number; name: string; phone: string; address: string; total: number; at: string; items: Array<{ name: string; opt: string; q: number; img: string }> };
export const FashionSend: React.FC<{ storeId: string; onSent: () => void }> = ({ storeId, onSent }) => {
  const [l, setL] = useState<Wait[] | null>(null), [err, setErr] = useState(''), [ok, setOk] = useState(''), [busy, setBusy] = useState('');
  const load = useCallback(async () => { const { data, error } = await supabase.rpc('fashion_to_send', { p_store: storeId }); if (error) setErr(error.message); else setL(data as Wait[]); }, [storeId]);
  useEffect(() => { void load(); const t = window.setInterval(() => { if (document.visibilityState === 'visible') void load(); }, 30000); return () => window.clearInterval(t); }, [load]);
  const send = async (o: Wait) => {
    setBusy(o.id); setErr(''); setOk(''); const { data, error } = await supabase.rpc('fashion_send', { p_order: o.id }); setBusy('');
    if (error) return setErr(`#${o.no}: ${error.message}`); setOk(`#${o.no} পাঠানো হয়েছে। MY ROSE FASHION অর্ডার #${(data as { our_no: number }).our_no}`); await load(); onSent();
  };
  const drop = async (o: Wait) => {
    if (!window.confirm(`Cancel order #${o.no}?`)) return;
    setBusy(o.id); setErr(''); setOk(''); const { error } = await supabase.from('store_orders').update({ status: 'cancelled' }).eq('id', o.id).eq('status', 'new'); setBusy(''); if (error) setErr(error.message); await load(); onSent();
  };
  return (
    <section className="c" data-testid="so-send"><div className="h"><h3>Orders to Send</h3><small>{l ? l.length : ''}</small></div>
      <p className="em" style={{ paddingTop: 0 }}>কাস্টমারকে ফোন করে নিশ্চিত হোন, তারপর Send চাপুন। কুরিয়ারে আমরা পাঠাবো।</p>
      {err && <p className="er" role="alert">{err}</p>}{ok && <p className="okm" role="status" style={{ padding: '0 16px 14px', margin: 0 }}>{ok}</p>}
      {!l && !err && <p className="em">Loading…</p>}{l && !l.length && <p className="em">পাঠানোর মতো নতুন অর্ডার নেই।</p>}
      {(l || []).map((o) => <article className="sn" key={o.id} data-testid="so-order">
        <div className="snh"><b>#{o.no} · {o.name}</b><b className="n">{tk(o.total)}</b></div>
        <span>{o.address || 'No address'}</span><span>{day(o.at)}</span>
        {o.items.map((i, n) => <div className="sni" key={n}>{i.img ? <img className="im" src={pic(i.img)} alt="" loading="lazy" /> : <i className="im" />}<span>{i.name}{i.opt ? ` · ${i.opt}` : ''} × {i.q}</span></div>)}
        <div className="snb"><a className="bt" href={`tel:${o.phone}`}><Phone size={15} />{o.phone}</a><button type="button" className="bt" disabled={Boolean(busy)} onClick={() => void drop(o)}><X size={15} />Cancel</button><button type="button" className="bt p" disabled={Boolean(busy)} onClick={() => void send(o)} data-testid="so-send-one"><Send size={15} />{busy === o.id ? 'Sending…' : 'Send'}</button></div>
      </article>)}
    </section>
  );
};
