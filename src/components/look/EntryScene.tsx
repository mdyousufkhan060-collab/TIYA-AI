/**
 * 🔒 Dec 25 2026 (owner OK 23:25): one entry scene over the whole screen (scenes.ts), then it fades and the home in that one's
 * colour is under it. The scene is drawn around the home's own ball ([data-look-ball]) when it is on screen, so the picture
 * lands exactly on it. A tap skips. At most ~30 pictures a second on a small canvas: the mic and her voice come first.
 */
import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { AGENTS } from '../../lib/agents';
import { lookColor } from '../../lib/roseLook';
import { makeScene, SCENE_LEN } from './scenes';
import { entrySound } from './entrySound';

const SUB: Record<string, string> = { rose: 'টিমের লিডার', mira: 'সব মেসেজের উত্তর', arin: 'অর্ডার আর কুরিয়ার', zayan: 'ভিডিও আর পোস্ট', naira: 'হিসাব আর যাচাই', iris: 'শুধু আপনার জন্য' };

export const EntryScene: React.FC<{ id: string; light: boolean; onDone: () => void }> = ({ id, light, onDone }) => {
  const box = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const over = useRef(false);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;
  const finish = () => { if (!over.current) { over.current = true; doneRef.current(); } };
  useEffect(() => {
    const el = cv.current;
    const g = el?.getContext('2d');
    if (!el || !g) { finish(); return; }
    let raf = 0, t0 = 0, last = -1, hush: () => void = () => undefined;
    const len = SCENE_LEN[id] || 3.2;
    const a = AGENTS.find((x) => x.id === id);
    const img = a && id !== 'iris' ? new Image() : null;
    if (img && a) img.src = a.photo;
    try { void document.fonts?.load?.('700 40px "Hind Siliguri"', 'আ'); } catch { /* */ }
    const start = window.setTimeout(() => {
      const vw = window.innerWidth, vh = window.innerHeight;
      const scale = Math.min(1.5, window.devicePixelRatio || 1, Math.sqrt(900000 / (vw * vh)) || 1);
      el.width = Math.round(vw * scale); el.height = Math.round(vh * scale);
      g.setTransform(scale, 0, 0, scale, 0, 0);
      const b = Array.from(document.querySelectorAll('[data-look-ball]')).map((n) => n.getBoundingClientRect()).find((q) => q.width > 60 && q.height > 60);
      const wide = vw > vh;
      const cx = b ? b.left + b.width / 2 : vw / 2, r = b ? b.width / 2 : (wide ? vh * 0.2 : vw * 0.25), cy = b ? b.top + b.height / 2 : (wide ? vh * 0.46 : vh * 0.32);
      const draw = makeScene(id, { x: g, W: vw, H: vh, cx, cy, r, color: lookColor(id), light, img: img?.complete && img.naturalWidth ? img : null, name: id === 'iris' ? 'RAFI' : a?.name || 'ROSE', sub: SUB[id] || '' });
      let pic = Boolean(img?.complete && img.naturalWidth);
      let scene = draw;
      hush = entrySound(id);
      if (id === 'iris') { try { navigator.vibrate?.([0, 900, 160, 60, 120, 60, 200]); } catch { /* */ } }
      const tick = (now: number) => {
        if (!t0) t0 = now;
        const t = (now - t0) / 1000;
        if (t >= len) { finish(); return; }
        if (t - last > 0.028) {
          last = t;
          if (!pic && img?.complete && img.naturalWidth) { pic = true; scene = makeScene(id, { x: g, W: vw, H: vh, cx, cy, r, color: lookColor(id), light, img, name: a?.name || 'ROSE', sub: SUB[id] || '' }); }
          scene(t);
          if (box.current) box.current.style.opacity = String(Math.min(1, (len - t) / 0.45));
        }
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, 90); // the home (and its ball) is on the page by now
    const safety = window.setTimeout(finish, (len + 1.5) * 1000); // a sleeping tab never leaves a black screen
    return () => { window.clearTimeout(start); window.clearTimeout(safety); cancelAnimationFrame(raf); hush(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);
  return createPortal(
    <div ref={box} role="presentation" data-testid={`entry-${id}`} onClick={finish} className="fixed inset-0 z-[290] overflow-hidden" style={{ background: light && id !== 'iris' ? '#fff' : '#000' }}>
      <canvas ref={cv} className="block h-full w-full" />
    </div>,
    document.body,
  );
};
export default EntryScene;
