/**
 * 🔒 Dec 31 2026 20:41 (owner MD YOUSUF KHAN OK, mockup Start-Page-Phone-Demo.png): the design list of /start — own file.
 * Every demo shop inside a phone, as a customer sees it. Tap the picture, or Home / Categories / Offer / Cart / Account in it →
 * the real demo shop opens in a big phone on this same page, at that place. Under every phone: Google (straight to HIS design) and "১৫ দিন ফ্রি".
 * Pictures: public/start-shots/<shop>.webp (390×844, taken from the live demos). A new demo without a picture shows its product photo.
 */
import React, { useEffect, useRef, useState } from 'react';
import type { Demo } from '../workspace/StorePanel';
import { StartPrices } from './StartPrices'; // 🔒 Dec 31 2026 22:46: the prices under all the phones
import { PhoneBanner } from './PhoneBanner'; // 🔒 Dec 31 2026 20:56: 3 banners that change

const BN: Record<string, string> = {
  foodbazaar: 'খাবার, পিঠা, মিষ্টি', fashionhub: 'জামা, শাড়ি, ব্যাগ', sotadari: 'চাল, ডাল, মসলা', gadgetzone: 'মোবাইল, গ্যাজেট', homenest: 'সোফা, খাট, আলমারি',
  medicare: 'ওষুধ, বেবি কেয়ার', printpack: 'প্রিন্টিং, প্যাকেজিং', glowbeauty: 'মেকআপ, স্কিন কেয়ার', thalabati: 'কাপ, প্লেট, শোপিস', electrohaat: 'টিভি, ফ্রিজ, এসি',
  boighor: 'বই, জায়নামাজ, আতর', cakehouse: 'কেক, ফুল, উপহার', tour: 'ট্যুর, হোটেল', dapperclub: 'ঘড়ি, চশমা, চেইন', bytebuild: 'ল্যাপটপ, পিসি', powertech: 'মেশিন, যন্ত্রপাতি',
};
/** the five buttons at the bottom of the shop's picture */
const NAV: Array<[string, string]> = [['', 'হোম'], ['categories', 'ক্যাটাগরি'], ['offers', 'অফার'], ['cart', 'কার্ট'], ['account', 'অ্যাকাউন্ট']];

const GoogleBtn: React.FC<{ busy: boolean; onClick: () => void; big?: boolean; id: string }> = ({ busy, onClick, big, id }) => (
  <button type="button" disabled={busy} onClick={onClick} data-testid={id} className={`flex w-full items-center justify-center gap-2 border-[1.5px] border-[#e5337f] bg-white px-1.5 font-bold leading-snug text-[#3b0a24] disabled:opacity-60 ${big ? 'min-h-[54px] text-[16px]' : 'min-h-[48px] text-[12.5px]'}`}>
    <img src="/brand/google.svg" alt="" className={big ? 'h-6 w-6 shrink-0' : 'h-5 w-5 shrink-0'} />
    <span className="text-left">Google দিয়ে সাইন আপ করে প্রবেশ করুন</span>
  </button>
);

type P = { demos: Record<string, Demo>; chosen: string; narrow: boolean; email: string | null; busy: boolean; photo: (d: Demo) => string; onGoogle: (k: string) => void; onPrices: (k: string) => void };

export const StartPhones: React.FC<P> = ({ demos, chosen, narrow, email, busy, photo, onGoogle, onPrices }) => {
  const [live, setLive] = useState<{ k: string; at: string } | null>(null);
  const open = (k: string, at = '') => { window.history.pushState({ ...(window.history.state || {}), phone: 1 }, ''); setLive({ k, at }); };
  useEffect(() => {
    const back = () => setLive(null);
    window.addEventListener('popstate', back);
    return () => window.removeEventListener('popstate', back);
  }, []);
  return (
    <>
      <div className={`grid grid-cols-2 gap-x-3.5 gap-y-6 sm:grid-cols-3 sm:gap-x-5 ${narrow ? 'lg:grid-cols-[repeat(auto-fill,minmax(170px,1fr))]' : 'lg:grid-cols-[repeat(auto-fill,minmax(190px,1fr))] min-[1800px]:grid-cols-[repeat(auto-fill,minmax(230px,1fr))]'}`}>
        {Object.entries(demos).map(([k, x], i) => (
          <div key={k} data-testid={`phone-${k}`} className="flex flex-col">
            <div className="relative bg-[#14161c] p-[7px] shadow-[0_12px_24px_rgba(80,10,50,0.28)]" style={{ borderRadius: 24, outline: narrow && chosen === k ? '4px solid #e5337f' : undefined, outlineOffset: 2 }}>
              <span className="absolute left-1/2 top-[10px] z-[1] h-[9px] w-[9px] -translate-x-1/2 bg-[#14161c]" style={{ borderRadius: 9 }} />
              <div className="relative overflow-hidden bg-white pt-[13px]" style={{ borderRadius: 18 }}>
                <button type="button" aria-label={`${x.name} দেখুন`} onClick={() => open(k)} className="relative block w-full">
                  <img src={`/start-shots/${k}.webp`} alt={x.name} width={390} height={844} loading="lazy" className="block h-auto w-full bg-[#f9d5e3]" onError={(e) => { const p = photo(x); if (p && e.currentTarget.src !== p) { e.currentTarget.src = p; e.currentTarget.className = 'block aspect-[390/844] w-full object-cover'; } }} />
                  <PhoneBanner k={k} n={i} />
                </button>
                <div className="absolute inset-x-0 bottom-0 grid h-[10.5%] grid-cols-5">
                  {NAV.map(([at, n]) => <button key={n} type="button" aria-label={`${x.name} · ${n}`} onClick={() => open(k, at)} className="active:bg-[#e5337f]/20" />)}
                </div>
              </div>
            </div>
            <p className="mt-2 truncate text-center text-[15px] font-extrabold leading-tight">{x.name}</p>
            <p className="mb-2 truncate text-center text-[13px] font-semibold text-[#6b5160]">{BN[k] || x.type}</p>
            <GoogleBtn busy={busy} onClick={() => onGoogle(k)} id={`google-${k}`} />
            <p className="mt-1 text-center text-[12.5px] font-bold text-[#0b7a43]">১৫ দিন ফ্রি</p>
          </div>
        ))}
      </div>
      <StartPrices />
      <p className="mt-6 text-center text-[12.5px] text-[#6b5160]">লগইন করায় Google নিজে, পাসওয়ার্ড আমরা দেখি না। Google বাটনে চাপ দিলে <a className="underline" href="/terms.html">শর্ত</a> মেনে নিচ্ছেন।</p>
      {live && demos[live.k] && (
        <LiveShop k={live.k} at={live.at} name={demos[live.k].name} email={email} busy={busy} onClose={() => window.history.back()}
          onGoogle={() => { const k = live.k; setLive(null); onGoogle(k); }} onPrices={() => { const k = live.k; setLive(null); onPrices(k); }} />
      )}
    </>
  );
};

