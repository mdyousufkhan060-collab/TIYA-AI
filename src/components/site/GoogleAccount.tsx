/**
 * LOCKED (owner MD YOUSUF KHAN, Nov 30 2026): Gmail (Google) sign-in shown clearly on myrosebd.com and on /start.
 * - Already signed in (anywhere on myrosebd.com) → their Google photo + name show; nothing to do again.
 * - Not signed in → a white "Sign in with Google" button.
 * - "Use another Gmail" signs out and opens Google's account chooser.
 * One sign-in for the whole site (ROSE app, /start trial, Store admin). Its own file, so nothing else changes it.
 */
import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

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

export async function googleSignIn(back: string, chooseAccount = false) {
  await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: `${window.location.origin}${back}`, ...(chooseAccount ? { queryParams: { prompt: 'select_account' } } : {}) },
  });
}

export async function switchGmail(back: string) {
  await supabase.auth.signOut();
  await googleSignIn(back, true);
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

/** /start: who is signed in, with "Use another Gmail" */
export const SignedInAs: React.FC<{ email: string; back: string }> = ({ email, back }) => {
  const u = useGoogleUser();
  return (
    <div className="mb-3.5 flex items-center gap-2.5 border-[1.5px] border-[#f3b8cf] bg-white px-3 py-2.5">
      {u?.photo ? <img src={u.photo} alt="" referrerPolicy="no-referrer" className="h-9 w-9 rounded-full object-cover" /> : <G />}
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13.5px] font-bold text-[#3b0a24]">{u?.name || email}</p>
        <p className="flex items-center gap-1 truncate text-[12px] text-[#6b5160]"><G /> {email} · signed in</p>
      </div>
      <button type="button" onClick={() => void switchGmail(back)} className="shrink-0 text-[12px] font-semibold text-[#e5337f] underline">Use another Gmail</button>
    </div>
  );
};
