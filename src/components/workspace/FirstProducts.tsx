/**
 * 🔒 Dec 31 2026 15:20 (owner MD YOUSUF KHAN OK, First-Product-Mockup.png: "দুইটাই রাখ") — own file.
 * New shops stayed empty after the first day. While a shop shows only the design's sample products, its owner sees this on top of the admin:
 * photos from the gallery → a name and a price for each → PUT IN MY SHOP. The samples are only HIDDEN (active = false), never deleted, and only
 * those that are really the design's own (same name and price, made with the shop, never edited). Under it: SEND ON WHATSAPP, our team puts them in.
 * The card goes away by itself with the first own product. Nothing is saved without a name and a price; no price is guessed.
 */
import React, { useEffect, useRef, useState } from 'react';
import { ImagePlus, X } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { BIZ_CONTACT } from '../../lib/businessLock';
import { pointNewShop } from '../../lib/bigHand';
import { loadDemos, slugify, uploadImage } from './StorePanel';

type S = { id: string; slug: string; name: string; template?: string; created_at?: string };
type Row = { k: number; file: File; pic: string; name: string; price: string; url?: string };
export type P = { id: string; name: string; price: number; active: boolean; created_at: string; updated_at: string };
const EN = (v: string) => v.replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d)));
export const priceOf = (v: string) => { const n = Number(EN(v).replace(/,/g, '').replace(/[^\d.]/g, '')); return Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : 0; };
/** the design's own samples in this shop; everything else belongs to the owner */
export function samplesOf(prods: P[], demo: Array<ArrayLike<unknown>>, made: string): P[] {
  const known = new Set(demo.map((d) => `${String(d[0])}|${Number(d[3])}`)), end = Date.parse(made) + 120000;
  return prods.filter((p) => known.has(`${p.name}|${Number(p.price)}`) && Date.parse(p.created_at) < end && Date.parse(p.updated_at) - Date.parse(p.created_at) < 60000);
}
let key = 0;

