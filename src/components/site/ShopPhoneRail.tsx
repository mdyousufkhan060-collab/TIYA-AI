/**
 * 🔒 Dec 11 2026 09:15 (owner, homepage screenshots: "এই দোকানগুলো লম্বা করে এখানে উপরে আনো", App-Store style he approved):
 * the 13 demo shops as TALL PHONE SCREENS in one side-scroll row, right under the quick facts. Each phone is drawn from the
 * shop's own data (public/demos/stores.js: colour, logo, banner, categories, products), with OPEN and ADMIN under it.
 * The wide banner row that was here moved down to WEBSITE BUILDER. Own file; HomeDoors.tsx shows it.
 */
import React, { useEffect, useRef, useState } from 'react';

type P = [string, string, string, number, number, string, string];
type Store = { name: string; type: string; tagline: string; logo?: string; color?: string; accent?: string; banners: Array<{ title?: string; badge?: string; img?: string; bg?: string }>; categories: Array<[string, string]>; products: P[] };
type W = Window & { ROSE_STORES?: Record<string, Store>; ROSE_IMG?: (id: string, w?: number) => string };

let loading: Promise<void> | null = null;
function loadStores(): Promise<void> {
  const w = window as W;
  if (w.ROSE_STORES) return Promise.resolve();
  return (loading ||= new Promise((ok) => {
    // 🔒 Dec 14 2026 (mobile speed): main.tsx already starts this script on the home page; wait for that one, no 2nd copy
    const had = document.querySelector<HTMLScriptElement>('script[data-rose-stores]');
    if (had) { had.addEventListener('load', () => ok()); had.addEventListener('error', () => ok()); if (w.ROSE_STORES) ok(); return; }
    const s = document.createElement('script');
    s.src = '/demos/stores.js?v=n18';
    s.charset = 'utf-8';
    s.onload = () => ok();
    s.onerror = () => ok();
    document.head.appendChild(s);
  }));
}
const tk = (n: number) => '৳' + Number(n).toLocaleString('en-IN');

