import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Check, Eye, EyeOff, Loader2, RefreshCw, Send, Timer } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { PasswordRule, PwTick, pwOk, pwProblem } from './PasswordRule';
import { AuthShell, RedButton, authColors, authBoxStyle, RED, lab, box, inp } from './AuthShell';
import { usePanelLight } from '../../hooks/usePanelLight';

export type ForgotStep = 'email' | 'otp' | 'newpass';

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

  const verify = async () => {
    setErr('');
    setInfo('');
    const token = code.replace(/\D/g, '');
    if (token.length < 6) return setErr('ইমেইলে পাওয়া ৬ সংখ্যার কোড লিখুন।');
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
  const TITLE: Record<ForgotStep, [string, string]> = {
    email: ['Forgot password?', "Write your email. We'll send you a 6-digit code."],
    otp: ['Check your email', ''],
    newpass: ['Set a new password', 'Your account is safe. Now choose a new password.'],
  };
  const card = (
    <div className="flex flex-col gap-3.5">
      <div className="rl-up mb-1" style={{ animationDelay: '.2s' }}>
        <h1 className="m-0 font-[Sora,sans-serif] text-[26px] font-extrabold lg:text-[28px]" style={{ color: c.text }}>{TITLE[step][0]}</h1>
        <p className="mt-1 text-[15px]" style={{ color: c.mute }}>
          {step === 'otp' ? <>We sent a 6-digit code to <b style={{ color: c.text }}>{email}</b></> : TITLE[step][1]}
        </p>
      </div>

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
          <RedButton type="button" disabled={busy} onClick={() => void sendCode()}>
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} Send code
          </RedButton>
        </>
      )}

      {step === 'otp' && (
        <>
          <div>
            <label htmlFor="fp-code" className={lab} style={{ color: c.mute }}>6-digit code</label>
            <div className={box} style={bx}>
              <input id="fp-code" inputMode="numeric" autoComplete="one-time-code" maxLength={10} value={code}
                onChange={(e) => setCode(e.target.value.replace(/[^\d ]/g, ''))} onKeyDown={(e) => e.key === 'Enter' && void verify()}
                placeholder="123456" className={`${inp} font-mono text-[20px] tracking-[0.4em]`} style={{ color: c.text }} />
            </div>
          </div>
          <div className="flex items-center justify-center gap-1.5 text-[13px]" style={{ color: c.mute }}>
            <Timer className="h-4 w-4" />
            {wait > 0 ? (
              <span>Resend code in <b style={{ color: RED }}>00:{String(wait).padStart(2, '0')}</b></span>
            ) : (
              <button type="button" disabled={busy} onClick={() => void sendCode()} className="font-semibold" style={{ color: RED }}>Resend code</button>
            )}
          </div>
          <RedButton type="button" disabled={busy} onClick={() => void verify()}>
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />} Verify code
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

      <button type="button" onClick={() => (step === 'otp' ? setStep('email') : void backToSignIn())}
        className="mx-auto mt-1 flex items-center gap-2 text-[14px] font-semibold" style={{ color: RED }}>
        <ArrowLeft className="h-4 w-4" /> {step === 'otp' ? 'Change email' : 'Back to Log in'}
      </button>
    </div>
  );

  return (
    <AuthShell light={light} flipLight={flipLight}>
      {card}
    </AuthShell>
  );
};