/** the real demo shop, working, in a big phone over the page */
const LiveShop: React.FC<{ k: string; at: string; name: string; email: string | null; busy: boolean; onClose: () => void; onGoogle: () => void; onPrices: () => void }> = ({ k, at, name, email, busy, onClose, onGoogle, onPrices }) => {
  const fr = useRef<HTMLIFrameElement>(null);
  const [here, setHere] = useState(at);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // replace, never push: the phone's back button must always bring him back to the list
  const go = (to: string) => { setHere(to); try { fr.current?.contentWindow?.location.replace(`${fr.current.contentWindow.location.pathname}${fr.current.contentWindow.location.search}#/${to}`); } catch { /* ignore */ } };
  const loaded = () => {
    setReady(true);
    try {
      const w = fr.current!.contentWindow!, d = w.document;
      const s = d.createElement('style'); s.textContent = '#demoBar{display:none!important}'; d.head.appendChild(s);
      w.addEventListener('hashchange', () => setHere(w.location.hash.replace(/^#\/?/, '').split('/')[0]));
      d.addEventListener('click', (e) => {
        const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
        if (!a || a.target === '_blank' || !/^https?:$/.test(a.protocol)) return;
        const inShop = a.host === w.location.host && a.pathname === w.location.pathname;
        if (inShop && a.hash.startsWith('#/')) { e.preventDefault(); w.location.replace(a.href); return; } // no extra step in the back button
        if (!inShop) { e.preventDefault(); e.stopPropagation(); } // our own pages never open inside the little phone
      }, true);
    } catch { /* the shop still works */ }
  };
  return (
    <div role="dialog" aria-modal="true" aria-label={name} data-testid="live-shop" className="fixed inset-0 z-[60] flex flex-col items-center bg-[#3b0a24]/70 lg:justify-center lg:py-4" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="flex h-full w-full flex-col bg-[#14161c] lg:h-[min(900px,calc(100dvh-32px))] lg:w-[420px] lg:p-[10px]" style={{ borderRadius: 0 }}>
        <div className="flex h-12 shrink-0 items-center gap-2 px-3 text-white">
          <button type="button" onClick={onClose} aria-label="ফিরে যান" className="-ml-1 px-2 py-2 text-[17px] font-bold">‹ ফিরে যান</button>
          <b className="min-w-0 flex-1 truncate text-right text-[15px]">{name}</b>
        </div>
        <div className="grid shrink-0 grid-cols-5 bg-[#23262f] text-white">
          {NAV.map(([to, n]) => <button key={n} type="button" onClick={() => go(to)} className={`min-h-[40px] px-0.5 text-[12.5px] font-bold ${here === to ? 'bg-[#e5337f]' : ''}`}>{n}</button>)}
        </div>
        <div className="relative min-h-0 flex-1 bg-white">
          {!ready && <p role="status" className="absolute inset-0 grid place-items-center text-[14px] font-semibold text-[#6b5160]">দোকান খুলছে…</p>}
          <iframe ref={fr} title={name} src={`/demos/store.html?s=${encodeURIComponent(k)}#/${at}`} onLoad={loaded} className="relative h-full w-full border-0" />
        </div>
        <div className="shrink-0 bg-[#fff6f9] px-3 pb-[calc(10px+env(safe-area-inset-bottom))] pt-2.5 text-[#3b0a24]">
          <GoogleBtn big busy={busy} onClick={onGoogle} id="live-google" />
          <p className="mt-1.5 flex items-center justify-between text-[13.5px] font-bold"><span className="text-[#0b7a43]">১৫ দিন ফ্রি</span><button type="button" onClick={onPrices} className="py-1 text-[#c21f66] underline">দাম দেখুন</button></p>
        </div>
      </div>
    </div>
  );
};
