/**
 * 🔒 Dec 15 2026 (owner MD YOUSUF KHAN OK on "iris-pc-entrance-2" mockup): IRIS's scary entrance.
 * Dark screen + thunder → a giant horned shadow rises → red eyes light up → two worlds spin at the sides and the
 * eyes scan them → "হা… হা… হা…" → glitch → IRIS. About 5.5 s, tap anywhere to skip. Phone: a short vibration.
 * Own file. Sound is made in the browser (no files): low rumble + thunder crack.
 */
import React, { useEffect, useRef, useState } from 'react';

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

const Globe: React.FC<{ x: number; flip?: boolean }> = ({ x, flip }) => (
  <g transform={`translate(${x} 330)`}>
    <circle r="130" fill="url(#irisEarth)" stroke="#a78bfa" strokeWidth="1.5" />
    <g className="iris-spin" stroke="#c4b5fd" strokeOpacity=".45" fill="none">
      <ellipse rx="130" ry="40" /><ellipse rx="130" ry="85" /><line x1="-130" x2="130" />
      <ellipse rx="45" ry="130" /><ellipse rx="95" ry="130" /><line y1="-130" y2="130" />
    </g>
    <g className="iris-orbit" style={{ transformOrigin: '0 0' }}>
      <ellipse rx="175" ry="42" fill="none" stroke="#ff1f5a" strokeWidth="2" strokeDasharray="10 8" transform={`rotate(${flip ? 20 : -20})`} />
      <circle cx={flip ? -150 : 150} cy="-60" r="6" fill="#ff1f5a" />
    </g>
  </g>
);