export const FirstProducts: React.FC<{ store: S }> = ({ store }) => {
  const [samples, setSamples] = useState<P[] | null>(null); // null = not a new empty shop
  const [rows, setRows] = useState<Row[]>([]);
  const [hide, setHide] = useState(true);
  const [busy, setBusy] = useState('');
  const [msg, setMsg] = useState('');
  const [done, setDone] = useState(0);
  const pick = useRef<HTMLInputElement>(null);
  useEffect(() => {
    let stop = false; setSamples(null); setDone(0); setMsg(''); setRows([]);
    if (!store.created_at || !store.template) return;
    void Promise.all([supabase.from('store_products').select('id,name,price,active,created_at,updated_at').eq('store_id', store.id).limit(400), loadDemos()]).then(([r, demos]) => {
      if (stop || r.error) return;
      const all = (r.data as P[]) || [], s = samplesOf(all, demos[store.template!]?.products || [], store.created_at!);
      if (all.length === s.length) setSamples(s); // not one product of his own yet
    }).catch(() => undefined);
    return () => { stop = true; };
  }, [store.id, store.created_at, store.template]);
  const empty = Boolean(samples) && !done;
  useEffect(() => (empty ? pointNewShop(store.id) : undefined), [empty, store.id]); // 🔒 Dec 31 2026 16:11: the big hand
  if (!samples && !done) return null;

  const add = (list: FileList | null) => {
    const f = [...(list || [])].slice(0, Math.max(0, 20 - rows.length)); if (!f.length) return;
    setMsg(''); setRows((r) => [...r, ...f.map((file) => ({ k: ++key, file, pic: URL.createObjectURL(file), name: '', price: '' }))]);
  };
  const set = (k: number, v: Partial<Row>) => setRows((r) => r.map((x) => (x.k === k ? { ...x, ...v } : x)));
  const drop = (x: Row) => { URL.revokeObjectURL(x.pic); setRows((r) => r.filter((y) => y.k !== x.k)); };
  const save = async () => {
    const bad = rows.findIndex((x) => x.name.trim().length < 2 || !priceOf(x.price));
    if (bad >= 0) { setMsg(`${String(bad + 1).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[+d])} নম্বর ছবির নাম আর দাম লিখুন।`); return; }
    setMsg(''); let ok = 0;
    for (const [i, x] of rows.entries()) {
      setBusy(`SAVING ${i + 1} / ${rows.length}`);
      try {
        const url = x.url || (await uploadImage(store.id, x.file)); if (!x.url) set(x.k, { url });
        const name = x.name.trim().slice(0, 120);
        const { error } = await supabase.from('store_products').insert({ store_id: store.id, name, price: priceOf(x.price), stock: 10, images: [url], sort: 0, seo: { slug: slugify(name) } });
        if (error) throw new Error(/PRODUCT_LIMIT/.test(error.message) ? 'এই দোকানে আর পণ্য রাখার জায়গা নেই। আমাদের WhatsApp করুন।' : 'সেভ হয়নি। ইন্টারনেট দেখে আবার চাপুন।');
        ok++; drop(x);
      } catch (e) { setMsg((e as Error).message); break; }
    }
    if (ok && hide && samples?.length) await supabase.from('store_products').update({ active: false, updated_at: new Date().toISOString() }).eq('store_id', store.id).in('id', samples.filter((s) => s.active).map((s) => s.id));
    setBusy(''); if (ok) { setDone((n) => n + ok); if (hide) setSamples([]); }
    if (ok) window.dispatchEvent(new Event('rose-first-products')); // the 3 steps above tick by themselves (no reload: the success card stays)
  };
  const card = 'border border-white/[0.12] bg-[#11151E] p-4';
  const inp = 'h-10 w-full min-w-0 border border-white/20 bg-black/30 px-3 text-[16px] font-semibold text-white';
  const line = 'flex h-12 w-full items-center justify-center gap-2 border-2 border-teal-600 text-[15px] font-extrabold text-teal-300';
  const wa = `https://wa.me/${BIZ_CONTACT.whatsapp}?text=${encodeURIComponent(`আসসালামু আলাইকুম। আমার দোকানে পণ্য বসিয়ে দিন।\nদোকান: ${store.name}\nঠিকানা: https://www.myrosebd.com/shop/${store.slug}\n\nএর পরের মেসেজে ছবি, নাম আর দাম পাঠাচ্ছি।`)}`;
  if (done && !rows.length) return (
    <div className={card} data-testid="first-products-done">
      <p className="text-[19px] font-extrabold text-white">আপনার পণ্য দোকানে উঠে গেছে</p>
      <p className="mb-3 mt-1 text-[14.5px] text-slate-300">দোকানটা একবার দেখুন, তারপর লিংকটা বন্ধুদের আর পেজে দিন।</p>
      <a className={line} href={`/shop/${store.slug}`} target="_blank" rel="noopener">OPEN MY SHOP</a>
    </div>
  );
  return (
    <div className="grid items-start gap-2 lg:grid-cols-[1.6fr_1fr]" data-testid="first-products" id="first-products">
      <div className={card}>
        <p className="text-[19px] font-extrabold text-white">আপনার পণ্য দিন</p>
        <p className="mb-3 mt-1 text-[14.5px] leading-relaxed text-slate-300">গ্যালারি থেকে ছবি বাছুন, নাম আর দাম লিখুন। এক চাপে দোকানে উঠে যাবে।</p>
        <input ref={pick} type="file" accept="image/*" multiple hidden onChange={(e) => { add(e.target.files); e.target.value = ''; }} />
        <button type="button" className={line} disabled={Boolean(busy)} onClick={() => pick.current?.click()}><ImagePlus className="h-5 w-5" />CHOOSE PHOTOS</button>
        {rows.map((x) => (
          <div key={x.k} className="mt-3 flex items-center gap-3 border-t border-white/10 pt-3">
            <img src={x.pic} alt="" className="h-[86px] w-[86px] shrink-0 object-cover" />
            <div className="grid min-w-0 flex-1 gap-1.5">
              <input className={inp} value={x.name} maxLength={120} disabled={Boolean(busy)} onChange={(e) => set(x.k, { name: e.target.value })} placeholder="পণ্যের নাম" aria-label="Product name" />
              <input className={inp} value={x.price} maxLength={12} disabled={Boolean(busy)} onChange={(e) => set(x.k, { price: e.target.value })} placeholder="দাম, টাকায়" aria-label="Price" inputMode="decimal" />
            </div>
            <button type="button" aria-label="Remove" className="grid h-10 w-8 shrink-0 place-items-center text-slate-400" disabled={Boolean(busy)} onClick={() => drop(x)}><X className="h-5 w-5" /></button>
          </div>
        ))}
        {rows.length > 0 && <>
          {Boolean(samples?.length) && <label className="mt-3 flex cursor-pointer items-center gap-3 border-t border-white/10 pt-3 text-[15px] text-white"><span className="flex-1">নমুনা পণ্যগুলো সরিয়ে দাও</span><input type="checkbox" className="h-5 w-5 accent-teal-600" checked={hide} onChange={(e) => setHide(e.target.checked)} /></label>}
          <button type="button" disabled={Boolean(busy)} onClick={() => void save()} className="mt-3 h-12 w-full bg-teal-600 text-[15px] font-extrabold text-white disabled:opacity-60">{busy || 'PUT IN MY SHOP'}</button>
        </>}
        {msg && <p role="alert" className="mt-2 text-[14px] font-semibold text-rose-300">{msg}</p>}
      </div>
      <div className={card}>
        <p className="text-[17px] font-extrabold text-white">সময় নেই?</p>
        <p className="mb-3 mt-1 text-[14.5px] leading-relaxed text-slate-300">ছবি আর দাম WhatsApp-এ পাঠান, আমরা বসিয়ে দেব।</p>
        <a className={line} href={wa} target="_blank" rel="noopener">SEND ON WHATSAPP</a>
      </div>
    </div>
  );
};
