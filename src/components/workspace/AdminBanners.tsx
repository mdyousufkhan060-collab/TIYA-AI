/**
 * Dec 24 2026 (owner OK, mockup banner-mockup): MY ROSE BD banner slider at the top of the shop admin Dashboard.
 * The owner's own 3 banners (public/banners/admin-1..3.jpg). Changes by itself every 4 s, finger swipe works, dots show
 * which one is on. One component, so the same in every place AdminDashboard shows (website admin, demo shops, ROSE › MY SHOP).
 * Own file; wired into AdminDashboard (StorePanel.tsx) with one line.
 */
import React, { useEffect, useRef, useState } from 'react';

const BANNERS = ['/banners/admin-1.jpg', '/banners/admin-2.jpg', '/banners/admin-3.jpg'];

export const AdminBanners: React.FC = () => {
  const [i, setI] = useState(0);
  const touch = useRef<number | null>(null);
  const paused = useRef(false);
  useEffect(() => {
    const t = setInterval(() => { if (!paused.current) setI((n) => (n + 1) % BANNERS.length); }, 4000);
    return () => clearInterval(t);
  }, []);
  const go = (d: number) => setI((n) => (n + d + BANNERS.length) % BANNERS.length);
  return (
    <div className="select-none">
      <div
        className="relative aspect-[3/1] w-full overflow-hidden rounded-none bg-slate-100"
        onTouchStart={(e) => { touch.current = e.touches[0].clientX; paused.current = true; }}
        onTouchEnd={(e) => { const s = touch.current; touch.current = null; paused.current = false; if (s == null) return; const dx = e.changedTouches[0].clientX - s; if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1); }}
        onMouseEnter={() => { paused.current = true; }}
        onMouseLeave={() => { paused.current = false; }}
      >
        <div className="flex h-full transition-transform duration-500 ease-out" style={{ transform: `translateX(-${i * 100}%)` }}>
          {BANNERS.map((src, k) => (
            <img key={src} src={src} alt="MY ROSE BD" draggable={false} loading={k ? 'lazy' : 'eager'} className="h-full w-full shrink-0 object-cover" />
          ))}
        </div>
      </div>
      <div className="mt-1.5 flex justify-center gap-1.5">
        {BANNERS.map((_, k) => (
          <button key={k} type="button" aria-label={`Banner ${k + 1}`} onClick={() => setI(k)} className={`h-1.5 rounded-none transition-all ${k === i ? 'w-5 bg-rose-600' : 'w-1.5 bg-slate-300'}`} />
        ))}
      </div>
    </div>
  );
};
