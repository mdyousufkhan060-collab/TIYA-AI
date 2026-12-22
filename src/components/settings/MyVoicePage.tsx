/**
 * LOCKED (owner MD YOUSUF KHAN OK, Dec 6 2026 01:14, approved mockup): Settings › Voice & language › 11 MY VOICE.
 * He reads 5 short lines → ROSE keeps his voice print on THIS device (voiceLock.ts) and, with ONLY MY VOICE on,
 * answers only him. STRICT low / normal / high, TEST (you or someone else), RECORD AGAIN, DELETE MY VOICE.
 * Own file; nothing else changes when it changes.
 */
import React, { useEffect, useRef, useState } from 'react';
import { Check, Loader2, Mic } from 'lucide-react';
import { openQuietMic, type QuietMic } from '../../lib/quietMic';
import { clearPrint, embed, getStrict, hasPrint, loadVoiceModel, savePrint, setStrict, setVoiceOnly, voiceOnlyOn, voiceScore, wavB64ToPcm, type Strict } from '../../lib/voiceLock';
import { SettingsBar, SettingsShell, SettingsToggleBar } from './SettingsShell';
import { lineHeardOk } from '../../lib/voiceLineCheck'; // 🔒 Dec 22 2026: a line not read clearly → red, read again

const LINES = (name: string) => [
  'এক, দুই, তিন, চার, পাঁচ, ছয়, সাত',
  'রোজ, আজকের আবহাওয়া কেমন?',
  'ইউটিউবে একটা ওয়াজ চালাও',
  name ? `আমার নাম ${name}, আমি রোজের সাথে কথা বলছি` : 'আমি রোজের সাথে কথা বলছি, তুমি আমার কথা শোনো',
  'রোজ, ব্যাকে আসো আর গানটা থামাও',
];

