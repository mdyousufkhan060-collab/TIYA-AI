import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Copy, Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { startFbConnect } from '../../lib/fbConnect';
import { RoseInboxLine, takeInboxOpen, useInboxOpenEvent, useWebChats } from './InboxExtras';
import { AdminInboxHub } from '../admin/AdminInboxHub'; // 🔒 Dec 22 2026: one INBOX design everywhere
import { InboxAsks } from './InboxAsks'; // 🔒 Dec 22 2026 (owner OK): MIRA's YES/NO questions inside INBOX
import { ShopLearned } from './MiraLearned'; // 🔒 Dec 30 2026 (owner OK): a shop without a Business Profile sees MIRA LEARNED too
import { ConnectChannels } from './ConnectChannels'; // 🔒 Dec 18 2026 (owner OK, Connect-channels-mockup-v2): INBOX › CONNECT ＋ // 🔒 Dec 18 2026 (owner OK, Inbox-customer-mockup-v2): the new INBOX look (InboxHub.tsx kept, unused) // 🔒 Dec 18 2026 (owner OK, Inbox-mockup-v2): channel bars, photos, customer card // 🔒 Dec 14 2026: website chat + ROSE line + MIRA DRAFT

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
type Msg = { id: string; channel: string; body: string; customer_name: string | null; customer_pic?: string | null; status: string | null; created_at: string; storeId?: string; visitor?: string };

const DB_CH = ['whatsapp', 'messenger', 'email', 'instagram', 'facebook_comment', 'youtube']; // Dec 18 2026: + Page comments, YouTube comments (only buying questions show)
export const BusinessInbox: React.FC<{ ownerId?: string; businessId?: string; admin?: boolean }> = ({ ownerId, businessId, admin = false }) => {
  const [bid, setBid] = useState<string | null>(businessId || null);
  const [dbMsgs, setMsgs] = useState<Msg[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [openId, setOpenId] = useState(takeInboxOpen);
  useInboxOpenEvent(setOpenId);
  const [mail, setMail] = useState('');
  const [showConnect, setShowConnect] = useState(false);
  const [opening, setOpening] = useState(false); // 🔒 Dec 18 2026 (owner OK): the bar presses in and spins at once
  const [note, setNote] = useState('');
  const boxRef = useRef<HTMLDivElement | null>(null);
  const [wide, setWide] = useState(false);
  const [boxW, setBoxW] = useState(0);
  useEffect(() => {
    const el = boxRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(([e]) => { setWide(e.contentRect.width >= 860); setBoxW(e.contentRect.width); });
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
        .select('id,channel,body,customer_name,customer_pic,status,created_at')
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

  // the business owner's shops (customer card: orders, looked-at products, shop link)
  const [shops, setShops] = useState<{ ids: string[]; url: string }>({ ids: [], url: 'https://www.myrosebd.com' });
  useEffect(() => {
    if (!bid) return;
    void (async () => {
      const { data: b } = await supabase.from('businesses').select('owner_id').eq('id', bid).maybeSingle();
      const own = (b as { owner_id?: string } | null)?.owner_id;
      if (!own) return;
      const { data: st } = await supabase.from('stores').select('id,slug,custom_domain,domain_ready,subdomain_ready').eq('owner_id', own).limit(5);
      const l = (st as Array<{ id: string; slug: string; custom_domain: string | null; domain_ready: boolean; subdomain_ready: boolean }>) || [];
      const f = l[0];
      setShops({ ids: l.map((x) => x.id), url: f ? (f.custom_domain && f.domain_ready ? `https://${f.custom_domain}` : f.subdomain_ready ? `https://${f.slug}.myrosebd.com` : `https://www.myrosebd.com/shop/${f.slug}`) : 'https://www.myrosebd.com' });
    })();
  }, [bid]);
  const { web } = useWebChats(bid);
  const msgs = useMemo(() => [...dbMsgs, ...web].sort((a, b) => b.created_at.localeCompare(a.created_at)), [dbMsgs, web]);
  const count = useMemo(() => {
    const c: Record<string, number> = { all: 0, whatsapp: 0, messenger: 0, email: 0, website: 0 };
    msgs.forEach((m) => { if (m.status === 'new') { c.all++; c[m.channel]++; } });
    return c;
  }, [msgs]);

  // Dec 18 2026: one row = one customer on one channel → opening it marks all its new messages seen
  const openConv = async (ids: string[], first: Msg) => {
    setOpenId(first.id);
    if (admin || first.channel === 'website') return;
    const fresh = dbMsgs.filter((x) => ids.includes(x.id) && x.status === 'new').map((x) => x.id);
    if (!fresh.length) return;
    setMsgs((l) => l.map((x) => (fresh.includes(x.id) ? { ...x, status: 'seen' } : x)));
    await supabase.from('business_messages').update({ status: 'seen' }).in('id', fresh).eq('status', 'new');
  };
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
      <div className="space-y-3">
      <div className={card + ' text-[13px] leading-relaxed text-slate-200'}>
        <p className={lab}>INBOX · BUSINESS</p>
        {admin
          ? 'এই দোকানের এখনো Business Profile নেই, তাই INBOX নেই।'
          : 'INBOX শুধু Business ব্যবহারকারীদের জন্য: ব্যবসার WhatsApp, Facebook Page আর ওয়েবসাইটের ই-মেইলের সব মেসেজ এক জায়গায়। Business নিলে আর Business Profile পূরণ করলে এখানে চালু হবে।'}
      </div>
      <ShopLearned ownerId={ownerId} />
      </div>
    );
  }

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

  // 🔒 Dec 22 2026 14:08 (owner: admin and the shops' INBOX must look the same): the same page as main admin 2.4 INBOX
  // (AdminInboxHub) for this business only, with its website chats, CONNECT ＋ and MIRA's YES/NO on top.
  const webRows = web.map((w) => ({ id: w.id, business_id: bid, channel: 'website', direction: 'in', body: w.body, customer_name: w.customer_name, sender_id: w.visitor || null, status: w.status, created_at: w.created_at, page_id: null, storeId: w.storeId, visitor: w.visitor }));
  return (
    <div ref={boxRef} className="space-y-2" data-testid="business-inbox">
      {showConnect && !admin && <ConnectChannels mail={mail} onClose={() => setShowConnect(false)} />}
      <AdminInboxHub businessId={bid} admin={admin} extra={webRows} shops={shops.ids} top={<div className="space-y-1.5">
        {!admin && <InboxAsks businessId={bid} />}
        {!admin && !showConnect && (
          <button type="button" onClick={() => setShowConnect(true)} data-testid="inbox-connect" className="flex w-full items-center gap-2 border border-violet-500 bg-violet-600 px-3 py-2 text-left text-white">
            <span className="text-[13px] font-extrabold">CONNECT ＋</span><span className="min-w-0 flex-1 truncate font-['Hind_Siliguri'] text-[12px] opacity-90">WhatsApp · Facebook · Instagram · YouTube · Email — সব এখানে লাগান</span>
          </button>
        )}
      </div>} />
    </div>
  );
};
