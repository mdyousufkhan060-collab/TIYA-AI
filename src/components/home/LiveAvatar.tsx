/**
 * 🔒 Dec 20 2026 (owner: "ঠিক আছে তুমি ওইভাবে তৈরি করো … আগে মোবাইল"): the tall live picture on the phone home.
 * Real-looking ROSE / agents come from short video loops made once (Google Flow) — no running cost for anyone:
 *   public/avatars/<id>/idle.mp4    still, breathing, blinking
 *   public/avatars/<id>/listen.mp4  head tilted, listening
 *   public/avatars/<id>/talk.mp4    talking, mouth and hands moving
 * Until a video is there, the agent's picture is shown with gentle breathing and a talking glow (no broken box).
 * Which agent shows: the one being talked to (window event 'rose-agent-stage', agentTalk.ts), else ROSE.
 */
import React, { useEffect, useRef, useState } from 'react';
import { AGENTS } from '../../lib/agents';
import { talkAgent } from '../../lib/agentTalk';
import { IRIS_INFO } from '../../lib/agentBrains/iris';

export type AvatarMode = 'idle' | 'listen' | 'think' | 'talk';

const RED = '#E11D48';

/** the agent on stage right now (ROSE when nobody else is called) */
export function useStageAgent() {
  const [id, setId] = useState<string | null>(() => talkAgent());
  useEffect(() => {
    const on = (e: Event) => setId(((e as CustomEvent).detail?.id as string | null) || null);
    window.addEventListener('rose-agent-stage', on);
    return () => window.removeEventListener('rose-agent-stage', on);
  }, []);
  if (id === 'iris') return { id: 'iris', name: IRIS_INFO.name, color: IRIS_INFO.color, photo: IRIS_INFO.photo };
  const a = id ? AGENTS.find((x) => x.id === id) : undefined;
  if (a && a.id !== 'rose') return { id: a.id, name: a.name, color: a.color, photo: a.photo };
  return { id: 'rose', name: 'ROSE', color: RED, photo: '/tiya-home.jpg?v=4' };
}

// remembers which video files are missing, so we don't ask again and again
const missing = new Set<string>();

export const LiveAvatar: React.FC<{
  agent: { id: string; name: string; color: string; photo: string };
  mode: AvatarMode;
  level: number;
  reduceMotion?: boolean;
  bg: string;
}> = ({ agent, mode, level, reduceMotion, bg }) => {
  const file = mode === 'talk' ? 'talk' : mode === 'listen' || mode === 'think' ? 'listen' : 'idle';
  const src = `/avatars/${agent.id}/${file}.mp4`;
  const fallbackIdle = `/avatars/${agent.id}/idle.mp4`;
  const pick = !missing.has(src) ? src : !missing.has(fallbackIdle) ? fallbackIdle : null;
  const [, force] = useState(0);
  const vref = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const v = vref.current;
    if (v && pick) {
      v.muted = true;
      void v.play().catch(() => undefined);
    }
  }, [pick]);

  const lvl = Math.min(1, Math.max(0, level || 0));
  const talking = mode === 'talk';
  const anim = !reduceMotion;

  return (
    <div className="absolute inset-0 overflow-hidden" style={{ background: bg }}>
      {pick ? (
        <video
          key={pick}
          ref={vref}
          src={pick}
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          onError={() => { missing.add(pick); force((n) => n + 1); }}
          className="absolute inset-0 h-full w-full object-cover"
          style={{ objectPosition: 'center 20%' }}
        />
      ) : (
        <img
          src={agent.photo}
          alt={agent.name}
          className={`absolute inset-0 h-full w-full object-cover ${anim ? 'rose-breathe' : ''}`}
          style={{
            objectPosition: 'center 18%',
            transform: talking && anim ? `scale(${1.03 + lvl * 0.025}) translateY(${-lvl * 4}px)` : undefined,
            transition: 'transform 120ms linear',
          }}
        />
      )}
      {/* soft colour light of the agent, stronger while talking */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[32%]"
        style={{ background: 'linear-gradient(to top, rgba(0,0,0,.62) 0%, transparent 100%)' }}
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{ boxShadow: `inset 0 0 0 ${talking || mode === 'listen' ? 2 : 0}px ${agent.color}`, transition: 'box-shadow 150ms' }}
      />
      <style>{`@keyframes roseBreathe{0%,100%{transform:scale(1.02)}50%{transform:scale(1.045) translateY(-3px)}}.rose-breathe{animation:roseBreathe 4.5s ease-in-out infinite}`}</style>
    </div>
  );
};
