/** 🔒 Dec 29 2026 00:14 (owner): ORDERS › RETURNS, the same in every shop's admin. A signed-in customer asks from his own account (public/demos/returns.js); here the shop sees
 *  why, the photos, who pays the courier, and moves it on: courier told → received (stock comes back by itself) → money given. The product of MY ROSE FASHION sold by a partner
 *  shop comes back to MY ROSE FASHION, the partner only sees how far it is. All checks are in the database (store_returns_list / store_return_set). Own file. */
import React, { useCallback, useEffect, useState } from 'react';
import { Check, Copy, ExternalLink, Phone, X } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { day, pic, tk } from './fashionParts';
import './dash/mixHome.css';
import './store-returns.css';

type Ret = { id: string; no: number; shop: string; name: string; phone: string; address: string; items: Array<{ name: string; opt?: string; q: number; img?: string }>; total: number; reason: string; note: string; photos: string[]; pays: 'shop' | 'customer'; fee: number; status: 'asked' | 'sent' | 'received' | 'done' | 'refused'; courier: string; tracking: string; reply: string; at: string; went: string; went_no: string; mine: boolean };
const WHY: Record<string, string> = { wrong: 'Wrong product', damaged: 'Broken or damaged', notsame: 'Not as in the photo', size: 'Size does not fit', colour: 'Colour not liked', dislike: 'Changed mind' };
const ST: Record<Ret['status'], string> = { asked: 'New', sent: 'Courier collecting', received: 'Received', done: 'Finished', refused: 'Refused' };
const PANEL: Record<string, [string, string]> = { pathao: ['https://merchant.pathao.com', 'Deliveries › More › Reverse Delivery'], steadfast: ['https://steadfast.com.bd/user/dashboard', 'Add Parcel › ঠিকানায় কাস্টমারের নাম, Note-এ Return লিখুন'], redx: ['https://redx.com.bd/dashboard', 'সাপোর্টে রিটার্ন বলুন'] };

export const StoreReturns: React.FC<{ storeId: string; readOnly?: boolean }> = ({ storeId, readOnly }) => {
  const [l, setL] = useState<Ret[] | null>(null), [err, setErr] = useState(''), [busy, setBusy] = useState(''), [no, setNo] = useState(''), [why, setWhy] = useState(''), [ok, setOk] = useState(''), [big, setBig] = useState('');
  const load = useCallback(async () => { const { data, error } = await supabase.rpc('store_returns_list', { p_store: storeId }); if (error) setErr(error.message); else setL((data as Ret[]) || []); }, [storeId]);
  useEffect(() => { void load(); }, [load]);
  const move = async (r: Ret, s: Ret['status'], reply = '') => { setBusy(r.id); setErr(''); const { error } = await supabase.rpc('store_return_set', { p_id: r.id, p_status: s, p_courier: s === 'sent' ? r.went : '', p_tracking: '', p_reply: reply }); setBusy(''); if (error) return setErr(error.message); setNo(''); setWhy(''); await load(); };
  const copy = async (r: Ret) => { try { await navigator.clipboard.writeText(`RETURN #${r.no}\n${r.name}\n${r.phone}\n${r.address}\n${r.items.map((i) => `${i.name} × ${i.q}`).join(', ')}${r.went_no ? `\nOld parcel: ${r.went_no}` : ''}`); setOk(r.id); window.setTimeout(() => setOk(''), 1800); } catch { setErr('Could not copy'); } };
  if (!l) return <p className="p-4 text-[14px] text-slate-400">{err || 'Loading…'}</p>;
  return (
    <div className="mx fnx srt" data-testid="store-returns">
      <h2>Returns <small>{l.filter((r) => r.status === 'asked').length} new</small></h2>
      {err && <p className="bad" role="alert">{err}</p>}
      {!l.length && <p className="none">এখনও কেউ ফেরত চাননি। কাস্টমার নিজের অ্যাকাউন্ট থেকে চাইলে এখানে আসবে।</p>}
      <div className="srl">{l.map((r) => { const p = PANEL[Object.keys(PANEL).find((k) => r.went.toLowerCase().includes(k)) || '']; return (
        <article key={r.id} className={`sr ${r.status}`} data-testid="store-return">
          <header><b>#{r.no}{r.shop ? ` · ${r.shop}` : ''}</b><i>{ST[r.status]}</i></header>
          <p className="why"><b>{WHY[r.reason]}</b><span className={r.pays}>{r.pays === 'shop' ? 'Shop pays the courier' : `Customer pays ${tk(r.fee)}`}</span></p>
          {r.note && <p data-raw className="nt">“{r.note}”</p>}
          {r.photos.length > 0 && <div className="ph">{r.photos.map((u, i) => <button type="button" key={i} onClick={() => setBig(u)} aria-label="Open photo"><img src={u} alt="" /></button>)}</div>}
          {r.items.map((i, k) => <div className="rim" key={k}>{i.img ? <img src={pic(i.img)} alt="" loading="lazy" /> : <span />}<em data-raw>{i.name}{i.opt ? ` · ${i.opt}` : ''} × {i.q}</em></div>)}
          <div className="who" data-raw><b>{r.name}</b><span>{r.address}</span><span>{day(r.at)} · {tk(r.total)}{r.went ? ` · ${r.went} ${r.went_no}` : ''}</span></div>
          {r.reply && <p className="nt" data-raw>{r.reply}</p>}
          <div className="row"><a href={`tel:${r.phone}`}><Phone size={15} />{r.phone}</a><button type="button" onClick={() => void copy(r)}>{ok === r.id ? <Check size={15} /> : <Copy size={15} />}{ok === r.id ? 'Copied' : 'Copy details'}</button>{r.mine && r.status === 'asked' && p && <a href={p[0]} target="_blank" rel="noreferrer"><ExternalLink size={15} />Courier</a>}</div>
          {r.mine && r.status === 'asked' && p && <p className="rtip">{p[1]}</p>}
          {!r.mine && <p className="rtip">MY ROSE FASHION is taking it back.</p>}
          {r.mine && !readOnly && no !== r.id && r.status !== 'done' && r.status !== 'refused' && <div className="go">
            {r.status === 'asked' && <button type="button" className="ln" disabled={Boolean(busy)} onClick={() => { setNo(r.id); setWhy(''); }}><X size={15} />Refuse</button>}
            {r.status === 'asked' && <button type="button" disabled={Boolean(busy)} onClick={() => void move(r, 'sent')} data-testid="ret-sent">Courier told</button>}
            {r.status === 'sent' && <button type="button" disabled={Boolean(busy)} onClick={() => void move(r, 'received')} data-testid="ret-got">Product received</button>}
            {r.status === 'received' && <button type="button" disabled={Boolean(busy)} onClick={() => void move(r, 'done')} data-testid="ret-done">Money given</button>}</div>}
          {no === r.id && <div className="rf"><input value={why} onChange={(e) => setWhy(e.target.value.slice(0, 300))} placeholder="Why? The customer reads it" aria-label="Why? The customer reads it" /><div className="go"><button type="button" className="ln" onClick={() => setNo('')}>Back</button><button type="button" disabled={Boolean(busy) || why.trim().length < 5} onClick={() => void move(r, 'refused', why)}>Refuse</button></div></div>}
        </article>); })}</div>
      {big && <button type="button" className="bigp" onClick={() => setBig('')} aria-label="Close photo"><img src={big} alt="" /></button>}
    </div>
  );
};
