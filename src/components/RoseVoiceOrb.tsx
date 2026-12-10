/**
 * ROSE VOICE ORB (owner OK Dec 4 2026 20:34, LOCKED): the round voice button on ROSE's picture — a gold ring with a
 * glowing cloud of blue dots inside. Tap = start / stop voice. The dots breathe slowly at rest, move faster when
 * listening, swirl when thinking and pulse when ROSE talks. Same file on the phone home and the PC chat panel.
 */
import React, { useEffect, useRef } from 'react';

const WORD: Record<string, string> = {
  idle: 'TAP TO TALK',
  connecting: 'CONNECTING',
  listening: 'LISTENING',
  thinking: 'THINKING',
  speaking: 'ROSE TALKING',
  error: 'TAP TO TRY AGAIN',
};

export const RoseVoiceOrb: React.FC<{
  state: string;
  onClick: () => void;
  size?: number;
  level?: number;
  label?: string;
  muted?: boolean;
}> = ({ state, onClick, size = 120, level = 0, label, muted }) => {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const live = useRef({ state, level });
  live.current = { state, level };

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const S = Math.round(size * 0.74);
    cv.width = S * dpr;
    cv.height = S * dpr;
    const g = cv.getContext('2d');
    if (!g) return;
    g.scale(dpr, dpr);
    // points spread inside a ball (denser in the middle)
    const N = Math.round(Math.min(520, size * 3.6));
    const P = Array.from({ length: N }, () => {
      const u = Math.random() * 2 - 1;
      const t = Math.random() * Math.PI * 2;
      const r = Math.cbrt(Math.random());
      const s = Math.sqrt(1 - u * u);
      return { x: s * Math.cos(t) * r, y: u * r, z: s * Math.sin(t) * r, w: 0.6 + Math.random() * 1.2 };
    });
    let a = 0;
    let sm = 0;
    let raf = 0;
    let t0 = performance.now();
    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - t0) / 1000);
      t0 = now;
      const st = live.current.state;
      const lv = Math.max(0, Math.min(1, live.current.level || 0));
      const speed = st === 'thinking' ? 2.2 : st === 'speaking' ? 1.2 : st === 'listening' ? 0.9 + sm * 2.4 : st === 'connecting' ? 1.6 : 0.35;
      a += dt * speed;
      // Dec 5 2026 (owner): the ball jumps only with HIS voice; while ROSE talks it just turns softly
      // Dec 10 2026 (owner): shake MORE while he talks, so he can see ROSE is hearing him
      const boosted = Math.min(1, Math.sqrt(Math.max(0, lv - 0.06) / 0.94) * 1.5); // room noise is ignored; a soft voice still shakes the ball clearly
      const hearing = st !== 'speaking' && st !== 'idle' && st !== 'error';
      sm += ((hearing ? boosted : 0) - sm) * (boosted > sm ? 0.65 : 0.2);
      const beat = hearing && sm > 0.04 ? Math.min(0.17, sm * 0.22) + 0.02 * Math.sin(now / 500) : st === 'listening' ? 0.02 * Math.sin(now / 500) : st === 'speaking' ? 0.015 * Math.sin(now / 600) : 0.03 * Math.sin(now / 900);
      const shake = hearing ? sm * 0.3 : 0;
      // the whole ball also grows and trembles with his voice (canvas transform, no React re-render)
      cv.style.transform = sm > 0.04 ? `translate(${((Math.random() - 0.5) * sm * 6).toFixed(1)}px, ${((Math.random() - 0.5) * sm * 6).toFixed(1)}px) scale(${(1 + sm * 0.14).toFixed(3)})` : '';
      const R = (S / 2) * (0.82 + beat);
      g.clearRect(0, 0, S, S);
      const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(a * 0.6), sb = Math.sin(a * 0.6);
      for (const p of P) {
        // turn the ball around two axes
        const x = p.x * ca - p.z * sa;
        let z = p.x * sa + p.z * ca;
        const y = p.y * cb - z * sb;
        z = p.y * sb + z * cb;
        const depth = (z + 1) / 2;
        g.globalAlpha = 0.25 + depth * 0.75;
        g.fillStyle = st === 'error' ? '#fda4af' : depth > 0.7 ? '#cffafe' : '#22d3ee';
        const d = p.w * (0.6 + depth * 0.8);
        const jx = shake ? (Math.random() - 0.5) * shake : 0, jy = shake ? (Math.random() - 0.5) * shake : 0;
        g.fillRect(S / 2 + (x + jx) * R - d / 2, S / 2 + (y + jy) * R - d / 2, d * (1 + sm * 0.5), d * (1 + sm * 0.5));
      }
      g.globalAlpha = 1;
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [size]);

  const on = ['connecting', 'listening', 'thinking', 'speaking'].includes(state);
  return (
    <div className="flex flex-col items-center">
      <button
        type="button"
        onClick={onClick}
        aria-label={on ? 'Stop voice' : 'Talk to ROSE'}
        data-testid="rose-orb"
        className="relative flex items-center justify-center rounded-full active:scale-95 transition-transform"
        style={{
          width: size,
          height: size,
          background: 'radial-gradient(circle, rgba(14,165,233,.16), rgba(2,6,23,.62) 70%)',
          boxShadow: on ? '0 0 34px rgba(245,195,91,.45), inset 0 0 18px rgba(245,195,91,.25)' : '0 0 20px rgba(245,195,91,.22), inset 0 0 12px rgba(245,195,91,.18)',
          border: '2px solid #f5c35b',
        }}
      >
        <canvas ref={ref} style={{ width: Math.round(size * 0.74), height: Math.round(size * 0.74) }} aria-hidden />
        {on && <span className="pointer-events-none absolute inset-[-6px] animate-ping rounded-full border border-amber-300/30" />}
      </button>
      {label !== '' && (
        <p className={`mt-2 text-[10.5px] font-bold tracking-[0.25em] ${state === 'error' ? 'text-rose-300' : 'text-amber-200'}`}>
          {label || `${WORD[state] || 'TAP TO TALK'}${muted && on ? ' · MIC OFF' : ''}`}
        </p>
      )}
    </div>
  );
};
