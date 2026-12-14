import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Copy, Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { startFbConnect } from '../../lib/fbConnect';
import { MiraDraft, RoseInboxLine, takeInboxOpen, useInboxOpenEvent, useWebChats } from './InboxExtras'; // 🔒 Dec 14 2026: website chat + ROSE line + MIRA DRAFT

/**
 * INBOX (owner MD YOUSUF KHAN OK, Dec 7 2026 19:47, mockup rose_business_inbox_mockup). Its own file.
 * One place for a business's messages: the business WhatsApp number, the Facebook Page's messages and the website
 * e-mail — never personal WhatsApp / Messenger / SMS. Business users only (RLS can_use_business).
 * Phone: filter chips (All · WhatsApp · Page · Email) and one list. PC (this panel ≥ 860 px wide): the 3 lists side by side.
 * The same page in the shop admin (INBOX bar), in ROSE (MY ROSE SHOP / MY WEBSITE › INBOX) and, for the owner of ROSE,
 * in Admin › Shops › All inbox (every business). Where messages come from today:
 *  · WhatsApp Business app + Meta Business Suite app on the owner's phone (ROSE Android, Notification access)
 *  · e-mail forwarded to <key>@inbox.myrosebd.com (edge function inbox-email)
 * After Meta verification the Page and WhatsApp come straight from Meta (fb-webhook) into the same list.
 * Dec 7 2026 23:06 (owner OK, inbox_livechat_mockup): light, international look — each column with its own coloured head
 * (WhatsApp green · Page blue · Email amber), rows with a round letter, name, last message, time and a blue NEW count;
 * CONNECT is one small line under the lists. Works in the light and the dark admin look. LOCKED.
 */
type Msg = { id: string; channel: string; body: string; customer_name: string | null; status: string | null; created_at: string; storeId?: string; visitor?: string };
type Ch = 'all' | 'whatsapp' | 'messenger' | 'email' | 'website';

const CH: Record<Exclude<Ch, 'all'>, { label: string; dot: string; short: string; color: string }> = {
  whatsapp: { label: 'WHATSAPP', dot: 'bg-green-600', short: 'W', color: '#16a34a' },
  messenger: { label: 'FACEBOOK PAGE', dot: 'bg-[#1877f2]', short: 'f', color: '#2563eb' },
  email: { label: 'EMAIL', dot: 'bg-amber-600', short: '@', color: '#d97706' },
  website: { label: 'WEBSITE CHAT', dot: 'bg-violet-600', short: 'W', color: '#7c3aed' },
};
const AV = ['#16a34a', '#0891b2', '#2563eb', '#7c3aed', '#be185d', '#d97706', '#475569'];
const avColor = (n: string) => AV[[...n].reduce((a, c) => a + c.charCodeAt(0), 0) % AV.length];
const ORDER: Array<Exclude<Ch, 'all'>> = ['whatsapp', 'messenger', 'email', 'website'];
const DB_CH = ['whatsapp', 'messenger', 'email'];
const when = (s: string) => {
  const d = new Date(s);
  return d.toDateString() === new Date().toDateString()
    ? d.toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit' })
    : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
};

