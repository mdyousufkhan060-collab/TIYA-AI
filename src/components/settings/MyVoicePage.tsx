/**
 * LOCKED (owner MD YOUSUF KHAN OK, Dec 6 2026 01:14, approved mockup): Settings › Voice & language › 11 MY VOICE.
 * 🔒 Dec 22 2026 15:20 (owner OK, MY-VOICE-10sec-demo): no lines to read any more — one big button, he talks NORMALLY
 * for 10 seconds (anything), ROSE keeps his voice print on THIS device only (voiceLock.ts, never sent anywhere).
 * WHO KNOWS YOUR VOICE: Business = ROSE · MIRA · ARIN · ZAYAN · NAIRA; Personal / Student = ROSE; owner = + RAFI.
 * ONLY MY VOICE, STRICT, TEST, DELETE as before. Own file; nothing else changes when it changes.
 */
import React, { useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { openQuietMic, type QuietMic } from '../../lib/quietMic';
import { clearPrint, embed, getStrict, hasPrint, loadVoiceModel, savePrint, setStrict, setVoiceOnly, voiceOnlyOn, voiceScore, wavB64ToPcm, type Strict } from '../../lib/voiceLock';
import { SettingsBar, SettingsShell, SettingsToggleBar } from './SettingsShell';
import { supabase } from '../../lib/supabase';
import { AGENTS } from '../../lib/agents';
import { IRIS_INFO } from '../../lib/agentBrains/iris';

const SECS = 10;
const BN = '০১২৩৪৫৬৭৮৯';
const bn = (n: number) => String(n).replace(/\d/g, (d) => BN[+d]);
const SAVED_AT = 'rose_voice_print_at';

export const MyVoicePage: React.FC<{ onBack: () => void; yourName?: string; isOwner?: boolean }> = ({ onBack, isOwner = false }) => {
  const [have, setHave] = useState(hasPrint());
  const [on, setOn] = useState(voiceOnlyOn());
  const [strict, setStrictS] = useState<Strict>(getStrict());
  const [left, setLeft] = useState(-1); // -1 = not recording; else seconds left
  const [busy, setBusy] = useState('');
  const [msg, setMsg] = useState('');
  const [testing, setTesting] = useState(false);
  const [level, setLevel] = useState(0);
  const [business, setBusiness] = useState(false);
  const [savedAt, setSavedAt] = useState<number>(() => { try { return Number(localStorage.getItem(SAVED_AT) || 0); } catch { return 0; } });
  const micRef = useRef<QuietMic | null>(null);
  const wavs = useRef<string[]>([]);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    void supabase.auth.getUser().then(({ data }) => {
      const uid = data?.user?.id;
      if (!uid) return;
      void supabase.from('profiles').select('account_mode').eq('id', uid).maybeSingle()
        .then(({ data: p }) => setBusiness((p as { account_mode?: string } | null)?.account_mode === 'business'));
    });
  }, []);

  const closeMic = () => { micRef.current?.close(); micRef.current = null; };
  const stopTimer = () => { if (timer.current) window.clearInterval(timer.current); timer.current = null; };
  useEffect(() => () => { stopTimer(); closeMic(); }, []);

  const finish = async () => {
    stopTimer();
    micRef.current?.flush();
    await new Promise((ok) => setTimeout(ok, 700)); // the last words come out of the mic
    closeMic();
    setLeft(-1); setLevel(0);
    setBusy('মিলিয়ে দেখছি…');
    const parts: Float32Array[] = [];
    const all: Float32Array[] = [];
    for (const w of wavs.current) {
      const pcm = wavB64ToPcm(w);
      all.push(pcm);
      const e = await embed(pcm);
      if (e) parts.push(e);
    }
    const joined = new Float32Array(all.reduce((a, c) => a + c.length, 0));
    let o = 0; for (const c of all) { joined.set(c, o); o += c.length; }
    const whole = joined.length ? await embed(joined) : null;
    if (whole) parts.push(whole);
    setBusy('');
    if (!parts.length) { setMsg('❌ আপনার কথা পরিষ্কার শোনা যায়নি। একটু কাছে এসে, স্বাভাবিক জোরে আবার ১০ সেকেন্ড বলুন।'); return; }
    savePrint(parts);
    const t = Date.now();
    try { localStorage.setItem(SAVED_AT, String(t)); } catch { /* ignore */ }
    setSavedAt(t); setHave(true); setOn(true);
    setMsg('✅ আপনার কণ্ঠ রেখে দিয়েছি। এখন থেকে আপনার কথা আরও ঠিকভাবে বুঝব।');
  };

  const record = async () => {
    if (left >= 0) { void finish(); return; }
    setMsg('');
    setBusy('তৈরি হচ্ছি…');
    if (!(await loadVoiceModel())) { setBusy(''); setMsg('ভয়েস চেনার মডেল আসেনি। ইন্টারনেট দেখে আবার চেষ্টা করুন।'); return; }
    setBusy('');
    wavs.current = [];
    try {
      closeMic();
      const mic = await openQuietMic((w) => { wavs.current.push(w); }, (l) => setLevel(l), false, { endMs: 600 });
      micRef.current = mic;
      mic.setListening(true);
    } catch { setMsg('মাইক্রোফোন খোলা গেল না। মাইকের অনুমতি দিয়ে আবার চেষ্টা করুন।'); return; }
    let n = SECS;
    setLeft(n);
    timer.current = window.setInterval(() => {
      n -= 1;
      if (n <= 0) { void finish(); return; }
      setLeft(n);
    }, 1000);
  };

  const test = async () => {
    setMsg(''); setTesting(true);
    if (!(await loadVoiceModel())) { setTesting(false); setMsg('ভয়েস চেনার মডেল আসেনি।'); return; }
    try {
      closeMic();
      const mic = await openQuietMic((wav) => {
        closeMic();
        void voiceScore(wavB64ToPcm(wav)).then((sc) => {
          setTesting(false);
          if (sc === null) { setMsg('একটু লম্বা করে বলুন, তারপর আবার TEST চাপুন।'); return; }
          const th = { low: 0.35, normal: 0.45, high: 0.55 }[getStrict()];
          setMsg(sc >= th ? `✅ আপনি (মিল ${bn(Math.round(sc * 100))}%)` : `⛔ অন্য কেউ (মিল ${bn(Math.round(sc * 100))}%) — উত্তর দেওয়া হবে না`);
        });
      }, undefined, false, { endMs: 900 });
      micRef.current = mic;
      mic.setListening(true);
    } catch { setTesting(false); setMsg('মাইক্রোফোন খোলা গেল না।'); }
  };

  const who = [
    ...(business || isOwner ? AGENTS : AGENTS.filter((a) => a.id === 'rose')).map((a) => ({ id: a.id, name: a.name, color: a.color, photo: a.photo })),
    ...(isOwner ? [{ id: 'iris', name: IRIS_INFO.name, color: IRIS_INFO.color, photo: IRIS_INFO.photo }] : []),
  ];
  const rec = left >= 0;
  const R = 60, CIRC = 2 * Math.PI * R;
  const when = savedAt ? new Date(savedAt) : null;
  const box = 'border border-white/[0.08] bg-[#11151E] p-3';

  return (
    <SettingsShell title="MY VOICE" onBack={() => { stopTimer(); closeMic(); onBack(); }}>
      <div className="space-y-1.5 pb-3">
        <div className={`${box} flex flex-col items-center gap-2.5 py-4`}>
          <p className="text-center text-[13px] text-slate-200">{rec ? 'বলুন… যেকোনো কথা, স্বাভাবিকভাবে' : 'বোতাম চেপে ১০ সেকেন্ড স্বাভাবিকভাবে কথা বলুন'}</p>
          <button type="button" onClick={() => void record()} disabled={!!busy} data-testid="myvoice-start"
            aria-label={rec ? 'Stop recording' : 'Record 10 seconds'}
            className="relative grid h-[128px] w-[128px] place-items-center active:scale-95 disabled:opacity-60"
            style={{ borderRadius: '50%', background: 'radial-gradient(circle,#ff2e9333,transparent 70%)' }}>
            <svg width="128" height="128" className="absolute inset-0" style={{ transform: 'rotate(-90deg)' }} aria-hidden="true">
              <circle cx="64" cy="64" r={R} fill="none" stroke="#e11d4833" strokeWidth="5" />
              {rec && <circle cx="64" cy="64" r={R} fill="none" stroke="#E11D48" strokeWidth="5" strokeDasharray={CIRC} strokeDashoffset={CIRC * (left / SECS)} style={{ transition: 'stroke-dashoffset 1s linear' }} />}
            </svg>
            <span className="grid h-[92px] w-[92px] place-items-center text-white" style={{ borderRadius: '50%', background: '#E11D48', boxShadow: `0 0 ${14 + level * 30}px #e11d48aa`, transform: `scale(${1 + level * 0.08})`, transition: 'transform .08s' }}>
              {busy ? <Loader2 size={28} className="animate-spin" /> : rec ? <b className="text-[30px]">{bn(left)}</b> : <span style={{ fontSize: 34, fontFamily: '"Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif' }}>🎙️</span>}
            </span>
          </button>
          {rec ? (
            <p className="text-[11px] text-slate-400">আরও {bn(left)} সেকেন্ড… (আগে শেষ করতে চাপুন)</p>
          ) : (
            <>
              <b className="text-[13px] tracking-[0.1em] text-white">{busy || (have ? 'RECORD AGAIN · 10 SEC' : 'RECORD 10 SEC')}</b>
              {have && when && <p className="text-[11px] text-emerald-400">✓ আপনার কণ্ঠ রাখা আছে · {bn(when.getDate())}/{bn(when.getMonth() + 1)} {bn(when.getHours() % 12 || 12)}:{bn(String(when.getMinutes()).padStart(2, '0'))}</p>}
              {have && !when && <p className="text-[11px] text-emerald-400">✓ আপনার কণ্ঠ রাখা আছে</p>}
            </>
          )}
        </div>

        {msg && <p className="border border-white/10 bg-black/30 px-3 py-2 text-[12.5px] text-slate-100">{msg}</p>}

        <p className="px-1 pt-1.5 text-[10.5px] font-bold tracking-[0.12em] text-slate-400">WHO KNOWS YOUR VOICE</p>
        <div className={box}>
          <div className="flex flex-wrap justify-center gap-2">
            {who.map((a) => (
              <span key={a.id} className="flex flex-col items-center gap-1 text-[10px] font-bold text-slate-200">
                <img src={a.photo} alt="" className="h-10 w-10 object-cover" style={{ borderRadius: '50%', border: `2px solid ${a.color}` }} />
                {a.name}
              </span>
            ))}
          </div>
          <p className="mt-2 text-center text-[11px] text-slate-400">
            {who.length > 1 ? 'আপনার কণ্ঠ রাখলে টিমের সবাই আপনাকে চিনবে, অন্যের কথায় উত্তর দেবে না।' : 'আপনার কণ্ঠ রাখলে ROSE আপনাকে চিনবে, অন্যের কথায় উত্তর দেবে না।'}
          </p>
        </div>

        {have && !rec && (
          <>
            <SettingsToggleBar badge="01" title="ONLY MY VOICE" value={on ? 'ON · others get no reply' : 'OFF · hears everyone'} checked={on}
              onToggle={() => { setVoiceOnly(!on); setOn(!on); }} testId="myvoice-only" />
            <div className={box}>
              <p className="mb-2 text-[11px] font-extrabold tracking-wider text-slate-400">STRICT</p>
              <div className="grid grid-cols-3 gap-1.5">
                {(['low', 'normal', 'high'] as Strict[]).map((k) => (
                  <button key={k} type="button" onClick={() => { setStrict(k); setStrictS(k); }}
                    className={`h-9 border text-[11px] font-extrabold uppercase ${strict === k ? 'border-pink-500 bg-pink-600/20 text-pink-200' : 'border-white/10 bg-black/30 text-slate-300'}`}>
                    {k}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-[11px] text-slate-400">HIGH = অন্যের গলা একদম ঢুকবে না, তবে দূর থেকে বললে মাঝে মাঝে আপনাকেও না চিনতে পারে।</p>
            </div>
            <SettingsBar badge="02" title="TEST MY VOICE" value={testing ? 'Speak now…' : 'you or someone else'} onClick={() => { if (!testing) void test(); }} testId="myvoice-test" />
            <SettingsBar badge="03" title="DELETE MY VOICE" value="hears everyone" onClick={() => { clearPrint(); try { localStorage.removeItem(SAVED_AT); } catch { /* ignore */ } setSavedAt(0); setHave(false); setOn(false); setMsg('আপনার কণ্ঠ মুছে দিয়েছি।'); }} testId="myvoice-delete" />
          </>
        )}
        <p className="px-1 text-[10.5px] text-slate-500">🔒 কণ্ঠ শুধু এই ফোন / পিসিতেই থাকে, কোথাও পাঠানো হয় না।</p>
      </div>
    </SettingsShell>
  );
};
