/**
 * 🔒 Dec 20 2026 11:05 (owner OK, rafi_demo): RAFI's round "world" — a slowly turning globe of violet stars and lines
 * with RAFI's eye in the middle. One small canvas (cheap on the phone). `talking` makes it glow and breathe.
 */
import React, { useEffect, useRef } from 'react';

type P = { lat: number; lon: number; c: string; r: number };
const COLORS = ['#c4b5fd', '#a78bfa', '#f0abfc', '#ffffff'];

export const RafiGlobe: React.FC<{ size: number; talking: boolean }> = ({ size, talking }) => {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const talk = useRef(talking);
  talk.current = talking;
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = size * dpr; cv.height = size * dpr;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    const pts: P[] = Array.from({ length: 160 }, () => ({
      lat: Math.asin(Math.random() * 2 - 1), lon: Math.random() * Math.PI * 2,
      c: COLORS[Math.floor(Math.random() * COLORS.length)], r: Math.random() < 0.2 ? 2 : 1.2,
    }));
    let raf = 0;
    const draw = (now: number) => {
      const t = now / 1000;
      const rot = t * 0.25;
      const c = size / 2;
      const R = c * 0.9 * (talk.current ? 1 + Math.abs(Math.sin(t * 6)) * 0.025 : 1);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);
      const g = ctx.createRadialGradient(c, c * 0.9, 0, c, c, R);
      g.addColorStop(0, '#2b1458'); g.addColorStop(0.65, '#0b0420'); g.addColorStop(1, '#000');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(c, c, R, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(167,139,250,.32)';
      for (let k = -3; k <= 3; k++) { // latitude rings
        const a = (k * Math.PI) / 8;
        ctx.beginPath(); ctx.ellipse(c, c + R * Math.sin(a), R * Math.cos(a), R * Math.cos(a) * 0.16, 0, 0, Math.PI * 2); ctx.stroke();
      }
      for (let k = 0; k < 6; k++) { // turning meridians
        const a = rot + (k * Math.PI) / 6;
        ctx.beginPath(); ctx.ellipse(c, c, Math.abs(R * Math.cos(a)), R, 0, 0, Math.PI * 2); ctx.stroke();
      }
      for (const p of pts) { // stars on the sphere, front side brighter
        const lon = p.lon + rot;
        const z = Math.cos(p.lat) * Math.cos(lon);
        const x = c + R * Math.cos(p.lat) * Math.sin(lon);
        const y = c - R * Math.sin(p.lat);
        ctx.globalAlpha = z > 0 ? 0.55 + z * 0.45 : 0.15;
        ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(x, y, p.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.strokeStyle = 'rgba(167,139,250,.6)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(c, c, R, 0, Math.PI * 2); ctx.stroke();
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [size]);
  return (
    <div className="relative shrink-0" style={{ width: size, height: size, transition: 'width .6s ease, height .6s ease' }}>
      <div className="absolute inset-0 rounded-full" style={{ boxShadow: `0 0 ${talking ? 90 : 55}px rgba(124,58,237,${talking ? 0.75 : 0.5})`, transition: 'box-shadow .3s' }} />
      <canvas ref={ref} className="absolute inset-0 h-full w-full" />
      <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" style={{ fontSize: size * 0.22 }}>👁</span>
    </div>
  );
};
