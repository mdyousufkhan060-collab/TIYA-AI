/**
 * 🔒 Dec 9 2026 (owner MD YOUSUF KHAN OK, landing_demo3): Website › 5.4 LANDING PAGES. Own file.
 * Make a landing page for 1–many products (no categories): paste a landing page link you like (its look — colours,
 * font, corners, which parts it has — comes in; their photos/words/name never do) or pick one of our looks; then change
 * the name, top banners (one or many, they slide), middle and bottom banners, section titles and descriptions, features,
 * products and buttons. Reviews come from Products › Reviews (one place for the whole shop). Live preview on phone/PC.
 * Same in the demo admin, customers' own admin and the admin inside ROSE (StorePanel). Page: shop address /lp/<name>.
 */
import React, { useEffect, useRef, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { uploadImage, slugify, type Store } from './StorePanel';

type Ban = { img?: string; title?: string; sub?: string; btn?: string; btn2?: string; label?: string };
type Feat = { ic: string; t: string };
export type LpData = {
  brand_name?: string; logo?: string; title?: string; top_note?: string;
  theme?: { primary?: string; bg?: string; accent?: string; font?: string; radius?: number; hero?: 'overlay' | 'split' | 'card'; card?: 'square' | 'round' | 'portrait'; header?: 'light' | 'dark'; heading?: 'plain' | 'elegant'; btn?: 'round' | 'square'; fontHead?: string };
  theme_hist?: Array<NonNullable<LpData['theme']>>; products_label?: string;
  banners_top: Ban[]; banners_mid: Ban[]; banners_bottom: Ban[];
  products: string[]; products_title?: string; products_desc?: string;
  features: Feat[]; show_reviews?: boolean; reviews_title?: string;
  checkout_title?: string; order_btn?: string; confirm_btn?: string; footer_note?: string;
};
type Row = { id: string; slug: string; title: string; source_url: string | null; data: LpData; published: boolean; views: number; updated_at: string };
type Prod = { id: string; name: string; price: number; old_price: number | null; images: string[]; description: string; short_description: string; stock: number; active: boolean };

const box = 'rounded-xl border border-white/[0.08] bg-[#11151E] p-3';
const input = 'w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm text-white';
const btn = 'flex h-10 items-center justify-center gap-1.5 rounded-lg bg-fuchsia-600 px-3 text-[11px] font-bold text-white disabled:opacity-60';
const ghost = 'flex h-9 items-center justify-center rounded-lg border border-white/10 px-3 text-[11px] font-bold text-slate-200';
const lbl = 'block text-[11px] font-bold text-slate-300';

/** our ready looks (colour, page colour, accent, corners) */
export const LOOKS: Array<{ k: string; n: string; t: NonNullable<LpData['theme']> }> = [
  // Dec 9 2026 19:55 (owner: the designs must look like the landing page he showed — text left, picture right, round product photos)
  { k: 'fresh', n: 'Fresh Food', t: { primary: '#15803d', bg: '#f6f8f3', accent: '#facc15', radius: 16, hero: 'split', card: 'round' } },
  { k: 'offer', n: 'Big Offer', t: { primary: '#7c3aed', bg: '#faf5ff', accent: '#e11d48', radius: 14, hero: 'overlay', card: 'square' } },
  { k: 'gadget', n: 'Gadget', t: { primary: '#0f766e', bg: '#f0fdfa', accent: '#111827', radius: 10, hero: 'split', card: 'square' } },
  { k: 'fashion', n: 'Fashion', t: { primary: '#ea580c', bg: '#fff7ed', accent: '#9a3412', radius: 18, hero: 'overlay', card: 'square' } },
  { k: 'luxury', n: 'Luxury', t: { primary: '#a16207', bg: '#fafaf9', accent: '#1c1917', radius: 6, hero: 'split', card: 'round' } },
  { k: 'beauty', n: 'Beauty', t: { primary: '#db2777', bg: '#fdf2f8', accent: '#9d174d', radius: 20, hero: 'split', card: 'round' } },
  // Dec 9 2026 20:30 (owner's link fashion-house: black & beige, serif "— Titles", white box on the big picture, tall photos)
  { k: 'elegant', n: 'Elegant', t: { primary: '#383838', bg: '#ffffff', accent: '#c2a18a', radius: 2, hero: 'card', card: 'portrait', header: 'dark', heading: 'elegant', btn: 'square', fontHead: 'Playfair Display' } },
];

function starter(store: Store, prods: Prod[], theme: LpData['theme']): LpData {
  return {
    brand_name: store.name, title: '', top_note: `৳${Math.max(999, Number(store.delivery_inside || 0) * 10)}+ অর্ডারে ফ্রি ডেলিভারি`, theme,
    banners_top: (store.banners || []).filter((b) => b && b.img).slice(0, 3).map((b) => ({ img: b.img, title: b.title || '', sub: b.sub || '', btn: 'অর্ডার করুন →', ...(theme?.heading === 'elegant' ? { label: 'NEW COLLECTION', btn2: 'আরও দেখুন' } : {}) })),
    products_label: theme?.heading === 'elegant' ? 'COLLECTION' : '',
    banners_mid: [], banners_bottom: [{ title: store.name, sub: store.tagline || '', btn: 'অর্ডার করুন →' }],
    products: prods.filter((p) => p.active).slice(0, 3).map((p) => p.id), products_title: 'আমাদের পণ্য', products_desc: '',
    features: [{ ic: '✅', t: '১০০% আসল পণ্য' }, { ic: '🚚', t: 'দ্রুত ডেলিভারি' }, { ic: '💵', t: 'ক্যাশ অন ডেলিভারি' }, { ic: '🔄', t: 'সহজ ফেরত' }],
    show_reviews: true, reviews_title: 'ক্রেতারা যা বলছেন', checkout_title: 'অর্ডার করতে তথ্য দিন', order_btn: 'অর্ডার করুন', confirm_btn: 'অর্ডার কনফার্ম করুন', footer_note: '',
  };
}

export const LandingPagesPanel: React.FC<{ store: Store; demo?: boolean }> = ({ store, demo }) => {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [prods, setProds] = useState<Prod[]>([]);
  const [edit, setEdit] = useState<Row | null>(null);
  const [url, setUrl] = useState('');
  const [look, setLook] = useState('fresh');
  const [busy, setBusy] = useState('');
  const [msg, setMsg] = useState('');
  const load = async () => {
    const [a, b] = await Promise.all([
      supabase.from('store_landing_pages').select('*').eq('store_id', store.id).order('updated_at', { ascending: false }),
      supabase.from('store_products').select('id,name,price,old_price,images,description,short_description,stock,active').eq('store_id', store.id).order('sort').limit(500),
    ]);
    setRows(((a.data as Row[]) || []));
    setProds(((b.data as Prod[]) || []).filter((p) => p.active));
  };
  useEffect(() => { void load(); }, [store.id]);
  const base = store.custom_domain && store.domain_ready ? `https://${store.custom_domain}` : `https://${store.slug}.myrosebd.com`;

  const create = async () => {
    setBusy('create'); setMsg('');
    try {
      let theme = LOOKS.find((l) => l.k === look)?.t;
      const src = url.trim();
      if (src) {
        // the page's LOOK only (colours, font, corners); their photos, words and name are never copied
        const r = await fetch(`https://www.myrosebd.com/api/lp-read?url=${encodeURIComponent(src)}`).then((x) => x.json()).catch(() => null) as { ok?: boolean; theme?: LpData['theme']; error?: string } | null;
        if (r?.ok && r.theme) theme = { ...theme, ...r.theme };
        else setMsg(`লিংকের পেজটা পড়া গেল না (${r?.error || 'সাইট বাইরে থেকে পড়তে দেয় না'}) — "${LOOKS.find((l) => l.k === look)?.n}" ডিজাইন দিয়ে বানালাম।`);
      }
      const n = (rows?.length || 0) + 1;
      const slug = slugify(`offer-${n}`) || `offer-${n}`;
      const data = starter(store, prods, theme);
      const { data: row, error } = await supabase.from('store_landing_pages').insert({ store_id: store.id, slug, title: `Landing page ${n}`, source_url: src || null, data }).select('*').single();
      if (error) throw new Error(error.message);
      setUrl('');
      await load();
      setEdit(row as Row);
    } catch (e) { setMsg((e as Error).message); }
    setBusy('');
  };

  if (edit) return <Editor row={edit} store={store} prods={prods} base={base} demo={demo} onClose={() => { setEdit(null); void load(); }} />;

  return (
    <div className="space-y-2">
      <div className={box + ' space-y-2'}>
        <p className="text-[11px] font-bold tracking-wider text-fuchsia-300">NEW LANDING PAGE</p>
        <label className={lbl}>A · পছন্দের ল্যান্ডিং পেজের লিংক (ঐচ্ছিক)
          <input className={input + ' mt-1'} value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://…" inputMode="url" /></label>
        <p className={lbl}>B · অথবা আমাদের ডিজাইন</p>
        <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
          {LOOKS.map((l) => <LookCard key={l.k} look={l} on={look === l.k} store={store} prods={prods} onPick={() => setLook(l.k)} />)}
        </div>
        <p className="text-[11px] leading-relaxed text-slate-400">লিংক দিলে ওই পেজের রঙ, ফন্ট আর কোণের ধাঁচ আসবে। ওদের ছবি, লেখা আর নাম কপি হয় না — আপনার দোকানের নাম, পণ্য আর ব্যানার বসবে, তারপর সব বদলাতে পারবেন।</p>
        <button type="button" className={btn + ' w-full'} disabled={busy === 'create' || !prods.length} onClick={() => void create()}>{busy === 'create' ? 'তৈরি হচ্ছে…' : 'CREATE'}</button>
        {!prods.length && <p className="text-[11px] text-amber-300">আগে Products-এ অন্তত একটা পণ্য যোগ করুন।</p>}
        {msg && <p className="text-[11px] text-amber-300">{msg}</p>}
      </div>
      <div className={box}>
        <p className="mb-2 text-[11px] font-bold tracking-wider text-fuchsia-300">MY LANDING PAGES</p>
        {rows === null && <p className="text-[12px] text-slate-400">লোড হচ্ছে…</p>}
        {rows && !rows.length && <p className="text-[12px] text-slate-400">এখনো কোনো ল্যান্ডিং পেজ নেই।</p>}
        {rows?.map((r) => (
          <div key={r.id} className="flex flex-wrap items-center gap-2 border-t border-white/[0.06] py-2.5 first:border-0">
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-bold text-white">{r.title || r.slug}</p>
              <p className="truncate text-[11px] text-slate-400">{base.replace('https://', '')}/lp/{r.slug}</p>
            </div>
            <span className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${r.published ? 'bg-emerald-500/15 text-emerald-300' : 'bg-white/10 text-slate-300'}`}>{r.published ? 'LIVE' : 'DRAFT'}</span>
            <span className="text-[11px] text-slate-300">👀 {r.views}</span>
            <button type="button" className={ghost} onClick={() => setEdit(r)}>EDIT</button>
            {r.published && <button type="button" className={ghost} onClick={() => { void navigator.clipboard?.writeText(`${base}/lp/${r.slug}`); setMsg('লিংক কপি হয়েছে।'); }}>COPY LINK</button>}
          </div>
        ))}
      </div>
    </div>
  );
};

/** a design shown as the REAL landing page (small, live), with this shop's own banners and products */
const LookCard: React.FC<{ look: (typeof LOOKS)[number]; on: boolean; store: Store; prods: Prod[]; onPick: () => void }> = ({ look, on, store, prods, onPick }) => {
  const ref = useRef<HTMLIFrameElement>(null);
  const send = () => {
    const d = starter(store, prods, look.t);
    d.banners_top = d.banners_top.slice(0, 1); // a still picture in the small card (the real page slides)
    ref.current?.contentWindow?.postMessage({ type: 'rose-lp-preview', store: { id: store.id, slug: store.slug, name: store.name, logo_url: store.logo_url, phone: store.phone, whatsapp: store.whatsapp, delivery_inside: store.delivery_inside, delivery_outside: store.delivery_outside },
      products: d.products.map((id) => prods.find((p) => p.id === id)).filter(Boolean), reviews: [], data: d }, '*');
  };
  useEffect(() => { const t = window.setTimeout(send, 400); return () => window.clearTimeout(t); }, [prods.length]);
  // the page is drawn at PC width (1100) and shrunk to the card's width
  const box = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(0.25);
  useEffect(() => {
    const el = box.current; if (!el) return;
    const fit = () => setK(Math.max(0.15, el.clientWidth / 1100));
    fit(); const ro = new ResizeObserver(fit); ro.observe(el); return () => ro.disconnect();
  }, []);
  return (
    <button type="button" onClick={onPick} className={`overflow-hidden rounded-xl border-2 text-left ${on ? 'border-fuchsia-500' : 'border-white/10'}`}>
      <div ref={box} className="pointer-events-none relative overflow-hidden bg-white" style={{ height: Math.round(1100 * k * 0.62) }}>
        <iframe ref={ref} title={look.n} src="/demos/landing.html?preview=1" onLoad={send} tabIndex={-1} scrolling="no" className="absolute left-0 top-0 origin-top-left" style={{ width: 1100, height: 1100 * 0.62, transform: `scale(${k})` }} />
      </div>
      <p className="flex items-center justify-between px-2 py-1.5 text-[11px] font-bold text-slate-200"><span>{look.n}</span>{on && <span className="text-fuchsia-300">✓</span>}</p>
    </button>
  );
};

const Editor: React.FC<{ row: Row; store: Store; prods: Prod[]; base: string; demo?: boolean; onClose: () => void }> = ({ row, store, prods, base, demo, onClose }) => {
  const [d, setD] = useState<LpData>({ ...starter(store, prods, undefined), ...(row.data || {}) });
  const [title, setTitle] = useState(row.title);
  const [slug, setSlug] = useState(row.slug);
  const [pub, setPub] = useState(row.published);
  const [dev, setDev] = useState<'phone' | 'pc'>('phone');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState('');
  const [reviews, setReviews] = useState<unknown[]>([]);
  const frame = useRef<HTMLIFrameElement>(null);
  const [lookUrl, setLookUrl] = useState('');
  // a new look keeps the old one in a small history, so UNDO brings it back (up to 8)
  const applyTheme = (t: NonNullable<LpData['theme']>) => setD((x) => ({ ...x, theme: { ...t }, theme_hist: [...(x.theme_hist || []), ...(x.theme ? [x.theme] : [])].slice(-8),
    ...(t.heading === 'elegant' && !x.products_label ? { products_label: 'COLLECTION' } : {}) }));
  const undoTheme = () => setD((x) => { const h = [...(x.theme_hist || [])]; const last = h.pop(); return last ? { ...x, theme: last, theme_hist: h } : x; });
  const fromLink = async () => {
    setBusy('look'); setMsg('');
    const r = await fetch(`https://www.myrosebd.com/api/lp-read?url=${encodeURIComponent(lookUrl.trim())}`).then((x) => x.json()).catch(() => null) as { ok?: boolean; theme?: LpData['theme']; error?: string } | null;
    setBusy('');
    if (r?.ok && r.theme) { applyTheme(r.theme); setMsg('✓ লিংকের ডিজাইন বসানো হয়েছে — পছন্দ হলে SAVE, না হলে UNDO।'); } else setMsg(`লিংকের পেজটা পড়া গেল না (${r?.error || 'সাইট বাইরে থেকে পড়তে দেয় না'})।`);
  };
  const set = <K extends keyof LpData>(k: K, v: LpData[K]) => setD((x) => ({ ...x, [k]: v }));
  useEffect(() => {
    void supabase.from('store_reviews').select('name,stars,body,photos,created_at,product_id,approved').eq('store_id', store.id).limit(200)
      .then(({ data }) => setReviews(((data as Array<{ approved: boolean }>) || []).filter((r) => r.approved !== false)));
  }, [store.id]);
  // preview: the real landing page file, fed the draft (nothing saved by it)
  const send = () => {
    const ids = new Set(d.products);
    const ps = d.products.map((id) => prods.find((p) => p.id === id)).filter(Boolean);
    frame.current?.contentWindow?.postMessage({ type: 'rose-lp-preview', store: { id: store.id, slug: store.slug, name: store.name, logo_url: store.logo_url, phone: store.phone, whatsapp: store.whatsapp, delivery_inside: store.delivery_inside, delivery_outside: store.delivery_outside }, products: ps,
      reviews: d.show_reviews === false ? [] : (reviews as Array<{ product_id: string }>).filter((r) => ids.has(r.product_id)).slice(0, 12), data: { ...d, title } }, '*');
  };
  useEffect(() => { const t = window.setTimeout(send, 250); return () => window.clearTimeout(t); });
  useEffect(() => {
    const on = (e: MessageEvent) => { if ((e.data as { type?: string })?.type === 'rose-lp-ready') send(); };
    window.addEventListener('message', on); return () => window.removeEventListener('message', on);
  });
  const save = async (publish?: boolean) => {
    setBusy('save'); setMsg('');
    const s = slugify(slug) || row.slug;
    const next = publish === undefined ? pub : publish;
    const { error } = await supabase.from('store_landing_pages').update({ title: title.trim() || s, slug: s, data: d, published: next, updated_at: new Date().toISOString() }).eq('id', row.id);
    setBusy('');
    if (error) { setMsg(/duplicate|unique/i.test(error.message) ? 'এই নামে আরেকটা পেজ আছে — অন্য নাম দিন।' : error.message); return; }
    setSlug(s); setPub(next);
    setMsg(next ? `✓ LIVE: ${base}/lp/${s}${demo ? ' (ডেমোতে সেভ হয় না)' : ''}` : '✓ সেভ হয়েছে (DRAFT)');
  };
  const remove = async () => {
    if (!window.confirm('এই ল্যান্ডিং পেজটা মুছে ফেলবেন? এটা ফেরত আনা যাবে না।')) return;
    await supabase.from('store_landing_pages').delete().eq('id', row.id);
    onClose();
  };
  const banners = (k: 'banners_top' | 'banners_mid' | 'banners_bottom', name: string, hint: string) => (
    <div className={box + ' space-y-2'}>
      <p className="text-[11px] font-bold tracking-wider text-fuchsia-300">{name}</p>
      <p className="text-[11px] text-slate-400">{hint}</p>
      {(d[k] || []).map((b, i) => (
        <div key={i} className="space-y-1.5 rounded-lg border border-white/10 p-2">
          <div className="flex items-center gap-2">
            {b.img ? <img src={b.img} alt="" className="h-12 w-24 rounded object-cover" /> : <div className="grid h-12 w-24 place-items-center rounded bg-white/5 text-[10px] text-slate-400">ছবি নেই</div>}
            <label className={ghost + ' cursor-pointer'}>ছবি দিন<input type="file" accept="image/*" hidden onChange={async (e) => {
              const f = e.target.files?.[0]; if (!f) return; setBusy('img');
              try { const u = await uploadImage(store.id, f, 1600); set(k, (d[k] || []).map((x, j) => (j === i ? { ...x, img: u } : x))); } catch (er) { setMsg((er as Error).message); }
              setBusy('');
            }} /></label>
            <button type="button" className={ghost} onClick={() => set(k, (d[k] || []).filter((_, j) => j !== i))}>✕</button>
          </div>
          <input className={input} placeholder="বড় লেখা (না দিলে শুধু ছবি)" value={b.title || ''} onChange={(e) => set(k, (d[k] || []).map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))} />
          <input className={input} placeholder="ছোট লেখা" value={b.sub || ''} onChange={(e) => set(k, (d[k] || []).map((x, j) => (j === i ? { ...x, sub: e.target.value } : x)))} />
          <input className={input} placeholder="ছোট লেবেল (ঐচ্ছিক)" value={b.label || ''} onChange={(e) => set(k, (d[k] || []).map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} />
          <input className={input} placeholder="দ্বিতীয় বাটন (ঐচ্ছিক)" value={b.btn2 || ''} onChange={(e) => set(k, (d[k] || []).map((x, j) => (j === i ? { ...x, btn2: e.target.value } : x)))} />
          <input className={input} placeholder="বাটনের লেখা (খালি = বাটন নেই)" value={b.btn ?? ''} onChange={(e) => set(k, (d[k] || []).map((x, j) => (j === i ? { ...x, btn: e.target.value } : x)))} />
        </div>
      ))}
      <button type="button" className={ghost + ' w-full'} onClick={() => set(k, [...(d[k] || []), { title: '', sub: '', btn: 'অর্ডার করুন →' }])}>+ ব্যানার যোগ করুন</button>
    </div>
  );
  const chosen = d.products;
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className={ghost} onClick={onClose}>← ফিরে যান</button>
        <div className="flex-1" />
        <button type="button" className={ghost} onClick={() => setDev(dev === 'phone' ? 'pc' : 'phone')}>{dev === 'phone' ? '📱 Phone' : '💻 PC'}</button>
        <button type="button" className={ghost} disabled={busy === 'save'} onClick={() => void save()}>SAVE</button>
        <button type="button" className={btn} disabled={busy === 'save'} onClick={() => void save(!pub)}>{pub ? 'UNPUBLISH' : 'PUBLISH'}</button>
      </div>
      {msg && <p className="text-[12px] text-emerald-300">{msg}</p>}
      <div className="grid gap-2 lg:grid-cols-[minmax(0,1fr)_auto]">
        <div className="space-y-2">
          <div className={box + ' space-y-2'}>
            <p className="text-[11px] font-bold tracking-wider text-fuchsia-300">PAGE</p>
            <label className={lbl}>পেজের নাম<input className={input + ' mt-1'} value={title} onChange={(e) => setTitle(e.target.value)} /></label>
            <label className={lbl}>লিংক: {base.replace('https://', '')}/lp/<input className={input + ' mt-1'} value={slug} onChange={(e) => setSlug(e.target.value.toLowerCase())} /></label>
            <label className={lbl}>কোম্পানির নাম<input className={input + ' mt-1'} value={d.brand_name || ''} onChange={(e) => set('brand_name', e.target.value)} /></label>
            <label className={lbl}>উপরের ছোট লাইন<input className={input + ' mt-1'} value={d.top_note || ''} onChange={(e) => set('top_note', e.target.value)} /></label>
            <div className="flex flex-wrap items-center gap-3 text-[11px] font-bold text-slate-300">
              {(['primary', 'bg', 'accent'] as const).map((k) => (
                <label key={k} className="flex items-center gap-1.5">{k === 'primary' ? 'মূল রঙ' : k === 'bg' ? 'পেজের রঙ' : 'দ্বিতীয় রঙ'}
                  <input type="color" value={d.theme?.[k] || '#15803d'} onChange={(e) => set('theme', { ...(d.theme || {}), [k]: e.target.value })} /></label>
              ))}
            </div>
          </div>
          <div className={box + ' space-y-2'}>
            <p className="text-[11px] font-bold tracking-wider text-fuchsia-300">DESIGN</p>
            <p className="text-[11px] text-slate-400">অন্য একটা পেজের লিংক দিন বা নিচের একটা ডিজাইন চাপুন — লেখা, পণ্য আর ব্যানার যেমন আছে তেমন থাকবে, শুধু দেখতে বদলাবে। পছন্দ না হলে UNDO।</p>
            <div className="flex gap-2">
              <input className={input} value={lookUrl} onChange={(e) => setLookUrl(e.target.value)} placeholder="https://…" inputMode="url" />
              <button type="button" className={btn} disabled={!lookUrl.trim() || busy === 'look'} onClick={() => void fromLink()}>{busy === 'look' ? '…' : 'APPLY'}</button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {LOOKS.map((l) => <button key={l.k} type="button" className={ghost} onClick={() => applyTheme(l.t)}><span className="mr-1 inline-block h-3 w-3 rounded-full" style={{ background: l.t.primary }} />{l.n}</button>)}
            </div>
            <button type="button" className={ghost + ' w-full'} disabled={!(d.theme_hist || []).length} onClick={undoTheme}>↶ UNDO — আগের ডিজাইনে ফিরুন ({(d.theme_hist || []).length})</button>
          </div>
          {banners('banners_top', 'TOP BANNERS', 'একাধিক দিলে একটার পর একটা নিজে বদলাবে; একটা দিলে একটাই থাকবে।')}
          <div className={box + ' space-y-2'}>
            <p className="text-[11px] font-bold tracking-wider text-fuchsia-300">PRODUCTS · {chosen.length}টা</p>
            <input className={input} placeholder="ছোট লেবেল (উপরে, যেমন COLLECTION)" value={d.products_label || ''} onChange={(e) => set('products_label', e.target.value)} />
            <input className={input} placeholder="অংশের নাম" value={d.products_title || ''} onChange={(e) => set('products_title', e.target.value)} />
            <input className={input} placeholder="অংশের বর্ণনা (ঐচ্ছিক)" value={d.products_desc || ''} onChange={(e) => set('products_desc', e.target.value)} />
            <div className="max-h-64 space-y-1 overflow-y-auto">
              {prods.map((p) => {
                const on = chosen.includes(p.id);
                return (
                  <label key={p.id} className={`flex cursor-pointer items-center gap-2 rounded-lg border px-2 py-1.5 ${on ? 'border-fuchsia-500 bg-fuchsia-500/10' : 'border-white/10'}`}>
                    <input type="checkbox" checked={on} onChange={() => set('products', on ? chosen.filter((x) => x !== p.id) : [...chosen, p.id])} />
                    {p.images?.[0] ? <img src={p.images[0]} alt="" className="h-8 w-8 rounded object-cover" /> : <span className="h-8 w-8 rounded bg-white/5" />}
                    <span className="flex-1 truncate text-[12px] text-white">{p.name}</span><span className="text-[11px] text-slate-300">৳{p.price}</span>
                  </label>
                );
              })}
            </div>
            <p className="text-[11px] text-slate-400">পণ্যের ছবি, দাম আর বর্ণনা Products থেকে আসে — ওখানে বদলালে এখানেও বদলায়।</p>
          </div>
          <div className={box + ' space-y-2'}>
            <p className="text-[11px] font-bold tracking-wider text-fuchsia-300">FEATURES</p>
            {d.features.map((f, i) => (
              <div key={i} className="flex gap-2">
                <input className={input + ' w-14 text-center'} value={f.ic} onChange={(e) => set('features', d.features.map((x, j) => (j === i ? { ...x, ic: e.target.value } : x)))} />
                <input className={input} value={f.t} onChange={(e) => set('features', d.features.map((x, j) => (j === i ? { ...x, t: e.target.value } : x)))} />
                <button type="button" className={ghost} onClick={() => set('features', d.features.filter((_, j) => j !== i))}>✕</button>
              </div>
            ))}
            <button type="button" className={ghost + ' w-full'} onClick={() => set('features', [...d.features, { ic: '✓', t: '' }])}>+ যোগ করুন</button>
          </div>
          {banners('banners_mid', 'MIDDLE BANNERS', 'পণ্যের নিচে আলাদা ধরনের ব্যানার — একটা বা একাধিক।')}
          <div className={box + ' space-y-2'}>
            <p className="text-[11px] font-bold tracking-wider text-fuchsia-300">REVIEWS</p>
            <label className="flex items-center gap-2 text-[12px] text-slate-200"><input type="checkbox" checked={d.show_reviews !== false} onChange={(e) => set('show_reviews', e.target.checked)} /> এই পণ্যগুলোর আসল রিভিউ দেখাও</label>
            <input className={input} placeholder="অংশের নাম" value={d.reviews_title || ''} onChange={(e) => set('reviews_title', e.target.value)} />
            <p className="text-[11px] text-slate-400">রিভিউ যোগ, লুকানো বা মোছা হয় Products › Reviews থেকে — ওখানে যা বদলাবেন, সব জায়গায় (দোকান, ল্যান্ডিং পেজ, ফোন, PC) একসাথে বদলাবে।</p>
          </div>
          {banners('banners_bottom', 'BOTTOM BANNER', 'অর্ডার ফর্মের ঠিক উপরে।')}
          <div className={box + ' space-y-2'}>
            <p className="text-[11px] font-bold tracking-wider text-fuchsia-300">ORDER FORM & BUTTONS</p>
            <input className={input} placeholder="অর্ডার অংশের নাম" value={d.checkout_title || ''} onChange={(e) => set('checkout_title', e.target.value)} />
            <input className={input} placeholder="অর্ডার বাটন" value={d.order_btn || ''} onChange={(e) => set('order_btn', e.target.value)} />
            <input className={input} placeholder="কনফার্ম বাটন" value={d.confirm_btn || ''} onChange={(e) => set('confirm_btn', e.target.value)} />
            <input className={input} placeholder="নিচের লেখা (footer)" value={d.footer_note || ''} onChange={(e) => set('footer_note', e.target.value)} />
            <p className="text-[11px] text-slate-400">অর্ডার সোজা Orders-এ আসে · Order Shield ভুয়া অর্ডার ধরে · ডেলিভারি চার্জ Delivery থেকে।</p>
          </div>
          <button type="button" className="w-full rounded-lg border border-rose-500/40 py-2 text-[11px] font-bold text-rose-300" onClick={() => void remove()}>DELETE THIS PAGE</button>
        </div>
        <div className="lg:sticky lg:top-2 lg:self-start">
          <div className={`mx-auto overflow-hidden rounded-[22px] border-4 border-black bg-white ${dev === 'phone' ? 'w-[340px]' : 'w-[min(720px,92vw)]'}`}>
            <iframe ref={frame} title="preview" src="/demos/landing.html?preview=1" className="block h-[640px] w-full" onLoad={send} />
          </div>
          <p className="mt-1 text-center text-[11px] text-slate-400">PREVIEW · লেখা বদলালেই এখানে দেখা যায়</p>
        </div>
      </div>
    </div>
  );
};
