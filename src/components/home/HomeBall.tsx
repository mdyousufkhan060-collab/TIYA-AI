/**
 * 🔒 Dec 21 2026 (owner MD YOUSUF KHAN, OK on home_ball_mockup + "আরেকটু বড় কর"): the phone home's one round ball.
 * Replaces the greeting, the "TAP OR SAY" line and the write box. Tap = ROSE (or the called agent) starts talking,
 * tap again = stop. Off: the ball breathes slowly. On: it bounces; while she speaks it bounces higher and faster.
 * Colour = the one on stage (ROSE pink, an agent's own colour, RAFI red). Own file; PhoneHome.tsx places it.
 */
import React from 'react';

export const HomeBall: React.FC<{ on: boolean; speaking: boolean; level: number; color: string; name: string; onTap: () => void }> = ({ on, speaking, level, color, name, onTap }) => {
  const lvl = Math.min(1, Math.max(0, level || 0));
  const anim = !on ? 'hb-breathe 3.6s ease-in-out infinite' : speaking ? 'hb-jump .42s ease-in-out infinite' : 'hb-hop .9s ease-in-out infinite';
  return (
    <div className="relative z-10 flex h-[150px] items-end justify-center">
      <style>{`
        @keyframes hb-breathe{0%,100%{transform:translateY(0) scale(1)}50%{transform:translateY(-4px) scale(1.05)}}
        @keyframes hb-hop{0%,100%{transform:translateY(0) scale(1,1)}10%{transform:translateY(0) scale(1.08,.92)}50%{transform:translateY(-26px) scale(.97,1.03)}}
        @keyframes hb-jump{0%,100%{transform:translateY(0) scale(1.1,.9)}50%{transform:translateY(-46px) scale(.95,1.06)}}
        @keyframes hb-shadow{0%,100%{transform:scaleX(1);opacity:.55}50%{transform:scaleX(.6);opacity:.25}}
        @keyframes hb-ring{from{transform:scale(1);opacity:.7}to{transform:scale(1.7);opacity:0}}
      `}</style>
      {/* shadow on the floor, shrinks while the ball is up */}
      <span aria-hidden="true" className="absolute bottom-1 h-3 w-20 rounded-full bg-black/50" style={{ animation: on ? `hb-shadow ${speaking ? '.42s' : '.9s'} ease-in-out infinite` : undefined, filter: 'blur(3px)' }} />
      <button
        type="button"
        onClick={onTap}
        data-testid="home-ball"
        aria-label={on ? `Stop ${name}` : `Talk with ${name}`}
        className="relative mb-3 h-[104px] w-[104px] rounded-full active:scale-95"
        style={{ animation: anim }}
      >
        {on && <span aria-hidden="true" className="absolute inset-0 rounded-full" style={{ border: `3px solid ${color}`, animation: 'hb-ring 1.4s ease-out infinite' }} />}
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-full"
          style={{
            background: `radial-gradient(circle at 35% 30%, #fff 0%, ${color} 38%, ${color} 62%, #00000066 100%)`,
            border: '3px solid rgba(255,255,255,.9)',
            boxShadow: `0 8px 22px rgba(0,0,0,.5), 0 0 ${on ? 34 + lvl * 40 : 22}px ${color}`,
            transform: speaking ? `scale(${1 + lvl * 0.08})` : undefined,
            transition: 'transform 90ms linear, box-shadow 120ms linear',
          }}
        />
      </button>
    </div>
  );
};
