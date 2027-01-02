/**
 * LOCKED (owner MD YOUSUF KHAN, Nov 30 2026): Gmail (Google) sign-in shown clearly on myrosebd.com and on /start.
 * - Already signed in (anywhere on myrosebd.com) → their Google photo + name show; nothing to do again.
 * - Not signed in → a white "Sign in with Google" button.
 * - "Use another Gmail" signs out and opens Google's account chooser.
 * Nov 30 (owner OK, Start-login-mockup-2): Gmail shown masked (md.yo•••@gmail.com, 👁 shows it), a Logout button,
 *   and the note "only you see this". The session lives only in that person's own browser.
 * One sign-in for the whole site (ROSE app, /start trial, Store admin). Its own file, so nothing else changes it.
 */
import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { logoutHere } from '../../lib/logoutHere'; // 🔒 Jan 2 2027 18:20

export type GUser = { email: string; name: string; photo: string } | null;

export function useGoogleUser(): GUser | undefined {
  const [u, setU] = useState<GUser | undefined>(undefined);
  useEffect(() => {
    const read = async () => {
      const { data } = await supabase.auth.getSession();
      const x = data.session?.user;
      if (!x) return setU(null);
      const m = (x.user_metadata || {}) as Record<string, string>;
      setU({ email: x.email || '', name: m.full_name || m.name || (x.email || '').split('@')[0], photo: m.avatar_url || m.picture || '' });
    };
    void read();
    const { data: sub } = supabase.auth.onAuthStateChange(() => void read());
    return () => sub.subscription.unsubscribe();
  }, []);
  return u;
}

// Dec 3 2026 7:51 PM (owner asked): the Google account list always shows (chooseAccount defaults to true)
export async function googleSignIn(back: string, chooseAccount = true) {
  await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: `${window.location.origin}${back}`, ...(chooseAccount ? { queryParams: { prompt: 'select_account' } } : {}) },
  });
}

export async function switchGmail(back: string) {
  await logoutHere(false); // 🔒 Jan 2 2027 18:14: only this app / this browser, never his other app, PC or phone
  await googleSignIn(back, true);
}

/** md.yousuf@gmail.com → md.yo•••@gmail.com */
export function maskEmail(e: string) {
  const [a, b] = e.split('@');
  if (!b) return e;
  return `${a.slice(0, Math.min(5, Math.max(1, a.length - 2)))}•••@${b}`;
}

export async function googleLogout() {
  await logoutHere(); // 🔒 Jan 2 2027 18:14: only this app / this browser, never his other app, PC or phone
}

const G = () => <img src="/brand/google.svg" alt="" className="h-[18px] w-[18px]" />;

/** header chip: photo + name when signed in, else "Sign in with Google" */
export const GoogleChip: React.FC<{ back?: string }> = ({ back = '/' }) => {
  const u = useGoogleUser();
  const [open, setOpen] = useState(false);
  if (u === undefined) return null;
  if (!u)
    return (
      <button type="button" onClick={() => void googleSignIn(back)} className="inline-flex h-9 items-center gap-2 rounded-full bg-white px-3.5 text-xs font-bold text-slate-800 hover:bg-slate-100" data-testid="google-signin">
        <G /> <span className="hidden sm:inline">Sign in with Google</span><span className="sm:hidden">Sign in</span>
      </button>
    );
  return (
    <div className="relative">
      <button type="button" onClick={() => setOpen((v) => !v)} className="inline-flex h-9 items-center gap-2 rounded-full border border-white/15 bg-white/5 pl-1 pr-3 text-xs font-semibold text-white" data-testid="google-chip">
        {u.photo ? <img src={u.photo} alt="" referrerPolicy="no-referrer" className="h-7 w-7 rounded-full object-cover" /> : <span className="flex h-7 w-7 items-center justify-center rounded-full bg-pink-600 font-bold">{u.name[0]}</span>}
        <span className="hidden max-w-[120px] truncate sm:inline">{u.name.split(' ')[0]}</span>
      </button>
      {open && (
        <div className="absolute right-0 top-11 z-50 w-64 rounded-xl border border-white/10 bg-[#0d1117] p-3 text-left shadow-2xl">
          <p className="truncate text-[13px] font-bold text-white">{u.name}</p>
          <p className="flex items-center gap-1.5 truncate text-[12px] text-slate-400"><G /> {u.email}</p>
          <a href="/app" className="mt-3 block rounded-lg bg-pink-600 py-2 text-center text-[12px] font-bold text-white">OPEN ROSE</a>
          <button type="button" onClick={() => void switchGmail(back)} className="mt-2 block w-full rounded-lg border border-white/15 py-2 text-[12px] font-semibold text-slate-200">Use another Gmail</button>
        </div>
      )}
    </div>
  );
};

