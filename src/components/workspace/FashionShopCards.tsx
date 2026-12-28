/** 🔒 Dec 28 2026 23:07 (owner): every shop of FASHION NETWORK as a card: its logo and name, the Gmail it signs in with, address, website, and what it sold; a tap opens
 *  that shop's own dashboard. One card in a row on a phone, two or three on a computer. Who the shop is comes from fashion_people (only our owners may ask). Own file. */
import React, { useEffect, useState } from 'react';
import { Globe, Mail, MapPin, Phone, UserRound } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { FShop, Face, day, tk } from './fashionParts';
import './fashion-cards.css';

export type Who = { gmail: string | null; owner: string; seen: string | null; address: string; city: string; phone: string; site: string; live: boolean };
export function usePeople(): Record<string, Who> {
  const [w, setW] = useState<Record<string, Who>>({});
  useEffect(() => { void supabase.rpc('fashion_people').then(({ data }) => { if (data) setW(data as Record<string, Who>); }); }, []);
  return w;
}
const Rows: React.FC<{ w?: Who; full?: boolean }> = ({ w, full }) => (!w ? null : (
  <dl className="fw">
    <div><Mail size={16} /><dt>Gmail</dt><dd>{w.gmail || '–'}</dd></div>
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
  const people = usePeople();
  return (
    <div className="fcs">{shops.map((s) => (
      <article className={`fc ${s.active ? '' : 'off'}`} key={s.id} data-testid="fn-card">
        <header><Face s={s} /><div><b>{s.name}</b><span>{s.code} · +{tk(s.profit)} a product</span></div><em className={s.active ? 'on' : ''}>{s.active ? 'LIVE' : 'PAUSED'}</em></header>
        <Rows w={people[s.id]} />
        <div className="fn4"><span><b>{s.today_n}</b>today</span><span><b>{s.waiting}</b>to send</span><span><b>{tk(s.sales)}</b>sales</span><span className={s.balance < 0 ? 'rd' : 'vt'}><b>{tk(Math.abs(s.balance))}</b>{s.balance < 0 ? 'he owes' : 'to pay'}</span></div>
        <button type="button" className="bt p xl" onClick={() => onOpen(s.id)}>Open dashboard</button>
      </article>))}
    </div>
  );
};
