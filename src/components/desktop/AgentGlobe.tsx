/**
 * 🔒 Dec 22 2026 (owner: RAFI's ball for every agent, fine little points like the "ARCHER AI" phone, the colour of the
 * agent who is called, and lightning / a jump inside the ball when HE talks). Own file, one small canvas.
 * - color: the agent's colour (ROSE pink, MIRA teal, ARIN blue, ZAYAN amber, NAIRA violet, RAFI red)
 * - level: his voice now (0–1, from the mic). Above ~0.08 the core flashes and 1–3 lightning bolts cross the inside.
 * - talking: the agent is speaking → the ball breathes and the orbit lights run faster (no lightning: that is his voice only).
 */
import React, { useEffect, useRef } from 'react';

const hex = (c: string) => { const n = parseInt(c.replace('#', ''), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const rgba = (c: number[], a: number) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

export const AgentGlobe: React.FC<{ size: number; color: string; level?: number; talking?: boolean; light?: boolean }> = ({ size, color, level = 0, talking = false, light = false }) => {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const lv = useRef(level); lv.current = level;
  const tk = useRef(talking); tk.current = talking;
  const target = useRef(hex(color)); target.current = hex(color);
  const col = useRef(hex(color)); // shown colour, eases toward target (🔒 Dec 22 2026: soft colour change when another agent comes)
  const born = useRef(0); // 🔒 Dec 22 2026: the ball grows from small to full when it appears
  const lt = useRef(light); lt.current = light;
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = size * dpr; cv.height = size * dpr;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    // many fine points on the sphere (+ a few bright ones)
    const pts = Array.from({ length: size > 300 ? 520 : 360 }, () => ({ lat: Math.asin(Math.random() * 2 - 1), lon: Math.random() * Math.PI * 2, r: Math.random() < 0.08 ? 1.7 : 0.9, w: Math.random() < 0.1 }));
    let bolts: Array<{ pts: Array<[number, number]>; born: number }> = [];
    let lastBolt = 0, punch = 0, raf = 0;
    const draw = (now: number) => {
      if (!born.current) born.current = now;
      col.current = col.current.map((v, i) => v + (target.current[i] - v) * 0.06);
      const grow = Math.min(1, (now - born.current) / 900), ease = 1 - Math.pow(1 - grow, 3);
      const t = now / 1000, c = size / 2, C = col.current.map((v) => Math.round(v));
      const v = Math.min(1, (lv.current || (window as unknown as { __roseMicLevel?: number }).__roseMicLevel || 0) * 4);           // his voice, 0–1
      punch = Math.max(punch * 0.9, v);                 // the jump fades
      const R = c * 0.62 * (0.15 + 0.85 * ease) * (1 + punch * 0.06 + (tk.current ? Math.abs(Math.sin(t * 6)) * 0.02 : 0));
      const rot = t * (0.22 + punch * 0.5);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);
      // haze behind
      const hz = ctx.createRadialGradient(c, c, R * 0.6, c, c, c);
      hz.addColorStop(0, rgba(C, 0.18 + punch * 0.25)); hz.addColorStop(1, rgba(C, 0));
      ctx.fillStyle = hz; ctx.beginPath(); ctx.arc(c, c, c, 0, Math.PI * 2); ctx.fill();
      // body + bright core
      const g = ctx.createRadialGradient(c, c, 0, c, c, R);
      g.addColorStop(0, rgba(C, 0.55 + punch * 0.4)); g.addColorStop(0.35, rgba(C, 0.12)); g.addColorStop(1, lt.current ? 'rgba(255,255,255,0.9)' : 'rgba(0,0,0,0.85)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(c, c, R, 0, Math.PI * 2); ctx.fill();
      // points
      for (const p of pts) {
        const lon = p.lon + rot, z = Math.cos(p.lat) * Math.cos(lon);
        const x = c + R * Math.cos(p.lat) * Math.sin(lon), y = c - R * Math.sin(p.lat);
        ctx.fillStyle = p.w ? (lt.current ? rgba(C, z > 0 ? 1 : 0.3) : `rgba(255,255,255,${z > 0 ? 0.9 : 0.25})`) : rgba(C, z > 0 ? 0.55 + z * 0.45 : 0.18);
        ctx.fillRect(x - p.r / 2, y - p.r / 2, p.r * (z > 0 ? 1.6 : 1), p.r);
      }
      // two tilted rings with running lights
      const ring = (tilt: number, ry: number, sp: number, a: number) => {
        ctx.save(); ctx.translate(c, c); ctx.rotate(tilt);
        ctx.strokeStyle = rgba(C, a); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(0, 0, R * 1.18, R * ry, 0, 0, Math.PI * 2); ctx.stroke();
        const a2 = t * sp * (tk.current ? 2 : 1);
        ctx.fillStyle = '#fff'; ctx.shadowColor = rgba(C, 1); ctx.shadowBlur = 12;
        ctx.beginPath(); ctx.arc(R * 1.18 * Math.cos(a2), R * ry * Math.sin(a2), 2.6, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
        ctx.restore();
      };
      ring(-0.5, 0.32, 0.6, 0.55); ring(0.9, 0.22, -0.45, 0.35);
      // HIS voice → lightning inside
      if (v > 0.32 && now - lastBolt > 90) {
        lastBolt = now;
        const n = v > 0.75 ? 3 : v > 0.5 ? 2 : 1;
        for (let k = 0; k < n; k++) {
          const a0 = Math.random() * Math.PI * 2, a1 = a0 + Math.PI * (0.6 + Math.random() * 0.8);
          let [x, y] = [c + Math.cos(a0) * R * 0.85, c + Math.sin(a0) * R * 0.85];
          const [ex, ey] = [c + Math.cos(a1) * R * 0.85, c + Math.sin(a1) * R * 0.85];
          const seg: Array<[number, number]> = [[x, y]];
          for (let s = 1; s <= 7; s++) { x += (ex - x) / (8 - s) + (Math.random() - 0.5) * R * 0.22; y += (ey - y) / (8 - s) + (Math.random() - 0.5) * R * 0.22; seg.push([x, y]); }
          bolts.push({ pts: seg, born: now });
        }
      }
      bolts = bolts.filter((b) => now - b.born < 260);
      for (const b of bolts) {
        const life = 1 - (now - b.born) / 260;
        ctx.strokeStyle = lt.current ? rgba(C, 0.95 * life) : `rgba(255,255,255,${0.9 * life})`; ctx.lineWidth = 1.6; ctx.shadowColor = rgba(C, 1); ctx.shadowBlur = 14;
        ctx.beginPath(); b.pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); ctx.shadowBlur = 0;
      }
      // rim
      ctx.strokeStyle = rgba(C, 0.75); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(c, c, R, 0, Math.PI * 2); ctx.stroke();
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [size]);
  return <canvas ref={ref} style={{ width: size, height: size, display: 'block' }} />;
};
