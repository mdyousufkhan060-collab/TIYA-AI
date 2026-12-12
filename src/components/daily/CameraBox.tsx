/** 🔒 Dec 12 2026: camera with a page frame + gallery, for READ A PAPER and CLASS ROUTINE. Gives a JPEG (base64) only in memory. Own file. */
import React, { useEffect, useRef, useState } from 'react';
import { grab } from '../../lib/scanLearn';
import { btn, card } from './ui';

export const CameraBox: React.FC<{ hint: string; onShot: (b64: string) => void }> = ({ hint, onShot }) => {
  const video = useRef<HTMLVideoElement | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const file = useRef<HTMLInputElement | null>(null);
  const [on, setOn] = useState(false);
  const [err, setErr] = useState(false);
  const stop = () => { stream.current?.getTracks().forEach((t) => t.stop()); stream.current = null; setOn(false); };
  useEffect(() => () => stop(), []);
  const start = async () => {
    setErr(false);
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false });
      stream.current = s; setOn(true);
      window.setTimeout(() => { if (video.current) { video.current.srcObject = s; void video.current.play().catch(() => null); } }, 30);
    } catch { setErr(true); }
  };
  const fromFile = (f?: File | null) => {
    if (!f) return;
    const im = new Image();
    im.onload = () => { const b = grab(im, { x: 0, y: 0, w: 1, h: 1 }); URL.revokeObjectURL(im.src); onShot(b); };
    im.src = URL.createObjectURL(f);
  };
  if (on) return (
    <div className="relative overflow-hidden rounded-2xl bg-black">
      <video ref={video} playsInline muted className="block w-full" />
      <div className="pointer-events-none absolute rounded-xl border-[3px] border-emerald-400/90 shadow-[0_0_0_2000px_rgba(0,0,0,.35)]" style={{ left: '6%', top: '10%', width: '88%', height: '80%' }} />
      <p className="absolute left-0 right-0 top-2 text-center text-[12px] font-bold text-white drop-shadow">কাগজটা সবুজ ফ্রেমের ভেতরে রাখো</p>
      <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-3">
        <button type="button" onClick={stop} className={`${btn} bg-white/90 text-slate-800`}>✕</button>
        <button type="button" onClick={() => { if (video.current) { const b = grab(video.current); stop(); onShot(b); } }} className="h-16 w-16 rounded-full border-4 border-white bg-rose-600 text-[12px] font-black text-white shadow-xl">SCAN</button>
      </div>
    </div>
  );
  return (
    <div className={card}>
      <p className="text-[13px] text-slate-700">{hint}</p>
      <div className="mt-2 grid grid-cols-2 gap-2">
        <button type="button" onClick={() => void start()} className={`${btn} bg-rose-600 text-white`}>📷 SCAN</button>
        <button type="button" onClick={() => file.current?.click()} className={`${btn} bg-slate-800 text-white`}>🖼 FROM GALLERY</button>
      </div>
      {err && <p className="mt-2 text-[12px] text-rose-600">ক্যামেরা খোলা গেল না। অনুমতি দিন, অথবা FROM GALLERY দিয়ে ছবি দিন।</p>}
      <input ref={file} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => { fromFile(e.target.files?.[0]); e.target.value = ''; }} />
    </div>
  );
};
