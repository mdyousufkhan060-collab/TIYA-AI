import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Check, Eye, EyeOff, Loader2, RefreshCw, Send } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { PasswordRule, PwTick, pwOk, pwProblem } from './PasswordRule';
import { AuthShell, RedButton, Stepper, authColors, authBoxStyle, RED, lab, box, inp } from './AuthShell';
import type { AuthHero } from './AuthShell';
import { usePanelLight } from '../../hooks/usePanelLight';

export type ForgotStep = 'email' | 'otp' | 'newpass';
/** Supabase Auth › Email OTP length (owner's design: 8 digits). */
const OTP_LEN = 8;

/** 8 square boxes; typing moves to the next box, paste fills all, Backspace goes back. */
const OtpBoxes: React.FC<{ value: string; onChange: (v: string) => void; onDone: (v: string) => void; light: boolean }> = ({ value, onChange, onDone, light }) => {
  const refs = useRef<Array<HTMLInputElement | null>>([]);
  const c = authColors(light);
  const set = (v: string) => {
    const d = v.replace(/\D/g, '').slice(0, OTP_LEN);
    onChange(d);
    refs.current[Math.min(d.length, OTP_LEN - 1)]?.focus();
    if (d.length === OTP_LEN) window.setTimeout(() => onDone(d), 50);
  };
  return (
    <div className="flex justify-between gap-1.5" onPaste={(e) => { e.preventDefault(); set(e.clipboardData.getData('text')); }}>
      {Array.from({ length: OTP_LEN }, (_, i) => (
        <input key={i} ref={(el) => { refs.current[i] = el; }} aria-label={`Digit ${i + 1}`} inputMode="numeric" autoComplete={i === 0 ? 'one-time-code' : 'off'}
          maxLength={OTP_LEN} value={value[i] || ''}
          onChange={(e) => { const t = e.target.value.replace(/\D/g, ''); if (t.length > 1) return set(value.slice(0, i) + t); set(value.slice(0, i) + t + value.slice(i + 1)); }}
          onKeyDown={(e) => { if (e.key === 'Backspace' && !value[i] && i > 0) { e.preventDefault(); set(value.slice(0, i - 1)); } if (e.key === 'Enter') onDone(value); }}
          className="h-[50px] w-full min-w-0 max-w-[44px] border-[1.5px] p-0 text-center font-[Sora,sans-serif] text-[20px] font-bold focus:outline-none focus:shadow-[0_0_0_4px_rgba(225,29,72,0.16)]"
          style={{ borderColor: i < value.length || i === value.length ? RED : c.line, background: light ? c.surf : c.bg, color: c.text }} />
      ))}
    </div>
  );
};

export const PW_RESET_FLAG = 'rose_pw_reset';
const PW_RESET_EVENT = 'rose-pw-reset';

export function setPwResetFlag(on: boolean) {
  try {
    if (on) sessionStorage.setItem(PW_RESET_FLAG, '1');
    else sessionStorage.removeItem(PW_RESET_FLAG);
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new Event(PW_RESET_EVENT));
}

export function readPwResetFlag(): boolean {
  try {
    return sessionStorage.getItem(PW_RESET_FLAG) === '1';
  } catch {
    return false;
  }
}

/** App uses this to keep the "set new password" screen open after the OTP signs the user in. */
export function usePwResetFlag(): boolean {
  const [on, setOn] = useState(readPwResetFlag);
  useEffect(() => {
    const f = () => setOn(readPwResetFlag());
    window.addEventListener(PW_RESET_EVENT, f);
    return () => window.removeEventListener(PW_RESET_EVENT, f);
  }, []);
  return on;
}

function bnError(msg: string): string {
  const m = msg.toLowerCase();
  if (m.includes('rate') || m.includes('seconds')) return 'একটু অপেক্ষা করে আবার চেষ্টা করুন।';
  if (m.includes('expired') || m.includes('invalid') || m.includes('token')) return 'কোডটা ভুল বা মেয়াদ শেষ। নতুন কোড পাঠান।';
  if (m.includes('same') || m.includes('different')) return 'নতুন পাসওয়ার্ড আগেরটা থেকে আলাদা হতে হবে।';
  if (m.includes('weak') || m.includes('at least')) return 'পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের দিন, অক্ষর আর সংখ্যা মিলিয়ে।';
  return msg;
}

