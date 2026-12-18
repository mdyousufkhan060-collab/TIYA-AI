/**
 * 🔒 Dec 18 2026 (owner MD YOUSUF KHAN OK, Inbox-tabs-calls-mockup: "আমাদেরটা এভাবে সাজাও… কল এরিয়াও… ওই নাম্বারে কল দেওয়া
 * যায়"): the INBOX's six tabs — MESSAGES · ORDERS · NO REPLY · COMMENTS · CALLS · UPSET — and the CALLS list.
 *  - Tabs only filter the same conversations InboxPro already has (nothing new is read for them).
 *  - CALLS: every customer number ROSE already knows — from the shop's orders (store_orders, read with the owner's own
 *    RLS) and from the messages (WhatsApp numbers, numbers written in chat). 📞 opens the phone's dialer (tel:), the call
 *    goes from the owner's own SIM; WHATSAPP opens that chat (wa.me), where WhatsApp's own call button is. On a computer
 *    tel: goes to the PC's phone link if there is one; the number is copied too.
 *  - The phone's call log (who called / missed calls) is NOT read (Google Play does not allow it for this kind of app).
 * Own file; InboxPro wires it in.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { BrandLogo } from '../brand/BrandLogo';

export type InboxTab = 'messages' | 'orders' | 'noreply' | 'comments' | 'calls' | 'upset';
type ConvLike = { ch: string; name: string; fresh: number; upset: boolean; msgs: Array<{ body: string; customer_name: string | null; created_at: string }>; last: { created_at: string } };

const ORDER = /(অর্ডার|order|কনফার্ম|confirm|ঠিকানা|address|পাঠিয়ে দিন|পাঠান|ক্যাশ অন|cash on|cod\b|ডেলিভারি চার্জ)/i;
const toEn = (s: string) => String(s || '').replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d)));
// Dec 18 2026 (admin check): WhatsApp shows an unsaved number as "+880 1712-345678" — join the digits first
export const phoneOf = (t: string) => (toEn(t).replace(/(\d)[\s\u00a0-]+(?=\d)/g, '$1').match(/(?:\+?88)?01[3-9]\d{8}/) || [''])[0].replace(/^\+?88/, '');
const bn = (n: number | string) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
const nice = (p: string) => (p.length === 11 ? `${p.slice(0, 5)}-${p.slice(5)}` : p);

export function tabFit(c: ConvLike, t: InboxTab): boolean {
  if (t === 'messages' || t === 'calls') return true;
  if (t === 'orders') return c.msgs.some((m) => ORDER.test(m.body || ''));
  if (t === 'noreply') return c.fresh > 0;
  if (t === 'comments') return c.ch === 'facebook_comment' || c.ch === 'youtube';
  return c.upset;
}

const TABS: Array<[InboxTab, string, string]> = [
  ['messages', '💬', 'MESSAGES'], ['orders', '🛍', 'ORDERS'], ['noreply', '⏳', 'NO REPLY'],
  ['comments', '💭', 'COMMENTS'], ['calls', '📞', 'CALLS'], ['upset', '😟', 'UPSET'],
];

export const InboxTabBar: React.FC<{ tab: InboxTab; setTab: (t: InboxTab) => void; count: (t: InboxTab) => number; light: boolean; line: string; mut: string; pc?: boolean; card?: string }> = ({ tab, setTab, count, light, line, mut, pc, card }) => {
  const on = light ? '#ea580c' : '#fb923c';
  // Dec 18 2026 (owner: "কম্পিউটারে কম্পিউটারের সেট"): on a computer one wide row of tabs over the whole INBOX, icon and name side by side
  if (pc) return (
    <div className="flex gap-1.5 rounded-2xl p-1.5" style={{ background: card, border: `1px solid ${line}` }} data-testid="inbox-tabs">
      {TABS.map(([t, i, label]) => {
        const n = t === 'messages' || t === 'calls' ? 0 : count(t);
        const sel = tab === t;
        return (
          <button key={t} type="button" onClick={() => setTab(t)} data-testid={`inbox-tab-${t}`} className="flex flex-1 items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-[12.5px] font-extrabold transition-colors"
            style={sel ? { background: 'linear-gradient(135deg,#f97316,#ea580c)', color: '#fff', boxShadow: '0 6px 16px -6px #ea580c' } : { color: mut }}>
            <span className="text-[16px] leading-none">{i}</span>{label}
            {n > 0 && <b className="rounded-full px-1.5 text-[10px] leading-[16px]" style={{ background: sel ? 'rgba(255,255,255,.3)' : '#ef4444', color: '#fff' }}>{n > 99 ? '99+' : n}</b>}
          </button>
        );
      })}
    </div>
  );
  return (
    <div className="flex overflow-x-auto px-1" style={{ borderBottom: `1px solid ${line}`, scrollbarWidth: 'none' }} data-testid="inbox-tabs">
      {TABS.map(([t, i, label]) => {
        const n = t === 'messages' ? 0 : count(t);
        return (
          <button key={t} type="button" onClick={() => setTab(t)} data-testid={`inbox-tab-${t}`} className="relative min-w-[52px] flex-1 px-0.5 pt-2 pb-1.5 text-center text-[9px] font-extrabold"
            style={{ color: tab === t ? on : mut }}>
            <span className="block text-[15px] leading-none">{i}</span>
            <span className="mt-1 block whitespace-nowrap">{label}</span>
            {n > 0 && t !== 'calls' && <b className="absolute top-0.5 right-1.5 rounded-full px-1 text-[8px] leading-[13px] text-white" style={{ background: '#ef4444' }}>{n > 99 ? '99+' : n}</b>}
            {tab === t && <span className="absolute right-[14%] bottom-[-1px] left-[14%] h-[3px] rounded" style={{ background: on }} />}
          </button>
        );
      })}
    </div>
  );
};

type Person = { phone: string; name: string; from: 'order' | 'whatsapp' | 'chat'; at: string; orders: number };

/** 📞 + WHATSAPP for one number (also used on the customer's page) */
export const CallButtons: React.FC<{ phone: string; big?: boolean }> = ({ phone, big }) => {
  const p = phoneOf(phone);
  const [copied, setCopied] = useState(false);
  if (!p) return null;
  const call = () => { try { void navigator.clipboard?.writeText(p); setCopied(true); window.setTimeout(() => setCopied(false), 1800); } catch { /* fine */ } window.location.href = `tel:${p}`; };
  const cls = big ? 'flex-1 justify-center rounded-xl px-3 py-2.5 text-[11.5px]' : 'rounded-xl px-2.5 py-1.5 text-[10.5px]';
  return (
    <span className="flex shrink-0 items-center gap-1.5">
      <button type="button" onClick={call} data-testid="call-btn" className={`flex items-center gap-1.5 font-extrabold text-white ${cls}`} style={{ background: '#22c55e', boxShadow: '0 6px 14px -6px #22c55e' }}>📞 {copied ? 'COPIED' : 'CALL'}</button>
      <a href={`https://wa.me/88${p}`} target="_blank" rel="noreferrer" data-testid="wa-btn" className={`flex items-center gap-1.5 font-extrabold text-white ${cls}`} style={{ background: '#25d366' }}><BrandLogo k="whatsapp" size={big ? 18 : 15} style={{ background: '#fff' }} />{big ? 'WHATSAPP' : ''}</a>
    </span>
  );
};

