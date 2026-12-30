/**
 * 🔒 Dec 25 2026 (owner OK 23:25): the big picture ring of the coloured look (phone and PC). Tap = talk / stop.
 * RAFI has no photo: the dotted globe (AgentGlobe) in his colour. Rings turn faster with a voice; the wave bars jump with it.
 * One animation loop writes straight to the elements (no re-render), off when "reduce motion" is on.
 */
import React, { useEffect, useRef } from 'react';
import { AgentGlobe } from '../desktop/AgentGlobe';

export const LookBall: React.FC<{
  who: { id: string; name: string; photo: string }; color: string; size: number; light: boolean; still?: boolean;
  voiceOn: boolean; speaking: boolean; level: number; onTap: () => void;
}> = ({ who, color: c, size, light, still, voiceOn, speaking, level, onTap }) => {
  const m = size / 2;
  const outer = useRef<SVGGElement>(null), arcs = useRef<SVGGElement>(null), dots = useRef<SVGGElement>(null);
  const v = useRef(0); v.current = voiceOn ? (speaking ? 0.45 : Math.min(1, level)) : 0;
  useEffect(() => {
    if (still) return;
    let raf = 0, a = 0, last = performance.now(), sm = 0;
    const tick = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000); last = t; sm += (v.current - sm) * 0.2;
      a = (a + dt * (16 + Math.min(1, sm * 1.6) * 230)) % 3600;
      arcs.current?.setAttribute('transform', `rotate(${a} ${m} ${m})`); dots.current?.setAttribute('transform', `rotate(${-a * 0.7} ${m} ${m})`); outer.current?.setAttribute('transform', `rotate(${a * 0.1} ${m} ${m})`);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [still, m]);
  const pic = Math.round(size * 0.7);
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <div aria-hidden="true" className="pointer-events-none absolute" style={{ inset: '-14%', background: `radial-gradient(circle, ${c}${light ? '66' : '99'} 0, transparent 66%)`, transition: 'background .5s' }} />
      {/* 🔒 Dec 30 2026 16:15 (owner's picture): the rings around her are part of the button too, a tap anywhere in the circle = talk / stop */}
      <button type="button" onClick={onTap} tabIndex={-1} aria-hidden="true" data-testid="look-ring" className="absolute inset-0 cursor-pointer" style={{ borderRadius: '50%', background: 'transparent', border: 0 }} />
      <svg width={size} height={size} className="pointer-events-none absolute inset-0" aria-hidden="true" style={{ overflow: 'visible' }}>
        <g ref={outer}>{Array.from({ length: 90 }, (_, i) => { const a = (i * Math.PI) / 45, r1 = size * 0.495, r2 = size * (i % 5 ? 0.47 : 0.452); return <line key={i} x1={m + r1 * Math.cos(a)} y1={m + r1 * Math.sin(a)} x2={m + r2 * Math.cos(a)} y2={m + r2 * Math.sin(a)} stroke={c} strokeWidth="2" opacity={i % 5 ? 0.45 : 0.95} />; })}</g>
        <g ref={arcs}>
          <circle cx={m} cy={m} r={size * 0.42} fill="none" stroke={c} strokeWidth="3" strokeDasharray={`${size * 0.7} ${size * 0.18}`} />
          {[0, 1, 2].map((i) => { const a = (i * Math.PI * 2) / 3; return <circle key={i} cx={m + size * 0.42 * Math.cos(a)} cy={m + size * 0.42 * Math.sin(a)} r={Math.max(3, size * 0.014)} fill="#fff" stroke={c} strokeWidth="3" />; })}
        </g>
        <g ref={dots}><circle cx={m} cy={m} r={size * 0.39} fill="none" stroke={light ? c : '#fff'} strokeWidth="2" strokeDasharray="4 10" opacity=".7" /></g>
      </svg>
      <button type="button" onClick={onTap} data-testid="look-ball" data-look-ball aria-label={voiceOn ? `Stop ${who.name}` : `Talk with ${who.name}`} className="absolute overflow-hidden active:scale-95"
        style={{ left: (size - pic) / 2, top: (size - pic) / 2, width: pic, height: pic, borderRadius: '50%', border: `4px solid ${c}`, boxShadow: `0 0 ${size * 0.08}px ${c}`, background: who.id === 'iris' ? '#050000' : light ? '#fff' : '#0b0b0d', transition: 'border-color .5s, box-shadow .5s' }}>
        {who.id === 'iris'
          ? <span className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"><AgentGlobe size={Math.round(pic * 1.3)} color={c} level={voiceOn && !speaking ? level : 0} talking={speaking} /></span>
          : <img src={who.photo} alt="" draggable={false} className="h-full w-full object-cover" />}
      </button>
    </div>
  );
};

/** the voice wave under the name */
export const LookWave: React.FC<{ color: string; n?: number; h?: number; on: boolean; speaking: boolean; level: number; still?: boolean }> = ({ color, n = 34, h = 30, on, speaking, level, still }) => {
  const bars = useRef<Array<HTMLElement | null>>([]);
  const v = useRef(0); v.current = on ? (speaking ? 0.45 : Math.min(1, level)) : 0;
  useEffect(() => {
    if (still) return;
    const t = window.setInterval(() => {
      if (document.hidden) return;
      bars.current.forEach((el, i) => { if (!el) return; const b = Math.sin((Math.PI * (i + 0.5)) / n); el.style.height = `${(v.current > 0.02 ? 3 + h * Math.min(1, v.current * 1.6) * b * (0.35 + 0.65 * Math.random()) : 3 + 3 * b).toFixed(1)}px`; });
    }, 70);
    return () => window.clearInterval(t);
  }, [n, h, still]);
  return <div className="flex items-center justify-center gap-[3px]" style={{ height: h }} aria-hidden="true">{Array.from({ length: n }, (_, i) => <i key={i} ref={(el) => { bars.current[i] = el; }} style={{ width: 3, height: 3 + 3 * Math.sin((Math.PI * (i + 0.5)) / n), background: color, transition: 'height .07s' }} />)}</div>;
};
