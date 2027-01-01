/**
 * LOCKED (owner MD YOUSUF KHAN, Nov 30 2026 8:00 PM · Team-access-mockup): at the very bottom of the WEBSITE's main bars,
 * the owner's Gmail card (OWNER). Tap it → TEAM ACCESS: every person given access (name, masked Gmail, role) with an
 * ON / OFF switch. OFF (after a "করবেন?" check) = that Gmail can no longer open the website admin (store_role / store_can
 * already refuse a suspended staff member on the server). "+ নতুন" opens MY STAFF. Count "3 / 5" = the plan's staff limit.
 * Own file, so nothing else changes it.
 */
import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { maskEmail } from '../site/GoogleAccount';

type Staff = { email: string; role: string; suspended: boolean; money_access: boolean; name?: string; pic?: string };
const ROLE_COL: Record<string, string> = { manager: '#2563eb', moderator: '#7c3aed', support: '#059669' };

export const OwnerTeamCard: React.FC<{ storeId: string; onAdd: () => void; onAccount?: () => void }> = ({ storeId, onAdd, onAccount }) => {
  const [me, setMe] = useState<{ email: string; name: string; photo: string } | null>(null);
  const [open, setOpen] = useState(false);
  const [list, setList] = useState<Staff[]>([]);
  const [limit, setLimit] = useState<number | null>(null);
  const [ask, setAsk] = useState<Staff | null>(null);
  const [msg, setMsg] = useState('');
  const [show, setShow] = useState(false);

  useEffect(() => {
    void supabase.auth.getUser().then(({ data }) => {
      const u = data.user;
      if (u?.email) setMe({ email: u.email, name: (u.user_metadata as any)?.full_name || '', photo: (u.user_metadata as any)?.avatar_url || '' });
    });
  }, []);
  const load = () => {
    void supabase.rpc('store_staff_list', { p_store: storeId }).then(({ data }) => setList(((data as Staff[]) || []).filter((s) => s.email)));
    void supabase.rpc('my_website_access').then(({ data }) => {
      const a = (Array.isArray(data) ? data[0] : data) as { staff_limit?: number } | null;
      setLimit(typeof a?.staff_limit === 'number' ? a.staff_limit : null);
    });
  };
  useEffect(() => { if (open) load(); }, [open, storeId]);

  const flip = async (s: Staff) => {
    const next = !s.suspended;
    const { error } = await supabase.rpc('set_store_staff', { p_store: storeId, p_email: s.email, p_suspended: next });
    setAsk(null);
    if (error) { setMsg('বদলানো গেল না, আবার চেষ্টা করুন।'); return; }
    setList((l) => l.map((x) => (x.email === s.email ? { ...x, suspended: next } : x)));
    setMsg(next ? `${s.name || s.email}-এর অ্যাক্সেস বন্ধ হয়েছে।` : `${s.name || s.email}-এর অ্যাক্সেস আবার চালু হয়েছে।`);
  };

  if (!me) return null;
  const active = list.filter((s) => !s.suspended).length;
  return (
    <div className="mt-4 rounded-[14px] border-[1.5px] border-pink-300 bg-white p-3 shadow-[0_3px_12px_rgba(219,39,119,0.12)] dark:border-pink-500/40 dark:bg-[#111a2e]" data-testid="owner-team-card">
      <div className="flex items-center gap-2.5">
        <button type="button" onClick={() => setOpen((v) => !v)} className="flex min-w-0 flex-1 items-center gap-2.5 text-left" aria-expanded={open}>
          {me.photo ? <img src={me.photo} alt="" referrerPolicy="no-referrer" className="h-11 w-11 shrink-0 rounded-full border-2 border-amber-200 object-cover" /> : (
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-amber-200 bg-gradient-to-br from-orange-400 to-amber-500 text-[15px] font-extrabold text-white">{(me.name || me.email)[0].toUpperCase()}</span>
          )}
          <span className="min-w-0 flex-1 leading-tight">
            <b className="block truncate text-[13.5px] uppercase text-[#1e1b3a] dark:text-slate-100">{me.name || me.email.split('@')[0]} · OWNER</b>
            <small className="block truncate text-[11.5px] text-[#6b5160] dark:text-slate-400">G · {show ? me.email : maskEmail(me.email)}</small>
            <small className="block text-[10.5px] font-bold text-pink-600 dark:text-pink-300">{open ? 'টিমের তালিকা ⌃' : 'চাপ দিলে টিমের তালিকা ⌄'}</small>
          </span>
        </button>
        <button type="button" onClick={() => setShow((v) => !v)} aria-label="Show Gmail" className="text-emerald-600">👁</button>
        <button type="button" onClick={() => void supabase.auth.signOut({ scope: 'local' })} className="shrink-0 rounded-[10px] border-[1.5px] border-rose-200 px-2.5 py-1.5 text-[12px] font-extrabold text-rose-700 dark:border-rose-500/40 dark:text-rose-300">⎋ লগআউট</button>
      </div>

      {onAccount && (
        <button type="button" onClick={onAccount} className="mt-2 w-full rounded-[10px] bg-pink-50 py-1.5 text-[12px] font-extrabold text-pink-700 dark:bg-pink-500/10 dark:text-pink-300" data-testid="owner-account-open">🔑 পাসওয়ার্ড · অ্যাকাউন্ট ›</button>
      )}
      {open && (
        <div className="mt-2.5 border-t border-dashed border-slate-300 pt-2.5 dark:border-slate-600">
          <div className="mb-1.5 flex justify-between text-[12px] font-extrabold text-teal-600 dark:text-teal-300">
            <span>👥 টিম অ্যাক্সেস</span>
            <span>{active}{limit !== null ? ` / ${limit}` : ''} জন</span>
          </div>
          {!list.length && <p className="py-2 text-[12px] text-slate-500 dark:text-slate-400">এখনো কাউকে অ্যাক্সেস দেননি।</p>}
          {list.map((s) => (
            <div key={s.email} className={`flex items-center gap-2.5 border-b border-slate-100 py-2 dark:border-[#1f2a44] ${s.suspended ? 'opacity-60' : ''}`}>
              {s.pic ? <img src={s.pic} alt="" className="h-9 w-9 shrink-0 rounded-full object-cover" /> : (
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[13px] font-extrabold text-white" style={{ background: ROLE_COL[s.role] || '#475569' }}>{(s.name || s.email)[0].toUpperCase()}</span>
              )}
              <span className="min-w-0 flex-1 leading-tight">
                <b className="block truncate text-[12.5px] text-[#1e1b3a] dark:text-slate-100">{s.name ? `${s.name} · ` : ''}{maskEmail(s.email)}</b>
                <i className="text-[10.5px] font-extrabold not-italic" style={{ color: s.suspended ? '#e11d48' : ROLE_COL[s.role] || '#475569' }}>
                  {s.role.toUpperCase()}{s.role === 'manager' && s.money_access ? ' · টাকা দেখতে পারে' : ''}{s.suspended ? ' · বন্ধ' : ''}
                </i>
              </span>
              <button type="button" role="switch" aria-checked={!s.suspended} onClick={() => (s.suspended ? void flip(s) : setAsk(s))} data-testid={`team-switch-${s.email}`}
                className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${s.suspended ? 'bg-slate-400 dark:bg-slate-600' : 'bg-emerald-500'}`}>
                <span className={`absolute top-[3px] h-[18px] w-[18px] rounded-full bg-white transition-all ${s.suspended ? 'left-[3px]' : 'left-[23px]'}`} />
              </button>
            </div>
          ))}
          {ask && (
            <div className="mt-2 rounded-[12px] border-[1.5px] border-rose-400 bg-rose-50 p-2.5 text-[12.5px] text-[#3b0a24] dark:bg-[#1a1633] dark:text-slate-100">
              ⚠️ <b>{ask.name || maskEmail(ask.email)}</b>-এর অ্যাক্সেস বন্ধ করবেন? এরপর <b>{maskEmail(ask.email)}</b> দিয়ে আপনার ওয়েবসাইটের অ্যাডমিন আর খুলবে না।
              <div className="mt-2 flex gap-2">
                <button type="button" onClick={() => void flip(ask)} className="flex-1 rounded-[10px] bg-rose-600 py-2 font-extrabold text-white">হ্যাঁ, বন্ধ করুন</button>
                <button type="button" onClick={() => setAsk(null)} className="flex-1 rounded-[10px] bg-slate-200 py-2 font-extrabold text-slate-800 dark:bg-[#1f2a44] dark:text-slate-100">না</button>
              </div>
            </div>
          )}
          {msg && <p className="mt-2 text-[12px] font-bold text-emerald-600 dark:text-emerald-300">{msg}</p>}
          <button type="button" onClick={onAdd} className="mt-2.5 w-full rounded-[10px] border-[1.5px] border-dashed border-pink-500 py-2 text-[12.5px] font-extrabold text-pink-600 dark:text-pink-300">+ নতুন কাউকে অ্যাক্সেস দিন</button>
          <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">সুইচ বন্ধ করলে ওই Gmail দিয়ে আর ওয়েবসাইটের অ্যাডমিন খুলবে না। আবার চালু করলে খুলবে।</p>
        </div>
      )}
    </div>
  );
};
