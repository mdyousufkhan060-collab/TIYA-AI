// LOCKED (owner, Dec 1 2026): change only when MD YOUSUF KHAN asks.
import React, { useCallback, useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

/**
 * 29 AI HEALTH (admin only, owner OK Dec 1 2026). Own file. One page that shows:
 *  - DAILY SELF-TEST: knowledge pick, listening and memory (rose_selftest, filled by rose-selftest every night)
 *  - AI CALLS · 24 H: every try of the AI pool (ai_calls via admin_ai_calls_summary)
 *  - SYLLABUS CHECK: the latest Google-checked syllabus/exam changes (knowledge file "syllabus-updates")
 */
type Test = { area: string; passed: number; total: number; at: string; fails: Array<Record<string, unknown>> };
type Call = { provider: string; model: string; calls: number; ok_calls: number; avg_ms: number | null; last_err: string | null };

const AREA: Record<string, string> = { knowledge: 'Knowledge', listening: 'Listening', memory: 'Memory' };
const when = (s?: string) => (s ? new Date(s).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : '—');

export function useAiHealthBadge(): string {
  const [b, setB] = useState('');
  useEffect(() => {
    void supabase.from('rose_selftest').select('area,passed,total,at').order('at', { ascending: false }).limit(3).then(({ data }) => {
      const rows = (data as Test[]) || [];
      if (!rows.length) return setB('NOT RUN');
      setB(rows.every((r) => r.passed === r.total) ? 'ALL OK' : 'CHECK');
    });
  }, []);
  return b;
}

export const AdminAiHealth: React.FC = () => {
  const [tests, setTests] = useState<Test[]>([]);
  const [calls, setCalls] = useState<Call[]>([]);
  const [syl, setSyl] = useState<{ body: string; updated_at: string } | null>(null);
  const [open, setOpen] = useState('');
  const [busy, setBusy] = useState('');
  const load = useCallback(() => {
    void supabase.from('rose_selftest').select('area,passed,total,at,fails').order('at', { ascending: false }).limit(3).then(({ data }) => setTests((data as Test[]) || []));
    void supabase.rpc('admin_ai_calls_summary', { p_hours: 24 }).then(({ data }) => setCalls((data as Call[]) || []));
    void supabase.from('rose_brain_files').select('body,updated_at').eq('slug', 'syllabus-updates').maybeSingle().then(({ data }) => setSyl((data as { body: string; updated_at: string }) || null));
  }, []);
  useEffect(load, [load]);

  const runNow = async () => {
    setBusy('Running… about 1 minute');
    const { data } = await supabase.functions.invoke('rose-selftest', { body: { force: true } });
    setBusy(data?.skipped ? 'Ran a few minutes ago. Try again after 10 minutes.' : '');
    load();
  };

  const card = 'rounded-[4px] border border-white/[0.08] bg-[#11151E] p-3';
  const row = 'flex items-center justify-between border-t border-white/[0.06] py-1.5 text-[12px]';
  return (
    <div className="space-y-2.5">
      <div className={card}>
        <div className="flex items-center">
          <span className="text-[12px] font-extrabold tracking-wider text-white">DAILY SELF-TEST</span>
          <span className="ml-auto text-[10.5px] text-slate-400">{when(tests[0]?.at)}</span>
        </div>
        {tests.length === 0 && <p className="pt-2 text-[11.5px] text-slate-400">Not run yet.</p>}
        {['knowledge', 'listening', 'memory'].map((a) => {
          const t = tests.find((x) => x.area === a);
          if (!t) return null;
          const ok = t.passed === t.total;
          return (
            <div key={a}>
              <button type="button" onClick={() => setOpen(open === a ? '' : a)} className={`${row} w-full`}>
                <span className="text-slate-200">{AREA[a]}</span>
                <span className={`font-extrabold ${ok ? 'text-emerald-300' : 'text-rose-300'}`}>{a === 'memory' ? (ok ? 'OK' : 'NOT OK') : `${t.passed} / ${t.total}`}</span>
              </button>
              {open === a && t.fails?.length > 0 && (
                <div className="space-y-1 pb-2">
                  {t.fails.map((f, i) => (
                    <p key={i} className="text-[10.5px] text-rose-200">✗ {String(f.q || f.line || '')} → {String(f.got || '')}</p>
                  ))}
                </div>
              )}
            </div>
          );
        })}
        <div className="flex items-center gap-2 pt-2">
          <button type="button" onClick={() => void runNow()} className="h-8 rounded-[4px] bg-teal-500 px-3 text-[11px] font-extrabold text-slate-950">RUN NOW</button>
          <span className="text-[10.5px] text-slate-400">{busy || 'Tap a row to see what failed'}</span>
        </div>
      </div>

      <div className={card}>
        <span className="text-[12px] font-extrabold tracking-wider text-white">AI CALLS · 24 H</span>
        {calls.length === 0 && <p className="pt-2 text-[11.5px] text-slate-400">No backup AI was needed in the last 24 hours. The main server answered everything.</p>}
        {calls.map((c) => (
          <div key={c.provider + c.model} className={row}>
            <span className="min-w-0 truncate text-slate-200">{c.provider} · {c.model.replace(/^gemini-/, '')}</span>
            <span className="flex shrink-0 gap-3">
              <span className={`font-extrabold ${c.ok_calls === c.calls ? 'text-emerald-300' : c.ok_calls ? 'text-amber-300' : 'text-rose-300'}`}>{c.ok_calls}/{c.calls}</span>
              <span className="w-12 text-right text-slate-400">{c.avg_ms ? `${(c.avg_ms / 1000).toFixed(1)} s` : '–'}</span>
            </span>
          </div>
        ))}
        {calls.find((c) => c.last_err) && <p className="pt-1 text-[10.5px] text-rose-300">Last error: {calls.find((c) => c.last_err)?.last_err}</p>}
      </div>

      <div className={card}>
        <div className="flex items-center">
          <span className="text-[12px] font-extrabold tracking-wider text-white">SYLLABUS CHECK</span>
          <span className="ml-auto text-[10.5px] text-slate-400">{when(syl?.updated_at)} · every Saturday</span>
        </div>
        <button type="button" onClick={() => setOpen(open === 'syl' ? '' : 'syl')} className="pt-2 text-left text-[11px] text-slate-300">
          {open === 'syl' ? syl?.body : (syl?.body || 'Not checked yet.').replace(/^SYLLABUS AND EXAM UPDATES[^\n]*\n/, '').slice(0, 160) + '… OPEN'}
        </button>
      </div>
    </div>
  );
};
