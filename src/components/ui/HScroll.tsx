/**
 * LOCKED (owner MD YOUSUF KHAN, Nov 30 2026): every side-scrolling row gets ‹ › buttons at both ends on a computer
 * (a mouse cannot swipe). They show only when the row is longer than the screen, and each one hides at its own end.
 * Phones keep finger swiping (no buttons). Use <HScroll className="flex gap-3 overflow-x-auto …">…</HScroll>.
 * The same look for plain HTML pages: public/hscroll.js. Its own file, so nothing else changes it.
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';

const btn: React.CSSProperties = {
  position: 'absolute', top: '50%', transform: 'translateY(-50%)', zIndex: 5, width: 40, height: 40, borderRadius: 999,
  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, lineHeight: 1, cursor: 'pointer',
  color: '#f9a8d4', background: 'rgba(7,11,20,.88)', border: '1px solid rgba(244,114,182,.55)', boxShadow: '0 4px 18px rgba(0,0,0,.45)',
};

export const HScroll: React.FC<{ className?: string; innerRef?: React.RefObject<HTMLDivElement | null>; children: React.ReactNode }> = ({ className, innerRef, children }) => {
  const own = useRef<HTMLDivElement | null>(null);
  const [edge, setEdge] = useState({ left: false, right: false });
  const [mouse, setMouse] = useState(false);
  const get = useCallback(() => own.current, []);
  const check = useCallback(() => {
    const el = get();
    if (!el) return;
    setEdge({ left: el.scrollLeft > 8, right: el.scrollLeft + el.clientWidth < el.scrollWidth - 8 });
  }, [get]);
  useEffect(() => {
    try { setMouse(window.matchMedia('(hover: hover) and (pointer: fine)').matches); } catch { /* ignore */ }
    const el = get();
    if (!el) return;
    check();
    el.addEventListener('scroll', check, { passive: true });
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(check) : null;
    ro?.observe(el);
    window.addEventListener('resize', check);
    const t = window.setTimeout(check, 800);
    return () => { el.removeEventListener('scroll', check); ro?.disconnect(); window.removeEventListener('resize', check); window.clearTimeout(t); };
  }, [check, get]);
  const go = (dir: number) => {
    const el = get();
    if (el) el.scrollBy({ left: dir * Math.max(240, el.clientWidth * 0.8), behavior: 'smooth' });
  };
  return (
    <div style={{ position: 'relative' }}>
      <div
        ref={(n) => {
          own.current = n;
          if (innerRef) (innerRef as React.MutableRefObject<HTMLDivElement | null>).current = n;
        }}
        className={className}
      >
        {children}
      </div>
      {mouse && edge.left && <button type="button" aria-label="Left" onClick={() => go(-1)} style={{ ...btn, left: 4 }}>‹</button>}
      {mouse && edge.right && <button type="button" aria-label="Right" onClick={() => go(1)} style={{ ...btn, right: 4 }}>›</button>}
    </div>
  );
};
