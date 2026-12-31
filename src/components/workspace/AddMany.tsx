/**
 * 🔒 Dec 31 2026 16:13 (owner MD YOUSUF KHAN: "একটা একটা করে সেভ করতে হয়" → "ঠিক আছে" on Add-Many-Mockup.png) — own file.
 * PRODUCTS › ADD MANY: up to 20 photos at once, each photo = its own product: name + price each, one category for all, one press. ADD PRODUCT (many photos,
 * sizes, colours of ONE product) stays as it was. Nothing is saved without a name and a price. A row that is saved goes away at once, so a second press never doubles it.
 */
import React, { useRef, useState } from 'react';
import { ImagePlus, X } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { priceOf } from './FirstProducts';
import { slugify, uploadImage } from './StorePanel';

type Row = { k: number; file: File; pic: string; name: string; price: string; url?: string };
type Cat = { id: string; name: string };
export const MAX_MANY = 20;
const bn = (n: number) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[+d]);
let key = 0;

export const AddMany: React.FC<{ storeId: string; cats: Cat[]; count: number; onSaved: (n: number) => void; onClose: () => void }> = ({ storeId, cats, count, onSaved, onClose }) => {
  const [rows, setRows] = useState<Row[]>([]);
  const [cat, setCat] = useState('');
  const [busy, setBusy] = useState('');
  const [msg, setMsg] = useState('');
  const pick = useRef<HTMLInputElement>(null);
  const add = (list: FileList | null) => {
    const all = [...(list || [])], f = all.slice(0, Math.max(0, MAX_MANY - rows.length));
    setMsg(all.length > f.length ? `একবারে ${bn(MAX_MANY)}টা পর্যন্ত। বাকিগুলো এগুলো উঠে গেলে দিন।` : '');
    if (f.length) setRows((r) => [...r, ...f.map((file) => ({ k: ++key, file, pic: URL.createObjectURL(file), name: '', price: '' }))]);
  };
  const set = (k: number, v: Partial<Row>) => setRows((r) => r.map((x) => (x.k === k ? { ...x, ...v } : x)));
  const drop = (x: Row) => { URL.revokeObjectURL(x.pic); setRows((r) => r.filter((y) => y.k !== x.k)); };
  const save = async () => {
    const bad = rows.findIndex((x) => x.name.trim().length < 2 || !priceOf(x.price));
    if (bad >= 0) return setMsg(`${bn(bad + 1)} নম্বর ছবির নাম আর দাম লিখুন।`);
    setMsg(''); let ok = 0;
    for (const [i, x] of rows.entries()) {
      setBusy(`SAVING ${i + 1} / ${rows.length}`);
      try {
        const url = x.url || (await uploadImage(storeId, x.file)); if (!x.url) set(x.k, { url });
        const name = x.name.trim().slice(0, 120);
        const { error } = await supabase.from('store_products').insert({ store_id: storeId, name, category_id: cat || null, price: priceOf(x.price), stock: 10, images: [url], sort: count + ok, seo: { slug: slugify(name) } });
        if (error) throw new Error(/PRODUCT_LIMIT/.test(error.message) ? 'এই দোকানে আর পণ্য রাখার জায়গা নেই। MY ROSE BD-কে বলুন।' : 'সেভ হয়নি। ইন্টারনেট দেখে আবার চাপুন।');
        ok++; drop(x);
      } catch (e) { setMsg(`${ok ? `${bn(ok)}টা উঠেছে। ` : ''}${(e as Error).message}`); break; }
    }
    setBusy(''); if (ok) onSaved(ok);
    if (ok === rows.length) onClose();
  };
  const inp = 'h-10 w-full min-w-0 border border-white/20 bg-black/30 px-3 text-[16px] font-semibold text-white';
  return (
    <div className="border border-white/[0.12] bg-[#11151E] p-4 lg:max-w-[720px]" data-testid="add-many" data-keep-page>
      <div className="flex items-start justify-between gap-2"><p className="text-[19px] font-extrabold text-white">একসাথে অনেক পণ্য</p>
        <button type="button" aria-label="Close" disabled={Boolean(busy)} onClick={onClose} className="-mr-2 -mt-1 grid h-10 w-10 place-items-center text-slate-400"><X className="h-5 w-5" /></button></div>
      <p className="mb-3 mt-1 text-[14.5px] leading-relaxed text-slate-300">প্রতিটা ছবি একটা আলাদা পণ্য হবে। নাম আর দাম লিখুন।</p>
      <input ref={pick} type="file" accept="image/*" multiple hidden onChange={(e) => { add(e.target.files); e.target.value = ''; }} />
      <button type="button" disabled={Boolean(busy) || rows.length >= MAX_MANY} onClick={() => pick.current?.click()} className="flex h-12 w-full items-center justify-center gap-2 border-2 border-teal-600 text-[15px] font-extrabold text-teal-300"><ImagePlus className="h-5 w-5" />CHOOSE PHOTOS</button>
      {rows.length > 0 && cats.length > 0 && (
        <label className="mt-3 flex items-center gap-3 text-[13px] font-bold text-slate-300"><span className="flex-1">CATEGORY</span>
          <select value={cat} disabled={Boolean(busy)} onChange={(e) => setCat(e.target.value)} className={inp + ' max-w-[220px]'}><option value="">Others</option>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
      )}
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
      {msg && <p role="alert" className="mt-3 text-[14px] font-semibold text-rose-300">{msg}</p>}
      {rows.length > 0 && <button type="button" disabled={Boolean(busy)} onClick={() => void save()} className="mt-3 h-12 w-full bg-teal-600 text-[15px] font-extrabold text-white disabled:opacity-60">{busy || `PUT ${rows.length} IN SHOP`}</button>}
    </div>
  );
};
