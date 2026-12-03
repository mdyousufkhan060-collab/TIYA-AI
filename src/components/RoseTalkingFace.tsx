/**
 * LOCKED (owner MD YOUSUF KHAN, Dec 4 2026 12:03 AM — "এটা ছোট করে ওই ইমেজের উপরে যখন ভয়েসে কথা হলো তখন ভেসে উঠবে"):
 * ROSE's small talking face. It floats up only while the voice is on:
 *  - ROSE home (phone, PC): small face over the ROSE picture, top centre
 *  - any other ROSE page: smaller face in the corner (tap = back to ROSE home)
 *  - ROSE in the background (YouTube etc.): nothing here; the phone keeps only its own small bubble
 * The mouth follows ROSE's real voice loudness (audioLevel); with no level (old voice) it moves in syllables.
 * Own file; App.tsx only mounts it. Change only when the owner asks.
 */
import React, { useEffect, useRef } from 'react';

type Props = {
  voiceState: string;
  audioLevel: number;
  onHome: boolean;
  onTap?: () => void;
};

const ACTIVE = ['connecting', 'listening', 'thinking', 'speaking'];

export const RoseTalkingFace: React.FC<Props> = ({ voiceState, audioLevel, onHome, onTap }) => {
  const live = useRef({ voiceState, audioLevel });
  live.current = { voiceState, audioLevel };
  const svgRef = useRef<SVGSVGElement | null>(null);
  const on = ACTIVE.includes(voiceState);

  useEffect(() => {
    if (!on) return;
    const q = (id: string) => svgRef.current?.querySelector(`[data-p="${id}"]`) as SVGElement | null;
    let raf = 0;
    let w = 16;
    let h = 0;
    let t = 0;
    let shapeAt = 0;
    let shape = 0;
    const SHAPES = [1, 0.6, 1.15, 0.85]; // wide (আ), round (ও/উ), stretched (ই/এ), normal
    const tick = (ts: number) => {
      t += 0.016;
      const { voiceState: vs, audioLevel: lvl } = live.current;
      let open = 0;
      if (vs === 'speaking') {
        const real = Math.min(1, Math.max(0, lvl || 0));
        // no level from the old voice: soft syllables so the mouth still talks
        // Dec 4 12:12 AM (owner: মুখ যেন বেশি লাফায়): a small sound already opens the mouth wide
        open = real > 0.02 ? Math.min(1, 0.25 + real * 2.4) : Math.max(0, Math.sin(t * 11) * 0.7 + Math.sin(t * 17.3) * 0.4);
        if (ts - shapeAt > 140) {
          shapeAt = ts;
          shape = (shape + 1 + Math.floor(Math.random() * 3)) % SHAPES.length;
        }
      }
      const tw = 16 * (open > 0.05 ? SHAPES[shape] : 1);
      const th = open * 21;
      w += (tw - w) * 0.5;
      h += (th - h) * 0.6;
      const cx = 130;
      const cy = 186;
      const ut = cy - h;
      const lb = cy + h;
      q('in')?.setAttribute('rx', w.toFixed(1));
      q('in')?.setAttribute('ry', Math.max(0.6, h).toFixed(1));
      q('up')?.setAttribute('d', `M${cx - w - 3} ${cy} Q${cx - w / 2} ${ut - 5} ${cx} ${ut - 1} Q${cx + w / 2} ${ut - 5} ${cx + w + 3} ${cy} Q${cx} ${ut + 2} ${cx - w - 3} ${cy}Z`);
      q('lo')?.setAttribute('d', `M${cx - w - 3} ${cy} Q${cx} ${lb + 8} ${cx + w + 3} ${cy} Q${cx} ${lb + 1} ${cx - w - 3} ${cy}Z`);
      q('teeth')?.setAttribute('d', h > 4 ? `M${cx - w * 0.7} ${ut + 1} L${cx + w * 0.7} ${ut + 1} L${cx + w * 0.6} ${ut + Math.min(5, h * 0.45)} L${cx - w * 0.6} ${ut + Math.min(5, h * 0.45)}Z` : '');
      const tg = q('tg');
      if (tg) {
        tg.setAttribute('rx', h > 6 ? (w * 0.5).toFixed(1) : '0');
        tg.setAttribute('ry', h > 6 ? (h * 0.35).toFixed(1) : '0');
        tg.setAttribute('cy', (lb - h * 0.3).toFixed(1));
      }
      const blink = t % 4 < 0.13 ? '22' : '0';
      q('l1')?.setAttribute('height', blink);
      q('l2')?.setAttribute('height', blink);
      if (svgRef.current) svgRef.current.style.transform = `rotate(${(vs === 'speaking' ? 1.6 : vs === 'listening' ? 1 : 0.6) * Math.sin(t * 1.8)}deg)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [on]);

  if (!on) return null;
  const size = onHome ? 170 : 72; // Dec 4 12:12 AM (owner): a little bigger
  const word = voiceState === 'speaking' ? 'ROSE is speaking…' : voiceState === 'thinking' ? 'ROSE is thinking…' : voiceState === 'connecting' ? 'Connecting…' : 'ROSE is listening…';
  const ring = voiceState === 'speaking' ? '#f472b6' : voiceState === 'thinking' ? '#a78bfa' : '#38bdf8';

  return (
    <div
      data-testid="rose-talking-face"
      className="rose-face-pop pointer-events-none fixed z-[60] flex flex-col items-center"
      style={onHome ? { top: 'calc(env(safe-area-inset-top, 0px) + 84px)', left: '50%', transform: 'translateX(-50%)' } : { right: 14, bottom: 'calc(env(safe-area-inset-bottom, 0px) + 96px)' }}
    >
      <button
        type="button"
        aria-label="ROSE"
        onClick={onHome ? undefined : onTap}
        className="pointer-events-auto overflow-hidden rounded-full bg-[#2a1240] shadow-[0_8px_30px_rgba(236,72,153,.45)]"
        style={{ width: size, height: size, border: `3px solid ${ring}`, transition: 'width .25s, height .25s, border-color .25s' }}
      >
        <svg ref={svgRef} viewBox="20 40 220 220" width="100%" height="100%" aria-hidden="true" style={{ transformOrigin: '50% 60%' }}>
          <path d="M28 160 Q10 60 130 34 Q250 60 232 160 Q246 220 222 290 L38 290 Q14 220 28 160Z" fill="#5a2e1c" />
          <path d="M60 290 Q70 240 130 236 Q190 240 200 290Z" fill="#ec4899" />
          <path d="M112 238 L130 262 L148 238 Z" fill="#fff" />
          <rect x="114" y="200" width="32" height="40" rx="10" fill="#f6c7ad" />
          <ellipse cx="130" cy="140" rx="64" ry="76" fill="#f9d3bd" />
          <path d="M62 132 Q58 56 130 50 Q204 56 198 132 Q186 92 150 80 Q132 104 96 96 Q74 104 62 132Z" fill="#6b3a24" />
          <path d="M66 120 q-14 40 -4 90 M194 120 q14 40 4 90" stroke="#6b3a24" strokeWidth="14" fill="none" strokeLinecap="round" />
          <path d="M44 140 Q40 30 130 26 Q220 30 216 140" stroke="#db2777" strokeWidth="11" fill="none" />
          <rect x="30" y="120" width="30" height="54" rx="14" fill="#be185d" />
          <rect x="36" y="128" width="18" height="38" rx="9" fill="#f472b6" />
          <rect x="200" y="120" width="30" height="54" rx="14" fill="#be185d" />
          <rect x="206" y="128" width="18" height="38" rx="9" fill="#f472b6" />
          <path d="M212 168 Q206 206 168 196" stroke="#be185d" strokeWidth="5" fill="none" strokeLinecap="round" />
          <circle cx="166" cy="196" r="6" fill="#3b0a24" />
          <path d="M90 122 q14 -9 28 -1 M142 121 q14 -8 28 1" stroke="#4a2414" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <ellipse cx="104" cy="142" rx="13" ry="12" fill="#fff" />
          <circle cx="105" cy="143" r="9" fill="#7a4a2a" />
          <circle cx="105" cy="143" r="4.5" fill="#2a160c" />
          <circle cx="109" cy="139" r="3" fill="#fff" />
          <ellipse cx="156" cy="142" rx="13" ry="12" fill="#fff" />
          <circle cx="155" cy="143" r="9" fill="#7a4a2a" />
          <circle cx="155" cy="143" r="4.5" fill="#2a160c" />
          <circle cx="159" cy="139" r="3" fill="#fff" />
          <path d="M90 136 q14 -12 28 -2 M142 134 q14 -10 28 2" stroke="#2a160c" strokeWidth="3" fill="none" strokeLinecap="round" />
          <rect data-p="l1" x="90" y="129" width="28" height="0" fill="#f9d3bd" />
          <rect data-p="l2" x="142" y="129" width="28" height="0" fill="#f9d3bd" />
          <path d="M130 150 q-3 12 -7 16 q7 3 14 0" stroke="#e0a48a" strokeWidth="2" fill="none" strokeLinecap="round" />
          <ellipse cx="94" cy="168" rx="12" ry="7" fill="#f9a8b8" opacity="0.6" />
          <ellipse cx="166" cy="168" rx="12" ry="7" fill="#f9a8b8" opacity="0.6" />
          <ellipse data-p="in" cx="130" cy="186" rx="16" ry="0.6" fill="#6b1430" />
          <path data-p="teeth" d="" fill="#fff" />
          <ellipse data-p="tg" cx="130" cy="192" rx="0" ry="0" fill="#f472b6" />
          <path data-p="up" d="" fill="#e8577a" />
          <path data-p="lo" d="" fill="#f06f90" />
        </svg>
      </button>
      {onHome && (
        <span className="mt-1.5 rounded-full bg-black/45 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-sm">{word}</span>
      )}
      <style>{`.rose-face-pop{animation:roseFacePop .28s ease-out}@keyframes roseFacePop{from{opacity:0;scale:.6}to{opacity:1;scale:1}}`}</style>
    </div>
  );
};
