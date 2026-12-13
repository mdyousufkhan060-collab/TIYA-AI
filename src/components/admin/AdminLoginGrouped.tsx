/**
 * Admin › 3.5 Login activity (owner MD YOUSUF KHAN OK, Dec 13 2026 22:11, mockup all_messages_login_delete_mockups #3). Own file.
 * One row per Gmail: how many logins and the last one. Tap a row → that Gmail's last 20 logins under it.
 * Logins older than 30 days delete themselves every night (cron login-events-30d → login_events_cleanup), nobody presses anything.
 * Admin only (rpc admin_login_summary checks is_admin; login_events is admin-read).
 */
import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { UserAvatar, loadProfilesByEmail, type MiniProfile } from './UserAvatar';

type Sum = { email: string; logins: number; last_at: string; last_platform: string | null; last_event: string | null };
type Ev = { id: string; event: string; platform: string | null; created_at: string };
const tone: Record<string, string> = { login: 'text-teal-400', signup: 'text-amber-300', logout: 'text-slate-400', forced_logout: 'text-rose-400', failed_login: 'text-rose-400' };
const when = (t: string) => new Date(t).toLocaleString('en-GB');

export const AdminLoginGrouped: React.FC = () => {
  const [rows, setRows] = useState<Sum[] | null>(null);
  const [profs, setProfs] = useState<Map<string, MiniProfile>>(new Map());
  const [open, setOpen] = useState('');
  const [evs, setEvs] = useState<Ev[] | null>(null);
  const [err, setErr] = useState('');
  useEffect(() => {
    void supabase.rpc('admin_login_summary').then(async ({ data, error }) => {
      if (error) { setErr(error.message); setRows([]); return; }
      const list = (data as Sum[]) || [];
      setRows(list);
      setProfs(await loadProfilesByEmail(list.map((r) => r.email)));
    });
  }, []);
  const toggle = (e: string) => {
    if (open === e) { setOpen(''); return; }
    setOpen(e); setEvs(null);
    void supabase.from('login_events').select('id,event,platform,created_at').ilike('email', e).order('created_at', { ascending: false }).limit(20)
      .then(({ data }) => setEvs((data as Ev[]) || []));
  };
  if (!rows) return <div className="flex items-center justify-center py-12 text-xs text-slate-500"><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading...</div>;
  return (
    <div className="space-y-1.5">
      <p className="px-1 text-[11px] text-slate-400">One line per Gmail · logins older than 30 days delete themselves every night.</p>
      {err && <p className="px-1 text-[12px] text-rose-300">{err}</p>}
      {!rows.length && !err && <p className="py-10 text-center text-xs text-slate-400">No login activity yet.</p>}
      {rows.map((r) => {
        const p = profs.get(r.email);
        return (
          <div key={r.email} className="rounded-xl border border-white/[0.08] bg-[#11151E]">
            <button type="button" onClick={() => toggle(r.email)} className="flex w-full items-center gap-2.5 px-3 py-2.5 text-left" data-testid="login-row">
              <UserAvatar src={p?.avatar_url} name={p?.full_name} email={r.email} size={34} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-white">{p?.full_name || r.email}</p>
                {p?.full_name && <p className="truncate text-[10.5px] text-slate-400">{r.email}</p>}
                <p className="text-[10px] text-slate-500">{r.logins} LOGINS · last {when(r.last_at)}{r.last_platform ? ` · ${r.last_platform}` : ''}</p>
              </div>
              <span className="text-[13px] text-slate-400">{open === r.email ? '▾' : '▸'}</span>
            </button>
            {open === r.email && (
              <div className="space-y-1 border-t border-white/[0.06] px-3 py-2">
                {!evs && <p className="text-[11px] text-slate-500">Loading…</p>}
                {evs?.map((e) => (
                  <div key={e.id} className="flex items-center justify-between text-[10.5px]">
                    <span className="text-slate-400">{when(e.created_at)}{e.platform ? ` · ${e.platform}` : ''}</span>
                    <span className={`font-bold uppercase ${tone[e.event] || 'text-slate-300'}`}>{e.event.replace('_', ' ')}</span>
                  </div>
                ))}
                {evs && r.logins > 20 && <p className="pt-1 text-[10px] text-slate-500">Showing the last 20 of {r.logins}.</p>}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
