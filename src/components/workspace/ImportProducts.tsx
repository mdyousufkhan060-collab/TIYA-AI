// 🔒 Dec 26 2026 10:23 (owner: "ওয়েবসাইটের যেই ইউআই ডিজাইন ওরকম ভাবেই কর"): IMPORT in the shop admin › Products.
// Link of the owner's other website (or an Excel / CSV file) → choose → the products come in with photo, price, details and sizes.
// Same look as the Products page. New products come in OFF; the owner turns them on. Nothing doubles, the shop's product limit holds.
// Server: supabase/functions/product-import. File reader: src/lib/productSheet.ts. Own file; StorePanel only opens it.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useBackHandler } from '../../lib/backStack';
import { fixProductPhoto } from '../../lib/productPhoto';
import { productLimitMsg, toBn } from '../../hooks/useProductQuota';
import { bringPhoto, findFromLink, WHY, type FoundProduct } from '../../lib/productImport';
import { readProductFile } from '../../lib/productSheet';
import { clearLeft, keepLeft, leftOff } from '../../lib/importLeft';
import { keepSource, pageKey, readSources, sourceName, type Source } from '../../lib/importSources'; // Dec 30 2026 19:44: IMPORTED FROM
import { ImportedFrom } from './ImportedFrom';
import { SilkzoJoin, isSilkzo } from './SilkzoJoin'; // Jan 2 2027: silkzo.com = become a reseller, no copy

type Cat = { id: string; name: string };
type Props = {
  storeId: string; have: Array<{ name: string; sku?: string }>; cats: Cat[]; room: number; canCats: boolean; onClose: () => void; onSaved: () => void; onReseller?: () => void;
  upload: (storeId: string, file: File, max?: number) => Promise<string>; slugify: (t: string) => string; autoSku: (t: string) => string; iconFor: (t: string) => string;
};
const input = 'w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm text-white';
const cap = 'adm-title text-[14px] font-extrabold tracking-wide text-white';
const sec = 'adm-sec space-y-2 border-b border-white/[0.08] px-1 py-4';
const main = 'flex h-11 items-center justify-center gap-1.5 bg-teal-700 px-4 text-[12.5px] font-extrabold text-white disabled:opacity-60';
const side = 'flex h-11 items-center justify-center border border-slate-400 bg-slate-500/10 px-4 text-[12.5px] font-extrabold text-slate-100 disabled:opacity-60';
const tk = (n: number) => `৳${Math.round(n).toLocaleString('en-US')}`;
const same = (s: string) => s.toLowerCase().replace(/\s+/g, ' ').trim();