export const BusinessInbox: React.FC<{ ownerId?: string; businessId?: string; admin?: boolean }> = ({ ownerId, businessId, admin = false }) => {
  const [bid, setBid] = useState<string | null>(businessId || null);
  const [dbMsgs, setMsgs] = useState<Msg[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [chan, setChan] = useState<Ch>('all');
  const [openId, setOpenId] = useState(takeInboxOpen);
  useInboxOpenEvent(setOpenId);
  const [mail, setMail] = useState('');
  const [note, setNote] = useState('');
  const boxRef = useRef<HTMLDivElement | null>(null);
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const el = boxRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(([e]) => setWide(e.contentRect.width >= 860));
    ro.observe(el);
    return () => ro.disconnect();
  }, [loaded, bid]);
  const isPhone = typeof window !== 'undefined' && Boolean(window.TiyaNative?.run);

  const load = useCallback(async () => {
    let id = businessId || null;
    if (!id && ownerId) {
      const { data } = await supabase.from('businesses').select('id').eq('owner_id', ownerId).limit(1).maybeSingle();
      id = (data as { id?: string } | null)?.id || null;
    }
    if (!id && !ownerId) {
      const { data } = await supabase.rpc('my_business_id');
      id = (data as string | null) || null;
    }
    setBid(id);
    if (id) {
      const { data } = await supabase
        .from('business_messages')
        .select('id,channel,body,customer_name,status,created_at')
        .eq('business_id', id)
        .eq('direction', 'in')
        .in('channel', DB_CH)
        .order('created_at', { ascending: false })
        .limit(300);
      setMsgs((data as Msg[]) || []);
      if (!admin || ownerId) {
        const { data: a } = await supabase.rpc('my_inbox_email', ownerId ? { p_owner: ownerId } : {});
        setMail((a as string | null) || '');
      }
    }
    setLoaded(true);
  }, [admin, businessId, ownerId]);

  useEffect(() => {
    void load();
  }, [load]);
  useEffect(() => {
    if (!bid) return;
    const ch = supabase
      .channel(`biz-inbox-${bid}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'business_messages', filter: `business_id=eq.${bid}` }, () => void load())
      .subscribe();
    return () => { void supabase.removeChannel(ch); };
  }, [bid, load]);

  const { web } = useWebChats(bid);
  const msgs = useMemo(() => [...dbMsgs, ...web].sort((a, b) => b.created_at.localeCompare(a.created_at)), [dbMsgs, web]);
  const count = useMemo(() => {
    const c: Record<string, number> = { all: 0, whatsapp: 0, messenger: 0, email: 0, website: 0 };
    msgs.forEach((m) => { if (m.status === 'new') { c.all++; c[m.channel]++; } });
    return c;
  }, [msgs]);

  const open = async (m: Msg) => {
    setOpenId(openId === m.id ? '' : m.id);
    // admin looking at a shop does not mark the owner's messages as seen
    if (m.status === 'new' && !admin && m.channel !== 'website') {
      setMsgs((l) => l.map((x) => (x.id === m.id ? { ...x, status: 'seen' } : x)));
      await supabase.from('business_messages').update({ status: 'seen' }).eq('id', m.id).eq('status', 'new');
    }
  };

  const card = 'border border-white/[0.08] bg-[#11151E] p-3';
  const lab = 'mb-2 flex items-center gap-2 text-[11px] font-extrabold tracking-[0.14em] text-slate-400';

  if (!loaded) return <p className="flex items-center gap-2 p-4 text-[13px] text-slate-400"><Loader2 className="h-4 w-4 animate-spin" /> Loading…</p>;
  if (!bid) {
    return (
      <div className={card + ' text-[13px] leading-relaxed text-slate-200'}>
        <p className={lab}>INBOX · BUSINESS</p>
        {admin
          ? 'এই দোকানের এখনো Business Profile নেই, তাই INBOX নেই।'
          : 'INBOX শুধু Business ব্যবহারকারীদের জন্য: ব্যবসার WhatsApp, Facebook Page আর ওয়েবসাইটের ই-মেইলের সব মেসেজ এক জায়গায়। Business নিলে আর Business Profile পূরণ করলে এখানে চালু হবে।'}
      </div>
    );
  }

  const row = (m: Msg) => {
    const c = CH[m.channel as Exclude<Ch, 'all'>] || CH.whatsapp;
    const isNew = m.status === 'new';
    const isOpen = openId === m.id;
    const nm = (m.customer_name || 'Customer').split(' · ')[0];
    return (
      <React.Fragment key={m.id}>
      <button type="button" onClick={() => void open(m)} className={`flex w-full items-start gap-2.5 border-b border-white/[0.06] px-3 py-2 text-left last:border-b-0 ${isNew ? 'bg-sky-500/10' : ''}`}>
        <span className="relative grid h-9 w-9 shrink-0 place-items-center rounded-full text-[13px] font-extrabold text-[#fff]" style={{ background: avColor(nm) }}>
          {nm.slice(0, 1).toUpperCase()}
          <i className={`absolute -bottom-0.5 -right-0.5 grid h-4 w-4 place-items-center rounded-full border-2 border-white text-[8px] font-bold not-italic text-white ${c.dot}`}>{c.short}</i>
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline gap-2">
            <b className="truncate text-[12.5px] text-white">{nm}</b>
            <span className="ml-auto shrink-0 text-[10px] text-slate-400">{when(m.created_at)}</span>
          </span>
          <span className={`block text-[12px] leading-snug text-slate-300 ${isOpen ? 'whitespace-pre-wrap break-words' : 'truncate'}`}>{m.body}</span>
          {isOpen && m.channel === 'email' && (m.customer_name || '').includes(' · ') && (
            <span className="mt-1 block truncate text-[11px] text-slate-400">{(m.customer_name || '').split(' · ')[1]}</span>
          )}
        </span>
        {isNew && <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-sky-500" aria-label="new" />}
      </button>
      {isOpen && <MiraDraft m={m} canSend={!admin} />}
      </React.Fragment>
    );
  };

  const empty = (c: Ch) => (
    <p className="px-1 py-2 text-[12px] text-slate-400">
      {c === 'whatsapp' ? 'ব্যবসার WhatsApp-এ নতুন মেসেজ এলে এখানে দেখাবে।' : c === 'messenger' ? 'Facebook Page-এ কেউ মেসেজ দিলে এখানে দেখাবে।' : c === 'email' ? 'ওয়েবসাইটের ই-মেইলে মেইল এলে এখানে দেখাবে।' : c === 'website' ? 'দোকানের ওয়েবসাইটের চ্যাটে কেউ লিখলে এখানে দেখাবে।' : 'এখনো কোনো মেসেজ আসেনি।'}
    </p>
  );

  const connectNotify = async () => {
    if (!window.TiyaNative?.run) {
      setNote('ফোনের ROSE অ্যাপ খুলে INBOX › CONNECT WHATSAPP চাপুন। ফোনে WhatsApp Business অ্যাপে আসা মেসেজ ROSE এখানে এনে দেবে।');
      return;
    }
    try { await window.TiyaNative.run(JSON.stringify({ action: 'request_permission', permission: 'notification_access' })); } catch { /* the phone shows its own screen */ }
    setNote('ফোনের সেটিংসে ROSE-এর Notification access চালু করুন। এরপর WhatsApp Business আর Meta Business Suite অ্যাপের মেসেজ এখানে আসবে, ব্যক্তিগত WhatsApp বা Messenger নয়।');
  };
  const connectPage = async () => {
    const err = await startFbConnect();
    setNote(err || 'Facebook-এ আপনার Page বেছে নিয়ে Allow চাপুন। এখন Page-এর মেসেজ আসে ফোনের Meta Business Suite অ্যাপ থেকে; Meta-র অনুমোদন পেলে সরাসরি আসবে।');
  };
  const copyMail = async () => {
    try { await navigator.clipboard.writeText(mail); setNote('ঠিকানা কপি হয়েছে। ওয়েবসাইটের ই-মেইলের Forwarding-এ এটা বসান।'); } catch { setNote(mail); }
  };

  const connect = !admin && (
    <div className="border border-dashed border-white/20 px-3 py-2">
      <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
        <b className="mr-1 text-slate-400">🔗 CONNECT</b>
        <button type="button" onClick={() => void connectNotify()} className="border border-green-600 px-2 py-1 font-extrabold text-green-600">WhatsApp {isPhone ? '· this phone' : '· phone app'}</button>
        <button type="button" onClick={() => void connectPage()} className="border border-[#2563eb] px-2 py-1 font-extrabold text-[#2563eb]">Facebook Page ＋</button>
        {mail && (
          <button type="button" onClick={() => void copyMail()} className="flex min-w-0 items-center gap-1.5 border border-amber-600 px-2 py-1 font-extrabold text-amber-600">
            Email · <span className="min-w-0 truncate font-mono font-normal">{mail}</span><Copy className="h-3 w-3 shrink-0" />
          </button>
        )}
      </div>
      {note && <p className="mt-2 border border-amber-400/40 bg-amber-400/10 px-3 py-2 text-[12px] leading-relaxed text-amber-700">{note}</p>}
    </div>
  );

  const list = (c: Ch) => {
    const l = msgs.filter((m) => c === 'all' || m.channel === c);
    return <div className="max-h-[620px] overflow-y-auto">{l.length ? l.map(row) : <div className="px-3">{empty(c)}</div>}</div>;
  };

  const total = msgs.length;
  return (
    <div ref={boxRef} className="space-y-2" data-testid="business-inbox">
      <div className="flex flex-wrap items-center gap-1.5">
        <p className="flex-1 px-1 text-[17px] font-extrabold text-white">Inbox</p>
        {!wide && (['all', ...ORDER] as Ch[]).map((c) => (
          <button key={c} type="button" onClick={() => setChan(c)} className={`border px-2.5 py-1 text-[11px] font-extrabold ${chan === c ? 'border-teal-600 bg-teal-600 text-white' : 'border-white/20 text-slate-300'}`}>
            {c === 'all' ? `ALL ${total}` : c === 'messenger' ? 'PAGE' : CH[c].label}{c !== 'all' && count[c] ? ` · ${count[c]}` : ''}
          </button>
        ))}
        {wide && <span className="border border-white/20 px-2.5 py-1 text-[11px] font-extrabold text-slate-300">ALL {total} · <span className="text-sky-500">NEW {count.all}</span></span>}
      </div>
      <RoseInboxLine counts={count} />
      {wide ? (
        <div className="grid grid-cols-4 gap-2.5">
          {ORDER.map((c) => (
            <div key={c} className="min-w-0 border border-white/[0.08] bg-[#11151E]">
              <p className="flex items-center gap-2 px-3 py-2 text-[11.5px] font-extrabold tracking-wider text-[#fff]" style={{ background: CH[c].color }}>
                {CH[c].label} · {msgs.filter((m) => m.channel === c).length}
                {count[c] > 0 && <span className="ml-auto rounded-full bg-white px-2 text-[10.5px] font-extrabold" style={{ color: CH[c].color }}>{count[c]} NEW</span>}
              </p>
              {list(c)}
            </div>
          ))}
        </div>
      ) : (
        <div className="border border-white/[0.08] bg-[#11151E]">{list(chan)}</div>
      )}
      {connect}
    </div>
  );
};
