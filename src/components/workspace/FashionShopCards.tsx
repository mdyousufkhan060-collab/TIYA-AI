/** 🔒 Dec 28 2026 23:07 (owner): every shop of FASHION NETWORK as a card: its logo and name, the Gmail it signs in with, address, website, and what it sold; a tap opens
 *  that shop's own dashboard. One card in a row on a phone, two or three on a computer. Who the shop is comes from fashion_people (only our owners may ask). Own file. */
import React, { useEffect, useState } from 'react';
import { Eye, Globe, Mail, MapPin, Phone, UserRound } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { FShop, Face, day, tk } from './fashionParts';
import './fashion-cards.css';

export type Who = { gmail: string | null; owner: string; seen: string | null; address: string; city: string; phone: string; site: string; live: boolean };
export function usePeople(): Record<string, Who> {
  const [w, setW] = useState<Record<string, Who>>({});
  useEffect(() => { void supabase.rpc('fashion_people').then(({ data }) => { if (data) setW(data as Record<string, Who>); }); }, []);
  return w;
}
/** which shops may this owner open whole (FASHION NETWORK access, Dec 28 2026 23:27); a ROSE admin opens every one */
export function useOpenable(): (id: string) => boolean {
  const [m, setM] = useState<{ all: boolean; ids: string[] }>({ all: false, ids: [] });
  useEffect(() => { void Promise.all([supabase.rpc('is_admin'), supabase.rpc('my_staff_stores')]).then(([a, s]) => setM({ all: a.data === true, ids: ((s.data as Array<{ store_id: string }>) || []).map((x) => x.store_id) })); }, []);
  return (id) => m.all || m.ids.includes(id);
}
/** 🔒 Dec 29 2026 00:08 (owner): the shop's login Gmail stays covered until he taps the eye */
const Hid: React.FC<{ t: string }> = ({ t }) => { const [on, setOn] = useState(false); return on ? <>{t}</> : <button type="button" className="hid" aria-label="Show Gmail" onClick={(e) => { e.stopPropagation(); setOn(true); }}>{t.replace(/^(.{2})[^@]*/, '$1•••')}<Eye size={15} /></button>; };
const Rows: React.FC<{ w?: Who; full?: boolean }> = ({ w, full }) => (!w ? null : (
  <dl className="fw">
    <div><Mail size={16} /><dt>Gmail</dt><dd>{w.gmail ? <Hid t={w.gmail} /> : '–'}</dd></div>
    {full && w.owner && <div><UserRound size={16} /><dt>Owner</dt><dd>{w.owner}</dd></div>}
    <div><Phone size={16} /><dt>Phone</dt><dd>{w.phone ? <a href={`tel:${w.phone}`} onClick={(e) => e.stopPropagation()}>{w.phone}</a> : '–'}</dd></div>
    <div><MapPin size={16} /><dt>Address</dt><dd>{[w.address, w.city && !w.address.includes(w.city) ? w.city : ''].filter(Boolean).join(', ') || '–'}</dd></div>
    <div><Globe size={16} /><dt>Website</dt><dd><a href={`https://${w.site}`} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>{w.site}</a></dd></div>
    {full && <div><UserRound size={16} /><dt>Last login</dt><dd>{w.seen ? day(w.seen) : 'not yet'}</dd></div>}
  </dl>
));
/** on top of one shop's own dashboard */
export const ShopWho: React.FC<{ id: string }> = ({ id }) => { const w = usePeople()[id]; return w ? <section className="c fwb" data-testid="fn-who"><Rows w={w} full /></section> : null; };

export const FashionShopCards: React.FC<{ shops: FShop[]; onOpen: (id: string) => void }> = ({ shops, onOpen }) => {
  const people = usePeople(), may = useOpenable();
  return (
    <div className="fcs">{shops.map((s) => (
      <article className={`fc ${s.active ? '' : 'off'}`} key={s.id} data-testid="fn-card">
        <header><Face s={s} /><div><b>{s.name}</b><span>{s.code} · +{tk(s.profit)} a product</span></div><em className={s.active ? 'on' : ''}>{s.active ? 'LIVE' : 'PAUSED'}</em></header>
        <Rows w={people[s.id]} />
        <div className="fn4"><span><b>{s.today_n}</b>today</span><span><b>{s.waiting}</b>to send</span><span><b>{tk(s.sales)}</b>sales</span><span className={s.balance < 0 ? 'rd' : 'vt'}><b>{tk(Math.abs(s.balance))}</b>{s.balance < 0 ? 'he owes' : 'to pay'}</span></div>
        <div className={`fcb ${may(s.id) ? 'two' : ''}`}><button type="button" className="bt p xl" onClick={() => onOpen(s.id)}>Dashboard</button>{may(s.id) && <a className="bt xl" href={`/app?open=store&store=${s.id}`} target="_blank" rel="noreferrer">Open admin</a>}</div>
      </article>))}
    </div>
  );
};
