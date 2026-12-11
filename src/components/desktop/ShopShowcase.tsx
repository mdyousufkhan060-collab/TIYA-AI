/**
 * 🔒 SHOP SHOWCASE screen (owner MD YOUSUF KHAN, Dec 10 2026, mockup shops-mockup.png): a big floating card with the shop's
 * real photo, name, kind, link and VISIT · PREV · NEXT · USE THIS DESIGN; the one talking (her picture) on the left;
 * all 13 shops on the right (phone: a row under the card); tap one = it comes big. Driven by lib/shopShow.ts. Own file.
 */
import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { SHOPS, openShopUrl, setShop, shopNow } from '../../lib/shopShow';
import { AGENTS } from '../../lib/agents';
import { talkAgent } from '../../lib/agentTalk';

export const ShopShowcase: React.FC = () => {
  const [i, setI] = useState<number | null>(() => shopNow());
  useEffect(() => {
    const on = (e: Event) => setI(((e as CustomEvent).detail?.i as number | null) ?? null);
    window.addEventListener('rose-shop-show', on);
    return () => window.removeEventListener('rose-shop-show', on);
  }, []);
  if (i === null) return null;
  const s = SHOPS[i];
  const a = AGENTS.find((x) => x.id === (talkAgent() || 'rose')) || AGENTS[0];
  const c = a.color;
  const btn = 'rounded-xl px-3 py-2 text-[12px] font-extrabold sm:text-[13px]';
  return createPortal(
    <div className="fixed inset-0 z-[62] overflow-y-auto" style={{ background: 'radial-gradient(ellipse at center, #0b1638 0%, #050b22 75%)' }}>
      <style>{`@keyframes ss-in{from{opacity:0;transform:translateY(24px) scale(.96)}to{opacity:1;transform:none}}`}</style>
      <button type="button" onClick={() => setShop(null)} className="absolute right-4 top-3 z-10 rounded-full border border-white/15 px-2.5 py-0.5 text-[12px] font-bold text-slate-200 hover:bg-white/10">× CLOSE</button>
      <div className="mx-auto flex min-h-full max-w-[1300px] flex-col items-center gap-4 p-4 pt-12 sm:grid sm:grid-cols-[200px_minmax(0,1fr)_300px] sm:items-center sm:gap-6 sm:p-8">
        {/* the one talking */}
        <div className="flex items-center gap-3 sm:flex-col">
          <img src={a.photo} alt={a.name} className="h-16 w-16 rounded-full border-[3px] object-cover sm:h-36 sm:w-36" style={{ borderColor: c, boxShadow: `0 0 40px ${c}` }} />
          <div className="text-left sm:text-center"><p className="text-[16px] font-extrabold tracking-[0.2em] text-white">{a.name}<span className="ml-2 align-middle text-[0.5em] font-semibold tracking-normal text-white/80">{a.nameBn}</span></p><p className="text-[11px] font-bold" style={{ color: c }}>● SHOWING OUR SHOPS</p></div>
        </div>
        {/* the big card */}
        <div key={s.key} className="w-full max-w-[560px] overflow-hidden rounded-[22px] border-2 bg-[#0d1838]" style={{ borderColor: c, boxShadow: `0 0 60px ${c}55`, animation: 'ss-in .45s ease-out' }}>
          <div className="relative h-52 sm:h-72">
            <img src={s.photo} alt={s.name} className="h-full w-full object-cover" />
            <span className="absolute right-3 top-3 rounded-full bg-black/60 px-2.5 py-0.5 text-[12px] font-bold text-white">{i + 1} / {SHOPS.length}</span>
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent px-4 pb-2 pt-10 text-[32px]">{s.icon}</span>
          </div>
          <div className="p-4 sm:p-5">
            <h2 className="text-[26px] font-extrabold text-white sm:text-[30px]">{s.name}</h2>
            <p className="mt-1 text-[13px] text-slate-300">{s.kindBn} · {s.kind}</p>
            <p className="mt-1 truncate text-[12px]" style={{ color: c }}>{s.url.replace('https://www.', '')}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" className={btn} style={{ background: c, color: '#031014' }} onClick={() => openShopUrl(s.url)}>VISIT ↗</button>
              <button type="button" className={btn + ' border'} style={{ borderColor: c, color: c }} onClick={() => setShop(i - 1)}>◀ PREV</button>
              <button type="button" className={btn + ' border'} style={{ borderColor: c, color: c }} onClick={() => setShop(i + 1)}>NEXT ▶</button>
              <button type="button" className={btn + ' border'} style={{ borderColor: c, color: c }} onClick={() => openShopUrl(`https://www.myrosebd.com/start?d=${s.key}`)}>USE THIS DESIGN</button>
            </div>
          </div>
        </div>
        {/* all shops */}
        <div className="flex w-full gap-2 overflow-x-auto pb-2 sm:grid sm:grid-cols-2 sm:overflow-visible">
          {SHOPS.map((x, n) => (
            <button key={x.key} type="button" onClick={() => setShop(n)} className="flex h-[78px] w-[92px] shrink-0 flex-col items-center justify-center rounded-xl border bg-[#12204a] text-[11px] text-slate-100 sm:w-auto"
              style={{ borderColor: n === i ? c : '#ffffff22', opacity: n === i ? 1 : 0.7, borderWidth: n === i ? 2 : 1 }}>
              <span className="text-[24px]">{x.icon}</span><span className="truncate px-1">{x.name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>,
    document.body,
  );
};
export default ShopShowcase;
