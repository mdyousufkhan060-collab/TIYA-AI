// 🔒 Dec 26 2026 17:28 (owner MD YOUSUF KHAN, marked picture): "What are you adding?" is ONE row in every shop; pull it left and right.
// Phone: swipe. Computer: pull with the mouse, or the ‹ › buttons (shown only when there is more than fits).
import { useEffect, useRef, useState } from 'react';
import './type-row.css';

export default function TypeRow({ types: all, now, pick }: { types: Array<[string, string, string]>; now: string; pick: (k: string) => void }) {
  const [first] = useState(now), types = [...all.filter((t) => t[2] === first), ...all.filter((t) => t[2] !== first)]; // the one chosen when the page opens stands first, the others keep their order
  const box = useRef<HTMLDivElement>(null), drag = useRef({ x: 0, left: 0, on: false, moved: false }), [more, setMore] = useState({ l: false, r: false });
  const look = () => { const b = box.current; if (b) setMore({ l: b.scrollLeft > 4, r: b.scrollLeft + b.clientWidth < b.scrollWidth - 4 }); };
  useEffect(() => {
    look(); window.addEventListener('resize', look); return () => window.removeEventListener('resize', look);
  }, [types.length]);
  const go = (d: number) => { const b = box.current; if (b) b.scrollBy({ left: d * b.clientWidth * 0.8, behavior: 'smooth' }); };
  return (
    <div className="tyr">
      {more.l && <button type="button" className="tyr-a l" aria-label="Show the ones on the left" onClick={() => go(-1)}>‹</button>}
      <div ref={box} className="tyr-b" onScroll={look}
        onPointerDown={(e) => { if (e.pointerType === 'mouse' && box.current) drag.current = { x: e.clientX, left: box.current.scrollLeft, on: true, moved: false }; }}
        onPointerMove={(e) => { const d = drag.current; if (!d.on || !box.current) return; if (Math.abs(e.clientX - d.x) > 5) d.moved = true; if (d.moved) box.current.scrollLeft = d.left - (e.clientX - d.x); }}
        onPointerUp={() => { drag.current.on = false; }} onPointerLeave={() => { drag.current.on = false; }}
        onClickCapture={(e) => { if (drag.current.moved) { drag.current.moved = false; e.stopPropagation(); e.preventDefault(); } }}>
        {types.map(([ic, t, k]) => <button key={k} type="button" aria-pressed={now === k} className={now === k ? 'on' : ''} onClick={() => pick(k)}><i>{ic}</i>{t}</button>)}
      </div>
      {more.r && <button type="button" className="tyr-a r" aria-label="Show more" onClick={() => go(1)}>›</button>}
    </div>
  );
}
