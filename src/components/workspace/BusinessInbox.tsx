import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Copy, Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { startFbConnect } from '../../lib/fbConnect';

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
 */
type Msg = { id: string; channel: string; body: string; customer_name: string | null; status: string | null; created_at: string };
type Ch = 'all' | 'whatsapp' | 'messenger' | 'email';

const CH: Record<Exclude<Ch, 'all'>, { label: string; dot: string; short: string }> = {
  whatsapp: { label: 'WHATSAPP', dot: 'bg-green-600', short: 'W' },
  messenger: { label: 'FACEBOOK PAGE', dot: 'bg-[#1877f2]', short: 'f' },
  email: { label: 'EMAIL', dot: 'bg-amber-600', short: '@' },
};
const ORDER: Array<Exclude<Ch, 'all'>> = ['whatsapp', 'messenger', 'email'];
const when = (s: string) => {
  const d = new Date(s);
  return d.toDateString() === new Date().toDateString()
    ? d.toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit' })
    : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
};

export const BusinessInbox: React.FC<{ ownerId?: string; businessId?: string; admin?: boolean }> = ({ ownerId, businessId, admin = false }) => {
  const [bid, setBid] = useState<string | null>(businessId || null);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [chan, setChan] = useState<Ch>('all');
  const [openId, setOpenId] = useState('');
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
        .in('channel', ORDER)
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

  const count = useMemo(() => {
    const c: Record<string, number> = { all: 0, whatsapp: 0, messenger: 0, email: 0 };
    msgs.forEach((m) => { if (m.status === 'new') { c.all++; c[m.channel]++; } });
    return c;
  }, [msgs]);

  const open = async (m: Msg) => {
    setOpenId(openId === m.id ? '' : m.id);
    // admin looking at a shop does not mark the owner's messages as seen
    if (m.status === 'new' && !admin) {
      setMsgs((l) => l.map((x) => (x.id === m.id ? { ...x, status: 'seen' } : x)));
      await supabase.from('business_messages').update({ status: 'seen' }).eq('id', m.id).eq('status', 'new');
    }
  };

  const card = 'rounded-2xl border border-[#22336e] bg-gradient-to-b from-[#0b1640] to-[#081233] p-3';
  const lab = 'mb-2 flex items-center gap-2 text-[11px] font-extrabold tracking-[0.14em] text-[#8ea0c8]';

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
    return (
      <button key={m.id} type="button" onClick={() => void open(m)} className={`flex w-full items-start gap-2.5 rounded-xl border p-2.5 text-left ${isNew ? 'border-sky-400/60 bg-[#0f2160]' : 'border-[#22336e] bg-[#0d1c52]'}`}>
        <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-[14px] font-extrabold text-white">
          {(m.customer_name || '?').slice(0, 1).toUpperCase()}
          <i className={`absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full border-2 border-[#0d1c52] text-[8px] font-bold not-italic text-white ${c.dot}`}>{c.short}</i>
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline gap-2">
            <b className="truncate text-[13px] text-white">{(m.customer_name || 'Customer').split(' · ')[0]}</b>
            <span className="ml-auto shrink-0 text-[11px] text-[#8ea0c8]">{when(m.created_at)}</span>
          </span>
          <span className={`block text-[12.5px] leading-snug text-slate-200 ${isOpen ? 'whitespace-pre-wrap break-words' : 'truncate'}`}>{m.body}</span>
          {isOpen && m.channel === 'email' && (m.customer_name || '').includes(' · ') && (
            <span className="mt-1 block truncate text-[11px] text-[#8ea0c8]">{(m.customer_name || '').split(' · ')[1]}</span>
          )}
        </span>
        {isNew && <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-sky-400" aria-label="new" />}
      </button>
    );
  };

  const empty = (c: Ch) => (
    <p className="px-1 py-2 text-[12px] text-slate-400">
      {c === 'whatsapp' ? 'ব্যবসার WhatsApp-এ নতুন মেসেজ এলে এখানে দেখাবে।' : c === 'messenger' ? 'Facebook Page-এ কেউ মেসেজ দিলে এখানে দেখাবে।' : c === 'email' ? 'ওয়েবসাইটের ই-মেইলে মেইল এলে এখানে দেখাবে।' : 'এখনো কোনো মেসেজ আসেনি।'}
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
    <div className={card}>
      <p className={lab}>CONNECT · ONE TIME</p>
      <div className={wide ? 'grid grid-cols-3 gap-2' : 'space-y-2'}>
        <button type="button" onClick={() => void connectNotify()} className="w-full rounded-xl bg-green-700 px-3 py-2.5 text-left text-[12.5px] font-extrabold text-white">
          CONNECT WHATSAPP<small className="block font-normal text-green-100">{isPhone ? 'business number · this phone' : 'on the phone app'}</small>
        </button>
        <button type="button" onClick={() => void connectPage()} className="w-full rounded-xl bg-[#1877f2] px-3 py-2.5 text-left text-[12.5px] font-extrabold text-white">
          CONNECT FACEBOOK PAGE<small className="block font-normal text-blue-100">page messages</small>
        </button>
        <div className="rounded-xl bg-amber-700 px-3 py-2.5 text-[12.5px] font-extrabold text-white">
          CONNECT EMAIL<small className="block font-normal text-amber-100">forward your website e-mail to</small>
          {mail && (
            <button type="button" onClick={() => void copyMail()} className="mt-1.5 flex w-full items-center gap-2 rounded-lg bg-black/25 px-2 py-1.5 text-left font-mono text-[11.5px] font-normal">
              <span className="min-w-0 flex-1 truncate">{mail}</span><Copy className="h-3.5 w-3.5 shrink-0" />
            </button>
          )}
        </div>
      </div>
      {note && <p className="mt-2 rounded-xl border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-[12px] leading-relaxed text-amber-100">{note}</p>}
    </div>
  );

  const list = (c: Ch) => {
    const l = msgs.filter((m) => c === 'all' || m.channel === c);
    return <div className="max-h-[620px] space-y-1.5 overflow-y-auto pr-0.5">{l.length ? l.map(row) : empty(c)}</div>;
  };

  return (
    <div ref={boxRef} className="space-y-3 text-white">
      {wide ? (
        <div className="grid grid-cols-3 gap-3">
          {ORDER.map((c) => (
            <div key={c} className={card + ' min-w-0'}>
              <p className={lab}>
                <span className={`flex h-5 w-5 items-center justify-center rounded-md text-[10px] text-white ${CH[c].dot}`}>{CH[c].short}</span>
                {CH[c].label}
                <span className={`ml-auto rounded-full px-2 text-[11px] ${count[c] ? 'bg-sky-500 text-white' : 'bg-slate-700 text-slate-300'}`}>{count[c]}</span>
              </p>
              {list(c)}
            </div>
          ))}
        </div>
      ) : (
        <div className={card}>
          <div className="mb-2.5 flex flex-wrap gap-1.5">
            {(['all', ...ORDER] as Ch[]).map((c) => (
              <button key={c} type="button" onClick={() => setChan(c)} className={`rounded-lg border px-2.5 py-1 text-[11.5px] font-extrabold ${chan === c ? 'border-sky-400 bg-sky-500/20 text-sky-100' : 'border-[#22336e] bg-[#0d1c52] text-slate-300'}`}>
                {c === 'all' ? 'ALL' : c === 'messenger' ? 'PAGE' : CH[c].label} {count[c] ? `· ${count[c]}` : ''}
              </button>
            ))}
          </div>
          {list(chan)}
        </div>
      )}
      {connect}
    </div>
  );
};
