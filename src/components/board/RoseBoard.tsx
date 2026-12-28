/**
 * 🔒 Dec 28 2026 10:46 (owner OK on ROSE-Draws-Design.jpg): ROSE's board on the screen. It lies over the ring of the home (phone and PC), or at the top
 * of the phone's chat page when he typed there; on any other page the home opens first. ✕ or "সরাও" takes it away, SAVE keeps it as a picture.
 * No bar, no home button. Driven by lib/roseBoard.ts. App.tsx has one line.
 */
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { boardNow, setBoard } from '../../lib/roseBoard';
import { usePanelLight } from '../../hooks/usePanelLight';
import { lookText, useLookAgent } from '../look/lookData';
import { BoardArt } from './BoardArt';
import { saveBoard } from './boardSave';

type Box = { left: number; top: number; width: number; height: number };
const rect = (e: Element | null | undefined) => { const r = e?.getBoundingClientRect(); return r && r.width > 40 && r.height > 20 ? r : null; };
/** where the board lies now; null = this page has no place for it */
function place(): Box | null {
  const pc = document.querySelector('[data-testid="neon-pc-home"]');
  if (rect(pc)) { const g = rect(pc!.querySelector('[data-look-ball]')?.closest('.place-items-center')) || rect(pc)!; const w = Math.min(g.width - 24, 900), h = Math.max(300, g.height - 8); return { left: g.left + (g.width - w) / 2, top: g.top + 4, width: w, height: Math.min(h, window.innerHeight - g.top - 16) }; }
  const ph = document.querySelector('[data-testid="phone-home"]'), pr = rect(ph);
  if (pr) { const hd = rect(ph!.querySelector('header')), ring = rect(ph!.querySelector('header')?.nextElementSibling), top = (hd?.bottom ?? pr.top + 56) + 2; return { left: pr.left + 12, top, width: Math.min(pr.width - 24, 640), height: Math.min(Math.max(372, (ring?.bottom ?? 0) - top - 4), pr.bottom - top - 235) }; }
  const list = rect(document.querySelector('[data-testid="chat-message-list"]'));
  if (list && list.width > 260) return { left: list.left + 10, top: list.top + 8, width: Math.min(list.width - 20, 640), height: Math.min(370, Math.max(240, list.height * 0.62)) };
  return null;
}
const same = (a: Box | null, b: Box | null) => a === b || (!!a && !!b && Math.abs(a.left - b.left) < 1 && Math.abs(a.top - b.top) < 1 && Math.abs(a.width - b.width) < 1 && Math.abs(a.height - b.height) < 1);

export const RoseBoard: React.FC<{ still?: boolean }> = ({ still }) => {
  const [b, setB] = useState(boardNow);
  const [box, setBox] = useState<Box | null>(null);
  const [saved, setSaved] = useState('');
  const [drawn, setDrawn] = useState(false);
  const [light] = usePanelLight();
  const who = useLookAgent();
  const art = useRef<HTMLDivElement>(null), scroll = useRef<HTMLDivElement>(null);
  useEffect(() => { const f = () => { setB(boardNow()); setSaved(''); }; window.addEventListener('rose-board', f); return () => window.removeEventListener('rose-board', f); }, []);
  useLayoutEffect(() => {
    if (!b) { setBox(null); return; }
    const f = () => setBox((o) => { const p = place(); return same(o, p) ? o : p; });
    f();
    const go = window.setTimeout(() => { if (!place()) window.dispatchEvent(new Event('rose-go-home')); }, 60);
    const t = window.setInterval(f, 350);
    window.addEventListener('resize', f);
    return () => { window.clearTimeout(go); window.clearInterval(t); window.removeEventListener('resize', f); };
  }, [b]);
  const n = b ? b.items.length + b.outs.length + (b.centre ? 1 : 0) - b.from : 0;
  const gap = Math.min(0.9, 6 / Math.max(1, n));
  const calm = still || (typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => { if (!b) return; setDrawn(false); const t = window.setTimeout(() => setDrawn(true), calm ? 0 : n * gap * 1000 + 500); return () => window.clearTimeout(t); }, [b, calm, n, gap]);
  useEffect(() => { const e = scroll.current; if (e && b && b.from > 0) e.scrollTo({ top: e.scrollHeight, behavior: 'smooth' }); }, [b]);
  if (!b || !box) return null;
  const c = who.color, ct = lookText(c, light), ink = light ? '#141414' : '#F4F4F6', mute = light ? '#5a5d66' : '#a9acb6', line = light ? '#E7E3E5' : '#2a2a30';
  const big = box.width > 560, W = Math.round(box.width - (big ? 40 : 28)), H = Math.round(box.height - (big ? 66 : 57) - (b.note ? 32 : 6) - 20);
  const save = async () => {
    const svg = art.current?.querySelector('svg'); if (!svg) return;
    setSaved('…');
    const r = await saveBoard(svg as SVGSVGElement, { title: b.title, note: b.note, name: who.name, light, color: c }).catch(() => '');
    setSaved(r ? '✓ SAVED' : 'NOT SAVED');
  };
  return createPortal(
    <section data-testid="rose-board" aria-label={b.title} className="fixed z-[45] flex flex-col overflow-hidden"
      style={{ ...box, color: ink, background: light ? '#fff' : '#0b0b0d', border: `2px solid ${c}`, boxShadow: `0 10px 34px ${c}${light ? '3a' : '66'}`, animation: calm ? undefined : 'rb-in .35s ease-out' }}>
      <style>{`@keyframes rb-in{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}@keyframes rb-p{from{opacity:0;transform:translateY(9px)}to{opacity:1;transform:none}}.rb-p{animation:rb-p .45s ease-out both}${Array.from({ length: Math.max(0, n) }, (_, i) => `.rb-p[data-i="${i}"]{animation-delay:${(0.35 + i * gap).toFixed(2)}s}`).join('')}${calm ? '.rb-p{animation:none}' : ''}`}</style>
      <header className="flex shrink-0 items-center gap-2.5 px-3" style={{ height: big ? 64 : 55, borderBottom: `1px solid ${line}` }}>
        <img src={who.photo} alt="" className="shrink-0 object-cover" style={{ width: big ? 42 : 34, height: big ? 42 : 34, borderRadius: '50%', border: `2px solid ${c}`, background: '#fff' }} />
        <span className="min-w-0 flex-1"><b className="block truncate leading-tight" style={{ fontSize: big ? 19 : 15.5 }}>{b.title}</b><span className="text-[11px] font-bold" style={{ color: ct }}>{who.name} {drawn ? 'এঁকেছে' : 'আঁকছে…'}</span></span>
        <button type="button" onClick={() => void save()} disabled={saved === '…'} data-testid="board-save" className="h-9 shrink-0 px-2.5 text-[11.5px] font-extrabold" style={{ border: `1px solid ${saved.startsWith('✓') ? '#16a34a' : line}`, color: saved.startsWith('✓') ? '#16a34a' : ink }}>{saved || 'SAVE'}</button>
        <button type="button" onClick={() => setBoard(null)} aria-label="Close the board" data-testid="board-close" className="grid h-9 w-8 shrink-0 place-items-center text-[19px] font-bold">✕</button>
      </header>
      <div ref={scroll} className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden" style={{ padding: big ? '12px 18px 8px' : '12px 12px 8px' }}><div ref={art} key={b.id}><BoardArt b={b} W={W} H={H} light={light} color={c} still={calm} /></div></div>
      {b.note && <p className="shrink-0 truncate px-3 pb-2 text-[12.5px]" style={{ color: mute }}>{b.note}</p>}
    </section>, document.body);
};
export default RoseBoard;