/** /start: who is signed in — masked Gmail, 👁 to show, Logout, Use another Gmail */
export const SignedInAs: React.FC<{ email: string; back: string }> = ({ email, back }) => {
  const u = useGoogleUser();
  const [show, setShow] = useState(false);
  return (
    <div className="mb-3.5 border-[1.5px] border-[#f3b8cf] bg-white px-3 py-2.5">
      <div className="flex items-center gap-2.5">
        {u?.photo ? <img src={u.photo} alt="" referrerPolicy="no-referrer" className="h-9 w-9 rounded-full object-cover" /> : <G />}
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13.5px] font-bold text-[#3b0a24]">{u?.name || maskEmail(email)}</p>
          <p className="flex items-center gap-1 truncate text-[12px] text-[#6b5160]"><G /> {show ? email : maskEmail(email)}
            <button type="button" onClick={() => setShow((v) => !v)} className="text-[#16a34a]" aria-label="Show Gmail">👁</button></p>
        </div>
        <button type="button" onClick={() => void googleLogout()} className="shrink-0 border-[1.5px] border-[#fecdd3] px-2.5 py-1.5 text-[12px] font-extrabold text-[#be123c]">⎋ Logout</button>
      </div>
      <button type="button" onClick={() => void switchGmail(back)} className="mt-1.5 text-[12px] font-semibold text-[#e5337f] underline">Use another Gmail</button>
    </div>
  );
};

/** /start right card when already signed in (mockup state 2) */
export const SignedInCard: React.FC<{ email: string; back: string; onContinue: () => void }> = ({ email, back, onContinue }) => {
  const u = useGoogleUser();
  const [show, setShow] = useState(false);
  return (
    <div className="mb-4 border-[1.5px] border-[#f3b8cf] bg-white" data-testid="start-signed-in">
      <div className="bg-[linear-gradient(120deg,#e5337f,#a3134f)] px-4 py-3.5 text-white">
        <p className="text-[11px] font-bold tracking-[0.2em] opacity-90">STEP 2 OF 3</p>
        <p className="text-[19px] font-extrabold">আপনি লগইন করা আছেন ✓</p>
        <p className="text-[12.5px] opacity-90">আবার লগইন লাগবে না</p>
      </div>
      <div className="space-y-2.5 p-3.5">
        <div className="flex items-center gap-2.5 border-[1.5px] border-[#bbf7d0] bg-[#f0fdf4] p-2.5">
          {u?.photo ? <img src={u.photo} alt="" referrerPolicy="no-referrer" className="h-11 w-11 rounded-full object-cover" /> : <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#c2185b] text-lg font-bold text-white">{(u?.name || email)[0]?.toUpperCase()}</span>}
          <div className="min-w-0 flex-1">
            <p className="truncate text-[14.5px] font-extrabold text-[#3b0a24]">{u?.name || maskEmail(email)}</p>
            <p className="flex items-center gap-1 truncate text-[12px] text-[#6b5160]"><G /> {show ? email : maskEmail(email)}
              <button type="button" onClick={() => setShow((v) => !v)} className="text-[#16a34a]" aria-label="Show Gmail">👁</button></p>
          </div>
          <button type="button" onClick={() => void googleLogout()} className="shrink-0 border-[1.5px] border-[#fecdd3] bg-white px-2.5 py-1.5 text-[12px] font-extrabold text-[#be123c]" data-testid="start-logout">⎋ লগআউট</button>
        </div>
        <button type="button" onClick={onContinue} className="flex h-[48px] w-full items-center justify-center bg-[#e5337f] text-[15px] font-extrabold text-white hover:bg-[#c2185b]">এগিয়ে যান › কোম্পানির তথ্য</button>
        <button type="button" onClick={() => void switchGmail(back)} className="block w-full text-center text-[13px] font-bold text-[#e5337f]">অন্য Gmail ব্যবহার করবেন?</button>
        <p className="border-t border-dashed border-[#f3b8cf] pt-2 text-[12px] text-[#6b5160]">🔒 শুধু আপনি এই তথ্য দেখছেন। অন্যের ফোন বা কম্পিউটারে হলে কাজ শেষে <b>লগআউট</b> চাপুন।</p>
      </div>
    </div>
  );
};
