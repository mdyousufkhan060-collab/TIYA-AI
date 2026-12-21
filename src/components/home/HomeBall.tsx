/**
 * 🔒 Dec 21 2026 (owner MD YOUSUF KHAN, OK on home_ball_mockup + "আরেকটু বড় কর"): the phone home's one round ball.
 * Replaces the greeting, the "TAP OR SAY" line and the write box. Tap = ROSE (or the called agent) starts, tap again = stop.
 * 20:38 (owner: "বলের ভিতরে বল এক জায়গায় থাকবে … ভিতরে ঝিলমিল … শুধু আমার কথায় লাফ হবে, রোজের কথা শুনবে না"):
 * the ball itself never moves. Inside it a small inner ball and sparkles jump ONLY with HIS voice (mic level while he is
 * heard); while ROSE speaks the inside stays calm. Colour = the one on stage (ROSE pink, an agent's colour, RAFI red).
 * Own file; PhoneHome.tsx places it.
 */
import React, { useMemo } from 'react';

export const HomeBall: React.FC<{ on: boolean; speaking: boolean; level: number; color: string; name: string; onTap: () => void }> = ({ on, speaking, level, color, name, onTap }) => {
  // his voice only: the mic level counts while ROSE is not speaking (her own voice never moves it)
  const me = on && !speaking ? Math.min(1, Math.max(0, level || 0)) : 0;
  const sparks = useMemo(
    () => Array.from({ length: 16 }, (_, i) => ({ x: 18 + Math.random() * 64, y: 18 + Math.random() * 64, d: (i % 5) * 0.23, s: 2 + Math.random() * 3 })),
    [],
  );
  return (
    <div className="relative z-10 flex h-[140px] items-center justify-center">
      <style>{`
        @keyframes hb-twinkle{0%,100%{opacity:.15;transform:scale(.6)}50%{opacity:1;transform:scale(1.2)}}
        @keyframes hb-spin{to{transform:rotate(360deg)}}
      `}</style>
      <button
        type="button"
        onClick={onTap}
        data-testid="home-ball"
        aria-label={on ? `Stop ${name}` : `Talk with ${name}`}
        className="relative h-[112px] w-[112px] active:scale-95"
        // round by clip-path + drop-shadow (the site's square-corner rule removes border-radius everywhere)
        style={{ filter: `drop-shadow(0 6px 10px rgba(0,0,0,.45)) drop-shadow(0 0 ${on ? 10 + me * 22 : 7}px ${color})`, transition: 'filter 90ms linear' }}
      >
       <span aria-hidden="true" className="absolute inset-0 overflow-hidden" style={{ clipPath: 'circle(50%)', background: `radial-gradient(circle at 35% 30%, #ffffffcc 0%, ${color} 42%, ${color} 70%, #000000aa 100%)` }}>
        {/* slow turning light inside (always), so the ball looks alive */}
        <span aria-hidden="true" className="absolute inset-[-20%]" style={{ background: 'conic-gradient(from 0deg, transparent 0 70%, rgba(255,255,255,.35) 80%, transparent 90%)', animation: 'hb-spin 6s linear infinite', opacity: on ? 0.9 : 0.4 }} />
        {/* sparkles: twinkle softly when on, much brighter and bigger with his voice */}
        {sparks.map((p, i) => (
          <i
            key={i}
            aria-hidden="true"
            className="absolute block bg-white"
            style={{
              left: `${p.x}%`, top: `${p.y}%`, width: p.s + me * 4, height: p.s + me * 4,
              animation: on ? `hb-twinkle ${me > 0.05 ? 0.35 : 1.6}s ease-in-out ${p.d}s infinite` : undefined,
              opacity: on ? undefined : 0.15,
              clipPath: 'circle(50%)',
            }}
          />
        ))}
        {/* the inner ball: stays in the middle, jumps a little with his voice */}
        <span
          aria-hidden="true"
          className="absolute left-1/2 top-1/2 h-[38px] w-[38px]"
          style={{
            background: `radial-gradient(circle at 40% 35%, #fff 0%, #ffe4ef 35%, ${color} 100%)`,
            clipPath: 'circle(50%)', filter: `brightness(${1 + me * 0.5})`,
            transform: `translate(-50%, calc(-50% - ${me * 16}px)) scale(${1 + me * 0.45})`,
            transition: 'transform 70ms linear, box-shadow 70ms linear',
            opacity: on ? 1 : 0.55,
          }}
        />
        <span aria-hidden="true" className="absolute inset-0" style={{ background: 'radial-gradient(closest-side, transparent 94%, rgba(255,255,255,.92) 95%, rgba(255,255,255,.92) 100%, transparent 100%)' }} />
       </span>
      </button>
    </div>
  );
};
