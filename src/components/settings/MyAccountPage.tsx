import React, { useState } from 'react';
import { User } from '@supabase/supabase-js';
import { Eye, EyeOff, KeyRound, Loader2, Lock } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { UserProfile } from '../../types/tiya';
import { SettingsShell } from './SettingsShell';

interface MyAccountPageProps {
  user: User;
  profile: UserProfile | null;
  isAdmin?: boolean;
  onBack: () => void;
  onSignedOut: () => void;
}

export const MyAccountPage: React.FC<MyAccountPageProps> = ({
  user,
  profile,
  isAdmin = false,
  onBack,
  onSignedOut: _onSignedOut,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwLoading, setPwLoading] = useState(false);
  const [showPw1, setShowPw1] = useState(false); // owner Dec 15 2026: eye icon to see the password
  const [showPw2, setShowPw2] = useState(false);
  const [pwStatus, setPwStatus] = useState<{ ok: boolean; text: string } | null>(null);


  const displayName =
    profile?.full_name ||
    (typeof user.user_metadata?.full_name === 'string' ? user.user_metadata.full_name : '') ||
    (typeof user.user_metadata?.name === 'string' ? user.user_metadata.name : '') ||
    user.email?.split('@')[0] ||
    'ROSE User';

  const avatarUrl =
    profile?.avatar_url ||
    (typeof user.user_metadata?.avatar_url === 'string' ? user.user_metadata.avatar_url : '') ||
    (typeof user.user_metadata?.picture === 'string' ? user.user_metadata.picture : '');

  const initial = displayName.trim().charAt(0).toUpperCase() || 'T';

  const isEmailUser =
    user.app_metadata?.provider === 'email' ||
    Boolean(user.identities?.some((id) => id.provider === 'email'));

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwStatus(null);
    if (newPassword.length < 6) {
      setPwStatus({ ok: false, text: 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের দিন।' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwStatus({ ok: false, text: 'দুইটা পাসওয়ার্ড মেলেনি।' });
      return;
    }

    setPwLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) {
        setPwStatus({ ok: false, text: error.message });
      } else {
        setNewPassword('');
        setConfirmPassword('');
        setPwStatus({ ok: true, text: 'পাসওয়ার্ড সেভ হয়েছে ✓ এখন Gmail + পাসওয়ার্ড দিয়েও লগইন করা যাবে।' });
      }
    } catch {
      setPwStatus({ ok: false, text: 'Network error while updating password.' });
    } finally {
      setPwLoading(false);
    }
  };

  return (
    <SettingsShell title="MY ACCOUNT" onBack={onBack}>
      <div className="space-y-4 pb-6">
        {/* Profile Header Card */}
        <div className="flex items-center gap-3.5 rounded-2xl border border-slate-200 bg-white p-4 dark:border-white/[0.08] dark:bg-[#11151E]">
          {avatarUrl && !imgFailed ? (
            <img
              src={avatarUrl}
              alt={displayName}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-14 w-14 shrink-0 rounded-full object-cover border border-slate-200 dark:border-white/10"
            />
          ) : (
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-teal-600 text-lg font-bold text-white">
              {initial}
            </div>
          )}

          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-sm font-semibold text-slate-900 dark:text-white">
              {displayName}
            </p>
            <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
              {user.email || 'No email'}
            </p>
          </div>
        </div>

        {/* LOCKED (owner, Nov 30 2026 8:35 PM: "শুধু Gmail আর পাসওয়ার্ডের দুইটা ঘর, বাড়তি কিছু না"): MY ACCOUNT for ROSE users =
            the Gmail at the top + set a password (two boxes, lock icon, SAVE). After saving, Gmail + password login works too.
            Moved, not removed: ROSE COMMUNITY switch and delete account → 06 PRIVACY CONTROLS; logout → the Gmail card. */}
        <form
          onSubmit={handleChangePassword}
          className="space-y-3 rounded-2xl border border-pink-200 bg-white p-4 dark:border-pink-500/30 dark:bg-[#11151E]"
          data-testid="set-password"
        >
          <div className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-pink-600 dark:text-pink-400" />
            <p className="text-[13px] font-extrabold tracking-wide text-slate-900 dark:text-slate-100">
              {isEmailUser ? 'CHANGE PASSWORD' : 'SET A PASSWORD'}
            </p>
          </div>
          <label className="flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 dark:border-white/10 dark:bg-[#090B10]">
            <Lock className="h-4 w-4 shrink-0 text-slate-400" />
            <input
              type={showPw1 ? 'text' : 'password'}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="নতুন পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)"
              autoComplete="new-password"
              className="h-full min-w-0 flex-1 bg-transparent text-[13px] text-slate-900 focus:outline-none dark:text-white"
            />
            <button type="button" onClick={() => setShowPw1((v) => !v)} aria-label={showPw1 ? 'Hide password' : 'Show password'} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
              {showPw1 ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </label>
          <label className="flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 dark:border-white/10 dark:bg-[#090B10]">
            <Lock className="h-4 w-4 shrink-0 text-slate-400" />
            <input
              type={showPw2 ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="আবার লিখুন"
              autoComplete="new-password"
              className="h-full min-w-0 flex-1 bg-transparent text-[13px] text-slate-900 focus:outline-none dark:text-white"
            />
            <button type="button" onClick={() => setShowPw2((v) => !v)} aria-label={showPw2 ? 'Hide password' : 'Show password'} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
              {showPw2 ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </label>
          {pwStatus && (
            <p className={`text-[12px] ${pwStatus.ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>{pwStatus.text}</p>
          )}
          <button
            type="submit"
            disabled={pwLoading}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-pink-600 text-[13px] font-extrabold text-white hover:bg-pink-700 disabled:opacity-60"
          >
            {pwLoading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            <span>SAVE PASSWORD</span>
          </button>
          <p className="text-[11.5px] leading-relaxed text-slate-500 dark:text-slate-400">
            সেভ করার পর এই Gmail আর পাসওয়ার্ড দিয়েও লগইন করতে পারবেন। Google দিয়ে লগইন আগের মতোই চলবে।
          </p>
        </form>
      </div>
    </SettingsShell>
  );
};
