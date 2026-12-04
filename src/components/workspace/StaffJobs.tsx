/**
 * LOCKED (owner MD YOUSUF KHAN, Dec 4 2026 10:02 AM — "পিসিতে 4 জন আছে, 4 জনের কাজ ভাগ করা আছে, রোজকে যখন বলবে তখন রোজ ওদেরকে কাজ দিবে"):
 * STAFF JOBS. Owner: each staff member's DUTIES (what they do) + GIVE JOB + the list of jobs and who finished.
 * Staff: MY JOBS with DOING / DONE. A new job also reaches the staff member as a ROSE notification.
 * ROSE gives jobs by voice / chat through src/lib/staffIntent.ts. Own file; StorePanel mounts it (STAFF bar for the
 * owner, top of the panel for staff). Same in demo admin, customer admin and ROSE admin.
 */
import React, { useCallback, useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

type Job = { id: string; to_email: string; text: string; status: 'new' | 'doing' | 'done'; created_at: string; done_at: string | null };
type Duty = { email: string; role: string; duties: string };
type Props = { storeId: string; owner: boolean; box: string; input: string; btn: string };

const when = (t: string) => new Date(t).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true });

export const StaffJobs: React.FC<Props> = ({ storeId, owner, box, input, btn }) => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [duty, setDuty] = useState<Duty[]>([]);
  const [to, setTo] = useState('');
  const [text, setText] = useState('');
  const [edit, setEdit] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState('');
  const [me, setMe] = useState('');

  const load = useCallback(async () => {
    const { data: u } = await supabase.auth.getUser();
    const mail = (u?.user?.email || '').toLowerCase();
    setMe(mail);
    const [{ data: j }, { data: d }] = await Promise.all([
      owner
        ? supabase.from('staff_jobs').select('*').eq('store_id', storeId).order('created_at', { ascending: false }).limit(60)
        : supabase.from('staff_jobs').select('*').eq('store_id', storeId).ilike('to_email', mail).neq('status', 'done').order('created_at', { ascending: false }).limit(30),
      supabase.rpc('store_staff_duties', { p_store: storeId }),
    ]);
    setJobs((j as Job[]) || []);
    setDuty((d as Duty[]) || []);
    const first = (d as Duty[] | null)?.[0]?.email;
    if (owner && first) setTo((cur) => cur || first);
  }, [storeId, owner]);
  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    const on = () => void load();
    window.addEventListener('rose-staff-jobs-changed', on);
    return () => window.removeEventListener('rose-staff-jobs-changed', on);
  }, [load]);

  const give = async () => {
    if (!to || !text.trim()) return;
    const { error } = await supabase.from('staff_jobs').insert({ store_id: storeId, to_email: to.toLowerCase(), text: text.trim().slice(0, 600) });
    setMsg(error ? error.message : `Job given to ${to}. They see it in MY JOBS and get a ROSE notification.`);
    if (!error) { setText(''); void load(); }
  };
  const mark = async (j: Job, status: Job['status']) => {
    const { error } = await supabase.from('staff_jobs').update({ status, done_at: status === 'done' ? new Date().toISOString() : null }).eq('id', j.id);
    if (error) setMsg(error.message); else void load();
  };
  const saveDuty = async (email: string) => {
    const { error } = await supabase.rpc('set_staff_duties', { p_store: storeId, p_email: email, p_duties: edit[email] ?? '' });
    setMsg(error ? error.message : 'Duties saved. ROSE uses them to give the right job to the right person.');
    if (!error) void load();
  };

  if (!owner) {
    const mine = jobs.filter((j) => j.to_email.toLowerCase() === me);
    const myDuty = duty.find((d) => d.email.toLowerCase() === me)?.duties;
    if (!mine.length && !myDuty) return null;
    return (
      <div data-testid="my-jobs" className={box + ' mb-2 space-y-1.5'}>
        <p className="text-[11px] font-bold tracking-wider text-teal-300">MY JOBS · {mine.length}</p>
        {myDuty && <p className="text-[11px] text-slate-400">MY WORK: {myDuty}</p>}
        {mine.map((j) => (
          <div key={j.id} className="flex items-start gap-2 border border-white/10 p-2 text-[12px]">
            <p className="flex-1 text-white">{j.text}<span className="block text-[10.5px] text-slate-500">{when(j.created_at)}</span></p>
            {j.status === 'new' && <button type="button" onClick={() => void mark(j, 'doing')} className="border border-white/15 px-2 py-1 text-[11px] font-bold text-slate-200">DOING</button>}
            <button type="button" onClick={() => void mark(j, 'done')} className="bg-emerald-600 px-2 py-1 text-[11px] font-bold text-white">DONE</button>
          </div>
        ))}
        {msg && <p className="text-[11.5px] text-teal-200">{msg}</p>}
      </div>
    );
  }

  return (
    <div data-testid="staff-jobs" className="space-y-2">
      <div className={box + ' space-y-2'}>
        <p className="text-[11px] font-bold tracking-wider text-teal-300">DUTIES · WHO DOES WHAT</p>
        {!duty.length && <p className="text-[12px] text-slate-400">Add staff first, then write each one's work here.</p>}
        {duty.map((d) => (
          <div key={d.email} className="space-y-1">
            <p className="text-[11px] text-slate-300"><b className="text-white">{d.email}</b> · {d.role.toUpperCase()}</p>
            <div className="flex gap-1.5">
              <input className={input + ' min-w-0 flex-1'} value={edit[d.email] ?? d.duties} placeholder="e.g. packing and courier booking" onChange={(e) => setEdit({ ...edit, [d.email]: e.target.value })} />
              <button type="button" onClick={() => void saveDuty(d.email)} className={btn}>SAVE</button>
            </div>
          </div>
        ))}
      </div>
      {duty.length > 0 && (
        <div className={box + ' space-y-2'}>
          <p className="text-[11px] font-bold tracking-wider text-teal-300">GIVE JOB</p>
          <select className={input} value={to} onChange={(e) => setTo(e.target.value)}>
            {duty.map((d) => <option key={d.email} value={d.email}>{d.email}{d.duties ? ` · ${d.duties.slice(0, 40)}` : ''}</option>)}
          </select>
          <textarea className={input} rows={2} value={text} onChange={(e) => setText(e.target.value)} placeholder="আজকের ৫টা অর্ডার প্যাক করে Steadfast-এ বুক করো" />
          <button type="button" disabled={!text.trim()} onClick={() => void give()} className={btn + ' w-full'}>GIVE JOB</button>
          <p className="text-[10.5px] text-slate-400">Or tell ROSE: "রাকিবকে বলো আজকের অর্ডার প্যাক করতে"</p>
        </div>
      )}
      {jobs.length > 0 && (
        <div className={box + ' space-y-1.5'}>
          <p className="text-[11px] font-bold tracking-wider text-teal-300">JOBS · {jobs.filter((j) => j.status !== 'done').length} OPEN</p>
          {jobs.map((j) => (
            <div key={j.id} className="border border-white/10 p-2 text-[11.5px]">
              <p className="text-white">{j.text}</p>
              <p className="text-[10.5px] text-slate-400">{j.to_email} · {when(j.created_at)} · <b className={j.status === 'done' ? 'text-emerald-300' : j.status === 'doing' ? 'text-amber-300' : 'text-slate-300'}>{j.status.toUpperCase()}</b>{j.done_at ? ` · ${when(j.done_at)}` : ''}</p>
            </div>
          ))}
        </div>
      )}
      {msg && <p className="px-1 text-[11.5px] text-teal-200">{msg}</p>}
    </div>
  );
};
