/**
 * 🔒 Dec 12 2026 (owner OK, personal-student-mockup + "স্ক্যানার করে … বুঝিয়ে দেয় রোজ ভালোভাবে … কোথাও সেভ হবে না").
 * Settings › SCAN & LEARN. Own file. LOCKED. Logic: lib/scanLearn.ts.
 * Camera with a page frame → SCAN → ROSE lists the questions → tap one → step by step (বুঝেছি / সহজ করে বলো / 🔊)
 * → answer, idea, practical, one practice question → সব বুঝেছি / ভুল মনে হচ্ছে. The photo is dropped when the page closes or on a new scan.
 */
import React, { useEffect, useRef, useState } from 'react';
import { SettingsShell } from './SettingsShell';
import { explain, grab, readPage, simpler, vote, type Read, type Solved } from '../../lib/scanLearn';
import { speakText, stopSpeaking } from '../../lib/feedback';

const SEEN = 'rose_scan_learn_seen_v1';
const card = 'rounded-2xl border-2 border-slate-100 bg-white p-3 shadow-[0_3px_10px_rgba(15,23,42,.06)]';
const btn = 'rounded-xl px-3 py-2 text-[13px] font-extrabold';

export const ScanLearnPage: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const video = useRef<HTMLVideoElement | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const file = useRef<HTMLInputElement | null>(null);
  const [img, setImg] = useState('');                 // only in memory
  const [cam, setCam] = useState<'off' | 'on' | 'error'>('off');
  const [read, setRead] = useState<Read | null>(null);
  const [sol, setSol] = useState<Solved | null>(null);
  const [step, setStep] = useState(0);
  const [easy, setEasy] = useState<Record<number, string>>({});
  const [busy, setBusy] = useState('');
  const [err, setErr] = useState('');
  const [done, setDone] = useState('');
  const [firstTime] = useState(() => { try { return !localStorage.getItem(SEEN); } catch { return false; } });

  const stopCam = () => { stream.current?.getTracks().forEach((t) => t.stop()); stream.current = null; };
  const startCam = async () => {
    setErr('');
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false });
      stream.current = s; setCam('on');
      window.setTimeout(() => { if (video.current) { video.current.srcObject = s; void video.current.play().catch(() => null); } }, 30);
    } catch { setCam('error'); }
  };
  useEffect(() => () => { stopCam(); stopSpeaking(); }, []);

  const reset = () => { stopSpeaking(); setImg(''); setRead(null); setSol(null); setStep(0); setEasy({}); setErr(''); setDone(''); };
  const go = async (b64: string) => {
    stopCam(); setCam('off');
    if (!b64) { setErr('ছবিটা নেওয়া গেল না। আবার চেষ্টা করুন।'); return; }
    try { localStorage.setItem(SEEN, '1'); } catch { /* fine */ }
    setImg(b64); setBusy('রোজ পাতাটা পড়ছে…'); setErr('');
    try {
      const r = await readPage(b64);
      if (!r.questions.length) { setErr('লেখা পড়া গেল না। পাতাটা ফ্রেমের ভেতরে, আলোতে, একটু কাছ থেকে আবার স্ক্যান করুন।'); setImg(''); }
      else { setRead(r); if (r.questions.length === 1) await pick(b64, r, r.questions[0]); }
    } catch (e) { setErr(String((e as Error).message || e)); setImg(''); }
    setBusy('');
  };
  const pick = async (b64: string, r: Read, q: string) => {
    setBusy('রোজ ধাপে ধাপে বোঝানোর জন্য তৈরি হচ্ছে…'); setErr('');
    try { const s = await explain(b64, q, r); setSol(s); setStep(0); setEasy({}); }
    catch (e) { setErr(String((e as Error).message || e)); }
    setBusy('');
  };
  const fromFile = (f?: File | null) => {
    if (!f) return;
    const im = new Image();
    im.onload = () => { const b = grab(im, { x: 0, y: 0, w: 1, h: 1 }); URL.revokeObjectURL(im.src); void go(b); };
    im.src = URL.createObjectURL(f);
  };
  const say = (t: string) => { void speakText(t, undefined, undefined, undefined); };

  const s = sol;
  const last = s ? step >= s.steps.length : false;

  return (
    <SettingsShell title="SCAN & LEARN" onBack={() => { stopCam(); stopSpeaking(); onBack(); }}>
      <div className="space-y-2 pb-6" data-testid="scan-learn">
        {firstTime && !img && (
          <p className="rounded-xl bg-amber-50 px-3 py-2 text-[12px] leading-relaxed text-amber-900">
            🔒 ছবিটা কোথাও সেভ হয় না — বোঝানো শেষ হলেই মুছে যায়। রোজ শুধু প্রশ্ন আর সঠিক সমাধানটা শিখে রাখে (তোমার নাম বা ছবি না), যাতে পরে কেউ একই প্রশ্ন দিলে সাথে সাথে বোঝাতে পারে।
          </p>
        )}

        {!img && cam !== 'on' && (
          <div className={card}>
            <p className="text-[13.5px] font-bold text-slate-900">যে অঙ্ক বা পড়া বুঝতে পারছ না, বইয়ের পাতাটা স্ক্যান করো।</p>
            <p className="mt-1 text-[12px] text-slate-500">ক্লাস ১ থেকে BSc, ডিপ্লোমা — যেকোনো বিষয়। রোজ ধাপে ধাপে সহজ বাংলায় বোঝাবে।</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button type="button" onClick={() => void startCam()} className={`${btn} bg-rose-600 text-white`} data-testid="scan-cam">📷 SCAN</button>
              <button type="button" onClick={() => file.current?.click()} className={`${btn} bg-slate-800 text-white`}>🖼 FROM GALLERY</button>
            </div>
            {cam === 'error' && <p className="mt-2 text-[12px] text-rose-600">ক্যামেরা খোলা গেল না। ক্যামেরার অনুমতি দিন, অথবা FROM GALLERY দিয়ে ছবি দিন।</p>}
            <input ref={file} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => { fromFile(e.target.files?.[0]); e.target.value = ''; }} />
          </div>
        )}

        {cam === 'on' && (
          <div className="relative overflow-hidden rounded-2xl bg-black">
            <video ref={video} playsInline muted className="block w-full" />
            <div className="pointer-events-none absolute rounded-xl border-[3px] border-emerald-400/90 shadow-[0_0_0_2000px_rgba(0,0,0,.35)]" style={{ left: '6%', top: '10%', width: '88%', height: '80%' }} />
            <p className="absolute left-0 right-0 top-2 text-center text-[12px] font-bold text-white drop-shadow">পাতাটা সবুজ ফ্রেমের ভেতরে রাখো, ফোন স্থির রাখো</p>
            <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-3">
              <button type="button" onClick={() => { stopCam(); setCam('off'); }} className={`${btn} bg-white/90 text-slate-800`}>✕</button>
              <button type="button" onClick={() => video.current && void go(grab(video.current))} className="h-16 w-16 rounded-full border-4 border-white bg-rose-600 text-[12px] font-black text-white shadow-xl" data-testid="scan-shot">SCAN</button>
            </div>
          </div>
        )}

        {busy && <p className={`${card} animate-pulse text-[13px] text-slate-600`}>⏳ {busy}</p>}
        {err && <p className="rounded-xl bg-rose-50 px-3 py-2 text-[12.5px] text-rose-700">{err}</p>}

        {read && !s && !busy && read.questions.length > 1 && (
          <div className={card}>
            <p className="text-[12px] font-extrabold tracking-widest text-teal-700">কোনটা বুঝিয়ে দেব?</p>
            <p className="text-[11.5px] text-slate-500">{[read.level, read.subject, read.chapter].filter(Boolean).join(' · ')}</p>
            <div className="mt-2 space-y-1.5">
              {read.questions.map((q, i) => (
                <button key={i} type="button" onClick={() => void pick(img, read, q)} className="block w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-left text-[13px] text-slate-800 hover:border-teal-400">
                  <b className="mr-1 text-teal-700">{i + 1}.</b>{q}
                </button>
              ))}
            </div>
          </div>
        )}

        {s && (
          <>
            <div className={card}>
              <p className="text-[11px] font-extrabold tracking-widest text-teal-700">{[s.level, s.subject, s.chapter || s.topic].filter(Boolean).join(' · ')}{s.fromBrain ? ' · ✓ ROSE জানে' : ''}</p>
              <p className="mt-1 text-[13.5px] font-bold text-slate-900">{s.question}</p>
              <div className="mt-2 flex gap-1">{s.steps.map((_, i) => <span key={i} className={`h-1.5 flex-1 rounded-full ${i < step ? 'bg-teal-500' : i === step ? 'bg-amber-400' : 'bg-slate-200'}`} />)}</div>
            </div>

            {s.steps.slice(0, Math.min(step + 1, s.steps.length)).map((st, i) => (
              <div key={i} className={`${card} ${i === step ? 'border-amber-300' : 'opacity-80'}`}>
                <div className="flex items-start gap-2">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-teal-600 text-[11px] font-black text-white">{i + 1}</span>
                  <div className="min-w-0 flex-1">
                    <b className="block text-[13.5px] text-slate-900">{st.title}</b>
                    <p className="text-[13px] leading-relaxed text-slate-700">{st.say}</p>
                    {st.math && <pre className="mt-1 whitespace-pre-wrap rounded-lg bg-slate-900 px-2.5 py-1.5 font-mono text-[12.5px] text-emerald-200">{st.math}</pre>}
                    {easy[i] && <p className="mt-1.5 rounded-lg bg-amber-50 px-2.5 py-1.5 text-[12.5px] leading-relaxed text-amber-900">💡 {easy[i]}</p>}
                  </div>
                  <button type="button" onClick={() => say(`${st.title}। ${st.say}${easy[i] ? ` ${easy[i]}` : ''}`)} className="shrink-0 rounded-lg bg-slate-100 px-2 py-1 text-[14px]" aria-label="Read aloud">🔊</button>
                </div>
                {i === step && (
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <button type="button" disabled={!!busy} onClick={async () => { setBusy('রোজ আরও সহজ করে বলছে…'); try { const t = await simpler(img, s, i); setEasy((e) => ({ ...e, [i]: t })); } catch (e) { setErr(String((e as Error).message || e)); } setBusy(''); }}
                      className={`${btn} bg-amber-100 text-amber-900`}>সহজ করে বলো</button>
                    <button type="button" onClick={() => setStep(i + 1)} className={`${btn} bg-teal-600 text-white`}>বুঝেছি →</button>
                  </div>
                )}
              </div>
            ))}

            {last && (
              <div className={`${card} border-teal-300`}>
                {s.answer && <p className="text-[14px] font-black text-slate-900">✅ উত্তর: {s.answer}</p>}
                {s.concept && <p className="mt-2 text-[12.5px] leading-relaxed text-slate-700"><b className="text-teal-700">মনে রাখো:</b> {s.concept}</p>}
                {s.practical && <p className="mt-1.5 text-[12.5px] leading-relaxed text-slate-700"><b className="text-teal-700">বাস্তবে / প্র্যাকটিক্যালে:</b> {s.practical}</p>}
                {s.practice && <p className="mt-1.5 rounded-lg bg-teal-50 px-2.5 py-1.5 text-[12.5px] text-teal-900"><b>নিজে করে দেখো:</b> {s.practice}</p>}
                {done ? <p className="mt-2 text-[13px] font-bold text-teal-700">{done}</p> : (
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <button type="button" onClick={() => { void vote(s, true); setDone('দারুণ! 🎉 রোজ মনে রাখল — পরে "আগের অঙ্কটা আবার বোঝাও" বললেই হবে।'); }} className={`${btn} bg-teal-600 text-white`}>সব বুঝেছি ✓</button>
                    <button type="button" onClick={() => { void vote(s, false); setDone('ধন্যবাদ জানানোর জন্য। রোজ এটা আবার যাচাই করবে।'); }} className={`${btn} bg-slate-100 text-slate-700`}>ভুল মনে হচ্ছে</button>
                  </div>
                )}
              </div>
            )}
          </>
        )}

        {(img || s) && !busy && (
          <div className="grid grid-cols-2 gap-2">
            {read && read.questions.length > 1 && s && <button type="button" onClick={() => { setSol(null); setDone(''); }} className={`${btn} bg-slate-100 text-slate-700`}>অন্য প্রশ্ন</button>}
            <button type="button" onClick={() => { reset(); void startCam(); }} className={`${btn} bg-rose-600 text-white ${read && read.questions.length > 1 && s ? '' : 'col-span-2'}`}>📷 নতুন স্ক্যান</button>
          </div>
        )}
      </div>
    </SettingsShell>
  );
};

export default ScanLearnPage;