const ImportProducts: React.FC<Props> = ({ storeId, have, cats, room, canCats, onClose, onSaved, onReseller, upload, slugify, autoSku, iconFor }) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [url, setUrl] = useState('');
  const [silkzo, setSilkzo] = useState(false);
  const [mine, setMine] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [list, setList] = useState<FoundProduct[]>([]);
  const [pick, setPick] = useState<Set<number>>(new Set());
  const [money, setMoney] = useState('');
  const [more, setMore] = useState(false);
  const [next, setNext] = useState(0); // this shop has more pages to read
  const [rate, setRate] = useState('');
  const [add, setAdd] = useState('');
  const [addKind, setAddKind] = useState<'%' | '৳'>('%');
  const [stock, setStock] = useState('10');
  const [withCats, setWithCats] = useState(true);
  const [done, setDone] = useState(0);
  const [ids, setIds] = useState<string[]>([]);
  const [noPhoto, setNoPhoto] = useState(0);
  const [allOn, setAllOn] = useState(false);
  const stop = useRef(false);
  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; stop.current = true; }; }, []);

  // Dec 30 2026: some are still OFF from last time → this page opens on DONE again, with TURN ALL ON
  const [before, setBefore] = useState(0);
  const begun = useRef(false);
  useEffect(() => { void leftOff(storeId).then((l) => { if (!l.length || begun.current || !alive.current) return; setIds(l); setDone(l.length); setBefore(l.length); setStep(3); }); }, [storeId]);
  const again = () => { clearLeft(storeId); setBefore(0); setIds([]); setDone(0); setAllOn(false); setNoPhoto(0); setMsg(''); setStep(1); };

  // Dec 30 2026 19:44 (owner): where each product came from (importSources.ts)
  const [from, setFrom] = useState<{ list: Source[]; pages: Set<string> }>({ list: [], pages: new Set() });
  const src = useRef({ name: '', link: '' });
  const sources = () => { void readSources(storeId).then((r) => { if (alive.current) setFrom(r); }); };
  useEffect(sources, [storeId]);

  const working = step === 3 && busy;
  const back = () => { if (working) { stop.current = true; return; } setMsg(''); if (step === 2) setStep(1); else onClose(); };
  useBackHandler(true, back, 60);

  const old = useMemo(() => ({ n: new Set(have.map((p) => same(p.name))), s: new Set(have.map((p) => same(p.sku || '')).filter(Boolean)) }), [have]);
  const inShop = (p: FoundProduct) => old.n.has(same(p.name)) || (!!p.sku && old.s.has(same(p.sku))) || (!!p.url && from.pages.has(pageKey(p.url)));
  const foreign = !!money && money !== 'BDT';
  const price = (n: number) => { const b = n * (foreign ? Number(rate) || 0 : 1), a = Math.max(0, Number(add) || 0); return Math.round(addKind === '%' ? b * (1 + a / 100) : b + (b > 0 ? a : 0)); };

  const show = (l: FoundProduct[], cur = '', cut = false) => {
    setList(l); setMoney(cur.toUpperCase()); setMore(cut); setNext(0); setMsg('');
    const free: number[] = []; const seen = new Set<string>();
    l.forEach((p, i) => { if (!inShop(p) && !seen.has(same(p.name))) { seen.add(same(p.name)); free.push(i); } });
    setPick(new Set(free.slice(0, room))); setStep(2);
  };
  const find = async (again = '') => {
    if (busy) return;
    const link = again || url.trim();
    if (!link) return setMsg(WHY.link);
    if (isSilkzo(link) && onReseller) { begun.current = true; setMsg(''); return setSilkzo(true); }
    if (!mine && !again) return setMsg(WHY.mine); // FIND NEW: said when it was brought in the first time
    if (again) { setUrl(again); setMine(true); }
    src.current = { name: sourceName(link), link };
    begun.current = true; setBusy(true); setMsg('');
    const r = await findFromLink(storeId, link);
    if (!alive.current) return;
    setBusy(false);
    if (!r.ok || !r.products?.length) return setMsg(WHY[r.code || 'empty'] || WHY.empty);
    show(r.products, r.currency, r.more); setNext(r.next || 0);
  };
  const findMore = async () => {
    setBusy(true); setMsg('');
    const r = await findFromLink(storeId, url.trim(), next);
    if (!alive.current) return;
    setBusy(false);
    if (!r.ok) return setMsg(WHY[r.code || 'net'] || WHY.net);
    const seen = new Set(list.map((p) => same(p.name))), fresh = (r.products || []).filter((p) => !seen.has(same(p.name)));
    setList([...list, ...fresh]); setMore(Boolean(r.more)); setNext(r.next || 0);
    setPick((s) => { const n = new Set(s); fresh.forEach((p, i) => { if (!inShop(p) && n.size < room) n.add(list.length + i); }); return n; });
  };
  const file = async (f?: File) => {
    if (!f || busy) return;
    if (!mine) return setMsg(WHY.mine);
    begun.current = true; setBusy(true); setMsg(''); src.current = { name: sourceName('', f.name), link: '' };
    try { const l = await readProductFile(f); setBusy(false); if (l.length) show(l.slice(0, 1000)); else setMsg(WHY.file); }
    catch (e) { setBusy(false); setMsg(WHY[(e as Error).message] || WHY.file); }
  };

  const run = async () => {
    const todo = [...pick].sort((a, b) => a - b).map((i) => list[i]);
    if (!todo.length) return setMsg('অন্তত একটা পণ্যে টিক দিন।');
    if (foreign && !(Number(rate) > 0)) return setMsg(`এই ওয়েবসাইটের দাম ${money}-তে। ১ ${money} = কত টাকা, লিখুন।`);
    if (todo.length > room) return setMsg(`আর ${toBn(room)}টা পণ্য রাখার জায়গা আছে। কিছু টিক তুলে দিন।`);
    stop.current = false; setMsg(''); setDone(0); setIds([]); setNoPhoto(0); setAllOn(false); setBefore(0); setBusy(true); setStep(3);
    const catId = new Map(cats.map((c) => [same(c.name), c.id])), got: string[] = []; let bad = '', at = 0, bare = 0, saved = 0;
    if (withCats && canCats) {
      const fresh = [...new Map(todo.filter((p) => p.cat && !catId.has(same(p.cat))).map((p) => [same(p.cat), p.cat])).values()].slice(0, 40);
      if (fresh.length) { const { data } = await supabase.from('store_categories').insert(fresh.map((name, i) => ({ store_id: storeId, name, icon: iconFor(name), sort: cats.length + i }))).select('id,name'); for (const c of (data as Cat[]) || []) catId.set(same(c.name), c.id); }
    }
    const one = async () => {
      while (at < todo.length && !stop.current && !bad) {
        const n = at++, p = todo[n], pics: string[] = [];
        for (const u of p.images.slice(0, 5)) {
          if (stop.current) break;
          try { const f = await bringPhoto(storeId, u); if (f) pics.push(await upload(storeId, (await fixProductPhoto(f)).file)); } catch { /* this photo stays out */ }
        }
        if (stop.current) break;
        const sale = price(p.price), was = p.old ? price(p.old) : 0;
        const { data, error } = await supabase.from('store_products').insert({
          store_id: storeId, name: p.name, category_id: (withCats && catId.get(same(p.cat))) || null, price: sale, old_price: was > sale ? was : null, stock: p.stock ?? Math.max(0, Math.round(Number(stock) || 0)),
          emoji: iconFor(p.name), images: pics, description: p.desc, short_description: p.short.slice(0, 160), options_label: p.options.length ? p.label || 'Size' : '', options: p.options,
          option_prices: Object.fromEntries(Object.entries(p.optPrices).map(([k, v]) => [k, price(v)])), specs: p.specs, sku: p.sku || autoSku(p.name), seo: { slug: slugify(p.name) }, active: false, sort: have.length + n,
        }).select('id').single();
        if (error) { bad = productLimitMsg(error.message) || error.message; break; }
        got.push((data as { id: string }).id); keepLeft(storeId, (data as { id: string }).id); await keepSource(storeId, (data as { id: string }).id, src.current.name, src.current.link, p.url || ''); saved += 1; if (!pics.length) bare += 1;
        if (alive.current) { setDone(saved); setNoPhoto(bare); }
      }
    };
    await Promise.all([one(), one()]);
    onSaved(); sources();
    if (!alive.current) return;
    setIds(got); setBusy(false); setMsg(bad);
  };
  const turnOn = async () => {
    setBusy(true); setMsg('');
    for (let i = 0; i < ids.length; i += 50) { const { error } = await supabase.from('store_products').update({ active: true, updated_at: new Date().toISOString() }).in('id', ids.slice(i, i + 50)); if (error) { setBusy(false); return setMsg(error.message); } }
    setBusy(false); setAllOn(true); clearLeft(storeId); onSaved();
  };

  const free = list.map((p, i) => i).filter((i) => !inShop(list[i]));
  const total = before || pick.size;
  return (
    <div className="space-y-2" data-testid="import-page">
      <div className="flex items-center gap-2">
        <button type="button" onClick={back} className="h-9 shrink-0 border border-slate-400 bg-slate-500/10 px-3 text-[12px] font-extrabold text-slate-100" data-testid="import-back">← BACK</button>
        <p className="flex-1 px-1 text-[17px] font-extrabold text-white">Import products</p>
        <p className="text-[11.5px] font-bold text-slate-400">STEP {step} / 3</p>
      </div>

      {step === 1 && (
        <>
          <div className={sec}>
            <p className={cap}>WEBSITE LINK</p>
            <div className="flex flex-col gap-2 lg:flex-row">
              <input className={input + ' h-11'} value={url} inputMode="url" autoCapitalize="none" onChange={(e) => { setUrl(e.target.value); setSilkzo(false); }} onKeyDown={(e) => { if (e.key === 'Enter') void find(); }} placeholder="https://yourshop.com" data-testid="import-url" />
              <button type="button" disabled={busy} onClick={() => void find()} className={main + ' shrink-0 lg:w-48'} data-testid="import-find">{busy ? 'LOOKING…' : 'FIND PRODUCTS'}</button>
            </div>
            <p className="text-[12px] text-slate-400">পুরো ওয়েবসাইটের লিংক দিলে সব পণ্য, একটা পণ্যের লিংক দিলে শুধু ওই পণ্য আসবে।</p>
          </div>
          {silkzo && onReseller && <SilkzoJoin storeId={storeId} onDone={onSaved} onOpen={onReseller} />}
          <div className={sec}>
            <p className={cap}>EXCEL OR CSV FILE</p>
            <label className={side + ' w-full cursor-pointer lg:w-48'}>
              CHOOSE FILE
              <input type="file" accept=".xlsx,.csv,.tsv,text/csv" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; void file(f); }} data-testid="import-file" />
            </label>
            <p className="text-[12px] text-slate-400">Daraz Seller Center, Shopify বা WooCommerce থেকে নামানো ফাইল চলবে। নিজের লিস্ট হলে প্রথম লাইনে Name, Price, Stock লিখুন।</p>
          </div>
          <label className="flex cursor-pointer items-start gap-2.5 px-1 py-2 text-[12.5px] font-bold text-slate-200">
            <input type="checkbox" checked={mine} onChange={(e) => { setMine(e.target.checked); setMsg(''); }} className="mt-0.5 h-5 w-5 shrink-0 accent-teal-600" data-testid="import-mine" />
            <span>These are my products, or the seller allows me to sell them and use the photos.</span>
          </label>
          {busy && <p className="px-1 text-[12.5px] text-teal-200">পণ্য খোঁজা হচ্ছে। এক মিনিটের মতো লাগতে পারে…</p>}
          <ImportedFrom storeId={storeId} list={from.list} busy={busy} cap={cap} onFind={(l) => void find(l)} onGone={() => { sources(); onSaved(); }} />
        </>
      )}

      {step === 2 && (
        <>
          <div className="grid grid-cols-3 gap-1.5">
            {([['FOUND', list.length], ['CHOSEN', total], ['ALREADY IN SHOP', list.length - free.length]] as Array<[string, number]>).map(([l, n], i) => (
              <div key={l} className="odc px-2 py-1" style={{ ['--c' as string]: ['#2563eb', '#059669', '#d97706'][i] } as React.CSSProperties}>
                <p className="odl truncate text-[9.5px] font-extrabold tracking-wider">{l}</p>
                <p className="text-[17px] font-extrabold leading-tight">{n}</p>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2 py-1 lg:grid-cols-4">
            {foreign && <label className="text-[11px] font-bold text-slate-300">1 {money} = ? ৳<input className={input + ' mt-1 h-10'} inputMode="decimal" value={rate} onChange={(e) => setRate(e.target.value.replace(/[^\d.]/g, ''))} placeholder="৳" data-testid="import-rate" /></label>}
            <div className="text-[11px] font-bold text-slate-300">ADD TO PRICE
              <div className="mt-1 flex"><input className={input + ' h-10 min-w-0 flex-1'} aria-label="Add to price" inputMode="numeric" value={add} onChange={(e) => setAdd(e.target.value.replace(/[^\d.]/g, ''))} placeholder="0" data-testid="import-add" />
                <select className={input + ' h-10 !w-16 shrink-0'} aria-label="Percent or taka" value={addKind} onChange={(e) => setAddKind(e.target.value as '%' | '৳')}><option>%</option><option>৳</option></select></div>
            </div>
            <label className="text-[11px] font-bold text-slate-300">STOCK, IF NOT GIVEN<input className={input + ' mt-1 h-10'} inputMode="numeric" value={stock} onChange={(e) => setStock(e.target.value.replace(/\D/g, ''))} data-testid="import-stock" /></label>
          </div>
          {canCats && (
            <div className="flex items-center gap-3 px-1 py-1">
              <p className="flex-1 text-[12.5px] font-bold text-slate-200">Bring categories too</p>
              <button type="button" role="switch" aria-checked={withCats} aria-label="Bring categories too" onClick={() => setWithCats(!withCats)} className={`relative h-5 w-9 shrink-0 rounded-full transition ${withCats ? 'bg-emerald-500' : 'bg-slate-400/40'}`}><span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all ${withCats ? 'left-[18px]' : 'left-0.5'}`} /></button>
            </div>
          )}
          {next > 0 && <button type="button" disabled={busy} onClick={() => void findMore()} className={side + ' w-full lg:w-64'} data-testid="import-more">{busy ? 'LOOKING…' : 'FIND MORE PRODUCTS'}</button>}
          {more && !next && <p className="px-1 text-[12px] font-bold text-amber-300">এই ওয়েবসাইটে আরো পণ্য আছে। একবারে এতগুলোই আনা যায়।</p>}
          {free.length > room && <p className="px-1 text-[12px] font-bold text-amber-300">আপনার দোকানে আর {toBn(room)}টা পণ্য রাখা যাবে।</p>}
          <div className="sticky top-0 z-10 flex items-center gap-2 bg-[#0B0E14] py-1.5">
          <label className="flex flex-1 cursor-pointer items-center gap-2.5 px-3 text-[12px] font-extrabold text-slate-200">
            <input type="checkbox" className="h-5 w-5 accent-teal-600" checked={total > 0 && total >= Math.min(free.length, room)} onChange={(e) => setPick(new Set(e.target.checked ? free.slice(0, room) : []))} data-testid="import-all" /> CHOOSE ALL
          </label>
            <button type="button" disabled={busy} onClick={() => void run()} className={main} data-testid="import-go">IMPORT {total} PRODUCT{total === 1 ? '' : 'S'}</button>
          </div>
          <div className="rounded-xl border border-white/[0.08] bg-[#11151E]">
            {list.map((p, i) => {
              const dup = inShop(p), sale = price(p.price);
              return (
                <label key={i} className={`grid grid-cols-[20px_52px_1fr_auto] items-center gap-2.5 border-b border-white/[0.06] px-3 py-2 last:border-b-0 ${dup ? 'opacity-55' : 'cursor-pointer'}`} data-testid="import-row">
                  <input type="checkbox" className="h-5 w-5 accent-teal-600" disabled={dup} checked={pick.has(i)} onChange={() => setPick((s) => { const n = new Set(s); if (n.has(i)) n.delete(i); else n.add(i); return n; })} />
                  {p.images[0] ? <img src={p.images[0]} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-[52px] w-[52px] bg-white/10 object-cover" onError={(e) => { (e.target as HTMLImageElement).style.visibility = 'hidden'; }} /> : <span className="grid h-[52px] w-[52px] place-items-center bg-white/5 text-xl">{iconFor(p.name)}</span>}
                  <span className="min-w-0">
                    <span className="block truncate text-[13px] font-bold text-white">{p.name}</span>
                    <span className="block truncate text-[11px] text-slate-500">{dup ? 'Already in your shop' : [p.cat || 'No category', p.options.slice(0, 5).join(' '), p.images.length ? `${p.images.length} photo` : 'No photo', p.stock === 0 ? 'Out of stock' : ''].filter(Boolean).join(' · ')}</span>
                  </span>
                  <span className="text-right"><b className="block text-[13px] text-white">{sale > 0 ? tk(sale) : `${p.price} ${money}`}</b>{p.old && price(p.old) > sale ? <s className="text-[10.5px] text-slate-500">{tk(price(p.old))}</s> : null}</span>
                </label>
              );
            })}
          </div>
        </>
      )}

      {step === 3 && (
        <div className={sec}>
          <p className={cap}>{busy && !ids.length ? 'BRINGING YOUR PRODUCTS' : 'DONE'}</p>
          <p className="text-[24px] font-extrabold text-white" data-testid="import-count">{done} / {total}</p>
          <div className="h-2 w-full bg-white/10"><div className="h-2 bg-teal-600 transition-all" style={{ width: `${total ? (done / total) * 100 : 0}%` }} /></div>
          {busy && !ids.length ? (
            <>
              <p className="text-[12.5px] text-slate-300">ছবি, দাম আর বিবরণ আসছে। শেষ না হওয়া পর্যন্ত এই পাতা খোলা রাখুন।</p>
              <button type="button" onClick={() => { stop.current = true; }} className={side + ' w-full lg:w-48'} data-testid="import-stop">STOP</button>
            </>
          ) : (
            <>
              <p className="text-[12.5px] text-slate-300">{allOn ? 'সব নতুন পণ্য এখন চালু। দোকান PUBLISH করা থাকলে গ্রাহক দেখতে পাবেন।' : done ? 'নতুন পণ্যগুলো এখন বন্ধ (OFF) আছে, গ্রাহক দেখছেন না। দাম আর ছবি দেখে চালু করুন।' : 'কোনো পণ্য আসেনি।'}</p>
              {noPhoto > 0 && <p className="text-[12.5px] font-bold text-amber-300">{toBn(noPhoto)}টা পণ্যের ছবি আসেনি। EDIT চেপে ছবি দিন।</p>}
              <div className="flex flex-col gap-2 lg:flex-row">
                {done > 0 && !allOn && <button type="button" disabled={busy} onClick={() => void turnOn()} className={main} data-testid="import-on">TURN ALL ON</button>}
                <button type="button" disabled={busy} onClick={onClose} className={allOn || !done ? main : side} data-testid="import-view">VIEW PRODUCTS</button>
                {before > 0 && <button type="button" disabled={busy} onClick={again} className={side} data-testid="import-again">IMPORT MORE</button>}
              </div>
            </>
          )}
        </div>
      )}
      {msg && <p className="border-l-4 border-amber-500 bg-amber-500/10 px-3 py-2 text-[12.5px] font-bold text-amber-200" role="alert" data-testid="import-msg">{msg}</p>}
    </div>
  );
};
export default ImportProducts;
