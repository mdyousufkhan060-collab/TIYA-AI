/**
 * 🔒 Dec 15 2026 (owner MD YOUSUF KHAN OK on "iris-pc-entrance-2" mockup): IRIS's scary entrance.
 * Dark screen + thunder → a giant horned shadow rises → red eyes light up → two worlds spin at the sides and the
 * eyes scan them → "হা… হা… হা…" → glitch → IRIS. About 5.5 s, tap anywhere to skip. Phone: a short vibration.
 * Own file. Sound is made in the browser (no files): low rumble + thunder crack.
 */
import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { playLaugh } from './irisVoice';

function playThunder() {
  try {
    const AC = (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext);
    const ac = new AC();
    const len = ac.sampleRate * 3;
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) { const t = i / ac.sampleRate; d[i] = (Math.random() * 2 - 1) * Math.exp(-t * 1.6) * (t < 0.04 ? t / 0.04 : 1); }
    const src = ac.createBufferSource(); src.buffer = buf;
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420;
    const g = ac.createGain(); g.gain.value = 0.9;
    src.connect(lp).connect(g).connect(ac.destination); src.start();
    const o = ac.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(48, ac.currentTime); o.frequency.exponentialRampToValueAtTime(28, ac.currentTime + 4);
    const og = ac.createGain(); og.gain.setValueAtTime(0.0001, ac.currentTime); og.gain.exponentialRampToValueAtTime(0.55, ac.currentTime + 0.8); og.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 5);
    o.connect(og).connect(ac.destination); o.start(); o.stop(ac.currentTime + 5.2);
    setTimeout(() => void ac.close().catch(() => undefined), 6000);
  } catch { /* no sound is fine */ }
}

/** v2 (owner Dec 15 2026 22:00: "আরো ভয়ংকরভাবে… পুরা ডিসপ্লেটা"): the drawing lives in public/iris/entrance.html
 *  (full-screen canvas: cracks, horned monster with teeth, spinning worlds, laugh, zoom into the eyes, IRIS · আইরিস).
 *  This part only opens it full screen, plays the thunder, vibrates, and closes on "iris-done" (or after 9 s). */
export const IrisEntrance: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const done = useRef(false);
  const [ready, setReady] = useState(false);
  const finish = () => { if (!done.current) { done.current = true; onDone(); } };
  useEffect(() => {
    playThunder();
    const again = window.setTimeout(playThunder, 2900);
    const laugh = window.setTimeout(() => void playLaugh(), 2950); // Dec 15 2026 (owner): the real laugh
    try { navigator.vibrate?.([140, 90, 300, 140, 500, 200, 120, 80, 120, 80, 600]); } catch { /* */ }
    const onMsg = (e: MessageEvent) => { if (e.origin === window.location.origin && e.data === 'iris-done') finish(); };
    window.addEventListener('message', onMsg);
    const safety = window.setTimeout(finish, 9000);
    return () => { window.clearTimeout(laugh); window.clearTimeout(again); window.clearTimeout(safety); window.removeEventListener('message', onMsg); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // 🔒 Dec 17 2026 23:20 (owner PC test: "হা হা হা হাসি রোজের পিছনে থেকে শেষ হয়ে যায়"): the entrance lived inside the
  // PC top bar, so ROSE's big floating stage (AgentStage, portal on <body>) covered it. Now it is on <body> too, on top.
  return createPortal(
    <div role="dialog" aria-label="IRIS is coming" data-testid="iris-entrance" className="fixed inset-0 z-[300] bg-black">
      <iframe src="/iris/entrance.html?v=2" title="IRIS" onLoad={() => setReady(true)}
        className={`h-full w-full border-0 transition-opacity duration-200 ${ready ? 'opacity-100' : 'opacity-0'}`} />
    </div>,
    document.body,
  );
};
