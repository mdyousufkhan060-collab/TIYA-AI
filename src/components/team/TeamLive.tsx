import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Loader2, Send } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { AGENTS, AgentId, AgentTask, agentById, runAgentTask } from '../../lib/agents';

/**
 * LOCKED (owner, Nov 29 2026 9:15 PM): TEAM LIVE — the approved design (PC: 4 cards · 5-column board · ROSE SAYS ·
 * CONNECTIONS; phone: 4 cards · NEEDS YOU with YES / NO · ROSE SAYS). The team works on the server (rose-team); this
 * page only shows it live (agent_tasks + team_log, realtime) and lets him give a job. Its own file.
 * Dec 10 2026 (owner OK on the redesign mockup): the PC board's 5 narrow columns are replaced by ONE task list —
 * each job shows its steps (Queued → Working → NAIRA check → Done), the full text, View result and Copy, with
 * All / Running / Needs you / Done filters. The give-job bar sits on top. Agent cards: 2×2 on a small window,
 * 4 in a row on a big one. ROSE SAYS + CONNECTIONS on the right (below on a small window). LOCKED again.
 */
type Log = { id: number; from_who: string; to_who: string; text: string; created_at: string };

const COLOR: Record<string, string> = { ROSE: '#ff4d8d', MIRA: '#2dd4bf', ARIN: '#60a5fa', ZAYAN: '#fbbf24', NAIRA: '#a78bfa', YOU: '#ffffff' };
const AI: Record<string, string> = { mira: 'Groq', arin: 'Groq', zayan: 'Gemini (vision)', naira: 'Gemini' };
const ROLE: Record<string, string> = { mira: 'Writer · Replies · Stories', arin: 'Orders · Delivery · Ads', zayan: 'Video · Reels · Social', naira: 'Checker · Reports' };
const time = (iso: string) => new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
const isToday = (iso: string) => new Date(iso).toDateString() === new Date().toDateString();
const from = (s?: string | null) => (s === 'voice' ? 'FROM VOICE' : s === 'chat' ? 'FROM CHAT' : s === 'pc' ? 'FROM PC' : s === 'panel' ? 'FROM PANEL' : '');

const Badge: React.FC<{ s: AgentTask['status'] | 'idle' }> = ({ s }) => {
  const m: Record<string, [string, string]> = {
    idle: ['IDLE', 'bg-slate-500/20 text-slate-400'],
    queued: ['QUEUED', 'bg-sky-400/15 text-sky-300'],
    working: ['WORKING', 'bg-amber-400/15 text-amber-300'],
    checking: ['CHECKING', 'bg-violet-400/15 text-violet-300'],
    needs_you: ['NEEDS YOU', 'bg-rose-400/15 text-rose-300'],
    done: ['DONE', 'bg-emerald-400/15 text-emerald-300'],
    failed: ['FAILED', 'bg-rose-400/15 text-rose-300'],
  };
  const [t, c] = m[s] || m.idle;
  return <span className={`rounded-md px-2 py-0.5 text-[10.5px] font-extrabold ${c}`}>{t}</span>;
};

