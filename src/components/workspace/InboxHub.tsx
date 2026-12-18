/**
 * 🔒 INBOX HUB (owner MD YOUSUF KHAN OK, Dec 18 2026 12:49, mockup Inbox-mockup-v2). Own file; BusinessInbox.tsx keeps
 * loading the messages and only hands them here. Same INBOX everywhere (shop admin, ROSE, main admin › All inbox).
 *  · Numbered channel bars with the channel's own mark, NEW (red) and total counts:
 *    01 ALL · 02 WHATSAPP · 03 FACEBOOK PAGE · 04 INSTAGRAM · 05 WEBSITE CHAT · 06 EMAIL
 *  · Phone: tapping a bar opens ONLY that channel's chats right under it (the others close); the chat rows are the
 *    same full width and size as the bars. Tapping a chat opens it in place: customer card, the conversation, MIRA DRAFT.
 *  · PC (wide): bars left · that channel's chats (with search) · the conversation + MIRA DRAFT · the customer card.
 *  · Every chat shows the customer's photo when the source gives one (business_messages.customer_pic), else the first
 *    letter, with a small channel mark on its corner.
 *  · CUSTOMER CARD (rpc inbox_customer — only the shop's owner, order staff or the admin): name, phone, e-mail, area,
 *    their orders in this shop, the products they looked at, and WHATSAPP / EMAIL / CALL that open with a ready message
 *    about the product they looked at. Nothing is sent by itself — the owner sends it from WhatsApp / mail himself.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { Loader2, Search } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { MiraDraft } from './InboxExtras';

export type HubMsg = { id: string; channel: string; body: string; customer_name: string | null; customer_pic?: string | null; status: string | null; created_at: string; storeId?: string; visitor?: string };
type Key = 'all' | 'whatsapp' | 'messenger' | 'instagram' | 'website' | 'email';

const CHS: Array<{ k: Key; name: string; tag: string; bg: string; soon?: string }> = [
  { k: 'all', name: 'ALL MESSAGES', tag: 'সব চ্যানেল একসাথে', bg: '#4c1d95' },
  { k: 'whatsapp', name: 'WHATSAPP', tag: 'ব্যবসার নম্বর', bg: '#16a34a' },
  { k: 'messenger', name: 'FACEBOOK PAGE', tag: 'Messenger + কমেন্ট', bg: '#2563eb' },
  { k: 'instagram', name: 'INSTAGRAM', tag: 'DM', bg: 'linear-gradient(135deg,#f59e0b,#e11d74,#7c3aed)', soon: 'Meta যাচাইয়ের পর' },
  { k: 'website', name: 'WEBSITE CHAT', tag: 'দোকানের চ্যাট (MIRA)', bg: '#7c3aed' },
  { k: 'email', name: 'EMAIL', tag: 'ওয়েবসাইটের ইমেইল', bg: '#d97706' },
];
const MARK: Record<string, React.ReactNode> = {
  all: <span className="text-[9px] font-extrabold">ALL</span>,
  whatsapp: <svg viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" className="h-[60%] w-[60%]"><path d="M21 12a9 9 0 0 1-13.5 7.8L3 21l1.3-4.3A9 9 0 1 1 21 12z" /><path d="M9 9c0 3 2 6 6 6" /></svg>,
  messenger: <svg viewBox="0 0 24 24" fill="#fff" className="h-[58%] w-[58%]"><path d="M14 8h3V4h-3c-2.5 0-4 1.6-4 4v2H7v4h3v8h4v-8h3l1-4h-4V8.5c0-.3.2-.5.5-.5z" /></svg>,
  instagram: <svg viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" className="h-[60%] w-[60%]"><rect x="4" y="4" width="16" height="16" rx="5" /><circle cx="12" cy="12" r="3.5" /></svg>,
  website: <svg viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" className="h-[60%] w-[60%]"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" /></svg>,
  email: <svg viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" className="h-[60%] w-[60%]"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>,
};
const chOf = (k: string) => CHS.find((c) => c.k === k) || CHS[1];
const AV = ['#0891b2', '#16a34a', '#2563eb', '#7c3aed', '#be185d', '#d97706', '#475569'];
const avColor = (n: string) => AV[[...n].reduce((a, c) => a + c.charCodeAt(0), 0) % AV.length];
const bnNum = (n: number | string) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
const when = (s: string) => {
  const d = new Date(s);
  return d.toDateString() === new Date().toDateString() ? d.toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit' }) : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
};
const nameOf = (m: HubMsg) => (m.customer_name || 'Customer').split(' · ')[0];
const phoneIn = (t: string) => ((t || '').replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d))).match(/(?:\+?88)?01[3-9]\d{8}/) || [''])[0].replace(/^\+?88/, '');
const emailIn = (t: string) => ((t || '').match(/[\w.+-]+@[\w-]+\.[\w.-]+/) || [''])[0];

const Tile: React.FC<{ k: string; size?: number }> = ({ k, size = 32 }) => (
  <span className="grid shrink-0 place-items-center rounded-[10px] text-white" style={{ width: size, height: size, background: chOf(k).bg }}>{MARK[k]}</span>
);
/** the customer's photo (or first letter) with the channel mark on its corner */
const Face: React.FC<{ m: HubMsg; size?: number }> = ({ m, size = 34 }) => {
  const [bad, setBad] = useState(false);
  const nm = nameOf(m);
  return (
    <span className="relative shrink-0" style={{ width: size, height: size }}>
      {m.customer_pic && !bad
        ? <img src={m.customer_pic} alt={nm} onError={() => setBad(true)} className="h-full w-full rounded-full object-cover" />
        : <span className="grid h-full w-full place-items-center rounded-full text-[13px] font-extrabold text-white" style={{ background: avColor(nm) }}>{nm.slice(0, 1).toUpperCase()}</span>}
      <span className="absolute -bottom-0.5 -right-0.5 grid h-4 w-4 place-items-center rounded-full border-2 border-[#11151E]" style={{ background: chOf(m.channel).bg }}>{MARK[m.channel] && <span className="grid h-full w-full place-items-center [&_svg]:h-[9px] [&_svg]:w-[9px]">{MARK[m.channel]}</span>}</span>
    </span>
  );
};