export const CallsList: React.FC<{ convs: ConvLike[]; storeIds: string[]; q: string; T: Record<string, string>; strong: string }> = ({ convs, storeIds, q, T, strong }) => {
  const [orders, setOrders] = useState<Array<{ phone: string; customer_name: string; created_at: string }>>([]);
  useEffect(() => {
    if (!storeIds.length) return;
    void supabase.from('store_orders').select('phone,customer_name,created_at').in('store_id', storeIds).order('created_at', { ascending: false }).limit(300)
      .then(({ data }: { data: Array<{ phone: string; customer_name: string; created_at: string }> | null }) => setOrders(data || []));
  }, [storeIds.join(',')]); // eslint-disable-line react-hooks/exhaustive-deps
  const people = useMemo(() => {
    const m = new Map<string, Person>();
    const add = (raw: string, name: string, from: Person['from'], at: string, isOrder = false) => {
      const p = phoneOf(raw);
      if (!p) return;
      const o = m.get(p);
      if (!o) m.set(p, { phone: p, name: name || 'Customer', from, at, orders: isOrder ? 1 : 0 });
      else { if (at > o.at) o.at = at; if (isOrder) { o.orders += 1; o.from = 'order'; } if ((!o.name || o.name === 'Customer') && name) o.name = name; }
    };
    for (const o of orders) add(o.phone, o.customer_name, 'order', o.created_at, true);
    for (const c of convs) for (const x of c.msgs) add(`${x.customer_name || ''} ${x.body || ''}`, c.name, c.ch === 'whatsapp' ? 'whatsapp' : 'chat', x.created_at);
    return [...m.values()].sort((a, b) => b.at.localeCompare(a.at));
  }, [orders, convs]);
  const list = people.filter((p) => !q || `${p.name} ${p.phone}`.toLowerCase().includes(q.toLowerCase()));
  const src = (p: Person) => (p.from === 'order' ? `অর্ডারের নম্বর · ${bn(p.orders)}টা অর্ডার` : p.from === 'whatsapp' ? 'WhatsApp নম্বর' : 'চ্যাটে দেওয়া নম্বর');
  return (
    <div className="space-y-1.5 px-3 pb-2" data-testid="calls-list">
      <p className="px-1 pt-1 font-['Hind_Siliguri'] text-[11px]" style={{ color: T.mut }}>📞 চাপলে ফোনের ডায়ালার খুলবে — কল যাবে আপনার নিজের সিম থেকে</p>
      {!list.length && <p className="rounded-2xl p-4 text-center font-['Hind_Siliguri'] text-[12.5px]" style={{ background: T.card, color: T.mut }}>এখনো কোনো কাস্টমারের নম্বর নেই। অর্ডার বা WhatsApp মেসেজ এলে নম্বর এখানে নিজে থেকে আসবে।</p>}
      {list.slice(0, 200).map((p) => (
        <div key={p.phone} className="flex items-center gap-2.5 rounded-[18px] p-2.5" style={{ background: T.card, border: `1px solid ${T.line}` }}>
          <span className="relative grid h-11 w-11 shrink-0 place-items-center rounded-full text-[13px] font-extrabold text-white" style={{ background: 'linear-gradient(135deg,#f97316,#ea580c)' }}>
            {/\p{L}/u.test(p.name || '') ? p.name.trim().slice(0, 2).toUpperCase() : '☎'}
            {p.from === 'whatsapp' && <span className="absolute -right-1 -bottom-1"><BrandLogo k="whatsapp" size={17} ring={T.card} style={{ background: '#fff' }} /></span>}
          </span>
          <span className="min-w-0 flex-1">
            <b className="block truncate text-[12.8px]" style={{ color: strong }}>{/\p{L}/u.test(p.name || '') ? p.name : 'WhatsApp customer'}</b>
            <span className="block text-[12px] font-bold" style={{ color: strong }}>{nice(p.phone)}</span>
            <span className="block truncate font-['Hind_Siliguri'] text-[10.5px]" style={{ color: T.mut }}>{src(p)}</span>
          </span>
          <CallButtons phone={p.phone} />
        </div>
      ))}
    </div>
  );
};
