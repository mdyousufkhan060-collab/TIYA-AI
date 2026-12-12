/**
 * 🔒 Dec 12 2026 (owner OK, personal-student-mockup ②): REMINDERS — his reminders (TASKS & REMINDERS, user_tasks).
 * Add by typing or by telling ROSE ("কাল সকাল ৭টায় মনে করিয়ে দিও"). ROSE 44+ rings them on the phone even when ROSE is closed. Own file.
 */
import React, { useEffect, useState } from 'react';
import { SettingsShell } from '../settings/SettingsShell';
import { supabase } from '../../lib/supabase';
import { phoneCanRing, syncAlarms } from '../../lib/phoneAlarms';
import { btn, card, dayName, hm, input, Label, Note } from './ui';
import { ExactAlarmNote } from './ExactAlarmNote';

type T = { id: string; title: string; remind_at: string | null; done: boolean };

export const RemindersPage: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [list, setList] = useState<T[] | null>(null);
  const [title, setTitle] = useState('');
  const [when, setWhen] = useState(() => { const d = new Date(Date.now() + 3600000); return new Date(d.getTime() + 6 * 3600000).toISOString().slice(0, 16); });
  const [msg, setMsg] = useState('');
  const load = async () => {
    const { data } = await supabase.from('user_tasks').select('id,title,remind_at,done').eq('done', false).not('remind_at', 'is', null)
      .gte('remind_at', new Date(Date.now() - 864e5).toISOString()).order('remind_at').limit(50);
    setList((data as T[]) || []);
  };
  useEffect(() => { void load(); }, []);
  const add = async () => {
    const t = title.trim();
    if (!t) return;
    const { data: u } = await supabase.auth.getUser();
    const iso = new Date(`${when}:00+06:00`).toISOString();
    const { error } = await supabase.from('user_tasks').insert({ user_id: u?.user?.id, title: t, due_at: iso, remind_at: iso });
    if (error) { setMsg('রাখা গেল না, আবার চেষ্টা করুন।'); return; }
    setTitle(''); setMsg(`✓ রাখলাম — ${dayName(iso)} ${hm(iso)}-এ মনে করিয়ে দেব।`); void load(); void syncAlarms();
  };
  const done = async (id: string) => { await supabase.from('user_tasks').update({ done: true }).eq('id', id); void load(); void syncAlarms(); };
  return (
    <SettingsShell title="REMINDERS" onBack={onBack}>
      <div className="space-y-2 pb-6">
        <Note>মুখে বললেও হবে: “রোজ, কাল সকাল ৭টায় ওষুধ খাওয়ার কথা মনে করিয়ে দিও”।{phoneCanRing() ? ' ফোনে ROSE বন্ধ থাকলেও অ্যালার্ম বাজবে।' : ''}</Note>
        <ExactAlarmNote />
        <div className={card}>
          <Label>NEW REMINDER</Label>
          <input className={`${input} mt-2`} placeholder="কী মনে করাব? যেমন: ওষুধ খাওয়া" value={title} onChange={(e) => setTitle(e.target.value)} />
          <div className="mt-2 flex gap-2">
            <input type="datetime-local" className={input} value={when} onChange={(e) => setWhen(e.target.value)} />
            <button type="button" onClick={() => void add()} disabled={!title.trim()} className={`${btn} shrink-0 bg-teal-600 text-white`}>ADD</button>
          </div>
          {msg && <p className="mt-2 text-[12.5px] text-teal-700">{msg}</p>}
        </div>
        <div className={card}>
          <Label>COMING</Label>
          {list === null ? <p className="mt-2 text-[12.5px] text-slate-400">…</p> : !list.length ? <p className="mt-2 text-[12.5px] text-slate-500">কোনো রিমাইন্ডার নেই।</p> : (
            <div className="mt-1 divide-y divide-slate-100">
              {list.map((t) => (
                <div key={t.id} className="flex items-center gap-2 py-2">
                  <span className="text-[18px]">⏰</span>
                  <span className="min-w-0 flex-1"><b className="block truncate text-[13.5px] text-slate-900">{t.title}</b><span className="text-[11.5px] text-slate-500">{t.remind_at ? `${dayName(t.remind_at)} · ${hm(t.remind_at)}` : ''}</span></span>
                  <button type="button" onClick={() => void done(t.id)} className={`${btn} bg-slate-100 text-slate-700`}>✓ DONE</button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </SettingsShell>
  );
};
export default RemindersPage;