export const ForgotPasswordFlow: React.FC<{
  initialStep?: ForgotStep;
  initialEmail?: string;
  onBack: () => void;
}> = ({ initialStep = 'email', initialEmail = '', onBack }) => {
  const [step, setStep] = useState<ForgotStep>(initialStep);
  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState('');
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [show1, setShow1] = useState(false);
  const [show2, setShow2] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [info, setInfo] = useState('');
  const [wait, setWait] = useState(0);
  const timer = useRef<number | null>(null);
  const [light, flipLight] = usePanelLight();

  useEffect(() => {
    if (wait <= 0) return;
    timer.current = window.setTimeout(() => setWait((w) => w - 1), 1000);
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, [wait]);

  const sendCode = async () => {
    setErr('');
    setInfo('');
    const em = email.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(em)) return setErr('সঠিক ইমেইল লিখুন।');
    setBusy(true);
    const { error } = await supabase.auth.resetPasswordForEmail(em, { redirectTo: `${window.location.origin}/app` });
    setBusy(false);
    if (error) return setErr(bnError(error.message));
    setEmail(em);
    setStep('otp');
    setWait(60);
    setInfo('কোড পাঠানো হয়েছে। ইমেইল (Spam ফোল্ডারও) দেখুন।');
  };

  const verify = async (typed?: string) => {
    setErr('');
    setInfo('');
    const token = (typed ?? code).replace(/\D/g, '');
    if (token.length < OTP_LEN) return setErr('ইমেইলে পাওয়া ৮ সংখ্যার কোড লিখুন।');
    setBusy(true);
    // keep this screen open after the code signs the user in
    setPwResetFlag(true);
    const { error } = await supabase.auth.verifyOtp({ email, token, type: 'recovery' });
    setBusy(false);
    if (error) {
      setPwResetFlag(false);
      return setErr(bnError(error.message));
    }
    setStep('newpass');
  };

  const savePw = async () => {
    setErr('');
    if (!pwOk(pw)) return setErr(pwProblem(pw)); // Dec 19 2026 (owner OK): PasswordRule.tsx
    if (pw !== pw2) return setErr('দুইটা পাসওয়ার্ড মিলছে না।');
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password: pw });
    setBusy(false);
    if (error) return setErr(bnError(error.message));
    setInfo('পাসওয়ার্ড বদলানো হয়েছে। ROSE খুলছে...');
    window.setTimeout(() => setPwResetFlag(false), 900);
  };

  const backToSignIn = async () => {
    if (step === 'newpass') {
      setPwResetFlag(false);
      await supabase.auth.signOut();
    }
    onBack();
  };

  // 🔒 Dec 19 2026 19:26 (owner): same look as the new Log in page (AuthShell.tsx); the reset steps above are unchanged.
  const c = authColors(light);
  const bx = authBoxStyle(light);
  // owner's design (canvas 69c16c02: ForgotPC/Light/Dark, OtpPC/Light/Dark): 1 Email · 2 OTP · 3 Reset, 8-digit code
  const TITLE: Record<ForgotStep, [string, string]> = {
    email: ['Forgot password?', 'Enter the email you signed up with'],
    otp: ['Check your email', `We sent you an ${OTP_LEN}-digit OTP`],
    newpass: ['Set a new password', 'Make it strong and easy for you to remember'],
  };
  const HERO: Record<ForgotStep, AuthHero> = {
    email: { icon: 'lock', title: 'Locked out?', sub: "No worries. An OTP to your email and you're back with ROSE." },
    otp: { icon: 'mail', title: 'Almost there', sub: 'Type the code from your email to set a new password.' },
    newpass: { icon: 'lock', title: 'Last step', sub: 'Pick a new password and you are back with ROSE.' },
  };
  const card = (
    <div className="flex flex-col gap-3.5">
      <div className="rl-up mb-1 text-center lg:text-left" style={{ animationDelay: '.2s' }}>
        <h1 className="m-0 font-[Sora,sans-serif] text-[26px] font-extrabold lg:text-[28px]" style={{ color: c.text }}>{TITLE[step][0]}</h1>
        <p className="mt-1 text-[15px]" style={{ color: c.mute }}>
          {TITLE[step][1]}
        </p>
      </div>
      <Stepper at={step === 'email' ? 1 : step === 'otp' ? 2 : 3} light={light} />

      {step === 'email' && (
        <>
          <div>
            <label htmlFor="fp-email" className={lab} style={{ color: c.mute }}>Email</label>
            <div className={box} style={bx}>
              <input id="fp-email" type="email" inputMode="email" autoCapitalize="none" autoComplete="email" value={email}
                onChange={(e) => setEmail(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && void sendCode()}
                placeholder="you@example.com" className={inp} style={{ color: c.text }} />
            </div>
          </div>
          <p className="m-0 text-[13px] leading-normal" style={{ color: c.mute }}>We&apos;ll send an {OTP_LEN}-digit OTP to this email.</p>
          <RedButton type="button" disabled={busy} onClick={() => void sendCode()}>
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} Send OTP
          </RedButton>
        </>
      )}

      {step === 'otp' && (
        <>
          <p className="m-0 text-[14px] leading-normal" style={{ color: c.mute }}>
            Enter the {OTP_LEN}-digit code we sent to <b style={{ color: c.text }}>{email}</b>
          </p>
          <OtpBoxes value={code} onChange={setCode} onDone={(v) => void verify(v)} light={light} />
          <div className="flex items-center justify-between text-[13px]" style={{ color: c.mute }}>
            {wait > 0 ? (
              <span>Resend code in <b style={{ color: c.text }}>00:{String(wait).padStart(2, '0')}</b></span>
            ) : (
              <button type="button" disabled={busy} onClick={() => void sendCode()} className="min-h-[44px] font-semibold" style={{ color: RED }}>Resend code</button>
            )}
            <button type="button" onClick={() => { setCode(''); setStep('email'); }} className="min-h-[44px] font-semibold" style={{ color: RED }}>Change email</button>
          </div>
          <RedButton type="button" disabled={busy} onClick={() => void verify()}>
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />} Verify OTP
          </RedButton>
        </>
      )}

      {step === 'newpass' && (
        <>
          {(
            [
              ['New password', 'fp-pw1', pw, setPw, show1, setShow1],
              ['Confirm password', 'fp-pw2', pw2, setPw2, show2, setShow2],
            ] as Array<[string, string, string, (v: string) => void, boolean, (f: (v: boolean) => boolean) => void]>
          ).map(([t, id, val, set, show, setShow]) => (
            <div key={id}>
              <label htmlFor={id} className={lab} style={{ color: c.mute }}>{t}</label>
              <div className={box} style={bx}>
                <input id={id} type={show ? 'text' : 'password'} value={val} autoComplete="new-password"
                  onChange={(e) => set(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && void savePw()} className={inp} style={{ color: c.text }} />
                {id === 'fp-pw1' && <PwTick pw={val} />}
                <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? 'Hide password' : 'Show password'}
                  className="flex h-11 w-11 shrink-0 items-center justify-center" style={{ color: c.mute }}>
                  {show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
              {id === 'fp-pw1' && <div className="mt-2"><PasswordRule pw={pw} /></div>}
            </div>
          ))}
          <RedButton type="button" disabled={busy || !pwOk(pw)} onClick={() => void savePw()}>
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />} Change password
          </RedButton>
        </>
      )}

      {err && <p role="alert" className="border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-[13px] leading-snug text-rose-500">{err}</p>}
      {info && <p role="status" className="border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-[13px] leading-snug text-emerald-500">{info}</p>}

      {step !== 'otp' && (
        <button type="button" onClick={() => void backToSignIn()} className="mx-auto flex min-h-[44px] items-center gap-2 text-[14px] font-semibold" style={{ color: c.text }}>
          <ArrowLeft className="h-[18px] w-[18px]" /> Back to log in
        </button>
      )}
    </div>
  );

  return (
    <AuthShell light={light} flipLight={flipLight} hero={HERO[step]}>
      {card}
    </AuthShell>
  );
};