export const TeamLive: React.FC<{ userId: string; compact?: boolean }> = ({ userId, compact = false }) => {
  const [tasks, setTasks] = useState<AgentTask[]>([]);
  const [logs, setLogs] = useState<Log[]>([]);
  const [agent, setAgent] = useState<AgentId>('mira');
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'run' | 'you' | 'done'>('all');
  const [copied, setCopied] = useState<string | null>(null);

  const load = useCallback(async () => {
    const [{ data: t }, { data: l }] = await Promise.all([
      supabase.from('agent_tasks').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(80),
      supabase.from('team_log').select('*').eq('user_id', userId).order('id', { ascending: false }).limit(30),
    ]);
    setTasks((t as AgentTask[]) || []);
    setLogs((l as Log[]) || []);
  }, [userId]);

  useEffect(() => {
    void load();
    const ch = supabase
      .channel(`team_live_${userId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'agent_tasks', filter: `user_id=eq.${userId}` }, () => void load())
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'team_log', filter: `user_id=eq.${userId}` }, () => void load())
      .subscribe();
    const iv = window.setInterval(load, 15000);
    return () => {
      window.clearInterval(iv);
      void supabase.removeChannel(ch);
    };
  }, [load, userId]);

  const cards = useMemo(
    () =>
      AGENTS.filter((a) => a.id !== 'rose').map((a) => {
        const mine = tasks.filter((t) => t.agent === a.id);
        const cur = mine.find((t) => ['working', 'checking', 'queued'].includes(t.status));
        return { a, cur, today: mine.filter((t) => t.status === 'done' && isToday(t.updated_at || t.created_at)).length };
      }),
    [tasks],
  );
  const col = (st: AgentTask['status'][]) => tasks.filter((t) => st.includes(t.status));
  const doneToday = tasks.filter((t) => t.status === 'done' && isToday(t.updated_at || t.created_at));
  const needs = tasks.filter((t) => t.status === 'needs_you' || (t.status === 'failed' && isToday(t.updated_at || t.created_at)));

  const give = async () => {
    const v = text.trim();
    if (!v || busy) return;
    setBusy(true);
    setText('');
    await runAgentTask(userId, agent, v, compact ? 'chat' : 'pc');
    setBusy(false);
    void load();
  };
  const retry = async (t: AgentTask) => {
    await supabase.from('agent_tasks').update({ status: 'queued', progress: 0, tries: 0 }).eq('id', t.id);
    void supabase.functions.invoke('rose-team', { body: { task_id: t.id } });
    void load();
  };
  const answer = async (t: AgentTask, yes: boolean) => {
    await supabase.from('agent_tasks').update(yes ? { status: 'done', check_note: 'APPROVED BY OWNER' } : { status: 'failed', result: 'মালিক না বলেছেন।' }).eq('id', t.id);
    void load();
  };

  const panel = 'rounded-2xl border border-[#1b2a5c] bg-[#081233]';
  const card = (t: AgentTask) => {
    const a = agentById(t.agent);
    return (
      <button type="button" key={t.id} onClick={() => setOpen(open === t.id ? null : t.id)} className="mb-2 w-full rounded-[10px] border border-[#20316a] bg-[#0b1a47] p-2.5 text-left text-[12px] text-slate-100">
        <span className={open === t.id ? '' : 'line-clamp-2'}>{t.title}</span>
        <span className="mt-1 flex flex-wrap items-center gap-1.5 text-[10.5px] font-extrabold" style={{ color: a.color }}>
          {a.name}
          {t.check_score ? <span className="text-violet-300">· NAIRA {t.check_score}/10</span> : null}
          {from(t.source) && <span className="rounded bg-pink-500/15 px-1.5 py-px text-[9.5px] text-pink-300">{from(t.source)}</span>}
        </span>
        {open === t.id && t.result && <span className="mt-2 block whitespace-pre-wrap border-t border-[#20316a] pt-2 text-[11.5px] leading-relaxed text-slate-300">{t.result}</span>}
      </button>
    );
  };

  const agentCards = (
    <div className={`grid gap-3 ${compact ? 'grid-cols-2' : 'grid-cols-2 xl:grid-cols-4'}`}>
      {cards.map(({ a, cur, today }) => (
        <div key={a.id} className={`${panel} ${compact ? 'p-3' : 'p-4'}`}>
          <div className="flex items-center gap-2.5">
            <img src={a.photo} alt={a.name} className={`${compact ? 'h-9 w-9' : 'h-11 w-11'} rounded-full border-2`} style={{ borderColor: a.color }} />
            <div className="min-w-0 flex-1">
              <p className="text-[14px] font-black" style={{ color: a.color }}>{a.name}</p>
              {compact ? <Badge s={cur ? cur.status : 'idle'} /> : <p className="truncate text-[11px] text-slate-400">{ROLE[a.id]}</p>}
            </div>
            {!compact && <Badge s={cur ? cur.status : 'idle'} />}
          </div>
          <p className="mt-2.5 line-clamp-2 min-h-[34px] rounded-[10px] bg-[#0b1a47] px-2.5 py-2 text-[11.5px] text-slate-200">{cur ? cur.title : 'Waiting for a job'}</p>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#1b2a5c]">
            <i className="block h-full transition-all" style={{ width: `${cur ? Math.max(5, cur.progress || 5) : 0}%`, background: a.color }} />
          </div>
          {!compact && <p className="mt-1.5 text-[10.5px] text-slate-400">AI: {AI[a.id]} · today {today} done</p>}
        </div>
      ))}
    </div>
  );

  const roseSays = (
    <div className={`${panel} p-4`}>
      <p className="mb-2 text-[11px] font-extrabold tracking-[0.12em] text-slate-400">ROSE SAYS</p>
      {logs.length === 0 && <p className="text-[12px] text-slate-500">No team work yet. Give a job below.</p>}
      {logs.slice(0, compact ? 4 : 10).map((l) => (
        <p key={l.id} className="border-b border-[#16234e] py-1.5 text-[12px] leading-snug text-slate-200 last:border-0">
          <b style={{ color: COLOR[l.from_who] || '#ff4d8d' }}>{l.from_who}</b>
          <b className="text-slate-500"> → </b>
          <b style={{ color: l.to_who === 'YOU' ? '#ff4d8d' : COLOR[l.to_who] }}>{l.to_who === 'YOU' ? 'you' : l.to_who}</b> {l.text}
          <span className="block text-[10.5px] text-slate-500">{time(l.created_at)}</span>
        </p>
      ))}
    </div>
  );

  const needsBox = needs.length > 0 && (
    <div className={`${panel} border-rose-400/40 p-3`}>
      <p className="mb-2 text-[11px] font-extrabold tracking-[0.12em] text-rose-300">NEEDS YOU · {needs.length}</p>
      {needs.slice(0, 4).map((t) => (
        <div key={t.id} className="mb-2 rounded-[10px] bg-[#0b1a47] p-2.5 text-[12px] text-slate-100">
          <p className="line-clamp-2">{t.title}</p>
          <p className="mt-1 text-[10.5px] font-bold text-rose-300">{agentById(t.agent).name} · {t.status === 'failed' ? String(t.result || 'FAILED').slice(0, 90) : 'waiting for your YES'}</p>
          <div className="mt-2 flex gap-2">
            {t.status === 'failed' ? (
              <button type="button" onClick={() => void retry(t)} className="flex-1 rounded-lg bg-sky-500 py-2 text-[12px] font-black text-white">TRY AGAIN</button>
            ) : (
              <>
                <button type="button" onClick={() => void answer(t, true)} className="flex-1 rounded-lg bg-emerald-400 py-2 text-[12px] font-black text-emerald-950">YES</button>
                <button type="button" onClick={() => void answer(t, false)} className="flex-1 rounded-lg bg-[#1b2a5c] py-2 text-[12px] font-black text-white">NO</button>
              </>
            )}
          </div>
        </div>
      ))}
    </div>
  );

  const giveRow = (
    <div className={`${panel} flex items-center gap-2 p-2.5`}>
      <select value={agent} onChange={(e) => setAgent(e.target.value as AgentId)} className="h-10 rounded-lg border border-[#2c3d73] bg-[#0b1a47] px-2 text-[12px] font-bold text-white">
        {AGENTS.filter((a) => a.id !== 'rose').map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
      </select>
      <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && void give()} placeholder="Give a job to the team…" className="h-10 min-w-0 flex-1 rounded-lg border border-[#2c3d73] bg-[#0b1a47] px-3 text-[13px] text-white outline-none placeholder:text-slate-500" />
      <button type="button" onClick={() => void give()} disabled={busy} className="flex h-10 items-center gap-1.5 rounded-lg bg-gradient-to-r from-pink-500 to-orange-400 px-4 text-[12px] font-black text-white disabled:opacity-60">
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} GIVE
      </button>
    </div>
  );

  const STEPS: Array<[string, AgentTask['status'][]]> = [['Queued', ['queued']], ['Working', ['working']], ['NAIRA check', ['checking']], ['Done', ['done']]];
  const stepOf = (t: AgentTask) => (t.status === 'done' ? 3 : t.status === 'checking' ? 2 : t.status === 'working' ? 1 : 0);
  const running = tasks.filter((t) => ['queued', 'working', 'checking'].includes(t.status));
  const doneList = doneToday.length ? doneToday : col(['done']).slice(0, 12);
  const shown = filter === 'run' ? running : filter === 'you' ? needs : filter === 'done' ? doneList : tasks.slice(0, 20);
  const copy = (t: AgentTask) => {
    void navigator.clipboard?.writeText(t.result || t.title).then(() => { setCopied(t.id); window.setTimeout(() => setCopied(null), 1500); });
  };
  const taskRow = (t: AgentTask) => {
    const a = agentById(t.agent);
    const bad = t.status === 'failed' || t.status === 'needs_you';
    const at = stepOf(t);
    return (
      <div key={t.id} className="rounded-[12px] border border-[#20316a] bg-[#0b1a47] p-3 text-[12.5px] text-slate-100">
        <div className="flex items-center gap-2">
          <b className="text-[12px] font-black" style={{ color: a.color }}>{a.name}{t.task_no ? ` · #${a.name[0]}${t.task_no}` : ''}</b>
          {t.status === 'done' && <span className="rounded-full bg-emerald-400/15 px-2 py-0.5 text-[10.5px] font-extrabold text-emerald-300">DONE{t.check_score ? ` · NAIRA ${t.check_score}/10` : ''}</span>}
          {bad && <Badge s={t.status} />}
          {from(t.source) && <span className="rounded bg-pink-500/15 px-1.5 py-px text-[9.5px] font-bold text-pink-300">{from(t.source)}</span>}
          <span className="ml-auto shrink-0 text-[10.5px] text-slate-400">{time(t.updated_at || t.created_at)}</span>
        </div>
        <p className="mt-1.5 leading-snug">{t.title}</p>
        {!bad && t.status !== 'done' && (
          <div className="mt-2.5 flex items-center gap-1 text-[10.5px] font-bold">
            {STEPS.map(([label], k) => (
              <React.Fragment key={label}>
                {k > 0 && <span className={`h-[2px] min-w-[10px] flex-1 rounded ${k <= at ? 'bg-emerald-500' : 'bg-slate-700'}`} />}
                <span className={`shrink-0 rounded-full px-2 py-0.5 ${k < at ? 'bg-emerald-500/20 text-emerald-300' : k === at ? 'bg-violet-500/25 text-violet-200' : 'border border-slate-700 text-slate-500'}`}>
                  {k < at ? '✓ ' : k === at ? '● ' : ''}{label}
                </span>
              </React.Fragment>
            ))}
          </div>
        )}
        {bad && <p className="mt-1 line-clamp-2 text-[11px] font-bold text-rose-300">{t.status === 'failed' ? String(t.result || 'FAILED') : 'waiting for your YES'}</p>}
        <div className="mt-2 flex flex-wrap gap-1.5">
          {t.result && t.status !== 'failed' && (
            <button type="button" onClick={() => setOpen(open === t.id ? null : t.id)} className="rounded-lg border border-[#2c3d73] px-3 py-1 text-[11px] font-bold text-slate-200 hover:border-sky-400/60">{open === t.id ? 'Hide result' : 'View result'}</button>
          )}
          {t.result && t.status !== 'failed' && (
            <button type="button" onClick={() => copy(t)} className="rounded-lg border border-[#2c3d73] px-3 py-1 text-[11px] font-bold text-slate-200 hover:border-sky-400/60">{copied === t.id ? 'Copied' : 'Copy'}</button>
          )}
          {t.status === 'failed' && <button type="button" onClick={() => void retry(t)} className="rounded-lg bg-sky-500 px-3 py-1 text-[11px] font-black text-white">TRY AGAIN</button>}
          {t.status === 'needs_you' && (
            <>
              <button type="button" onClick={() => void answer(t, true)} className="rounded-lg bg-emerald-400 px-4 py-1 text-[11px] font-black text-emerald-950">YES</button>
              <button type="button" onClick={() => void answer(t, false)} className="rounded-lg bg-[#1b2a5c] px-4 py-1 text-[11px] font-black text-white">NO</button>
            </>
          )}
        </div>
        {open === t.id && t.result && <p className="mt-2 whitespace-pre-wrap border-t border-[#20316a] pt-2 text-[12px] leading-relaxed text-slate-300">{t.result}</p>}
      </div>
    );
  };
  const chips: Array<['all' | 'run' | 'you' | 'done', string, number]> = [['all', 'All', tasks.length], ['run', 'Running', running.length], ['you', 'Needs you', needs.length], ['done', 'Done', doneList.length]];
  const taskList = (
    <div className={`${panel} p-3`}>
      <div className="mb-2.5 flex flex-wrap gap-1.5">
        {chips.map(([k, label, n]) => (
          <button key={k} type="button" onClick={() => setFilter(k)} className={`rounded-full px-3 py-1 text-[11.5px] font-bold ${filter === k ? 'bg-sky-500 text-white' : 'border border-[#2c3d73] text-slate-300 hover:border-sky-400/60'}`}>
            {label} {n}
          </button>
        ))}
      </div>
      <div className="space-y-2">
        {shown.length === 0 ? <p className="py-6 text-center text-[12px] text-slate-500">Nothing here. Give a job above.</p> : shown.map(taskRow)}
      </div>
    </div>
  );
  // Dec 18 2026 fix: the compact view (MY ROSE SHOP › TEAM) used taskList before it was made → blank app. Same view, moved below.
  if (compact)
    return (
      <div className="space-y-3 text-white">
        <p className="flex items-center justify-between text-[13px] font-extrabold tracking-[0.1em] text-sky-400">TEAM LIVE <span className="rounded-full border border-emerald-400/40 bg-emerald-400/10 px-2.5 py-1 text-[10.5px] text-emerald-300">● ROSE SERVER</span></p>
        {agentCards}
        {needsBox}
        {giveRow}
        {taskList}
        {roseSays}
      </div>
    );


  return (
    <div className="flex h-full min-h-0 flex-col gap-3 overflow-y-auto p-1 text-white [scrollbar-width:none]">
      <p className="flex items-center justify-between text-[15px] font-extrabold tracking-[0.1em] text-sky-400">TEAM LIVE <span className="rounded-full border border-emerald-400/40 bg-emerald-400/10 px-3 py-1 text-[11px] text-emerald-300">● ROSE SERVER · phone free</span></p>
      {giveRow}
      {agentCards}
      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_320px]">
        {taskList}
        <div className="space-y-3">
          {roseSays}
          <div className={`${panel} p-4`}>
            <p className="mb-2 text-[11px] font-extrabold tracking-[0.12em] text-slate-400">CONNECTIONS</p>
            {(
              [
                ['Facebook Pages', 'META APP READY', 'bg-sky-400/15 text-sky-300'],
                ['YouTube', 'NOT YET', 'bg-slate-500/20 text-slate-400'],
                ['Google Analytics', 'NOT YET', 'bg-slate-500/20 text-slate-400'],
                ['Facebook / Google Ads', 'NEEDS LICENSE', 'bg-rose-400/15 text-rose-300'],
              ] as const
            ).map(([n, s, c]) => (
              <p key={n} className="flex items-center justify-between border-b border-[#16234e] py-1.5 text-[12.5px] last:border-0">
                {n} <span className={`rounded-md px-2 py-0.5 text-[10.5px] font-extrabold ${c}`}>{s}</span>
              </p>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
