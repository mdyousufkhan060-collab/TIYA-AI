/**
 * 🔒 Dec 25 2026 (owner MD YOUSUF KHAN OK, mockup easy-start-phone 5–6) — own file.
 * FirstShopCard: a shop made with one Gmail tap has only a working name. Here its owner gives the real name and WhatsApp number
 *   ("পরে দেব" hides it until tomorrow); the free address follows the name once. Under it 3 small steps, each gone when done.
 * LoginGmailNote: under GMAIL 1 / 2 in SHOP DETAILS — what customers see, and the login Gmail, which they never see.
 */
import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { isTempSlug, TEMP_NAME, TEMP_NAME_BN } from '../../lib/easyShop';
import { RESERVED_SLUGS, slugify } from './StorePanel';

type S = { id: string; slug: string; name: string; name_bn?: string; whatsapp?: string; phone?: string; logo_url?: string; custom_domain?: string | null; domain_ready?: boolean; created_at?: string };
const VOICE = 'https://ukgwipazzjstjkdfaozg.supabase.co/storage/v1/object/public/guide/start1/';
const get = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const put = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* ignore */ } };

export const FirstShopCard: React.FC<{ store: S; onSaved: () => void; onTab: (t: string) => void }> = ({ store, onSaved, onTab }) => {
  const unnamed = store.name === TEMP_NAME;
  const isNew = isTempSlug(store.slug) || get('rose_first_' + store.id) === '1';
  const [name, setName] = useState('');
  const [wa, setWa] = useState(store.whatsapp || store.phone || '');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [later, setLater] = useState(() => Number(get('rose_first_later_' + store.id) || 0) > Date.now());
  const [closed, setClosed] = useState(() => get('rose_first_done_' + store.id) === '1');
  const [added, setAdded] = useState(true);
  useEffect(() => { if (isTempSlug(store.slug)) put('rose_first_' + store.id, '1'); }, [store.id, store.slug]);
  useEffect(() => {
    if (!isNew || closed || !store.created_at) return;
    // his own first product = one made more than 2 minutes after the shop (the design's sample products came with it)
    void supabase.from('store_products').select('id', { count: 'exact', head: true }).eq('store_id', store.id).gt('created_at', new Date(new Date(store.created_at).getTime() + 120000).toISOString()).then(({ count, error }) => setAdded(!error && Boolean(count)));
  }, [isNew, closed, store.id, store.created_at]);
  useEffect(() => { const on = () => setAdded(true); window.addEventListener('rose-first-products', on); return () => window.removeEventListener('rose-first-products', on); }, []);
  if (!isNew || closed) return null;

  const save = async () => {
    const n = name.trim(), w = wa.replace(/\D/g, '');
    if (n.length < 3) return setMsg('দোকানের নাম লিখুন (কমপক্ষে ৩ অক্ষর)।');
    if (!/^01[3-9]\d{8}$/.test(w)) return setMsg('WhatsApp নম্বর ১১ সংখ্যার হবে, যেমন 01XXXXXXXXX।');
    setBusy(true); setMsg('');
    const bn = /[\u0980-\u09FF]/.test(n);
    const patch = { name: n, name_bn: bn ? n : '', whatsapp: w, phone: w, updated_at: new Date().toISOString() };
    const { error } = await supabase.from('stores').update(patch).eq('id', store.id);
    if (error) { setBusy(false); return setMsg('সেভ হয়নি। ইন্টারনেট দেখে আবার চাপুন।'); }
    // the free address follows the name, once, while it is still the working one: rahim-fashion, else rahim-fashion-2 …
    const base = slugify(n);
    if (isTempSlug(store.slug) && base.length >= 3 && !isTempSlug(base) && !RESERVED_SLUGS.includes(base)) {
      for (const sl of [base, `${base}-2`, `${base}-bd`, `${base}-shop`]) {
        const { error: e2 } = await supabase.from('stores').update({ slug: sl, subdomain_ready: false }).eq('id', store.id);
        if (!e2) { put('rose_my_shop', JSON.stringify({ id: store.id, slug: store.slug })); void supabase.functions.invoke('store-subdomain', { body: { store_id: store.id } }).then(onSaved, () => undefined); break; }
        if (!/duplicate|unique/i.test(e2.message)) break;
      }
    }
    setBusy(false);
    onSaved();
  };
  const listen = () => { void fetch(VOICE + 'files.json').then((r) => r.json()).then((f: string[]) => new Audio(VOICE + f[2]).play()).catch(() => undefined); };
  const card = 'border border-white/[0.12] bg-[#11151E] p-3.5';
  const inp = 'mt-1 h-12 w-full border border-white/20 bg-black/30 px-3 text-[16px] font-semibold text-white';
  const steps: Array<[string, boolean, () => void]> = [
    ['দোকানের নাম আর নম্বর', !unnamed && Boolean(store.whatsapp || store.phone), () => setLater(false)],
    ['প্রথম পণ্যের ছবি আর দাম দিন', added, () => { const f = document.getElementById('first-products'); if (f) f.scrollIntoView({ behavior: 'smooth' }); else onTab('products'); }],
    ['লোগো বসান', Boolean(store.logo_url), () => onTab('mydetails')],
  ];
  const left = steps.filter((x) => !x[1]);
  const need = unnamed || !(store.whatsapp || store.phone);
  if (!need && !left.length) return null;
  const BN = '১২৩';
  return (
    <div className="space-y-2" data-testid="first-shop-card">
      {need && !later && (
        <div className={card}>
          <div className="flex items-center justify-between gap-2">
            <p className="text-[19px] font-extrabold text-white">দোকানটা আপনার নামে করুন</p>
            <button type="button" onClick={listen} className="shrink-0 border border-white/30 px-3 py-1.5 text-[13px] font-bold text-white">শুনুন</button>
          </div>
          <label className="mt-2.5 block text-[11px] font-bold tracking-wide text-slate-400">SHOP NAME
            <input className={inp} value={name} onChange={(e) => setName(e.target.value.slice(0, 60))} placeholder={unnamed ? TEMP_NAME_BN : store.name} /></label>
          <label className="mt-2.5 block text-[11px] font-bold tracking-wide text-slate-400">WHATSAPP
            <input className={inp} value={wa} onChange={(e) => setWa(e.target.value.replace(/\D/g, '').slice(0, 11))} inputMode="numeric" placeholder="01XXXXXXXXX" /></label>
          {msg && <p role="alert" className="mt-2 text-[13.5px] font-semibold text-rose-300">{msg}</p>}
          <button type="button" disabled={busy} onClick={() => void save()} className="mt-3 h-12 w-full bg-teal-600 text-[15px] font-extrabold text-white disabled:opacity-60">{busy ? 'SAVING…' : 'SAVE'}</button>
          <button type="button" onClick={() => { put('rose_first_later_' + store.id, String(Date.now() + 864e5)); setLater(true); }} className="mt-1 h-11 w-full text-[15px] font-bold text-teal-300">পরে দেব</button>
        </div>
      )}
      {left.length > 0 && (
        <div className={card}>
          <div className="mb-1 flex items-center justify-between"><p className="text-[16px] font-extrabold text-white">এরপর যা করবেন</p>
            <button type="button" onClick={() => { put('rose_first_done_' + store.id, '1'); setClosed(true); }} className="px-1 py-1.5 text-[13.5px] font-bold text-slate-400">বুঝেছি</button></div>
          {steps.map(([t, ok, go], i) => (
            <button key={t} type="button" disabled={ok} onClick={go} className="flex w-full items-center gap-3 border-t border-white/10 py-2.5 text-left">
              <span className={`grid h-7 w-7 shrink-0 place-items-center border text-[14px] font-bold ${ok ? 'border-teal-600 bg-teal-600 text-white' : 'border-teal-500 text-teal-300'}`}>{ok ? '✓' : BN[i]}</span>
              <span className={`flex-1 text-[15px] ${ok ? 'text-slate-400' : 'font-semibold text-white'}`}>{t}</span>{!ok && <span className="text-[20px] text-slate-400">›</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export const LoginGmailNote: React.FC<{ box: string; demo?: boolean }> = ({ demo }) => {
  const [mail, setMail] = useState('');
  useEffect(() => { if (demo) { setMail('demo@myrosebd.com'); return; } void supabase.auth.getUser().then(({ data }) => setMail(data.user?.email || '')); }, [demo]);
  return (
    <div className="space-y-2">
      <p className="text-[12.5px] leading-snug text-slate-300">এই চারটা ঘরে যা লেখা থাকবে, কাস্টমার শুধু সেটাই দেখবে। যেটা দেখাতে চান না, কেটে SAVE চাপুন।</p>
      {mail && (
        <div className="border border-white/10 bg-black/20 px-3 py-2">
          <p className="text-[10.5px] font-bold tracking-wide text-slate-400">LOGIN GMAIL</p>
          <p className="truncate text-[14px] font-bold text-white">{mail}</p>
          <p className="text-[12.5px] text-slate-300">শুধু লগইনের জন্য। এই লেখাটা কাস্টমার দেখে না।</p>
        </div>
      )}
    </div>
  );
};
