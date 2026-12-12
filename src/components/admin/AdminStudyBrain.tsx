/**
 * 🔒 Dec 12 2026 (owner: "রোজের ব্রেইনে সেভ করে রাখে … ADMIN থেকে সব দেখতে, ঠিক করতে, মুছতে"). ADMIN ONLY. Own file. LOCKED.
 * ROSE's STUDY BRAIN (study_brain): every learned question — level · subject · chapter, the answer, the steps,
 * NEW / CHECKED / REMOVED, how many students said বুঝেছি / ভুল. CHECK makes it checked at once, REMOVE takes it out.
 * Text only: no photo and no student name is ever stored.
 */
import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

type Row = { id: string; level: string | null; subject: string | null; chapter: string | null; topic: string | null; question: string; answer: string | null;
  steps: Array<{ title: string; say: string; math?: string }>; concept: string | null; practical: string | null; status: string; helped: number; wrong: number; seen: number; created_at: string };

export const AdminStudyBrain: React.FC = () => {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [q, setQ] = useState('');
  const [tab, setTab] = useState<'all' | 'new' | 'verified' | 'removed'>('all');
  const [open, setOpen] = useState<string | null>(null);
  const load = async () => {
    let s = supabase.from('study_brain').select('*').order('updated_at', { ascending: false }).limit(200);
    if (tab !== 'all') s = s.eq('status', tab);
    if (q.trim()) s = s.or(`question.ilike.%${q.trim().replace(/[%,()]/g, '')}%,subject.ilike.%${q.trim().replace(/[%,()]/g, '')}%`);
    const { data } = await s;
    setRows((data as Row[]) || []);
  };
  useEffect(() => { void load(); }, [tab]); // eslint-disable-line react-hooks/exhaustive-deps
  const set = async (id: string, status: string) => { await supabase.from('study_brain').update({ status, updated_at: new Date().toISOString() }).eq('id', id); void load(); };
  const del = async (id: string) => { if (!window.confirm('এটা পুরোপুরি মুছে দেব?')) return; await supabase.from('study_brain').delete().eq('id', id); void load(); };
  const badge = (s: string) => (s === 'verified' ? 'bg-emerald-600' : s === 'removed' ? 'bg-rose-600' : 'bg-amber-500');
  return (
    <div className="space-y-3 text-slate-100" data-testid="admin-study-brain">
      <p className="text-[13px] text-slate-400">ছাত্ররা SCAN & LEARN-এ যা বুঝেছে, রোজ শুধু প্রশ্ন আর সমাধান শিখে রাখে (ছবি বা নাম না)। ৩ জন “বুঝেছি” = CHECKED; ৩ জন “ভুল” = REMOVED।</p>
      <div className="flex flex-wrap gap-2">
        {(['all', 'new', 'verified', 'removed'] as const).map((t) => <button key={t} type="button" onClick={() => setTab(t)} className={`rounded-lg px-3 py-1.5 text-[12px] font-extrabold ${tab === t ? 'bg-teal-600 text-white' : 'bg-slate-800 text-slate-300'}`}>{t === 'all' ? 'ALL' : t === 'new' ? 'NEW' : t === 'verified' ? 'CHECKED' : 'REMOVED'}</button>)}
        <input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') void load(); }} placeholder="Search question / subject" className="min-w-[180px] flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-[13px]" />
      </div>
      {rows === null ? <p className="text-slate-500">…</p> : !rows.length ? <p className="text-slate-500">এখনো কিছু শেখা হয়নি।</p> : rows.map((r) => (
        <div key={r.id} className="rounded-xl border border-slate-700 bg-[#121826] p-3">
          <button type="button" onClick={() => setOpen(open === r.id ? null : r.id)} className="block w-full text-left">
            <div className="flex items-center gap-2 text-[11px]">
              <span className={`rounded px-1.5 py-0.5 font-black text-white ${badge(r.status)}`}>{r.status === 'verified' ? 'CHECKED' : r.status.toUpperCase()}</span>
              <span className="truncate text-slate-400">{[r.level, r.subject, r.chapter || r.topic].filter(Boolean).join(' · ')}</span>
              <span className="ml-auto shrink-0 text-slate-400">👍 {r.helped} · 👎 {r.wrong} · 👀 {r.seen}</span>
            </div>
            <p className="mt-1 text-[13.5px] font-bold">{r.question}</p>
            {r.answer && <p className="text-[12.5px] text-emerald-300">✅ {r.answer}</p>}
          </button>
          {open === r.id && (
            <div className="mt-2 space-y-1 border-t border-slate-700 pt-2 text-[12.5px] text-slate-300">
              {r.steps.map((s, i) => <p key={i}><b>{i + 1}. {s.title}</b> — {s.say}{s.math ? <code className="ml-1 text-emerald-300">{s.math}</code> : null}</p>)}
              {r.concept && <p><b>মনে রাখো:</b> {r.concept}</p>}
              {r.practical && <p><b>প্র্যাকটিক্যাল:</b> {r.practical}</p>}
              <div className="flex gap-2 pt-1">
                {r.status !== 'verified' && <button type="button" onClick={() => void set(r.id, 'verified')} className="rounded-lg bg-emerald-600 px-3 py-1.5 text-[12px] font-extrabold text-white">CHECK ✓</button>}
                {r.status !== 'removed' && <button type="button" onClick={() => void set(r.id, 'removed')} className="rounded-lg bg-slate-700 px-3 py-1.5 text-[12px] font-extrabold text-white">REMOVE</button>}
                <button type="button" onClick={() => void del(r.id)} className="rounded-lg bg-rose-700 px-3 py-1.5 text-[12px] font-extrabold text-white">DELETE</button>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};
export default AdminStudyBrain;
