/**
 * LOCKED (owner MD YOUSUF KHAN, Nov 30 2026 7:36 PM · Bars-everywhere-mockup): the Gmail account card at the very
 * BOTTOM of every bar list (ROSE Settings, Admin, every inner page): photo, name, masked Gmail (👁 shows it), red Logout.
 * Only the signed-in person sees it on their own phone/PC. Own file, so nothing else changes it.
 */
import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { maskEmail } from '../site/GoogleAccount';
import { OwnerTeamCard } from '../workspace/OwnerTeamCard';

type U = { email: string; name: string; photo: string };
let cache: U | null = null;

export const AccountCard: React.FC<{ admin?: boolean; onOpen?: () => void }> = ({ admin, onOpen }) => {
  const [u, setU] = useState<U | null>(cache);
  const [show, setShow] = useState(false);
  // Nov 30 8:10 PM (owner): a website owner's card opens TEAM ACCESS here too (who was given access, ON / OFF)
  const [storeId, setStoreId] = useState('');
  const [goStaff, setGoStaff] = useState(false);
  useEffect(() => {
    void supabase.auth.getUser().then(({ data }) => {
      const id = data.user?.id;
      if (id) void supabase.from('stores').select('id').eq('owner_id', id).limit(1).then(({ data: s }) => setStoreId(((s as Array<{ id: string }>) || [])[0]?.id || ''));
    });
  }, []);
  useEffect(() => {
    const take = (s: any) => {
      const x = s?.user;
      cache = x?.email ? { email: x.email, name: x.user_metadata?.full_name || x.user_metadata?.name || '', photo: x.user_metadata?.avatar_url || x.user_metadata?.picture || '' } : null;
      setU(cache);
    };
    void supabase.auth.getSession().then(({ data }) => take(data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => take(s));
    return () => data.subscription.unsubscribe();
  }, []);
  if (!u) return null;
  if (storeId) return (
    <>
      <OwnerTeamCard storeId={storeId} onAdd={() => setGoStaff(true)} onAccount={onOpen} />
      {goStaff && <p className="mt-1.5 text-[11.5px] font-bold text-pink-600 dark:text-pink-300">নতুন কাউকে যোগ করতে: 08 WORKSPACE › 06 MY STAFF</p>}
    </>
  );
  return (
    <div className="mt-4 mb-2 flex items-center gap-2.5 rounded-[14px] border-[1.5px] border-pink-200 bg-white p-3 shadow-[0_3px_12px_rgba(219,39,119,0.12)] dark:border-pink-500/30 dark:bg-[#111a2e]" data-testid="account-card">
      {u.photo ? (
        <img src={u.photo} alt="" referrerPolicy="no-referrer" className="h-11 w-11 shrink-0 rounded-full border-2 border-amber-200 object-cover" />
      ) : (
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-amber-200 bg-gradient-to-br from-orange-400 to-amber-500 text-[15px] font-extrabold text-white">{(u.name || u.email)[0].toUpperCase()}</span>
      )}
      <span className="min-w-0 flex-1 leading-tight" role={onOpen ? 'button' : undefined} onClick={onOpen} style={onOpen ? { cursor: 'pointer' } : undefined}>
        <b className="block truncate text-[13.5px] uppercase text-[#1e1b3a] dark:text-slate-100">{u.name || u.email.split('@')[0]}{admin ? ' · ADMIN' : ''}</b>
        <small className="flex items-center gap-1 truncate text-[11.5px] text-[#6b5160] dark:text-slate-400">
          G · {show ? u.email : maskEmail(u.email)}
          <button type="button" onClick={(e) => { e.stopPropagation(); setShow((v) => !v); }} aria-label="Show Gmail" className="text-emerald-600">👁</button>
        </small>
        {/* LOCKED (owner OK, Nov 30 8:20 PM · Account-merge-mockup): the card opens MY ACCOUNT (password, community, delete) */}
        {onOpen && <small className="block text-[10.5px] font-bold text-pink-600 dark:text-pink-300">চাপ দিলে: পাসওয়ার্ড · অ্যাকাউন্ট ›</small>}
      </span>
      <button type="button" onClick={() => void supabase.auth.signOut()} className="shrink-0 rounded-[10px] border-[1.5px] border-rose-200 px-2.5 py-1.5 text-[12px] font-extrabold text-rose-700 dark:border-rose-500/40 dark:text-rose-300" data-testid="account-logout">
        ⎋ লগআউট
      </button>
    </div>
  );
};
