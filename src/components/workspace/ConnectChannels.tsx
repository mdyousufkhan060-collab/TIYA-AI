/**
 * 🔒 Dec 18 2026 (owner OK, Connect-channels-mockup-v2) — own file. INBOX › CONNECT ＋ : one page to add every place
 * customers write from. Same page in the shop admin INBOX, ROSE › MY ROSE SHOP / MY WEBSITE › INBOX and the main
 * admin › INBOX (MY ROSE BD's own). Cards: WhatsApp Business · Facebook Page · Messenger · Instagram · YouTube ·
 * Website chat · Email — status CONNECTED / NOT ADDED / AFTER META / SOON / AUTO ON, the connected account, easy steps.
 *  · Facebook: Meta's own login page (startFbConnect → fb-page) — no password ever reaches ROSE; DISCONNECT = fb-page.
 *  · WhatsApp: the ROSE phone app reads the WhatsApp Business notifications (Notification access) — TEST shows the
 *    last message time. Direct Meta (Cloud API) later.
 *  · Email: the forward address (my_inbox_email). Website chat: on by itself when there is a shop.
 *  · YouTube: comments (YouTube has no private messages) — SOON until Google's side is ready.
 * Status comes from my_channels() (owner only, never a token). Light / dark follow the page.
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { startFbConnect, onFbDone } from '../../lib/fbConnect';
import { BrandLogo } from '../brand/BrandLogo'; // 🔒 Dec 18 2026 (owner OK): the companies' own logos
import { photoUrl } from '../../lib/photoUrl';
import { sayMetaWait } from '../../lib/metaWaitVoice'; // 🔒 Dec 18 2026: ROSE tells why it isn't on yet

type St = { pages: Array<{ name: string; picture: string | null; page_id: string; at: string }>; last: Record<string, string>; shops: number; business: boolean };
type K = 'whatsapp' | 'facebook' | 'messenger' | 'instagram' | 'youtube' | 'website' | 'email';

const LOOK: Record<K, { t: string; g: string; bg: string; sh: string }> = {
  whatsapp: { t: 'WhatsApp Business', g: '✆', bg: '#25d366', sh: '#25d366' },
  facebook: { t: 'Facebook Page', g: 'f', bg: '#1877f2', sh: '#1877f2' },
  messenger: { t: 'Messenger', g: 'ϟ', bg: 'linear-gradient(135deg,#00b2ff,#a334fa)', sh: '#8b5cf6' },
  instagram: { t: 'Instagram', g: '◎', bg: 'radial-gradient(circle at 30% 110%,#fdcf58,#f77737 25%,#e1306c 55%,#833ab4 85%)', sh: '#e1306c' },
  youtube: { t: 'YouTube', g: '▶', bg: '#ff0033', sh: '#ff0033' },
  website: { t: 'Website chat', g: '◍', bg: '#0d9488', sh: '#0d9488' },
  email: { t: 'Email', g: '✉', bg: '#f59e0b', sh: '#f59e0b' },
};
const ORDER: K[] = ['whatsapp', 'facebook', 'messenger', 'instagram', 'youtube', 'website', 'email'];
const bn = (n: number | string) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
const agoBn = (s?: string) => {
  if (!s) return '';
  const m = Math.max(1, Math.round((Date.now() - new Date(s).getTime()) / 60000));
  return m < 60 ? `${bn(m)} মিনিট আগে` : m < 1440 ? `${bn(Math.round(m / 60))} ঘণ্টা আগে` : `${bn(Math.round(m / 1440))} দিন আগে`;
};

export const ConnectChannels: React.FC<{ mail: string; onClose: () => void }> = ({ mail, onClose }) => {
  const box = useRef<HTMLDivElement | null>(null);
  const [light, setLight] = useState(false);
  useEffect(() => { const el = box.current; if (el) setLight(Boolean(el.closest('.adm-light') || el.closest('.light-zone'))); }, []);
  // 🔒 Dec 18 2026 (owner OK, Logos-fast-connect-mockup: "চাপ দিলে অনেকক্ষণ পরে আসে"): the last answer shows at once
  // (kept in this browser, only counts and page names), the page scrolls into view, cards shimmer until the answer
  const [st, setSt] = useState<St | null>(() => { try { const c = localStorage.getItem('rose_channels_cache'); return c ? (JSON.parse(c) as St) : null; } catch { return null; } });
  useEffect(() => { box.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, []);
  const [fbWait, setFbWait] = useState(false);
  const [open, setOpen] = useState<K | ''>('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState('');
  const load = useCallback(async () => {
    const { data } = await supabase.rpc('my_channels');
    const v = (data as St) || { pages: [], last: {}, shops: 0, business: false };
    setSt(v);
    try { localStorage.setItem('rose_channels_cache', JSON.stringify({ ...v, pages: (v.pages || []).map((p) => ({ ...p, picture: null })) })); } catch { /* fine */ }
    return v;
  }, []);
  useEffect(() => { void load(); }, [load]);
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(([e]) => setWide(e.contentRect.width >= 900));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const T = light
    ? { card: '#ffffff', line: '#edf0f6', strong: '#0f172a', mut: '#64748b', soft: '#f1f5f9', acct: '#f8fafc' }
    : { card: '#0e131c', line: 'rgba(255,255,255,.07)', strong: '#ffffff', mut: '#94a3b8', soft: 'rgba(255,255,255,.07)', acct: 'rgba(255,255,255,.04)' };
  const page = st?.pages?.[0];
  const status = (k: K): [string, string, string] => {
    const s = st;
    if (!s) return ['…', T.soft, T.mut];
    if (k === 'whatsapp') return s.last.whatsapp ? ['● CONNECTED', '#dcfce7', '#15803d'] : ['NOT ADDED', T.soft, T.mut];
    if (k === 'facebook') return s.pages.length ? ['● CONNECTED', '#dcfce7', '#15803d'] : ['NOT ADDED', T.soft, T.mut];
    if (k === 'messenger') return s.last.messenger ? ['● ON', '#dcfce7', '#15803d'] : ['⏳ AFTER META', '#fef3c7', '#b45309'];
    if (k === 'instagram') return s.last.instagram ? ['● ON', '#dcfce7', '#15803d'] : ['⏳ AFTER META', '#fef3c7', '#b45309'];
    if (k === 'youtube') return ['SOON', '#fee2e2', '#dc2626'];
    if (k === 'website') return s.shops ? ['AUTO ON', '#e0e7ff', '#4338ca'] : ['NO SHOP', T.soft, T.mut];
    return s.last.email ? ['● CONNECTED', '#dcfce7', '#15803d'] : ['NOT ADDED', T.soft, T.mut];
  };
  const on = (k: K) => status(k)[0].startsWith('●') || status(k)[0] === 'AUTO ON';
  const done = ORDER.filter(on).length;

  // 🔒 Dec 18 2026 (owner: "কানেক্ট হয় না"): Facebook opens BESIDE ROSE (new tab / PC browser / phone's Chrome); ROSE waits
  // here, checks every 3 s for 5 min, and the moment the Page is saved the card turns CONNECTED ✓
  const connectFb = async () => {
    setBusy('fb'); setNote('');
    const before = st?.pages?.[0]?.at || '';
    const e = await startFbConnect();
    setBusy('');
    if (e) return setNote(e);
    setFbWait(true);
    const t0 = Date.now();
    const tick = async () => {
      const v = await load();
      if (v.pages?.[0]?.at && v.pages[0].at !== before) { setFbWait(false); setNote(`✓ Facebook যুক্ত হয়েছে: ${v.pages.map((p) => p.name).join(', ')}`); return; }
      if (Date.now() - t0 < 300000) window.setTimeout(() => void tick(), 3000); else setFbWait(false);
    };
    window.setTimeout(() => void tick(), 3000);
  };
  useEffect(() => onFbDone((m) => { setFbWait(false); setNote(m); void load(); }), [load]);
  const disconnectFb = async () => {
    if (!window.confirm('Facebook Page খুলে দেবেন? পেজের খবর আর আসবে না।')) return;
    setBusy('fb');
    await supabase.functions.invoke('fb-page', { body: { action: 'disconnect' } });
    setBusy(''); void load();
  };
  const waPhone = async () => {
    if (!window.TiyaNative?.run) return setNote('যে ফোনে WhatsApp Business চলে, সেই ফোনে ROSE অ্যাপ খুলে INBOX › CONNECT ＋ › WhatsApp চাপুন।');
    try { await window.TiyaNative.run(JSON.stringify({ action: 'request_permission', permission: 'notification_access' })); } catch { /* the phone shows its own screen */ }
    setNote('ফোনের সেটিংসে ROSE-এর Notification access চালু করুন। তারপর নিজের নম্বরে একটা টেস্ট মেসেজ পাঠান।');
  };
  const copyMail = async () => { try { await navigator.clipboard.writeText(mail); setNote('ঠিকানা কপি হয়েছে। দোকানের ইমেইলের Forwarding-এ এটা বসান।'); } catch { setNote(mail); } };

  const steps: Record<K, Array<[string, string]>> = {
    whatsapp: [['ফোনে ROSE অ্যাপ খুলুন', 'যে ফোনে WhatsApp Business চলে'], ['“মেসেজ দেখার অনুমতি” চালু করুন', 'Settings › Notification access › ROSE ✓'], ['একটা টেস্ট মেসেজ পাঠান', 'INBOX-এ এলে ✓ লাগানো — ROSE নিজে কখনো মেসেজ পাঠায় না']],
    facebook: [['CONNECT চাপুন — Facebook-এর নিজের পাতা খুলবে', 'পাসওয়ার্ড সেখানে, ROSE কখনো দেখে না'], ['নিজের পেজ বাছুন', 'যে পেজের মেসেজ আনতে চান'], ['Allow চাপুন', 'ফিরে এলে এখানে ✓ CONNECTED']],
    messenger: [['আগে Facebook Page লাগান', 'উপরের কার্ড'], ['Meta যাচাই শেষ হলে নিজে থেকে চালু হবে', 'ততদিন Page-এর মেসেজ আসে ফোনের ROSE অ্যাপ দিয়ে (Meta Business Suite)']],
    instagram: [['Instagram-কে Facebook Page-এর সাথে যুক্ত করুন', 'Instagram › Settings › Accounts Center'], ['Meta যাচাই শেষ হলে DM নিজে থেকে আসবে', 'কিছু চাপতে হবে না']],
    youtube: [['YouTube-এ ইনবক্স নেই, তাই আসবে কমেন্ট', 'যে কমেন্টে দাম / অর্ডার / কোথায় পাব জানতে চায় — শুধু সেগুলো'], ['শীঘ্রই: “Sign in with Google” চাপবেন, চ্যানেল বেছে Allow', 'MIRA উত্তর লিখবে, আপনি SEND চাপলে তবেই যাবে']],
    website: [['দোকানের চ্যাট নিজে থেকে চালু', 'কিছু করতে হবে না']],
    email: [['নিচের ঠিকানা কপি করুন', mail || '—'], ['দোকানের ইমেইলের Forwarding-এ বসান', 'Hostinger / Gmail / cPanel › Forwarding'], ['একটা টেস্ট মেইল পাঠান', 'INBOX-এ এলে ✓ লাগানো']],
  };
  const action = (k: K): Array<[string, () => void, string]> => {
    if (k === 'facebook') return page ? [['DISCONNECT', () => void disconnectFb(), '']] : [[busy === 'fb' ? '◌ খুলছে…' : fbWait ? '◌ Facebook-এ অনুমতি দিন…' : 'CONNECT ＋', () => void connectFb(), '#1877f2']];
    if (k === 'whatsapp') return [[on(k) ? 'TEST ✓' : 'CONNECT ＋', () => void waPhone(), on(k) ? '' : '#25d366']];
    if (k === 'email') return mail ? [['COPY ADDRESS', () => void copyMail(), on(k) ? '' : '#f59e0b']] : [];
    if (k === 'instagram' && !on(k)) return [['কীভাবে ›', () => { setOpen(open === k ? '' : k); void sayMetaWait(k); }, '']];
    if (k === 'messenger' && !on(k)) return [['কীভাবে চলে ›', () => { setOpen(open === k ? '' : k); void sayMetaWait(k); }, '']];
    if (k === 'youtube') return [['কীভাবে চলবে ›', () => setOpen(open === k ? '' : k), '']];
    return [];
  };
  const acct = (k: K): React.ReactNode => {
    if (!st) return null;
    const row = (letter: string, bg: string, a: string, b: string, pic?: string | null) => (
      <div className="mx-3 mb-2.5 flex items-center gap-2 rounded-[14px] px-2.5 py-2 text-[11px]" style={{ background: T.acct, border: `1px dashed ${T.line}` }}>
        {pic ? <img src={photoUrl(pic)} alt="" className="h-6 w-6 rounded-full object-cover" /> : ['f', '✆', '✉', 'ϟ'].includes(letter) ? <BrandLogo k={({ f: 'facebook', '✆': 'whatsapp', '✉': 'email', 'ϟ': 'messenger' } as Record<string, string>)[letter]} size={24} /> : <span className="grid h-6 w-6 place-items-center rounded-full text-[11px] font-black text-white" style={{ background: bg }}>{letter}</span>}
        <span className="min-w-0 flex-1"><b className="block truncate text-[11.5px]" style={{ color: T.strong }}>{a}</b><span className="text-[10px]" style={{ color: T.mut }}>{b}</span></span>
        <span className="font-extrabold text-green-500">✓</span>
      </div>
    );
    if (k === 'facebook' && page) return row('f', '#1877f2', page.name, st.pages.length > 1 ? `আরো ${bn(st.pages.length - 1)}টা পেজ` : 'পেজ লাগানো আছে', page.picture);
    if (k === 'whatsapp' && st.last.whatsapp) return row('✆', '#25d366', 'WhatsApp Business', `শেষ মেসেজ ${agoBn(st.last.whatsapp)}`);
    if (k === 'email' && st.last.email) return row('✉', '#f59e0b', mail || 'Email', `শেষ মেইল ${agoBn(st.last.email)}`);
    if (k === 'messenger' && st.last.messenger) return row('ϟ', '#8b5cf6', 'Page messages', `শেষ মেসেজ ${agoBn(st.last.messenger)}`);
    return null;
  };
  const desc: Record<K, string> = {
    whatsapp: 'নতুন মেসেজ INBOX-এ আসে, ROSE বলে দেয়',
    facebook: 'পেজ লাগালে পেজের খবর ROSE পায়',
    messenger: 'Page-এর মেসেজ সরাসরি আসবে Meta যাচাই শেষ হলে',
    instagram: 'Page-এর সাথে Instagram যুক্ত থাকলে DM আসবে',
    youtube: 'ভিডিওর নিচে দাম/অর্ডারের কমেন্ট INBOX-এ',
    website: 'আপনার দোকানের চ্যাট — কিছু করতে হবে না',
    email: 'দোকানের ইমেইল এখানে আনুন (Forward)',
  };
  const card = (k: K) => {
    const [label, bg, col] = status(k);
    const acts = action(k);
    return (
      <div key={k} className="overflow-hidden rounded-[22px]" style={{ background: T.card, border: `1px solid ${T.line}`, boxShadow: light ? '0 6px 18px rgba(15,23,42,.05)' : undefined }} data-testid={`connect-${k}`}>
        <button type="button" onClick={() => { setOpen(open === k ? '' : k); if ((k === 'messenger' || k === 'instagram') && !on(k)) void sayMetaWait(k); }} className="flex w-full items-center gap-3 px-3 pt-3 pb-2.5 text-left">
          {k === 'website' || k === 'email'
            ? <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-[21px] font-black text-white" style={{ background: LOOK[k].bg, boxShadow: `0 8px 16px -6px ${LOOK[k].sh}` }}>{LOOK[k].g}</span>
            : <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl" style={{ background: light ? '#fff' : '#151b27', border: `1px solid ${T.line}`, boxShadow: '0 8px 18px -8px rgba(15,23,42,.35)' }}><BrandLogo k={k} size={34} /></span>}
          <span className="min-w-0 flex-1"><b className="block text-[13.5px]" style={{ color: T.strong }}>{LOOK[k].t}</b><span className="block font-['Hind_Siliguri'] text-[11.5px] leading-snug" style={{ color: T.mut }}>{desc[k]}</span></span>
          <span className="shrink-0 self-start rounded-full px-2 py-0.5 text-[8.5px] font-extrabold" style={{ background: bg, color: col }}>{label}</span>
        </button>
        {acct(k)}
        {open === k && (
          <div className="mx-3 mb-2.5 space-y-2 rounded-2xl p-3" style={{ background: T.acct }}>
            {steps[k].map(([a, b], i) => (
              <div key={i} className="flex gap-2.5">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-[11px] font-black" style={{ background: LOOK[k].sh, color: '#fff' }}>{bn(i + 1)}</span>
                <span className="font-['Hind_Siliguri'] text-[12.5px] leading-snug" style={{ color: T.strong }}>{a}<small className="block text-[11px]" style={{ color: T.mut }}>{b}</small></span>
              </div>
            ))}
          </div>
        )}
        {acts.length > 0 && (
          <div className="flex gap-1.5 px-3 pb-3">
            {acts.map(([t, f, c]) => <button key={t} type="button" onClick={f} className="flex-1 rounded-xl py-2.5 text-[11px] font-extrabold" style={c ? { background: c, color: '#fff' } : { background: T.soft, color: T.strong }}>{t}</button>)}
          </div>
        )}
      </div>
    );
  };
  const r = 35, C = 2 * Math.PI * r;
  const hero = (
    <div className="relative overflow-hidden rounded-[26px] px-4 pt-4 pb-5 text-white" style={{ background: 'linear-gradient(135deg,#ec4899,#8b5cf6 55%,#3b82f6)' }}>
      <span className="absolute -top-20 -right-16 h-52 w-52 rounded-full" style={{ background: 'rgba(255,255,255,.13)' }} />
      <div className="relative flex items-center gap-3.5">
        <svg width="84" height="84" className="shrink-0">
          <circle cx="42" cy="42" r={r} stroke="rgba(255,255,255,.25)" strokeWidth="8" fill="none" />
          <circle cx="42" cy="42" r={r} stroke="#fff" strokeWidth="8" fill="none" strokeLinecap="round" strokeDasharray={`${(C * done) / ORDER.length} ${C}`} transform="rotate(-90 42 42)" />
          <text x="42" y="40" textAnchor="middle" fontSize="18" fontWeight="800" fill="#fff">{done}/{ORDER.length}</text>
          <text x="42" y="56" textAnchor="middle" fontSize="9" fontWeight="700" fill="rgba(255,255,255,.85)">লাগানো</text>
        </svg>
        <div className="min-w-0 flex-1">
          <p className="text-[17px] font-extrabold">CONNECT</p>
          <p className="font-['Hind_Siliguri'] text-[12.5px] leading-snug opacity-95">যেখান থেকে কাস্টমার মেসেজ করে, সব এখানে একবার লাগান — সব মেসেজ INBOX-এ আসবে, ROSE সব জানবে</p>
        </div>
        <button type="button" onClick={onClose} aria-label="Close" className="self-start rounded-full px-2 py-0.5 text-[13px] font-extrabold" style={{ background: 'rgba(255,255,255,.2)' }}>✕</button>
      </div>
      <div className="relative mt-2.5 flex gap-1.5">
        {ORDER.map((k) => <span key={k} style={{ opacity: on(k) ? 1 : 0.35, filter: on(k) ? undefined : 'grayscale(1)', display: 'inline-flex' }}>{k === 'website' || k === 'email' ? <span className="grid h-[26px] w-[26px] place-items-center rounded-full text-[12px] font-black text-white" style={{ background: LOOK[k].bg, border: '2px solid rgba(255,255,255,.6)' }}>{LOOK[k].g}</span> : <BrandLogo k={k} size={26} ring="rgba(255,255,255,.7)" style={{ background: '#fff' }} />}</span>)}
      </div>
    </div>
  );
  return (
    <div ref={box} className="space-y-2.5" data-testid="connect-channels">
      {hero}
      {note && <p className="rounded-xl px-3 py-2 font-['Hind_Siliguri'] text-[12.5px]" style={{ background: '#fef3c7', color: '#92400e' }}>{note}</p>}
      <div className={wide ? 'grid grid-cols-3 items-start gap-3' : 'space-y-2.5'}>
        {st ? ORDER.map(card) : ORDER.map((k) => (
          <div key={k} className="rose-shimmer flex h-[74px] items-center gap-3 rounded-[22px] px-3" style={{ background: T.card, border: `1px solid ${T.line}` }}>
            <span className="h-12 w-12 rounded-2xl" style={{ background: T.soft }} /><span className="flex-1 space-y-2"><span className="block h-3 w-1/2 rounded" style={{ background: T.soft }} /><span className="block h-2.5 w-4/5 rounded" style={{ background: T.soft }} /></span>
          </div>
        ))}
      </div>
      <style>{'.rose-shimmer{animation:roseShim 1.1s ease-in-out infinite}@keyframes roseShim{0%,100%{opacity:1}50%{opacity:.55}}'}</style>
    </div>
  );
};