export const IrisEntrance: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const [t, setT] = useState(0);
  const done = useRef(false);
  const finish = () => { if (!done.current) { done.current = true; onDone(); } };
  useEffect(() => {
    playThunder();
    try { navigator.vibrate?.([120, 80, 260, 120, 400]); } catch { /* */ }
    const start = performance.now();
    let raf = 0;
    const tick = () => { const s = (performance.now() - start) / 1000; setT(s); if (s < 5.6) raf = requestAnimationFrame(tick); else finish(); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const k = (a: number, b: number) => Math.max(0, Math.min(1, (t - a) / (b - a)));
  const rise = k(0.4, 2.0);
  const eyes = k(1.6, 2.1);
  const worlds = k(2.0, 2.8);
  const laugh = t > 2.6 && t < 4.6;
  const name = k(4.0, 4.6);
  const glitch = (t > 0.15 && t < 0.3) || (t > 2.55 && t < 2.7) || (t > 3.9 && t < 4.05);
  const flash = t < 0.35 ? 1 - t / 0.35 : 0;
  return (
    <div role="dialog" aria-label="IRIS is coming" onClick={finish} data-testid="iris-entrance"
      className="fixed inset-0 z-[300] cursor-pointer overflow-hidden bg-[#020006]"
      style={{ transform: glitch ? `translateX(${Math.sin(t * 90) * 8}px)` : undefined }}>
      <style>{`
        .iris-spin{animation:irisSpin 1.6s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:center}
        .iris-orbit{animation:irisOrbit 4s linear infinite}
        @keyframes irisSpin{to{transform:scaleX(-1)}}
        @keyframes irisOrbit{to{transform:rotate(360deg)}}
        @keyframes irisShake{0%,100%{transform:translate(0,0)}25%{transform:translate(-3px,2px)}75%{transform:translate(3px,-2px)}}
      `}</style>
      <svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
        <defs>
          <radialGradient id="irisSky" cx="50%" cy="40%" r="60%"><stop offset="0" stopColor="#3a0638" /><stop offset=".55" stopColor="#12001a" /><stop offset="1" stopColor="#020006" /></radialGradient>
          <radialGradient id="irisEarth" cx="38%" cy="35%" r="70%"><stop offset="0" stopColor="#6a2bff" /><stop offset=".55" stopColor="#2a0a6b" /><stop offset="1" stopColor="#07021a" /></radialGradient>
          <radialGradient id="irisEye" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#fff" /><stop offset=".25" stopColor="#ffd0e0" /><stop offset=".55" stopColor="#ff1f5a" /><stop offset="1" stopColor="#ff1f5a" stopOpacity="0" /></radialGradient>
          <linearGradient id="irisBeam" x1="0" x2="1"><stop offset="0" stopColor="#ff1f5a" stopOpacity="0" /><stop offset=".5" stopColor="#ff1f5a" stopOpacity=".35" /><stop offset="1" stopColor="#ff1f5a" stopOpacity="0" /></linearGradient>
          <filter id="irisGl"><feGaussianBlur stdDeviation="6" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        </defs>
        <rect width="1280" height="720" fill="url(#irisSky)" opacity={0.3 + rise * 0.7} />
        <g transform={`translate(0 ${(1 - rise) * 520})`} style={{ animation: laugh ? 'irisShake .12s infinite' : undefined }}>
          <path d="M260 720 C300 520 380 420 470 360 C500 250 560 150 640 130 C720 150 780 250 810 360 C900 420 980 520 1020 720 Z" fill="#0a0010" />
          <path d="M520 210 L480 90 L560 180 Z M760 210 L800 90 L720 180 Z" fill="#0a0010" />
          <g filter="url(#irisGl)" opacity={eyes}>
            <ellipse cx="590" cy="215" rx="34" ry={12 * eyes + 1} fill="url(#irisEye)" transform="rotate(12 590 215)" />
            <ellipse cx="690" cy="215" rx="34" ry={12 * eyes + 1} fill="url(#irisEye)" transform="rotate(-12 690 215)" />
          </g>
          <path d="M585 285 Q640 315 695 285" stroke="#ff1f5a" strokeWidth="3" fill="none" filter="url(#irisGl)" opacity={laugh ? 0.9 : eyes * 0.5} />
        </g>
        <g opacity={worlds} transform={`translate(${(1 - worlds) * -120} 0)`}><Globe x={170} /></g>
        <g opacity={worlds} transform={`translate(${(1 - worlds) * 120} 0)`}><Globe x={1110} flip /></g>
        <g opacity={worlds * eyes}>
          <polygon points="580,215 300,250 300,410" fill="url(#irisBeam)" />
          <polygon points="700,215 980,250 980,410" fill="url(#irisBeam)" />
        </g>
        <path d="M640 0 L625 60 L650 70 L630 130" stroke="#d8b4fe" strokeWidth="2" fill="none" filter="url(#irisGl)" opacity={flash || (t > 2.5 && t < 2.62 ? 1 : 0)} />
        {glitch && <><rect y="300" width="1280" height="5" fill="#ff1f5a" opacity=".4" /><rect y="470" width="1280" height="3" fill="#00e5ff" opacity=".35" /></>}
      </svg>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,transparent_35%,#000_88%)]" />
      <div className="pointer-events-none absolute inset-0 bg-white" style={{ opacity: flash * 0.7 }} />
      {laugh && (
        <p className="absolute inset-x-0 top-[14%] text-center text-3xl font-black tracking-[0.12em] text-[#ff2d6f] [text-shadow:0_0_18px_#ff0040] sm:text-5xl">
          হা… হা… হা… হা…
        </p>
      )}
      <div className="absolute inset-x-0 bottom-[14%] text-center" style={{ opacity: name, transform: `scale(${1.3 - name * 0.3})` }}>
        <p className="pl-[0.45em] text-6xl font-black tracking-[0.45em] text-white [text-shadow:0_0_30px_#b21dff,0_0_70px_#ff1f5a,5px_0_#ff1f5aaa,-5px_0_#00e5ffaa] sm:text-8xl">IRIS</p>
        <p className="-mt-1 text-xl font-bold tracking-[0.3em] text-[#f5d0fe] [text-shadow:0_0_14px_#b21dff] sm:text-2xl">আইরিস</p>
        <p className="mt-3 font-mono text-[11px] font-bold tracking-[0.22em] text-[#ff6b9a] sm:text-sm">I SEE THE WHOLE WORLD · I REPORT ONLY TO YOU</p>
      </div>
      <p className="absolute bottom-3 right-4 text-[10px] text-white/30">tap to skip</p>
      <div className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(0deg,#ffffff07_0_2px,transparent_2px_5px)]" />
    </div>
  );
};
