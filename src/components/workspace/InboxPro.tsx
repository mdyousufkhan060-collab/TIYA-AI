/**
 * 🔒 Dec 18 2026 (owner OK, Inbox-customer-mockup-v2) — own file. The new INBOX look; BusinessInbox.tsx still loads the
 * messages (WhatsApp · Page/Messenger · Instagram · Email from business_messages, website chats from rose_chat) and hands
 * them here. Same everywhere: shop admin › INBOX, ROSE › MY ROSE SHOP / MY WEBSITE › INBOX, main admin › INBOX.
 *  · coloured head: NEW · WAITING · BUYERS · TODAY; search; channel chips; one row per customer per channel with the
 *    channel mark on the photo, a small photo when they sent one, the NEW count, and tags made from their own words:
 *    🔥 BUYER (asks price / order / stock / delivery) · 😟 UPSET (not received, broken, refund, late …)
 *  · tap → THE CUSTOMER: name, phone, area, the channels they used, ORDERS · BOUGHT · RETURN · SINCE, tabs
 *    ALL HISTORY (every channel + their orders, one timeline by day) · PHOTOS · ORDERS · LOOKED AT, and MIRA's reply
 *    (sent only when the owner presses send — MiraDraft, unchanged)
 *  · PC: channels & smart lists · rows · the talk + MIRA · the customer
 * Bell: every new message already makes a bell item that opens this exact chat (trigger _biz_msg_notify, notifyJump.ts),
 * and ROSE reads the new messages out (RoseInboxLine). Light / dark follow the page (adm-light / light-zone).
 * Customer data only through inbox_customer (owner, order staff or admin — the server checks).
 */
import { BrandLogo } from '../brand/BrandLogo';
import { InboxTabBar, CallsList, CallButtons, tabFit, type InboxTab } from './InboxTabs'; // 🔒 Dec 18 2026 (owner OK, Inbox-tabs-calls-mockup)
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useBackHandler } from '../../lib/backStack';
import { MiraDraft } from './InboxExtras';
import { photoUrl } from '../../lib/photoUrl';

export type ProMsg = { id: string; channel: string; body: string; customer_name: string | null; customer_pic?: string | null; status: string | null; created_at: string; storeId?: string; visitor?: string };
type K = 'all' | 'whatsapp' | 'messenger' | 'instagram' | 'youtube' | 'facebook_comment' | 'website' | 'email' | 'buyer' | 'upset' | 'waiting';
type Conv = { key: string; ch: string; name: string; last: ProMsg; msgs: ProMsg[]; fresh: number; buyer: boolean; upset: boolean; photo: string | null; pic: string | null };
type Cust = { name?: string; phone?: string; email?: string; area?: string; orders?: Array<{ no: number; at: string; total: number; status: string; courier: string; items: string }>; viewed?: Array<{ name: string; times: number; price?: number; img?: string }> } | null;
type Ev = { at: string; ch: string; me: boolean; body: string; kind: 'msg' | 'order'; photo?: string | null };