export const MyVoicePage: React.FC<{ onBack: () => void; yourName?: string }> = ({ onBack, yourName = '' }) => {
  const lines = LINES(yourName.trim());
  const [have, setHave] = useState(hasPrint());
  const [on, setOn] = useState(voiceOnlyOn());
  const [strict, setStrictS] = useState<Strict>(getStrict());
  const [step, setStep] = useState(-1); // -1 = not recording; 0..4 = the line he reads now
  const [busy, setBusy] = useState('');
  const [msg, setMsg] = useState('');
  const [testing, setTesting] = useState(false);
  const micRef = useRef<QuietMic | null>(null);
  const parts = useRef<Float32Array[]>([]);
  const stepRef = useRef(-1);
  const [bad, setBad] = useState(-1); // the line that was not clear (red)

  const closeMic = () => { micRef.current?.close(); micRef.current = null; };
  useEffect(() => () => closeMic(), []);

  const openMic = async (onWav: (wav: string) => void) => {
    closeMic();
    const mic = await openQuietMic(onWav, undefined, false, { endMs: 900 });
    micRef.current = mic;
    mic.setListening(true);
  };

  const startRecord = async () => {
    setMsg('');
    setBusy('Getting ready…');
    if (!(await loadVoiceModel())) { setBusy(''); setMsg('ভয়েস চেনার মডেল আসেনি। ইন্টারনেট দেখে আবার চেষ্টা করুন।'); return; }
    setBusy('');
    parts.current = [];
    stepRef.current = 0;
    setStep(0); setBad(-1);
    try {
      await openMic((wav) => {
        const at = stepRef.current;
        if (at < 0) return;
        micRef.current?.setListening(false);
        setMsg('⏳ মিলিয়ে দেখছি…');
        void Promise.all([embed(wavB64ToPcm(wav)), lineHeardOk(wav, lines[at])]).then(([e, chk]) => {
          if (!e || !chk.ok) {
            setBad(at);
            setMsg(`❌ ${at + 1} নম্বর লাইনটা পরিষ্কার হয়নি${chk.heard ? ` (শুনেছি: "${chk.heard.slice(0, 60)}")` : ''}। লাল লাইনটা আবার ধীরে, পরিষ্কার করে পড়ুন।`);
            micRef.current?.setListening(true);
            return;
          }
          setBad(-1);
          setMsg('');
          parts.current.push(e);
          const next = at + 1;
          if (next >= 5) {
            savePrint(parts.current);
            stepRef.current = -1;
            setStep(-1); setHave(true); setOn(true);
            closeMic();
            setMsg('✅ আপনার গলা শিখে নিয়েছি। এখন থেকে শুধু আপনার কথায় উত্তর দেব।');
            return;
          }
          stepRef.current = next;
          setStep(next);
          micRef.current?.setListening(true);
        });
      });
    } catch {
      stepRef.current = -1; setStep(-1);
      setMsg('মাইক্রোফোন খোলা গেল না। মাইকের অনুমতি দিয়ে আবার চেষ্টা করুন।');
    }
  };

  const test = async () => {
    setMsg(''); setTesting(true);
    if (!(await loadVoiceModel())) { setTesting(false); setMsg('ভয়েস চেনার মডেল আসেনি।'); return; }
    try {
      await openMic((wav) => {
        closeMic();
        void voiceScore(wavB64ToPcm(wav)).then((s) => {
          setTesting(false);
          if (s === null) { setMsg('একটু লম্বা করে বলুন, তারপর আবার TEST চাপুন।'); return; }
          const th = { low: 0.35, normal: 0.45, high: 0.55 }[getStrict()];
          setMsg(s >= th ? `✅ আপনি (মিল ${Math.round(s * 100)}%)` : `⛔ অন্য কেউ (মিল ${Math.round(s * 100)}%) — রোজ এতে উত্তর দেবে না`);
        });
      });
    } catch {
      setTesting(false); setMsg('মাইক্রোফোন খোলা গেল না।');
    }
  };

  return (
    <SettingsShell title="MY VOICE" onBack={() => { closeMic(); onBack(); }}>
      <div className="space-y-1.5 pb-3">
        <div className="rounded-2xl border border-white/[0.08] bg-[#11151E] p-3 text-[12px] leading-relaxed text-slate-300">
          নিচের ৫টা লাইন একটা একটা করে জোরে পড়ুন। রোজ আপনার গলা শিখে নেবে। গলার ছাপ শুধু এই ফোন / পিসিতে থাকে, কোথাও যায় না।
        </div>

        {step >= 0 || !have ? (
          <div className="rounded-2xl border border-pink-500/30 bg-[#11151E] p-3">
            <p className="mb-2 text-[12px] font-extrabold tracking-wider text-pink-300">RECORD YOUR VOICE · {Math.max(0, step)} / 5</p>
            <div className="space-y-1.5">
              {lines.map((l, i) => {
                const done = step === -1 ? false : i < step;
                const now = i === step;
                const red = now && bad === i;
                return (
                  <div key={i} className={`flex items-center gap-2 text-[13px] ${red ? 'font-bold text-red-400' : now ? 'font-bold text-white' : done ? 'text-slate-300' : 'text-slate-500'}`}>
                    <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] ${done ? 'bg-emerald-600 text-white' : red ? 'bg-red-600 text-white' : now ? 'bg-pink-600 text-white' : 'bg-[#243049] text-slate-400'}`}>
                      {done ? <Check size={13} /> : red ? '✕' : now ? <Mic size={13} /> : i + 1}
                    </span>
                    {l}
                  </div>
                );
              })}
            </div>
            {step < 0 && (
              <button type="button" onClick={() => void startRecord()} disabled={!!busy} data-testid="myvoice-start"
                className="mt-3 flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-pink-600 text-[12px] font-extrabold tracking-wider text-white disabled:opacity-60">
                {busy ? <><Loader2 size={14} className="animate-spin" /> {busy}</> : <><Mic size={14} /> START</>}
              </button>
            )}
            {step >= 0 && <p className="mt-2 text-center text-[12px] text-pink-200">🎙️ এখন {step + 1} নম্বর লাইনটা পড়ুন…</p>}
          </div>
        ) : null}

        {msg && <p className="rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-[12.5px] text-slate-100">{msg}</p>}

        {have && step < 0 && (
          <>
            <SettingsToggleBar badge="01" title="ONLY MY VOICE" value={on ? 'ON · others get no reply' : 'OFF · ROSE hears everyone'} checked={on}
              onToggle={() => { setVoiceOnly(!on); setOn(!on); }} testId="myvoice-only" />
            <div className="rounded-2xl border border-white/[0.08] bg-[#11151E] p-3">
              <p className="mb-2 text-[11px] font-extrabold tracking-wider text-slate-400">STRICT</p>
              <div className="grid grid-cols-3 gap-1.5">
                {(['low', 'normal', 'high'] as Strict[]).map((s) => (
                  <button key={s} type="button" onClick={() => { setStrict(s); setStrictS(s); }}
                    className={`h-9 rounded-lg border text-[11px] font-extrabold uppercase ${strict === s ? 'border-pink-500 bg-pink-600/20 text-pink-200' : 'border-white/10 bg-black/30 text-slate-300'}`}>
                    {s}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-[11px] text-slate-400">HIGH = অন্যের গলা একদম ঢুকবে না, তবে দূর থেকে বললে মাঝে মাঝে আপনাকেও না চিনতে পারে।</p>
            </div>
            <SettingsBar badge="02" title="TEST" value={testing ? 'Speak now…' : 'you or someone else'} onClick={() => { if (!testing) void test(); }} testId="myvoice-test" />
            <SettingsBar badge="03" title="RECORD AGAIN" value="5 lines" onClick={() => void startRecord()} testId="myvoice-again" />
            <SettingsBar badge="04" title="DELETE MY VOICE" value="ROSE hears everyone" onClick={() => { clearPrint(); setHave(false); setOn(false); setMsg('আপনার গলার ছাপ মুছে দিয়েছি।'); }} testId="myvoice-delete" />
          </>
        )}
      </div>
    </SettingsShell>
  );
};
