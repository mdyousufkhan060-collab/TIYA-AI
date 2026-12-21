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
import { RafiHomeStage } from './RafiHomeStage'; // 🔒 Dec 21 2026 (owner): RAFI's globe on the home stage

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
  // 🔒 Dec 20 2026 10:13 (owner: "মাঝখানে একটা ভিডিও … দেখা যায় যে কনভার্ট হচ্ছে"): all three loops stay loaded and playing
  // on top of each other; a change is a quick 0.16 s swap (10:40: a slow fade showed two pictures at once and looked blurry).
  // A short hold stops quick talk↔listen flicker between her sentences.
  // 🔒 Dec 20 2026 10:34 (owner: "কথা শেষ তারপর ওর মুখ লড়ে"): the talking video shows only while her voice is really
  // playing (window.__roseSpeakUntil from the voice, minus its safety padding), so the mouth stops with the voice.
  const [voiceOut, setVoiceOut] = useState(false);
  useEffect(() => {
    if (mode !== 'talk') { setVoiceOut(false); return; }
    const tick = () => {
      const until = (window as unknown as { __roseSpeakUntil?: number }).__roseSpeakUntil || 0;
      setVoiceOut(Date.now() < until - 300);
    };
    tick();
    const t = window.setInterval(tick, 100);
    return () => window.clearInterval(t);
  }, [mode]);
  // 🔒 Dec 20 2026 10:44 (owner: "কথা শেষ করে সাথে সাথে আবার হেডফোনে হাত দেয় … আমার দিকে তাকিয়ে থাকবে"): after her reply
  // she looks at him and waits (wait.mp4). The hand-on-headphone LISTEN video plays only while his own voice is heard
  // (mic level), and 1.2 s after it. No wait.mp4 yet → the listen video as before.
  const heardAt = useRef(0);
  const [, tickWait] = useState(0);
  if ((mode === 'listen' || mode === 'think') && (level || 0) > 0.08) heardAt.current = Date.now();
  useEffect(() => {
    if (mode !== 'listen' && mode !== 'think') return;
    const t = window.setInterval(() => tickWait((n) => n + 1), 250);
    return () => window.clearInterval(t);
  }, [mode]);
  const hearing = Date.now() - heardAt.current < 1200;
  const quiet = mode === 'think' ? 'listen' : hearing ? 'listen' : 'wait';
  const want = mode === 'talk' ? (voiceOut ? 'talk' : 'wait') : mode === 'listen' || mode === 'think' ? quiet : 'idle';
  const [file, setFile] = useState(want);
  useEffect(() => {
    if (want === file) return;
    // tiny holds only against flicker: a gap inside her reply (< 0.25 s) keeps the talk video; going back to idle waits 0.4 s
    const t = window.setTimeout(() => setFile(want), file === 'talk' ? 250 : want === 'idle' ? 400 : 0);
    return () => window.clearTimeout(t);
  }, [want, file]);
  const [, force] = useState(0);
  const srcOf = (f: string) => `/avatars/${agent.id}/${f}.mp4`;
  const files = ['idle', 'listen', 'wait', 'talk'].filter((f) => !missing.has(srcOf(f)));
  const pickFile = file === 'wait' && !files.includes('wait') ? 'listen' : file;
  const show = files.includes(pickFile) ? pickFile : files.includes('idle') ? 'idle' : null;
  const refs = useRef<Record<string, HTMLVideoElement | null>>({});

  // 🔒 Dec 20 2026 10:54 (owner: "দ্বিতীয়বার … চিল্লিয়ে কথা না বললে শোনে না, অনেক দেরি করে"): only the video on screen
  // plays; the hidden ones are paused (they keep their picture, so a change is still instant). Four videos playing at
  // once on the phone took the processor away from the microphone and her voice (garbled / late hearing).
  useEffect(() => {
    for (const f of files) {
      const v = refs.current[f];
      if (!v) continue;
      v.muted = true;
      if (f === show) { if (v.paused) void v.play().catch(() => undefined); }
      else if (!v.paused) v.pause();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [agent.id, files.length, show]);

  const lvl = Math.min(1, Math.max(0, level || 0));
  const talking = mode === 'talk';
  const anim = !reduceMotion;

  if (agent.id === 'iris') return <RafiHomeStage talking={talking && voiceOut} />; // RAFI has no video: his globe

  return (
    <div
      className="absolute inset-0 overflow-hidden"
      // the still first picture sits behind the videos, so opening never shows a dark box while they load
      style={{ background: `${bg} url(/avatars/${agent.id}/idle.jpg) center 35% / cover no-repeat` }}
    >
      {show ? (
        files.map((f) => (
          <video
            key={`${agent.id}-${f}`}
            ref={(el) => { refs.current[f] = el; }}
            src={srcOf(f)}
            autoPlay={f === show}
            loop
            muted
            playsInline
            preload="auto"
            poster={`/avatars/${agent.id}/${f}.jpg`}
            disablePictureInPicture
            onError={() => { missing.add(srcOf(f)); force((n) => n + 1); }}
            className="absolute inset-0 h-full w-full object-cover"
            style={{ objectPosition: 'center 35%', opacity: f === show ? 1 : 0, transition: 'opacity 160ms linear' }}
          />
        ))
      ) : (
        <img
          src={agent.photo}
          alt={agent.name}
          className={`absolute inset-0 h-full w-full object-cover ${anim ? 'rose-breathe' : ''}`}
          style={{
            objectPosition: 'center 35%',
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
