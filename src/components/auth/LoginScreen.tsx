import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { mapAuthErrorToBengali } from '../../utils/authErrors';
import { ForgotPasswordFlow } from './ForgotPasswordFlow';
import { usePanelLight } from '../../hooks/usePanelLight';
import { AuthShell, RedButton, authColors, authBoxStyle, RED, lab, box, inp } from './AuthShell';
import { PasswordRule, PwTick, pwOk, pwProblem } from './PasswordRule';
import { toChrome } from '../../lib/phoneBrowser';
import { FacebookLogo, facebookSignIn, returnedSignInError, useFacebookOn } from './FacebookSignIn'; // 🔒 Dec 20 2026 (owner OK)
import { ShopLogin } from './ShopLogin'; // 🔒 Dec 31 2026 23:19: a shop's admin has its own short login
import { NATIVE, SHOP_DOOR } from '../../lib/twoDoors';
import { shopHere } from '../../lib/shopLogin';
import { appSignInReturn } from '../../lib/signInReturn';

type AuthTab = 'signin' | 'signup';

/** The person came from a shop's STORE ADMIN link: keep that through Google's return address */
function storeIntent(): boolean {
  if (!NATIVE) return SHOP_DOOR; // 🔒 Dec 31 2026: the address says it, not the memory (twoDoors.ts)
  try {
    if (window.sessionStorage.getItem('rose_open') === 'store') return true;
    const saved = JSON.parse(window.localStorage.getItem('rose_open') || 'null');
    return saved?.v === 'store' && Date.now() - Number(saved.t || 0) < 15 * 60 * 1000;
  } catch {
    return false;
  }
}

/** 🔒 Jan 1 2027 20:51 (owner: after the shop's Gmail login ROSE opened instead of the shop): the ROSE Android app takes over every myrosebd.com/app link, so a shop's login comes back to the shop's own address, never to /app */
const webReturn = (): string => (storeIntent() ? `${window.location.origin}${shopHere() ? `/shop-app/${shopHere()}` : '/shop-door?open=store'}` : `${window.location.origin}/app`);

