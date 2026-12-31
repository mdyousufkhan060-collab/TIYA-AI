/**
 * 🔒 Dec 31 2026 20:56 (owner): the banner inside every phone of /start changes by itself (3 a shop) — own file.
 * It lies exactly over the banner in the shop's picture (y 60–279 of 844). Moves only while the phone is on the screen; pictures come when needed.
 * Words and pictures: startBanners.json, made from the shops' own banners by scripts/start-banners.mjs.
 */
import React, { useEffect, useRef, useState } from 'react';
import ALL from './startBanners.json';

const pic = (id: string) => (/^https?:/.test(id) ? id : `https://images.unsplash.com/${id}?auto=format&fit=crop&q=60&w=420&h=236`);
export const PhoneBanner: React.FC<{ k: string; n: number }> = ({ k, n }) => {
  const L = (ALL as unknown as Record<string, Array<[string, string, string]>>)[k];
  const box = useRef<HTMLSpanElement>(null);
  const [at, setAt] = useState(0);
  const [seen, setSeen] = useState(0); // how many pictures may load
  const [ok, setOk] = useState<Record<number, boolean>>({});
  useEffect(() => {
    if (!L || !box.current) return;
    let t = 0, first = 0;
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const stop = () => { window.clearInterval(t); window.clearTimeout(first); t = 0; first = 0; };
    const go = () => { if (!document.hidden) setAt((i) => { const j = (i + 1) % L.length; setSeen((s) => Math.max(s, Math.min(L.length, j + 2))); return j; }); };
    const io = new IntersectionObserver(([e]) => {
      stop();
      if (!e.isIntersecting) return;
      setSeen((s) => Math.max(s, 2));
      if (!still) first = window.setTimeout(() => { go(); t = window.setInterval(go, 2800); }, 1800 + (n % 4) * 500); // not all at the same moment
    }, { threshold: 0.35 });
    io.observe(box.current);
    return () => { stop(); io.disconnect(); };
  }, [L, n]);
  if (!L) return null;
  const show = ok[at] ? at : -1; // a picture that is not here yet never leaves an empty banner
  return (
    <span ref={box} aria-hidden="true" className="pointer-events-none absolute inset-x-0 block overflow-hidden text-left text-white" style={{ top: '7.11%', height: '25.95%', containerType: 'inline-size' }}>
      {L.map(([id, title, small], i) => i < seen && (
        <span key={id} className="absolute inset-0 block transition-opacity duration-700" style={{ opacity: show === i ? 1 : 0 }}>
          <img src={pic(id)} alt="" className="absolute inset-0 h-full w-full object-cover" onLoad={() => setOk((o) => ({ ...o, [i]: true }))} />
          <span className="absolute inset-0 block bg-[linear-gradient(90deg,rgba(0,0,0,0.62),rgba(0,0,0,0.12)_75%)]" />
          <span className="absolute flex items-center border border-white/60 bg-black/30" style={{ left: '3%', right: '3%', top: '4.6%', height: '18.2%', borderRadius: 999, padding: '0 5cqw', fontSize: '3.9cqw' }}><span className="flex-1">Search for products...</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" style={{ width: '4.6cqw', height: '4.6cqw' }}><circle cx="11" cy="11" r="7" /><path d="M16.5 16.5 21 21" /></svg></span>
          <span className="absolute block" style={{ left: '4.6%', right: '14%', bottom: '12%' }}>
            <span className="block font-extrabold" style={{ fontSize: '5.6cqw', lineHeight: 1.2, textShadow: '0 1px 4px rgba(0,0,0,.6)' }}>{title}</span>
            <span className="block font-semibold" style={{ fontSize: '4cqw', lineHeight: 1.45, textShadow: '0 1px 4px rgba(0,0,0,.6)' }}>{small}</span>
            <span className="inline-block bg-white font-extrabold text-black" style={{ fontSize: '3.3cqw', padding: '1.5cqw 3.4cqw', marginTop: '1.4cqw' }}>Shop Now →</span>
          </span>
          <span className="absolute flex justify-center" style={{ left: 0, right: 0, bottom: '3.4%', gap: '1.4cqw' }}>{L.map((_, j) => <span key={j} className="block" style={{ height: '1.9cqw', width: j === i ? '4.6cqw' : '1.9cqw', background: j === i ? '#fff' : 'rgba(255,255,255,.65)' }} />)}</span>
        </span>
      ))}
    </span>
  );
};