export const ShopPhoneRail: React.FC<{ only?: string[]; bare?: boolean }> = ({ only, bare }) => {
  const [stores, setStores] = useState<Record<string, Store> | null>(() => (window as W).ROSE_STORES || null);
  const rail = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState<[boolean, boolean]>([true, false]);
  const onScroll = () => { const r = rail.current; if (r) setEdge([r.scrollLeft < 8, r.scrollLeft + r.clientWidth > r.scrollWidth - 8]); };
  const slide = (d: number) => { const r = rail.current; if (r) r.scrollBy({ left: d * Math.max(260, r.clientWidth * 0.8), behavior: 'smooth' }); };
  useEffect(() => { void loadStores().then(() => setStores((window as W).ROSE_STORES || null)); }, []);
  useEffect(() => { onScroll(); }, [stores]);
  if (!stores) return <div className={bare ? 'h-full' : 'h-[520px]'} aria-hidden />;
  // 🔒 Dec 14 2026 (mobile speed, PageSpeed "improve image delivery"): these phones are small previews, so their photos are
  // asked smaller and lighter (q=55) than inside the real shop. Only this preview; the shops themselves are unchanged.
  const img = (id: string, w: number) => { const u = (window as W).ROSE_IMG ? (window as W).ROSE_IMG!(id, w) : id; return u.includes('images.unsplash.com') ? u.replace(/([?&])q=\d+/, '$1q=55') : u; };
  const arrow = (d: number, off: boolean) => (
    <button type="button" aria-label={d < 0 ? 'Previous shops' : 'Next shops'} onClick={() => slide(d)} disabled={off}
      className={`absolute top-[215px] z-10 grid h-11 w-11 place-items-center rounded-full border border-white/20 bg-black/70 text-2xl font-bold text-white shadow-xl backdrop-blur transition hover:bg-pink-500 disabled:pointer-events-none disabled:opacity-0 ${d < 0 ? 'left-1 md:left-2' : 'right-1 md:right-2'}`}>{d < 0 ? '‹' : '›'}</button>
  );
  const list = (
    <div ref={bare ? undefined : rail} onScroll={bare ? undefined : onScroll} className={bare ? 'relative h-full' : '-mx-1 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-1 md:px-14 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'}>
      {Object.keys(stores).filter((k) => !only || only.includes(k)).map((k, idx) => {
        const s = stores[k];
        const c = s.color || '#e5337f';
        const b0 = s.banners[0] || {};
        return (
          <div key={k} className={bare ? `absolute w-[175px] md:w-[240px] ${idx ? 'right-0 top-[50px] rotate-[5deg]' : 'left-0 top-0 -rotate-[5deg]'} drop-shadow-2xl` : 'w-[230px] shrink-0 snap-start md:w-[250px]'}>
            <a href={`/demos/store.html?s=${k}`} tabIndex={bare ? -1 : undefined} className={`block overflow-hidden rounded-[30px] px-3 pt-4 ${bare ? 'h-[360px] md:h-[480px]' : 'h-[470px] md:h-[500px]'}`} style={{ background: `linear-gradient(165deg,${c} 0%,#14161c 80%)` }}>
              <p className="truncate text-center text-[19px] font-extrabold leading-tight text-white">{s.name}</p>
              <p className="mb-3 text-center text-[12.5px] text-white/75">{s.type}</p>
              <div className="h-full overflow-hidden rounded-t-[20px] bg-white text-[10.5px] text-slate-900 shadow-2xl">
                <div className="px-3 pb-1.5 pt-2.5 text-[13px] font-extrabold" style={{ color: c }}>{s.logo} {s.name}</div>
                <div className="mx-2.5 mb-2 rounded-full border border-slate-200 px-3 py-1.5 text-slate-400">Search products…</div>
                <div className="mx-2.5 flex h-[112px] flex-col justify-end rounded-xl bg-cover bg-center p-2 text-white" style={{ backgroundImage: `linear-gradient(0deg,rgba(0,0,0,.55),rgba(0,0,0,0) 65%),${b0.img ? `url(${img(b0.img, 360)})` : b0.bg || c}` }}>
                  <b className="text-[12.5px] leading-tight [text-shadow:0_1px_4px_rgba(0,0,0,.6)]">{b0.title || s.tagline}</b>
                  {b0.badge && <i className="mt-1 self-start rounded px-1.5 py-0.5 text-[9.5px] font-extrabold not-italic text-slate-900" style={{ background: s.accent || '#facc15' }}>{b0.badge}</i>}
                </div>
                <div className="flex gap-1.5 overflow-hidden px-2.5 py-2">{s.categories.slice(0, 4).map((x) => <span key={x[0]} className="shrink-0 rounded-lg border border-slate-100 px-1.5 py-1">{x[1]} {x[0]}</span>)}</div>
                <div className="grid grid-cols-2 gap-1.5 px-2.5">
                  {s.products.slice(0, 4).map((p) => (
                    <div key={p[0]} className="overflow-hidden rounded-lg border border-slate-100">
                      {p[6] ? <img src={img(p[6], 200)} alt={p[0]} loading="lazy" className="h-[74px] w-full bg-slate-100 object-cover" /> : <div className="grid h-[74px] place-items-center text-3xl">{p[2]}</div>}
                      <p className="px-1.5 pb-1.5 pt-1 leading-tight">{p[0]}<b className="block" style={{ color: c }}>{tk(p[3])}</b></p>
                    </div>
                  ))}
                </div>
              </div>
            </a>
            {!bare && <div className="mt-2 grid grid-cols-2 gap-2 text-[12px] font-bold">
              <a href={`/demos/store.html?s=${k}`} className="flex h-9 items-center justify-center rounded-full border border-teal-400/60 bg-teal-500/10 text-teal-300">OPEN</a>
              <a href={`/demo-admin?s=${k}`} className="flex h-9 items-center justify-center rounded-full border border-pink-400/60 bg-pink-500/10 text-pink-300">ADMIN</a>
            </div>}
          </div>
        );
      })}
    </div>
  );
  // 🔒 Dec 11 2026 (owner): ‹ › arrows so laptop users can move the row; the scrollbar line under it is hidden.
  return bare ? list : <div className="relative">{arrow(-1, edge[0])}{list}{arrow(1, edge[1])}</div>;
};