export const LoginScreen: React.FC = () => {
  const [tab, setTab] = useState<AuthTab>('signin');
  const [forShop] = useState(storeIntent); // 🔒 Dec 28 2026 (owner): opened from a shop's admin app → it says so
  const [otherWay, setOtherWay] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorBn, setErrorBn] = useState('');
  const [infoBn, setInfoBn] = useState('');
  const [forgot, setForgot] = useState(false);
  const [phone, setPhone] = useState('');
  const [agree, setAgree] = useState(false);
  const [light, flipLight] = usePanelLight();
  const fbOn = useFacebookOn();
  useEffect(() => { const e = returnedSignInError(); if (e) setErrorBn(e); }, []);
  const [fbLoading, setFbLoading] = useState(false);
  const handleFacebookSignIn = async () => {
    setErrorBn(''); setInfoBn(''); setFbLoading(true);
    const err = await facebookSignIn((window as any).TiyaNative ? appSignInReturn() : webReturn());
    if (err) { setErrorBn(mapAuthErrorToBengali(err)); setFbLoading(false); }
  };

  const handleGoogleSignIn = async () => {
    setErrorBn('');
    setInfoBn('');
    setGoogleLoading(true);
    if (await toChrome(window.location.href)) { setGoogleLoading(false); return; } // 🔒 Jan 1 2027: phone makers' browsers → Chrome
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          // Dec 3 2026 7:51 PM (owner asked): always show Google's account list, never sign in the last Gmail by itself
          queryParams: { prompt: 'select_account' },
          // ROSE Android app: Google sign-in runs in Chrome and comes back through com.myrosebd.rose://auth
          // Chrome shows a small ROSE page with an OPEN ROSE APP button (Chrome only opens the app after a tap)
          redirectTo: (window as any).TiyaNative ? appSignInReturn() : webReturn(),
        },
      });
      if (error) {
        setErrorBn(mapAuthErrorToBengali(error.message));
        setGoogleLoading(false);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setErrorBn(mapAuthErrorToBengali(msg));
      setGoogleLoading(false);
    }
  };

  const handleForgot = async () => {
    setErrorBn('');
    setInfoBn('');
    const em = email.trim();
    if (!em.includes('@')) {
      setErrorBn('আগে উপরে আপনার ইমেইল লিখুন, তারপর Forgot password চাপুন।');
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.signInWithOtp({
      email: em,
      options: { shouldCreateUser: false, emailRedirectTo: `${window.location.origin}/app` },
    });
    setLoading(false);
    if (error) setErrorBn(mapAuthErrorToBengali(error.message));
    else setInfoBn('Sign-in link sent. Check your email.');
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorBn('');
    setInfoBn('');

    const trimmedEmail = email.trim();
    const trimmedName = name.trim();

    if (tab === 'signup') {
      if (!trimmedName) {
        setErrorBn('অনুগ্রহ করে আপনার নাম লিখুন।');
        return;
      }
      if (!trimmedEmail || !password || !confirmPassword) {
        setErrorBn('অনুগ্রহ করে সবগুলো ঘর পূরণ করুন।');
        return;
      }
      // Dec 19 2026 (owner's Create account design): phone number +880 and Terms tick
      if (!/^1[3-9]\d{8}$/.test(phone.replace(/\D/g, '').replace(/^(880|0)/, ''))) {
        setErrorBn('সঠিক মোবাইল নাম্বার লিখুন (যেমন 1712345678)।');
        return;
      }
      if (!agree) {
        setErrorBn('Terms আর Privacy Policy-তে টিক দিন।');
        return;
      }
      if (password !== confirmPassword) {
        setErrorBn('Passwords do not match (দুটো পাসওয়ার্ড মিলছে না)');
        return;
      }
      // Dec 19 2026 (owner OK): 8+ characters, 2 kinds mixed (PasswordRule.tsx)
      if (!pwOk(password)) {
        setErrorBn(pwProblem(password));
        return;
      }
    } else if (!trimmedEmail || !password) {
      setErrorBn('অনুগ্রহ করে ইমেইল এবং পাসওয়ার্ড দিন।');
      return;
    }

    setLoading(true);
    try {
      if (tab === 'signin') {
        const { error } = await supabase.auth.signInWithPassword({
          email: trimmedEmail,
          password,
        });
        if (error) {
          setErrorBn(mapAuthErrorToBengali(error.message));
        }
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: trimmedEmail,
          password,
          options: {
            emailRedirectTo: window.location.origin,
            data: { full_name: trimmedName, phone: '+880' + phone.replace(/\D/g, '').replace(/^(880|0)/, '') },
          },
        });
        if (error) {
          setErrorBn(mapAuthErrorToBengali(error.message));
        } else if (!data.session) {
          setInfoBn('Check your email to confirm your account');
        }
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setErrorBn(mapAuthErrorToBengali(msg));
    } finally {
      setLoading(false);
    }
  };

  if (forgot) return <ForgotPasswordFlow initialEmail={email} onBack={() => setForgot(false)} />;

  const switchTab = (t: AuthTab) => {
    setTab(t);
    setErrorBn('');
    setInfoBn('');
  };

  if (forShop && !otherWay && !(window as any).TiyaNative) return <ShopLogin light={light} busy={googleLoading} error={errorBn} onGoogle={() => void handleGoogleSignIn()} onOther={() => setOtherWay(true)} />;

  // 🔒 Dec 19 2026 19:26 (owner: "লগইন সিস্টেমটা এটার মতো কর", Claude Design canvas 69c16c02): new look —
  // sharp corners, rose-red accent, ☰ + logo + ROSE header with one ☀/🌙 switch (usePanelLight, same as the panels),
  // animated rose orb, Google first, then email + password. All sign-in logic above is unchanged.
  const c = authColors(light);
  const boxStyle = authBoxStyle(light);

  const googleIcon = (
    <svg className="h-5 w-5 shrink-0" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FBBC05" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z" />
      <path fill="#EA4335" d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z" />
      <path fill="#34A853" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238C29.211 35.091 26.715 36 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z" />
      <path fill="#4285F4" d="M43.611 20.083H42V20H24v8h11.303c-.792 2.237-2.231 4.166-4.087 5.571l.003-.002 6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z" />
    </svg>
  );

  const pwBox = (id: string, val: string, set: (v: string) => void, show: boolean, flip: () => void, ac: string, tick?: boolean) => (
    <div className={box} style={boxStyle}>
      <input id={id} type={show ? 'text' : 'password'} value={val} onChange={(e) => set(e.target.value)} autoComplete={ac} className={inp} style={{ color: c.text }} />
      {tick && <PwTick pw={val} />}
      <button type="button" onClick={flip} aria-label={show ? 'Hide password' : 'Show password'} className="flex h-11 w-11 shrink-0 items-center justify-center" style={{ color: c.mute }}>
        {show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
      </button>
    </div>
  );

  const form = (
    <form onSubmit={handleEmailSubmit} className="flex flex-col gap-3.5" noValidate>
      <div className="rl-up mb-1 text-center lg:text-left" style={{ animationDelay: '.35s' }}>
        <h1 className="m-0 font-[Sora,sans-serif] text-[26px] font-extrabold lg:text-[28px]" style={{ color: c.text }}>{tab === 'signin' ? (forShop ? 'Store admin' : 'Welcome back') : 'Create account'}</h1>
        <p className="mt-1 text-[15px]" style={{ color: c.mute }}>{tab === 'signin' ? (forShop ? 'দোকানের Gmail দিয়ে ঢুকুন' : 'Sign in to talk with ROSE') : 'Start talking with ROSE today'}</p>
      </div>
      <div className={fbOn ? 'grid grid-cols-2 gap-2.5' : 'flex flex-col'}>
      <button type="button" onClick={handleGoogleSignIn} disabled={googleLoading || fbLoading || loading} data-testid="google-signin-button"
        className="rl-up flex h-[52px] items-center justify-center gap-2.5 border-[1.5px] text-[15px] font-semibold disabled:opacity-60"
        style={{ borderColor: c.line, background: light ? '#FFFFFF' : c.bg, color: c.text, animationDelay: '.45s' }}>
        {googleLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : googleIcon}
        {fbOn ? 'Google' : tab === 'signin' ? 'Continue with Google' : 'Sign up with Google'}
      </button>
      {fbOn && (
        <button type="button" onClick={() => void handleFacebookSignIn()} disabled={googleLoading || fbLoading || loading} data-testid="facebook-signin-button"
          className="rl-up flex h-[52px] items-center justify-center gap-2.5 border-[1.5px] text-[15px] font-semibold disabled:opacity-60"
          style={{ borderColor: c.line, background: light ? '#FFFFFF' : c.bg, color: c.text, animationDelay: '.45s' }}>
          {fbLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : <FacebookLogo />}
          Facebook
        </button>
      )}
      </div>
      <div className="rl-up flex items-center gap-3 text-[13px] font-medium" style={{ color: c.mute, animationDelay: '.53s' }}>
        <span className="h-px flex-1" style={{ background: c.line }} />or<span className="h-px flex-1" style={{ background: c.line }} />
      </div>
      {tab === 'signup' && (
        <div className="rl-up" style={{ animationDelay: '.57s' }}>
          <label htmlFor="login-name-input" className={lab} style={{ color: c.mute }}>Full name</label>
          <div className={box} style={boxStyle}><input id="login-name-input" type="text" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder="Your name" className={inp} style={{ color: c.text }} /></div>
        </div>
      )}
      <div className="rl-up" style={{ animationDelay: '.61s' }}>
        <label htmlFor="login-email-input" className={lab} style={{ color: c.mute }}>Email</label>
        <div className={box} style={boxStyle}>
          <input id="login-email-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" inputMode="email" autoCapitalize="none" className={inp} style={{ color: c.text }} />
        </div>
      </div>
      {tab === 'signup' && (
        <div className="rl-up" style={{ animationDelay: '.65s' }}>
          <label htmlFor="login-phone-input" className={lab} style={{ color: c.mute }}>Phone number</label>
          <div className="flex">
            <span className="flex h-[50px] items-center border-[1.5px] border-r-0 px-3.5 text-[15px] font-semibold" style={boxStyle}>+880</span>
            <div className={box} style={boxStyle}>
              <input id="login-phone-input" type="tel" inputMode="numeric" autoComplete="tel-national" value={phone} maxLength={14}
                onChange={(e) => setPhone(e.target.value.replace(/[^\d]/g, ''))} placeholder="1XXXXXXXXX" className={inp} style={{ color: c.text }} />
            </div>
          </div>
        </div>
      )}
      <div className="rl-up" style={{ animationDelay: '.69s' }}>
        <label htmlFor="login-password-input" className={lab} style={{ color: c.mute }}>Password</label>
        {pwBox('login-password-input', password, setPassword, showPassword, () => setShowPassword((v) => !v), tab === 'signin' ? 'current-password' : 'new-password', tab === 'signup')}
      </div>
      {tab === 'signup' && <PasswordRule pw={password} />}
      {tab === 'signup' && (
        <div>
          <label htmlFor="login-confirm-password-input" className={lab} style={{ color: c.mute }}>Confirm password</label>
          {pwBox('login-confirm-password-input', confirmPassword, setConfirmPassword, showConfirmPassword, () => setShowConfirmPassword((v) => !v), 'new-password')}
          {confirmPassword && (
            <div className={`mt-1.5 flex items-center gap-1.5 text-[12px] font-semibold ${confirmPassword === password ? 'text-emerald-500' : 'text-rose-500'}`}>
              {confirmPassword === password ? '✓ Passwords match' : '✕ Passwords do not match'}
            </div>
          )}
        </div>
      )}
      {tab === 'signup' && (
        <label className="flex cursor-pointer items-center gap-2.5 text-[13px]" style={{ color: c.mute }}>
          <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="h-5 w-5 shrink-0 cursor-pointer accent-[#E11D48]" />
          <span>I agree to the <a href="/terms.html" target="_blank" rel="noreferrer" className="font-semibold" style={{ color: RED }}>Terms</a> and <a href="/privacy.html" target="_blank" rel="noreferrer" className="font-semibold" style={{ color: RED }}>Privacy Policy</a></span>
        </label>
      )}
      {tab === 'signin' && (
        <div className="rl-up flex justify-end text-[14px]" style={{ animationDelay: '.77s' }}>
          <button type="button" onClick={() => setForgot(true)} className="font-semibold" style={{ color: RED }}>Forgot password?</button>
        </div>
      )}
      {errorBn && <p role="alert" data-testid="auth-error-message" className="border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-[13px] leading-snug text-rose-500">{errorBn}</p>}
      {infoBn && <p role="status" data-testid="auth-info-message" className="border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-[13px] leading-snug text-emerald-500">{infoBn}</p>}
      <RedButton type="submit" disabled={loading || googleLoading} data-testid="auth-submit-button" className="rl-up" style={{ animationDelay: '.85s' }}>
        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
        {tab === 'signin' ? 'Log in' : 'Create account'}
      </RedButton>
      <p className="rl-up m-0 text-center text-[14px]" style={{ color: c.mute, animationDelay: '.93s' }}>
        {tab === 'signin' ? 'New to ROSE? ' : 'Already have an account? '}
        <button type="button" onClick={() => switchTab(tab === 'signin' ? 'signup' : 'signin')} className="font-semibold" style={{ color: RED }}>
          {tab === 'signin' ? 'Create account' : 'Log in'}
        </button>
      </p>
    </form>
  );

  return (
    <AuthShell light={light} flipLight={flipLight} hero={tab === 'signup' ? { icon: 'logo', title: 'Meet ROSE', sub: 'Your Bangla AI assistant for voice, chat and business. Free to start.' } : undefined}>
      {form}
    </AuthShell>
  );
};