const CH: Record<string, { t: string; c: string; g: string }> = {
  whatsapp: { t: 'WhatsApp', c: '#25d366', g: '✆' },
  messenger: { t: 'Messenger', c: 'linear-gradient(135deg,#00b2ff,#a334fa)', g: 'ϟ' },
  instagram: { t: 'Instagram', c: 'radial-gradient(circle at 30% 110%,#fdcf58,#f77737 25%,#e1306c 55%,#833ab4 85%)', g: '◎' },
  website: { t: 'Website', c: '#0d9488', g: '◍' },
  email: { t: 'Email', c: '#f59e0b', g: '✉' },
  facebook_comment: { t: 'Comments', c: '#64748b', g: '❝' },
  youtube: { t: 'YouTube', c: '#ff0033', g: '▶' },
};
const chOf = (k: string) => CH[k] || CH.website;
const BUY = /(দাম|কত\s*টাকা|কত\?|price|prize|অর্ডার|order|নিব|নেব|নিতে চাই|available|আছে\s*\?|স্টক|stock|ডেলিভারি|delivery|কিনতে|buy|সাইজ|size|কালার|color|colour)/i;
const UPSET = /(আসেনি|পাইনি|পাই নাই|খারাপ|নষ্ট|ফেরত|রিফান্ড|refund|ঠকা|বাজে|problem|সমস্যা|দেরি|late|ফালতু|ভুয়া|fake|কমপ্লেইন|complain|ভাঙ্গা|ভাঙা|broken|wrong|ভুল)/i;
const SYS_WHO = /^(facebook|meta|meta\s+business\s+suite|whatsapp|whatsapp\s+business|your\s+product\s+is\s+approved)$/i; // \s: the app writes a no-break space
const CODE = /(\botp\b|one[- ]?time (pass|code)|verification code|security code|login code|reset code|password|confirmation code|ওটিপি|পাসওয়ার্ড|ভেরিফিকেশন কোড)/i;
const JUNK = (m: ProMsg) => (m.channel === 'whatsapp' || m.channel === 'messenger') && (SYS_WHO.test((m.customer_name || '').trim()) || CODE.test(m.body || ''));
const PIC = /(https?:\/\/\S+\.(?:jpe?g|png|webp|gif)(?:\?\S*)?)/i;
const isPhoto = (b: string) => /📷|\[(photo|image|ছবি)\]|^ছবি$/i.test(b || '') || PIC.test(b || '');
const picIn = (b: string) => ((b || '').match(PIC) || [null])[0];
const nameOf = (m: ProMsg) => (m.customer_name || 'Customer').split(' · ')[0].replace(/(?:\+?88)?0?1[3-9]\d{8}/g, '').replace(/[\s,;:-]+$/, '').trim() || 'Customer';
const phoneIn = (t: string) => ((t || '').replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d))).replace(/(\d)[\s\u00a0-]+(?=\d)/g, '$1').match(/(?:\+?88)?01[3-9]\d{8}/) || [''])[0].replace(/^\+?88/, '');
const emailIn = (t: string) => ((t || '').match(/[\w.+-]+@[\w-]+\.[\w.-]+/) || [''])[0];
const bn = (n: number | string) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
const tk = (n: number) => '৳' + Math.round(n).toLocaleString('en-IN');
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const ago = (s: string) => {
  const m = Math.max(0, Math.round((Date.now() - new Date(s).getTime()) / 60000));
  if (m < 60) return `${m || 1}m`;
  if (m < 1440) return `${Math.round(m / 60)}h`;
  const d = new Date(s); return `${d.getDate()} ${MON[d.getMonth()]}`;
};
const AV = ['#16a34a', '#db2777', '#7c3aed', '#ea580c', '#0891b2', '#2563eb', '#475569'];
const avBg = (n: string) => { const c = AV[[...n].reduce((a, x) => a + x.charCodeAt(0), 0) % AV.length]; return `linear-gradient(135deg, ${c}cc, ${c})`; };

function useLight(ref: React.RefObject<HTMLDivElement | null>) {
  const [l, setL] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const frame = el.closest('.rose-adm') || el.closest('.light-zone') || document.body;
    const read = () => setL(Boolean(el.closest('.adm-light') || el.closest('.light-zone')));
    read();
    const mo = new MutationObserver(read);
    mo.observe(frame, { attributes: true, attributeFilter: ['class'] });
    return () => mo.disconnect();
  }, [ref]);
  return l;
}

// 🔒 Dec 18 2026 (owner OK, Logos-fast-connect-mockup): the companies' own logos (BrandLogo.tsx); website / email keep the tile
const Mark: React.FC<{ ch: string; size?: number; ring?: string }> = ({ ch, size = 18, ring }) => (['whatsapp', 'messenger', 'instagram', 'youtube', 'facebook', 'facebook_comment', 'tiktok'].includes(ch)
  ? <BrandLogo k={ch} size={size} ring={ring} style={{ background: '#fff' }} /> :
  <span className="inline-grid shrink-0 place-items-center rounded-full font-black text-white" style={{ width: size, height: size, fontSize: size * 0.55, background: chOf(ch).c, border: ring ? `2.5px solid ${ring}` : undefined, borderRadius: ch === 'instagram' ? size * 0.32 : '50%' }}>{chOf(ch).g}</span>);
const Face: React.FC<{ name: string; pic?: string | null; ch?: string; size?: number; ring: string }> = ({ name, pic, ch, size = 46, ring }) => {
  const [bad, setBad] = useState(false);
  return (
    <span className="relative shrink-0" style={{ width: size, height: size }}>
      {pic && !bad
        ? <img src={photoUrl(pic)} alt="" referrerPolicy="no-referrer" onError={() => setBad(true)} className="h-full w-full rounded-full object-cover" />
        : <span className="grid h-full w-full place-items-center rounded-full font-extrabold text-white" style={{ background: avBg(name), fontSize: size * 0.38 }}>{(name[0] || '?').toUpperCase()}</span>}
      {ch && <span className="absolute -right-1 -bottom-1"><Mark ch={ch} size={Math.round(size * 0.42)} ring={ring} /></span>}
    </span>
  );
};

