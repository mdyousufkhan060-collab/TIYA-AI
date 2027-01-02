/**
 * 🔒 LOCKED Jan 2 2027 (owner MD YOUSUF KHAN 19:28, mockup Shop-Admin-Menu-Mockup, OK 19:33): Products › 2.3 BANNERS. Own file.
 * Every banner of the shop on one page: MAIN (home page, stores.banners) · CATEGORY (store_categories.banner_url) · OFFER (stores.offer_banners, OfferBannersBox).
 * The same lists as before, only one place. Everything saves by itself: a photo at once, words when he leaves the box. Same in the demo admin, customers' admin and ROSE.
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Loader2, Plus } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { photoSrc } from '../../lib/photoSrc';
import { freshShop, realBanners } from '../../lib/freshShop';
import { OfferBannersBox } from './OfferBannersBox';

type Banner = { title: string; badge: string; icon: string; bg?: string; img?: string; h?: string; sub?: string };
type Cat = { id: string; name: string; icon: string; banner_url?: string | null; parent_id?: string | null };
type Upload = (id: string, f: File, max: number) => Promise<string>;
type Shop = { id: string; color: string; banners: Banner[]; offer_banners?: Array<{ img: string; title?: string; link?: string }> | null };

const box = 'space-y-2 rounded-xl border border-white/[0.08] bg-[#11151E] p-3';
const input = 'w-full rounded-lg border border-white/10 bg-black/30 px-2 py-1 h-8 text-[12px] text-white';
const head = 'text-[11px] font-bold tracking-wider text-teal-300';
const hint = 'text-[10.5px] text-slate-400';
const grid = 'grid grid-cols-2 gap-2 lg:grid-cols-4';
const src = (v: string) => (/^(https?:|data:|blob:|\/)/.test(v) ? photoSrc(v, 700) : `https://images.unsplash.com/${v}?auto=format&fit=crop&q=70&w=480`);
const err = (e: unknown) => String((e as Error)?.message || e);

const AddTile: React.FC<{ label: string; busy: boolean; multiple?: boolean; onFiles: (f: File[]) => void; testId: string }> = ({ label, busy, multiple, onFiles, testId }) => (
  <label className="flex aspect-video cursor-pointer flex-col items-center justify-center gap-1 border-2 border-dashed border-white/20 text-[11px] font-bold text-white" data-testid={testId}>
    {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <Plus className="h-5 w-5" />} {label}
    <input type="file" accept="image/*" multiple={multiple} hidden disabled={busy} onChange={(e) => { const f = Array.from(e.target.files || []); e.target.value = ''; if (f.length) onFiles(f); }} />
  </label>
);

const MainBanners: React.FC<{ store: Shop; upload: Upload; onSaved: () => void }> = ({ store, upload, onSaved }) => {
  const [list, setList] = useState<Banner[]>(store.banners || []);
  const now = useRef(list);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const put = (l: Banner[]) => { now.current = l; setList(l); };
  const save = async (l: Banner[]) => {
    put(l);
    const { error } = await supabase.from('stores').update({ banners: realBanners(l), updated_at: new Date().toISOString() }).eq('id', store.id);
    setMsg(error ? error.message : 'Saved. Open the store to see it.');
    if (!error) { void freshShop(store.id); onSaved(); }
  };
  const word = (i: number, k: keyof Banner, v: string) => put(now.current.map((b, j) => (j === i ? { ...b, [k]: v } : b)));
  const leave = () => { void save(now.current); };
  const photos = async (files: File[], at?: number) => {
    setBusy(true); setMsg('Uploading…');
    try {
      const urls: string[] = [];
      for (const f of files.slice(0, at === undefined ? 8 - now.current.length : 1)) urls.push(await upload(store.id, f, 1600));
      await save(at === undefined ? [...now.current, ...urls.map((u) => ({ title: '', badge: '', icon: '', img: u, h: '', sub: '' }))].slice(0, 8) : now.current.map((b, j) => (j === at ? { ...b, img: urls[0] } : b)));
    } catch (e) { setMsg(err(e)); } finally { setBusy(false); }
  };
  const field = (i: number, k: keyof Banner, ph: string) => (
    <input className={input} value={(list[i][k] as string) || ''} placeholder={ph} aria-label={ph} onChange={(e) => word(i, k, e.target.value)} onBlur={(e) => { if (e.target.value !== ((store.banners || [])[i]?.[k] || '')) leave(); }} />
  );
  return (
    <div className={box} data-testid="banners-main">
      <p className={head}>MAIN BANNERS · home page</p>
      <p className={hint}>Size 1600 × 900. Up to 8. They slide by themselves every 3 seconds. Text on a photo is optional.</p>
      <div className={grid}>
        {list.map((b, i) => (
          <div key={i} className="min-w-0 space-y-1">
            {b.img
              ? <img src={src(b.img)} alt="" className="aspect-video w-full bg-black/30 object-cover" />
              : <div className="grid aspect-video w-full place-items-center p-2 text-center text-[13px] font-bold text-slate-900" style={{ background: b.bg || '#fef3c7' }}><span>{b.icon} {b.title}</span></div>}
            {b.img ? <>{field(i, 'h', 'Big text (optional)')}{field(i, 'sub', 'Small text (optional)')}</> : <>{field(i, 'title', 'Banner title')}{field(i, 'badge', 'Offer text')}</>}
            <div className="flex items-center gap-2.5 text-[11px] font-bold">
              <label className="cursor-pointer text-teal-300">{b.img ? 'CHANGE' : '+ PHOTO'}
                <input type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void photos([f], i); }} />
              </label>
              {i > 0 && <button type="button" aria-label="Move earlier" className="text-slate-300" onClick={() => { const l = list.slice(); [l[i - 1], l[i]] = [l[i], l[i - 1]]; void save(l); }}>← MOVE</button>}
              <button type="button" className="ml-auto text-rose-300" onClick={() => void save(list.filter((_, j) => j !== i))}>DELETE</button>
            </div>
          </div>
        ))}
        {list.length < 8 && <AddTile label="ADD BANNERS" busy={busy} multiple onFiles={(f) => void photos(f)} testId="banner-add" />}
      </div>
      {list.length < 8 && (
        <button type="button" className="text-[11px] font-bold text-slate-300" onClick={() => void save([...list, { title: 'New offer', badge: 'Shop now', icon: '🎉', bg: `linear-gradient(120deg,#fef3c7,${store.color})` }])}>+ TEXT BANNER</button>
      )}
      {msg && <p className="text-[12px] text-teal-200">{msg}</p>}
    </div>
  );
};

const CategoryBanners: React.FC<{ store: Shop; upload: Upload }> = ({ store, upload }) => {
  const [cats, setCats] = useState<Cat[] | null>(null);
  const [busy, setBusy] = useState('');
  const [msg, setMsg] = useState('');
  const load = useCallback(async () => {
    const { data } = await supabase.from('store_categories').select('*').eq('store_id', store.id).order('sort');
    setCats(((data as Cat[]) || []).filter((c) => !c.parent_id));
  }, [store.id]);
  useEffect(() => { void load(); }, [load]);
  const save = async (c: Cat, url: string | null) => {
    const { error } = await supabase.from('store_categories').update({ banner_url: url }).eq('id', c.id);
    if (error) return setMsg(error.message);
    setCats((l) => (l || []).map((x) => (x.id === c.id ? { ...x, banner_url: url } : x)));
    setMsg('Saved.'); void freshShop(store.id);
  };
  const photo = async (c: Cat, f: File) => {
    setBusy(c.id); setMsg('');
    try { await save(c, await upload(store.id, f, 1600)); } catch (e) { setMsg(err(e)); } finally { setBusy(''); }
  };
  return (
    <div className={box} data-testid="banners-category">
      <p className={head}>CATEGORY BANNERS · top of each category</p>
      {cats && !cats.length && <p className={hint}>No categories yet. Make them in Products › Categories.</p>}
      <div className={grid}>
        {(cats || []).map((c) => (
          <div key={c.id} className="min-w-0 space-y-1">
            {c.banner_url
              ? <img src={src(c.banner_url)} alt="" className="aspect-video w-full bg-black/30 object-cover" />
              : <AddTile label="ADD BANNER" busy={busy === c.id} onFiles={(f) => void photo(c, f[0])} testId="category-banner-add" />}
            <p className="truncate text-[12px] font-bold text-white">{c.icon} {c.name}</p>
            {c.banner_url && (
              <div className="flex items-center gap-2.5 text-[11px] font-bold">
                <label className="cursor-pointer text-teal-300">{busy === c.id ? 'UPLOADING…' : 'CHANGE'}
                  <input type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void photo(c, f); }} />
                </label>
                <button type="button" className="ml-auto text-rose-300" onClick={() => void save(c, null)}>DELETE</button>
              </div>
            )}
          </div>
        ))}
      </div>
      {msg && <p className="text-[12px] text-teal-200">{msg}</p>}
    </div>
  );
};

export const BannersTab: React.FC<{ store: Shop; upload: Upload; onSaved: () => void }> = ({ store, upload, onSaved }) => (
  <div className="space-y-2" data-testid="banners-page">
    <MainBanners store={store} upload={upload} onSaved={onSaved} />
    <CategoryBanners store={store} upload={upload} />
    <OfferBannersBox storeId={store.id} value={store.offer_banners} upload={upload} />
  </div>
);