type Cust = { name?: string; phone?: string; email?: string; area?: string; orders?: Array<{ no: number; at: string; total: number; status: string; courier: string; items: string }>; viewed?: Array<{ name: string; times: number; price: number | null }> } | null;

/** CUSTOMER CARD — only for the shop's owner / order staff / admin (the RPC checks) */
const CustomerCard: React.FC<{ m: HubMsg; storeIds: string[]; shopUrl: string }> = ({ m, storeIds, shopUrl }) => {
  const [c, setC] = useState<Cust>(null);
  const [busy, setBusy] = useState(true);
  const phone0 = phoneIn(`${m.customer_name || ''} ${m.channel === 'whatsapp' ? m.body : ''}`);
  const email0 = m.channel === 'email' ? emailIn(m.customer_name || '') : '';
  useEffect(() => {
    let live = true;
    setBusy(true);
    if (!storeIds.length) { setBusy(false); setC(null); return; }
    void supabase.rpc('inbox_customer', { p_stores: storeIds, p_chat: m.channel === 'website' ? m.visitor || null : null, p_phone: phone0 || null, p_email: email0 || null })
      .then(({ data }) => { if (live) { setC((data as Cust) || null); setBusy(false); } });
    return () => { live = false; };
  }, [m.id, storeIds.join(','), phone0, email0]); // eslint-disable-line react-hooks/exhaustive-deps
  const name = c?.name || (m.channel === 'website' ? '' : nameOf(m));
  const phone = c?.phone || phone0;
  const email = c?.email || email0;
  const top = c?.viewed?.[0];
  const hi = `আসসালামু আলাইকুম${name ? ' ' + name : ''}!`;
  const msg = top
    ? `${hi} আপনি আমাদের দোকানে "${top.name}" দেখেছিলেন${top.price ? ` — দাম ৳${bnNum(Number(top.price).toLocaleString('en-IN'))}` : ''}। চাইলে এখনই অর্ডার করতে পারেন: ${shopUrl}\nকোনো প্রশ্ন থাকলে জানাবেন।`
    : `${hi} আমাদের দোকান থেকে বলছি। কোনো সাহায্য লাগলে জানাবেন: ${shopUrl}`;
  const wa = phone ? `https://wa.me/88${phone.replace(/\D/g, '').replace(/^88/, '')}?text=${encodeURIComponent(msg)}` : '';
  const mail = email ? `mailto:${email}?subject=${encodeURIComponent(top ? top.name : 'আমাদের দোকান থেকে')}&body=${encodeURIComponent(msg)}` : '';
  const kv = (k: string, v?: string) => v ? <p className="flex justify-between gap-2 border-b border-white/[0.06] py-1 text-[12px]"><span className="text-[10px] font-extrabold tracking-wider text-slate-400">{k}</span><span className="truncate text-slate-100">{v}</span></p> : null;
  return (
    <div className="border border-white/[0.08] bg-[#0d1119] p-3 text-slate-200" data-testid="inbox-customer">
      <div className="flex items-center gap-2.5">
        <Face m={m} size={44} />
        <div className="min-w-0"><b className="block truncate text-[14px] text-white">{name || 'Website visitor'}</b>
          <span className="text-[10.5px] font-bold" style={{ color: chOf(m.channel).k === 'instagram' ? '#e11d74' : (chOf(m.channel).bg as string) }}>{chOf(m.channel).name}</span>{c?.orders?.length ? <span className="ml-1.5 text-[10.5px] font-bold text-violet-300">· Website customer</span> : null}</div>
      </div>
      {busy ? <p className="mt-2 flex items-center gap-1.5 text-[11.5px] text-slate-400"><Loader2 className="h-3 w-3 animate-spin" /> খুঁজছি…</p> : (
        <>
          <div className="mt-2">{kv('PHONE', phone)}{kv('EMAIL', email)}{kv('AREA', c?.area || '')}</div>
          {!!c?.orders?.length && (<><p className="mt-2 text-[10.5px] font-extrabold tracking-wider text-violet-300">ORDERS ({bnNum(c.orders.length)})</p>
            {c.orders.map((o) => <p key={o.no} className="mt-1 border border-white/[0.06] px-2 py-1 text-[12px]">#{o.no} · {o.items} · ৳{bnNum(Number(o.total).toLocaleString('en-IN'))}<span className={`block text-[10.5px] font-bold ${/deliver|complete/i.test(o.status) ? 'text-emerald-400' : /cancel|return/i.test(o.status) ? 'text-rose-400' : 'text-amber-400'}`}>{o.status}{o.courier ? ' · ' + o.courier : ''} · {new Date(o.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span></p>)}</>)}
          {!!c?.viewed?.length && (<><p className="mt-2 text-[10.5px] font-extrabold tracking-wider text-violet-300">LOOKED AT</p>
            {c.viewed.map((v) => <p key={v.name} className="mt-1 border border-white/[0.06] px-2 py-1 text-[12px]">{v.name}<span className="block text-[10.5px] text-slate-400">{v.price ? `৳${bnNum(Number(v.price).toLocaleString('en-IN'))} · ` : ''}{bnNum(v.times)} বার দেখেছেন</span></p>)}</>)}
          {!c?.orders?.length && !c?.viewed?.length && <p className="mt-2 text-[11.5px] text-slate-400">এই কাস্টমারের আগের অর্ডার বা দেখা প্রোডাক্ট এখনো পাওয়া যায়নি।</p>}
          <div className="mt-2.5 grid grid-cols-3 gap-1.5 text-[11px] font-extrabold">
            <a href={wa || undefined} target="_blank" rel="noopener noreferrer" aria-disabled={!wa} className={`py-2 text-center text-white ${wa ? 'bg-green-600' : 'pointer-events-none bg-green-600/30'}`}>WHATSAPP</a>
            <a href={mail || undefined} aria-disabled={!mail} className={`py-2 text-center text-white ${mail ? 'bg-amber-600' : 'pointer-events-none bg-amber-600/30'}`}>EMAIL</a>
            <a href={phone ? `tel:${phone}` : undefined} aria-disabled={!phone} className={`py-2 text-center text-white ${phone ? 'bg-blue-600' : 'pointer-events-none bg-blue-600/30'}`}>CALL</a>
          </div>
          {(wa || mail) && <p className="mt-1.5 text-[10.5px] leading-snug text-slate-400">চাপলে {top ? 'দেখা প্রোডাক্টের নাম আর দামসহ' : ''} একটা তৈরি মেসেজ খুলবে — আপনি দেখে নিজে পাঠাবেন।</p>}
        </>
      )}
    </div>
  );
};

/** the conversation: website chat = both sides (rose_chat); others = this customer's messages on that channel */
const Thread: React.FC<{ m: HubMsg; businessId: string | null }> = ({ m, businessId }) => {
  const [rows, setRows] = useState<Array<{ me: boolean; body: string; at: string }>>([]);
  useEffect(() => {
    let live = true;
    const go = async () => {
      if (m.channel === 'website' && m.storeId && m.visitor) {
        const { data } = await supabase.from('rose_chat').select('sender,body,created_at').eq('store_id', m.storeId).eq('visitor', m.visitor).order('created_at', { ascending: false }).limit(40);
        if (live) setRows(((data as Array<{ sender: string; body: string; created_at: string }>) || []).reverse().map((r) => ({ me: r.sender !== 'customer', body: r.body, at: r.created_at })));
      } else if (businessId) {
        let q = supabase.from('business_messages').select('direction,body,created_at').eq('business_id', businessId).eq('channel', m.channel);
        q = m.customer_name ? q.eq('customer_name', m.customer_name) : q.eq('id', m.id);
        const { data } = await q.order('created_at', { ascending: false }).limit(40);
        if (live) setRows(((data as Array<{ direction: string; body: string; created_at: string }>) || []).reverse().map((r) => ({ me: r.direction !== 'in', body: r.body, at: r.created_at })));
      }
    };
    void go();
    return () => { live = false; };
  }, [m.id, businessId]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="max-h-[360px] space-y-1.5 overflow-y-auto bg-black/10 p-2.5" data-testid="inbox-thread">
      {rows.map((r, i) => (
        <p key={i} className={`max-w-[85%] whitespace-pre-wrap break-words px-2.5 py-1.5 text-[12.5px] leading-snug ${r.me ? 'ml-auto bg-violet-600 text-white' : 'border border-white/[0.08] bg-[#151a26] text-slate-100'}`}>
          {r.body}<span className="mt-0.5 block text-[9.5px] opacity-60">{when(r.at)}</span>
        </p>
      ))}
      {!rows.length && <p className="text-[12px] text-slate-400">{m.body}</p>}
    </div>
  );
};

export const InboxHub: React.FC<{
  msgs: HubMsg[]; wide: boolean; boxW: number; admin: boolean; businessId: string | null; storeIds: string[]; shopUrl: string;
  openId: string; onOpen: (m: HubMsg) => void; topExtra?: React.ReactNode;
}> = ({ msgs, wide, boxW, admin, businessId, storeIds, shopUrl, openId, onOpen, topExtra }) => {
  const [chan, setChan] = useState<Key | ''>(() => (openId ? 'all' : ''));
  const [pcChan, setPcChan] = useState<Key>('all');
  const [q, setQ] = useState('');
  const cnt = useMemo(() => {
    const n: Record<string, number> = {}, t: Record<string, number> = {};
    for (const m of msgs) { t[m.channel] = (t[m.channel] || 0) + 1; t.all = (t.all || 0) + 1; if (m.status === 'new') { n[m.channel] = (n[m.channel] || 0) + 1; n.all = (n.all || 0) + 1; } }
    return { n, t };
  }, [msgs]);
  const today = useMemo(() => msgs.filter((m) => new Date(m.created_at).toDateString() === new Date().toDateString()).length, [msgs]);
  const list = (k: Key) => msgs.filter((m) => (k === 'all' || m.channel === k) && (!q || `${m.customer_name || ''} ${m.body}`.toLowerCase().includes(q.toLowerCase())));
  const open = msgs.find((m) => m.id === openId) || null;

  const stat = (label: string, v: number, red = false) => (
    <div className="flex-1 border border-white/[0.08] bg-[#11151E] px-2.5 py-1.5"><p className="text-[9.5px] font-extrabold tracking-wider text-slate-400">{label}</p><b className={`text-[17px] ${red ? 'text-rose-400' : 'text-white'}`}>{v}</b></div>
  );
  const bar = (c: typeof CHS[number], i: number, on: boolean, click: () => void) => (
    <button key={c.k} type="button" onClick={click} data-testid={`inbox-ch-${c.k}`}
      className={`flex w-full items-center gap-2.5 border px-2.5 py-2 text-left ${on ? 'border-green-500/70 bg-green-500/10' : 'border-white/[0.08] bg-[#11151E]'}`}>
      <span className="w-5 text-[10.5px] font-bold text-slate-500">{String(i + 1).padStart(2, '0')}</span>
      <Tile k={c.k} />
      <span className="min-w-0 flex-1"><span className="block text-[13px] font-extrabold leading-tight text-white">{c.name}</span><span className="block border-t border-white/[0.06] pt-0.5 text-[11px] text-slate-400">{c.soon && !cnt.t[c.k] ? c.soon : c.tag}</span></span>
      {!!cnt.n[c.k] && <span className="rounded-full bg-rose-500 px-1.5 text-[11px] font-extrabold text-white">{cnt.n[c.k]}</span>}
      <span className="text-[11px] font-bold text-slate-400">{cnt.t[c.k] || (c.soon ? '—' : 0)}</span>
      {!wide && <span className="text-[14px] text-slate-500">{on ? '⌄' : '›'}</span>}
    </button>
  );
  const chatRow = (m: HubMsg, full = true) => (
    <button key={m.id} type="button" onClick={() => onOpen(m)} data-testid="inbox-row"
      className={`flex w-full items-center gap-2.5 border px-2.5 py-2 text-left ${openId === m.id ? 'border-violet-500/70 bg-violet-500/10' : m.status === 'new' ? 'border-sky-500/40 bg-sky-500/[0.07]' : 'border-white/[0.08] bg-[#11151E]'} ${full ? '' : ''}`}>
      <Face m={m} />
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline gap-2"><b className="truncate text-[13px] text-white">{nameOf(m)}</b><span className="ml-auto shrink-0 text-[10px] text-slate-400">{when(m.created_at)}</span></span>
        <span className="block truncate text-[12px] text-slate-300">{m.body}</span>
      </span>
      {m.status === 'new' && <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-rose-500" aria-label="new" />}
    </button>
  );
  const openBox = (m: HubMsg) => (
    <div className="space-y-1.5" data-testid="inbox-open">
      <CustomerCard m={m} storeIds={storeIds} shopUrl={shopUrl} />
      <Thread m={m} businessId={businessId} />
      <MiraDraft m={m} canSend={!admin} />
    </div>
  );
  const empty = (k: Key) => <p className="border border-white/[0.08] bg-[#11151E] px-3 py-2 text-[12px] text-slate-400">{k === 'instagram' ? 'Meta যাচাই পাস হলে Instagram-এর মেসেজ এখানে আসবে।' : 'এখানে এখনো কোনো মেসেজ নেই।'}</p>;

  const stats = (
    <div className="flex gap-1.5">{stat('NEW', cnt.n.all || 0, true)}{stat('TODAY', today)}{wide && stat('TOTAL', cnt.t.all || 0)}{stat('WAITING', msgs.filter((m) => m.status === 'new' && m.channel !== 'email').length, true)}</div>
  );

  if (!wide) {
    // PHONE: one channel open at a time, its chats right under it, same width as the bars
    return (
      <div className="space-y-1.5" data-testid="inbox-hub">
        {stats}{topExtra}
        {CHS.map((c, i) => (
          <React.Fragment key={c.k}>
            {bar(c, i, chan === c.k, () => setChan(chan === c.k ? '' : c.k))}
            {chan === c.k && (
              <div className="space-y-1.5">
                {list(c.k).length ? list(c.k).slice(0, 80).map((m) => (
                  <React.Fragment key={m.id}>{chatRow(m)}{openId === m.id && openBox(m)}</React.Fragment>
                )) : empty(c.k)}
              </div>
            )}
          </React.Fragment>
        ))}
      </div>
    );
  }
  // PC: bars · chats · conversation (+ customer card beside it when there is room)
  const four = boxW >= 1250;
  const cur = list(pcChan);
  return (
    <div className="space-y-2" data-testid="inbox-hub">
      {stats}{topExtra}
      <div className="grid gap-2" style={{ gridTemplateColumns: four ? '230px 300px minmax(0,1fr) 270px' : '220px 280px minmax(0,1fr)' }}>
        <div className="space-y-1.5">{CHS.map((c, i) => bar(c, i, pcChan === c.k, () => setPcChan(c.k)))}</div>
        <div className="min-w-0 space-y-1.5">
          <label className="flex items-center gap-1.5 border border-white/[0.08] bg-[#11151E] px-2 py-1.5"><Search className="h-3.5 w-3.5 text-slate-400" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="নাম বা মেসেজ দিয়ে খুঁজুন…" className="min-w-0 flex-1 bg-transparent text-[12.5px] text-white outline-none" /></label>
          <div className="max-h-[640px] space-y-1.5 overflow-y-auto">{cur.length ? cur.slice(0, 150).map((m) => chatRow(m, false)) : empty(pcChan)}</div>
        </div>
        <div className="min-w-0 space-y-1.5">
          {open ? (<>{!four && <CustomerCard m={open} storeIds={storeIds} shopUrl={shopUrl} />}<Thread m={open} businessId={businessId} /><MiraDraft m={open} canSend={!admin} /></>)
            : <p className="border border-dashed border-white/15 px-3 py-6 text-center text-[12.5px] text-slate-400">বাঁ দিক থেকে একটা চ্যাট বেছে নিন।</p>}
        </div>
        {four && <div className="min-w-0">{open ? <CustomerCard m={open} storeIds={storeIds} shopUrl={shopUrl} /> : null}</div>}
      </div>
    </div>
  );
};