export const InboxPro: React.FC<{
  msgs: ProMsg[]; admin: boolean; businessId: string | null; storeIds: string[]; shopUrl: string;
  openId: string; onOpen: (ids: string[], first: ProMsg) => void; onClose: () => void; top?: React.ReactNode; bottom?: React.ReactNode;
}> = ({ msgs, admin, businessId, storeIds, openId, onOpen, onClose, top, bottom }) => {
  const box = useRef<HTMLDivElement | null>(null);
  const light = useLight(box);
  const [w, setW] = useState(0);
  useEffect(() => {
    const el = box.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const [k, setK] = useState<K>('all');
  const [tab, setTab] = useState<InboxTab>('messages');
  const [q, setQ] = useState('');
  const T = light
    ? { bg: '#f6f7fb', card: '#ffffff', line: '#e8ebf2', tx: '#0f172a', mut: '#64748b', soft: '#f1f5f9', inB: '#f1f5f9', ring: '#ffffff', ev: '#f8fafc' }
    : { bg: 'transparent', card: '#0f141d', line: 'rgba(255,255,255,.08)', tx: '#e2e8f0', mut: '#94a3b8', soft: 'rgba(255,255,255,.06)', inB: '#1e293b', ring: '#0b0f17', ev: '#0f141d' };
  const strong = light ? '#0f172a' : '#ffffff';

  // one row per customer per channel
  const convs = useMemo(() => {
    const map = new Map<string, Conv>();
    for (const m of msgs) {
      // Dec 18 2026 (owner): from comments (Page / YouTube) only the ones asking to buy come in
      if ((m.channel === 'facebook_comment' || m.channel === 'youtube') && !BUY.test(m.body || '')) continue;
      if (JUNK(m)) continue; // Dec 18 2026 (admin check): app status lines and login codes saved before Dec 14 are not customers
      const key = m.channel === 'website' ? `web:${m.storeId}:${m.visitor}` : `${m.channel}:${m.customer_name || m.id}`;
      let c = map.get(key);
      if (!c) { c = { key, ch: m.channel, name: nameOf(m), last: m, msgs: [], fresh: 0, buyer: false, upset: false, photo: null, pic: m.customer_pic || null }; map.set(key, c); }
      c.msgs.push(m);
      if (m.status === 'new') c.fresh += 1;
      if (BUY.test(m.body || '')) c.buyer = true;
      if (UPSET.test(m.body || '')) c.upset = true;
      if (!c.photo && isPhoto(m.body || '')) c.photo = picIn(m.body) || '📷';
      if (!c.pic && m.customer_pic) c.pic = m.customer_pic;
      if (m.created_at > c.last.created_at) c.last = m;
    }
    return [...map.values()].sort((a, b) => b.last.created_at.localeCompare(a.last.created_at));
  }, [msgs]);
  const today = new Date().toDateString();
  const stats = {
    fresh: msgs.filter((m) => m.status === 'new' && !JUNK(m)).length,
    waiting: convs.filter((c) => c.fresh > 0 && Date.now() - new Date(c.last.created_at).getTime() > 10 * 60000).length,
    buyers: convs.filter((c) => c.buyer).length,
    today: msgs.filter((m) => !JUNK(m) && new Date(m.created_at).toDateString() === today).length,
  };
  const count = (x: K) => convs.filter((c) => fit(c, x)).length;
  function fit(c: Conv, x: K) {
    if (x === 'all') return true;
    if (x === 'buyer') return c.buyer;
    if (x === 'upset') return c.upset;
    if (x === 'waiting') return c.fresh > 0;
    return c.ch === x;
  }
  const countTab = (t: InboxTab) => convs.filter((c) => tabFit(c, t)).length;
  const list = convs.filter((c) => fit(c, k) && tabFit(c, tab) && (!q || `${c.name} ${c.msgs.map((m) => m.body).join(' ')}`.toLowerCase().includes(q.toLowerCase())));
  const cur = convs.find((c) => c.msgs.some((m) => m.id === openId)) || null;
  const wide = w >= 1100, mid = w >= 820 && !wide;
  useBackHandler(Boolean(cur) && !wide && !mid, onClose, 6);

  const head = (
    <div className="rounded-b-[26px] rounded-t-2xl px-4 pt-3.5 pb-5 text-white" style={{ background: 'linear-gradient(135deg,#ec4899,#8b5cf6 55%,#3b82f6)' }} data-testid="inbox-head">
      <p className="text-[16px] font-extrabold">INBOX <span className="font-['Hind_Siliguri'] text-[12px] font-semibold opacity-90">সব জায়গার মেসেজ এক জায়গায়</span></p>
      <div className="mt-2.5 grid grid-cols-4 gap-1.5">
        {[['NEW', stats.fresh], ['WAITING', stats.waiting], ['BUYERS', stats.buyers], ['TODAY', stats.today]].map(([a, b]) => (
          <div key={a} className="rounded-xl px-2 py-1.5" style={{ background: 'rgba(255,255,255,.18)' }}><p className="text-[8.5px] font-extrabold opacity-90">{a}</p><b className="text-[16px]">{b}</b></div>
        ))}
      </div>
    </div>
  );
  const search = (
    <div className="relative z-[1] -mt-3.5 mx-3 rounded-2xl px-3 py-2.5" style={{ background: T.card, boxShadow: '0 8px 20px rgba(15,23,42,.08)', border: `1px solid ${T.line}` }}>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="🔍 নাম · ফোন · মেসেজ খুঁজুন" data-testid="inbox-search"
        className="w-full bg-transparent text-[12.5px] outline-none" style={{ color: strong }} />
    </div>
  );
  const chip = (x: K, label: React.ReactNode, mark?: string) => (
    <button key={x} type="button" onClick={() => setK(x)} data-testid={`inbox-chip-${x}`} className="flex shrink-0 items-center gap-1.5 rounded-full py-1 pr-2.5 pl-1.5 text-[10.5px] font-extrabold"
      style={k === x ? { background: light ? '#0f172a' : '#ffffff', color: light ? '#fff' : '#0f172a' } : { background: T.card, color: strong, border: `1px solid ${T.line}` }}>
      {mark ? <Mark ch={mark} size={18} /> : <span className="w-1" />}{label}
      <i className="rounded-full px-1.5 text-[9px] not-italic" style={{ background: k === x ? 'rgba(127,127,127,.25)' : T.soft, color: k === x ? 'inherit' : T.mut }}>{count(x)}</i>
    </button>
  );
  const chips = (
    <div className="flex gap-1.5 overflow-x-auto px-3 py-2" style={{ scrollbarWidth: 'none' }}>
      {chip('all', 'ALL')}
      {(['whatsapp', 'messenger', 'instagram', 'youtube', 'facebook_comment', 'website', 'email'] as K[]).map((x) => chip(x, chOf(x).t, x))}
      {chip('buyer', '🔥 Buyers')}{/* Dec 18 2026: Upset is a tab now (InboxTabs.tsx) */}
    </div>
  );
  const tag = (t: string, bg: string, c: string) => <span className="ml-1.5 rounded-md px-1.5 py-px align-[1px] text-[8.5px] font-extrabold" style={{ background: bg, color: c }}>{t}</span>;
  const row = (c: Conv) => {
    const sel = cur?.key === c.key;
    return (
      <button key={c.key} type="button" onClick={() => onOpen(c.msgs.map((m) => m.id), c.last)} data-testid="inbox-row"
        className="flex w-full items-center gap-2.5 rounded-[18px] p-2.5 text-left"
        style={{ background: T.card, border: sel ? '2px solid #ec4899' : `1px solid ${c.fresh ? '#fbcfe8' : T.line}`, boxShadow: c.fresh ? '0 6px 16px rgba(236,72,153,.10)' : undefined }}>
        <Face name={c.name} pic={c.pic} ch={c.ch} ring={T.card} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[12.8px] font-extrabold" style={{ color: strong }}>{c.name}{c.buyer && tag('🔥 BUYER', '#fee2e2', '#dc2626')}{c.upset && tag('😟 UPSET', '#fef3c7', '#b45309')}</span>
          <span className="block truncate text-[11.5px]" style={{ color: c.fresh ? strong : T.mut, fontWeight: c.fresh ? 600 : 400 }}>{c.last.body}</span>
        </span>
        {c.photo && (c.photo.startsWith('http')
          ? <img src={c.photo} alt="" className="h-9 w-9 shrink-0 rounded-[9px] object-cover" />
          : <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[9px] text-[13px]" style={{ background: 'linear-gradient(135deg,#334155,#94a3b8)' }}>📷</span>)}
        <span className="shrink-0 text-right">
          <span className="block text-[9.5px] font-bold" style={{ color: T.mut }}>{ago(c.last.created_at)}</span>
          {c.fresh > 0 && <span className="mt-0.5 inline-grid h-[18px] min-w-[18px] place-items-center rounded-full px-1 text-[9.5px] font-extrabold text-white" style={{ background: '#ec4899' }}>{c.fresh}</span>}
        </span>
      </button>
    );
  };
  const rows = (
    <div className="space-y-1.5 px-3 pb-2">
      {!list.length && <p className="rounded-2xl p-4 text-center font-['Hind_Siliguri'] text-[12.5px]" style={{ background: T.card, color: T.mut }}>{k === 'instagram' ? 'Meta যাচাই পাস হলে Instagram-এর মেসেজ এখানে আসবে।' : k === 'youtube' ? 'শীঘ্রই: YouTube ভিডিওর নিচে যারা দাম / অর্ডার জানতে চায়, সেই কমেন্ট এখানে আসবে। CONNECT ＋ › YouTube দেখুন।' : 'এখানে এখনো কোনো মেসেজ নেই।'}</p>}
      {list.some((c) => c.fresh) && <p className="px-1 pt-1 text-[10px] font-extrabold tracking-wider" style={{ color: T.mut }}>NEW · {list.filter((c) => c.fresh).length}</p>}
      {list.filter((c) => c.fresh).slice(0, 100).map(row)}
      {list.some((c) => !c.fresh) && <p className="px-1 pt-2 text-[10px] font-extrabold tracking-wider" style={{ color: T.mut }}>EARLIER</p>}
      {list.filter((c) => !c.fresh).slice(0, 150).map(row)}
    </div>
  );

  const tabBar = <InboxTabBar tab={tab} setTab={setTab} count={countTab} light={light} line={T.line} mut={T.mut} />;
  const body = tab === 'calls' ? <CallsList convs={convs} storeIds={storeIds} q={q} T={T} strong={strong} /> : rows;
  const customer = cur ? <CustomerPane key={cur.key} c={cur} convs={convs} admin={admin} businessId={businessId} storeIds={storeIds} T={T} strong={strong} light={light} wide={wide} split={w >= 1400} onBack={onClose} /> : null;

  // ---------- PC ----------
  if (wide || mid) {
    const nav = (
      <div className="space-y-1 rounded-2xl p-2.5" style={{ background: T.card, border: `1px solid ${T.line}` }}>
        <p className="px-1 pb-1 text-[10px] font-extrabold tracking-wider" style={{ color: T.mut }}>CHANNELS</p>
        {([['all', '📥 ALL', ''], ...(['whatsapp', 'messenger', 'instagram', 'youtube', 'facebook_comment', 'website', 'email'] as const).map((x) => [x, chOf(x).t, x])] as Array<[K, string, string]>).map(([x, t, m]) => (
          <button key={x} type="button" onClick={() => setK(x)} className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left text-[12.5px] font-extrabold" style={{ color: strong, background: k === x ? (light ? 'linear-gradient(135deg,#fdf2f8,#ede9fe)' : 'rgba(236,72,153,.14)') : 'transparent' }}>
            {m && <Mark ch={m} size={18} />}{t}<em className="ml-auto rounded-full px-1.5 text-[10px] not-italic" style={{ background: k === x ? '#ec4899' : T.soft, color: k === x ? '#fff' : T.mut }}>{count(x)}</em>
          </button>
        ))}
        <p className="px-1 pt-3 pb-1 text-[10px] font-extrabold tracking-wider" style={{ color: T.mut }}>SMART</p>
        {([['buyer', '🔥 Buyers']] as Array<[K, string]>) /* Dec 18 2026: Upset + Waiting are the UPSET / NO REPLY tabs now */.map(([x, t]) => (
          <button key={x} type="button" onClick={() => setK(x)} className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left text-[12.5px] font-extrabold" style={{ color: strong, background: k === x ? T.soft : 'transparent' }}>{t}<em className="ml-auto rounded-full px-1.5 text-[10px] not-italic" style={{ background: T.soft, color: T.mut }}>{count(x)}</em></button>
        ))}
      </div>
    );
    return (
      <div ref={box} className="space-y-2" data-testid="inbox-pro" style={{ color: T.tx }}>
        {head}{top}
        <InboxTabBar pc tab={tab} setTab={setTab} count={countTab} light={light} line={T.line} mut={T.mut} card={T.card} />
        <div className="grid items-start gap-3" style={{ gridTemplateColumns: wide ? '210px 380px minmax(0,1fr)' : '320px minmax(0,1fr)' }}>
          {wide && nav}
          <div className="min-w-0 rounded-2xl pt-4" style={{ gridColumn: tab === 'calls' ? 'span 2' : undefined, background: light ? '#eef1f7' : 'rgba(255,255,255,.02)' }}>
            {search}{!wide && tab !== 'calls' && chips}
            <div className="mt-2 max-h-[calc(100dvh-260px)] overflow-y-auto">{body}</div>
          </div>
          {tab !== 'calls' && <div className="min-w-0">{customer || <div className="grid h-72 place-items-center rounded-3xl text-center font-['Hind_Siliguri'] text-[14px]" style={{ border: `2px dashed ${T.line}`, color: T.mut }}>বাঁ দিক থেকে একটা মেসেজ বেছে নিন — সেই কাস্টমারের সব কিছু এখানে আসবে</div>}</div>}
        </div>
        {bottom}
      </div>
    );
  }
  // ---------- phone ----------
  return (
    <div ref={box} data-testid="inbox-pro" style={{ color: T.tx }}>
      {cur ? customer : (<>{head}{search}<div className="mt-1">{tabBar}</div>{tab !== 'calls' && chips}{top && <div className="px-3 pb-2">{top}</div>}{body}{bottom}</>)}
    </div>
  );
};

/** THE CUSTOMER: everything they said anywhere, their orders, photos, what they looked at, and MIRA's reply */
const CustomerPane: React.FC<{
  c: Conv; convs: Conv[]; admin: boolean; businessId: string | null; storeIds: string[]; T: Record<string, string>; strong: string; light: boolean; wide: boolean; split?: boolean; onBack: () => void;
}> = ({ c, convs, admin, businessId, storeIds, T, strong, light, wide, split, onBack }) => {
  const [info, setInfo] = useState<Cust>(null);
  const [evs, setEvs] = useState<Ev[]>([]);
  const [tab, setTab] = useState<'all' | 'photos' | 'orders' | 'looked'>('all');
  const phone0 = phoneIn(`${c.last.customer_name || ''} ${c.ch === 'whatsapp' ? c.msgs.map((m) => m.body).join(' ') : ''}`);
  const email0 = c.ch === 'email' ? emailIn(c.last.customer_name || '') : '';
  // the same person on other channels: same name, or the same phone in their name
  const related = useMemo(() => convs.filter((x) => x.key === c.key || (x.ch !== 'website' && c.ch !== 'website' && (x.name === c.name || (phone0 && (x.last.customer_name || '').includes(phone0))))), [convs, c.key]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    let live = true;
    void (async () => {
      if (storeIds.length) {
        const { data } = await supabase.rpc('inbox_customer', { p_stores: storeIds, p_chat: c.ch === 'website' ? c.last.visitor || null : null, p_phone: phone0 || null, p_email: email0 || null });
        if (live) setInfo((data as Cust) || null);
      }
      const out: Ev[] = [];
      if (c.ch === 'website' && c.last.storeId && c.last.visitor) {
        const { data } = await supabase.from('rose_chat').select('sender,body,created_at').eq('store_id', c.last.storeId).eq('visitor', c.last.visitor).order('created_at', { ascending: false }).limit(60);
        ((data as Array<{ sender: string; body: string; created_at: string }>) || []).forEach((r) => out.push({ at: r.created_at, ch: 'website', me: r.sender !== 'customer', body: r.body, kind: 'msg', photo: picIn(r.body) }));
      }
      const names = [...new Set(related.filter((x) => x.ch !== 'website').map((x) => x.last.customer_name).filter(Boolean))] as string[];
      if (businessId && names.length) {
        const { data } = await supabase.from('business_messages').select('channel,direction,body,created_at').eq('business_id', businessId).in('customer_name', names).order('created_at', { ascending: false }).limit(150);
        ((data as Array<{ channel: string; direction: string; body: string; created_at: string }>) || []).forEach((r) => out.push({ at: r.created_at, ch: r.channel, me: r.direction !== 'in', body: r.body, kind: 'msg', photo: picIn(r.body) }));
      }
      if (live) setEvs(out);
    })();
    return () => { live = false; };
  }, [c.key, businessId, storeIds.join(',')]); // eslint-disable-line react-hooks/exhaustive-deps

  const orders = info?.orders || [];
  const all = useMemo(() => {
    const o: Ev[] = orders.map((x) => ({ at: x.at, ch: 'website', me: false, kind: 'order', body: `অর্ডার #${x.no} · ${x.items} · ${tk(Number(x.total))} · ${x.status}${x.courier ? ' · ' + x.courier : ''}` }));
    return [...evs, ...o].sort((a, b) => a.at.localeCompare(b.at));
  }, [evs, orders]); // eslint-disable-line react-hooks/exhaustive-deps
  const photos = all.filter((e) => e.kind === 'msg' && !e.me && (e.photo || isPhoto(e.body)));
  const chans = [...new Set([...related.map((x) => x.ch), ...(orders.length ? ['website'] : [])])];
  const bought = orders.filter((o) => !/cancel|return/i.test(o.status)).reduce((a, o) => a + Number(o.total), 0);
  const returned = orders.filter((o) => /return/i.test(o.status)).length;
  const first = all[0]?.at || c.last.created_at;
  const name = info?.name || c.name;
  const card: React.CSSProperties = { background: T.card, border: `1px solid ${T.line}`, borderRadius: 18 };

  let lastDay = '';
  const timeline = (list: Ev[]) => list.map((e, i) => {
    const d = new Date(e.at);
    const day = d.toDateString() === new Date().toDateString() ? 'আজ' : `${d.getDate()} ${MON[d.getMonth()]}`;
    const sep = day !== lastDay ? (lastDay = day, <p key={'d' + i} className="my-1.5 text-center"><span className="rounded-full px-2.5 py-0.5 text-[9px] font-extrabold" style={{ background: T.soft, color: T.mut }}>{day}</span></p>) : null;
    const time = d.toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit' });
    if (e.kind === 'order') return (<React.Fragment key={i}>{sep}<div className="my-1.5 flex items-center gap-2 rounded-2xl px-2.5 py-2 text-[11.5px]" style={{ background: T.ev, border: `1px dashed ${light ? '#cbd5e1' : '#334155'}`, color: strong }}><span className="grid h-7 w-7 shrink-0 place-items-center rounded-[9px] text-[14px]" style={{ background: 'rgba(13,148,136,.2)' }}>🛒</span><span className="min-w-0 flex-1">{e.body}</span></div></React.Fragment>);
    return (
      <React.Fragment key={i}>{sep}
        <div className={`my-1 max-w-[82%] rounded-2xl px-3 py-2 text-[12px] leading-snug ${e.me ? 'ml-auto' : ''}`}
          style={e.me ? { background: 'linear-gradient(135deg,#be185d,#7c3aed)', color: '#fff', borderTopRightRadius: 5 } : { background: T.inB, color: strong, borderTopLeftRadius: 5 }}>
          <span className="whitespace-pre-wrap break-words">{e.body}</span>
          {e.photo && <img src={e.photo} alt="" className="mt-1.5 max-h-40 rounded-xl object-cover" />}
          <span className="mt-1 flex items-center gap-1 text-[8.5px] opacity-70" style={{ justifyContent: e.me ? 'flex-end' : 'flex-start' }}><Mark ch={e.ch} size={12} /> {chOf(e.ch).t} · {time}</span>
        </div>
      </React.Fragment>
    );
  });

  const profile = (
    <div className="flex items-center gap-3 rounded-[22px] p-3.5" style={{ background: light ? 'linear-gradient(135deg,#fdf2f8,#eef2ff)' : 'linear-gradient(140deg,#1e1b4b,#0f172a 60%,#134e4a)', border: `1px solid ${T.line}` }}>
      <Face name={name} pic={c.pic} size={58} ring={T.card} />
      <div className="min-w-0">
        <p className="text-[15px] font-extrabold" style={{ color: strong }}>{name}{c.buyer && <span className="ml-1.5 rounded-md bg-red-100 px-1.5 text-[8.5px] font-extrabold text-red-600">🔥 BUYER</span>}{c.upset && <span className="ml-1.5 rounded-md bg-amber-100 px-1.5 text-[8.5px] font-extrabold text-amber-700">😟 UPSET</span>}</p>
        <p className="text-[11px]" style={{ color: T.mut }}>{[info?.phone || phone0, info?.area, info?.email || email0].filter(Boolean).join(' · ') || 'ফোন নম্বর এখনো জানা নেই'}</p>
        {(info?.phone || phone0) && <div className="mt-1.5"><CallButtons phone={String(info?.phone || phone0)} /></div>}
        <div className="mt-1.5 flex flex-wrap gap-1">{chans.map((x) => <span key={x} className="flex items-center gap-1 rounded-lg px-1.5 py-0.5 text-[9.5px] font-extrabold" style={{ background: T.soft, color: strong }}><Mark ch={x} size={13} />{chOf(x).t}</span>)}</div>
      </div>
    </div>
  );
  const kpis = (
    <div className="grid grid-cols-4 gap-1.5">
      {[['ORDERS', String(orders.length)], ['BOUGHT', tk(bought)], ['RETURN', String(returned)], ['SINCE', `${MON[new Date(first).getMonth()]} '${String(new Date(first).getFullYear()).slice(2)}`]].map(([a, b]) => (
        <div key={a} className="rounded-xl px-2 py-1.5" style={card}><p className="text-[8px] font-extrabold" style={{ color: T.mut }}>{a}</p><b className="text-[12.5px]" style={{ color: strong }}>{b}</b></div>
      ))}
    </div>
  );
  const tabs = (
    <div className="flex gap-1 rounded-xl p-1" style={{ background: T.soft }}>
      {([['all', 'ALL HISTORY'], ['photos', `PHOTOS · ${photos.length}`], ['orders', `ORDERS · ${orders.length}`], ['looked', 'LOOKED AT']] as const).map(([x, t]) => (
        <button key={x} type="button" onClick={() => setTab(x)} className="flex-1 rounded-lg py-1.5 text-[9.5px] font-extrabold" style={tab === x ? { background: T.card, color: strong } : { color: T.mut }}>{t}</button>
      ))}
    </div>
  );
  const body = tab === 'all' ? (all.length ? timeline(all) : <p className="py-3 text-[12px]" style={{ color: T.mut }}>{c.last.body}</p>)
    : tab === 'photos' ? (photos.length ? <div className="grid grid-cols-3 gap-1.5">{photos.map((e, i) => e.photo ? <img key={i} src={e.photo} alt="" className="aspect-square w-full rounded-xl object-cover" /> : <div key={i} className="grid aspect-square place-items-center rounded-xl text-[11px]" style={{ background: T.soft, color: T.mut }}>📷 {chOf(e.ch).t}</div>)}</div> : <p className="py-3 font-['Hind_Siliguri'] text-[12px]" style={{ color: T.mut }}>এখনো কোনো ছবি পাঠাননি।</p>)
    : tab === 'orders' ? (orders.length ? orders.map((o) => <p key={o.no} className="border-b py-1.5 text-[12px]" style={{ borderColor: T.line, color: strong }}>🛒 #{o.no} · {o.items} · {tk(Number(o.total))} <span style={{ color: T.mut }}>· {o.status}{o.courier ? ' · ' + o.courier : ''}</span></p>) : <p className="py-3 font-['Hind_Siliguri'] text-[12px]" style={{ color: T.mut }}>এই দোকানে এখনো অর্ডার দেননি।</p>)
    : (info?.viewed?.length ? info.viewed.map((v) => <p key={v.name} className="border-b py-1.5 text-[12px]" style={{ borderColor: T.line, color: strong }}>👀 {v.name}{v.times > 1 ? ` ×${v.times}` : ''}{v.price ? <span style={{ color: T.mut }}> · {tk(Number(v.price))}</span> : null}</p>) : <p className="py-3 font-['Hind_Siliguri'] text-[12px]" style={{ color: T.mut }}>ওয়েবসাইটে কী দেখেছেন এখনো জানা নেই।</p>);
  const mira = <div className="rounded-[18px] p-1" style={{ border: '1.5px solid #f472b6', background: T.card }}><MiraDraft m={c.last} canSend={!admin} bare /></div>;

  if (split) {
    // big PC: the talk + MIRA in the middle, the customer on the right (photos, orders, looked at)
    const side = (t: string, el: React.ReactNode) => <div className="rounded-[18px] p-2.5" style={card}><p className="mb-1 text-[10px] font-extrabold tracking-wider" style={{ color: T.mut }}>{t}</p>{el}</div>;
    return (
      <div className="grid items-start gap-3" style={{ gridTemplateColumns: 'minmax(0,1fr) 300px' }} data-testid="inbox-customer">
        <div className="space-y-2.5">
          <div className="max-h-[calc(100dvh-330px)] overflow-y-auto rounded-[18px] p-3" style={card}>{all.length ? timeline(all) : <p className="text-[12px]" style={{ color: T.mut }}>{c.last.body}</p>}</div>
          {mira}
        </div>
        <div className="space-y-2.5">
          {profile}{kpis}
          {side(`PHOTOS · ${photos.length}`, photos.length ? <div className="grid grid-cols-3 gap-1.5">{photos.slice(0, 9).map((e, i) => e.photo ? <img key={i} src={e.photo} alt="" className="aspect-square w-full rounded-xl object-cover" /> : <div key={i} className="grid aspect-square place-items-center rounded-xl text-[10px]" style={{ background: T.soft, color: T.mut }}>📷</div>)}</div> : <p className="font-['Hind_Siliguri'] text-[11.5px]" style={{ color: T.mut }}>এখনো কোনো ছবি নেই</p>)}
          {side(`ORDERS · ${orders.length}`, orders.length ? orders.map((o) => <p key={o.no} className="py-0.5 text-[11.5px]" style={{ color: strong }}>🛒 #{o.no} · {o.items} · {tk(Number(o.total))} <span style={{ color: T.mut }}>· {o.status}</span></p>) : <p className="font-['Hind_Siliguri'] text-[11.5px]" style={{ color: T.mut }}>এখনো অর্ডার নেই</p>)}
          {side('LOOKED AT ON THE WEBSITE', info?.viewed?.length ? info.viewed.map((v) => <p key={v.name} className="py-0.5 text-[11.5px]" style={{ color: strong }}>👀 {v.name}{v.times > 1 ? ` ×${v.times}` : ''}</p>) : <p className="font-['Hind_Siliguri'] text-[11.5px]" style={{ color: T.mut }}>এখনো জানা নেই</p>)}
        </div>
      </div>
    );
  }
  return (
    <div className="space-y-2.5 p-0.5" data-testid="inbox-customer">
      {!wide && <button type="button" onClick={onBack} className="px-1 text-[13px] font-extrabold" style={{ color: '#ec4899' }}>← INBOX</button>}
      {profile}{kpis}{tabs}
      <div className="max-h-[52vh] overflow-y-auto rounded-[18px] p-2.5" style={card}>{body}</div>
      {mira}
    </div>
  );
};
