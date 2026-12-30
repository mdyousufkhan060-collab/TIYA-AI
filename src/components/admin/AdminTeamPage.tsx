/**
 * 🔒 Dec 19 2026 21:55 (owner OK on mockup team_51_mockup.png): Admin › 05 Team & app › 5.1 Team.
 * (Dec 30 2026: bars on top, see below.) One page, nothing to open: 4 number tiles on top (Jobs today · Ideas waiting · Study brain new · Imtiaz list left),
 * then A Activity · B Ideas · C Study brain · D Imtiaz list as square cards with thin rows, buttons and switches on the right.
 * Same data and the same actions as the old parts (AdminTeamActivityPage, TeamIdeas, AdminStudyBrain, TeamChecklist),
 * which stay untouched for their own old pages. Light/dark through `dark:`. Own file.
 */
import { AdminConnectors } from './AdminConnectors'; // 🔒 Dec 30 2026 (owner OK)
import { MiraCheck } from './MiraCheck'; // 🔒 Dec 29 2026 (owner OK)
import { MiraNumbers } from './MiraNumbers'; // Dec 29 2026 (owner 22:14)
import { NeedsYou } from '../team/NeedsYou'; // 🔒 Dec 30 2026 (owner OK 21:20)
import { TeamScores } from '../team/TeamScores';
import { AdminBars } from './AdminBars';
import React, { useCallback, useEffect, useState } from 'react';
import { Copy, ExternalLink, Loader2, Plus } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { agentById } from '../../lib/agents';
import { loadProfilesById, type MiniProfile } from './UserAvatar';

/* ---------- shared look ---------- */
const card = 'border border-[#E3E3E8] bg-white dark:border-[#2A2A2F] dark:bg-[#1C1C1F]';
const rowCls = 'flex items-center gap-3 border-t border-[#E3E3E8] px-3.5 py-2.5 first:border-t-0 dark:border-[#2A2A2F]';
const ttl = 'text-[13.5px] font-semibold text-slate-900 dark:text-slate-100';
const sub = 'text-[12px] text-slate-500 dark:text-slate-400';
const btn = 'h-8 shrink-0 px-2.5 text-[11px] font-bold tracking-wide disabled:opacity-50';
const bGreen = `${btn} bg-emerald-600 text-white`;
const bAmber = `${btn} border border-amber-500 text-amber-600 dark:text-amber-400`;
const bPlain = `${btn} border border-[#D4D4DA] text-slate-800 dark:border-[#3A3A40] dark:text-slate-100`;
const bRed = `${btn} border border-rose-500 text-rose-600 dark:text-rose-400`;
const tag = (c: string) => `shrink-0 border px-1.5 py-0.5 text-[10px] font-bold tracking-wider ${c}`;
const T_GREEN = 'border-emerald-600 text-emerald-600 dark:text-emerald-400';
const T_AMBER = 'border-amber-500 text-amber-600 dark:text-amber-400';
const T_RED = 'border-rose-500 text-rose-600 dark:text-rose-400';
const T_BLUE = 'border-blue-500 text-blue-600 dark:text-blue-400';
const T_GRAY = 'border-slate-400 text-slate-500 dark:text-slate-400';

const Spin = () => <div className="flex justify-center py-6"><Loader2 className="h-5 w-5 animate-spin text-slate-400" /></div>;
const Empty: React.FC<{ t: string }> = ({ t }) => <p className={`${sub} px-3.5 py-4`}>{t}</p>;

const Switch: React.FC<{ on: boolean; onClick: () => void; disabled?: boolean }> = ({ on, onClick, disabled }) => (
  <button type="button" disabled={disabled} onClick={onClick} aria-pressed={on} className={`relative h-[22px] w-[40px] shrink-0 transition ${on ? 'bg-emerald-600' : 'bg-slate-300 dark:bg-slate-600'} disabled:opacity-50`}>
    <span className={`absolute top-[3px] h-4 w-4 bg-white transition-all ${on ? 'right-[3px]' : 'left-[3px]'}`} />
  </button>
);


const dhakaDay = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Dhaka' });
const hm = (iso: string) => new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Dhaka' });
const dm = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'Asia/Dhaka' });

/* ---------- A · Activity ---------- */
type Task = { id: string; agent: string; title: string; status: string; result: string | null; created_at: string; user_id: string };
const TASK_TAG: Record<string, [string, string]> = { done: ['DONE', T_GREEN], failed: ['FAILED', T_RED], working: ['WORKING', T_AMBER], checking: ['CHECKING', T_AMBER], needs_you: ['WAITING YES', T_AMBER], queued: ['QUEUED', T_GRAY] };

const Activity: React.FC = () => {
  const [rows, setRows] = useState<Task[] | null>(null);
  const [profs, setProfs] = useState<Map<string, MiniProfile>>(new Map());
  const [all, setAll] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  useEffect(() => {
    void (async () => {
      const { data } = await supabase.from('agent_tasks').select('id,agent,title,status,result,created_at,user_id').order('created_at', { ascending: false }).limit(150);
      const list = (data as Task[]) || [];
      setRows(list);
      setProfs(await loadProfilesById(list.map((t) => t.user_id)));
    })();
  }, []);
  if (!rows) return <Spin />;
  if (!rows.length) return <Empty t="No team tasks yet." />;
  const shown = all ? rows : rows.slice(0, 8);
  return (
    <>
      {shown.map((t) => {
        const a = agentById(t.agent);
        const p = profs.get(t.user_id);
        const [label, tc] = TASK_TAG[t.status] || [t.status.toUpperCase(), T_GRAY];
        return (
          <div key={t.id} className="border-t border-[#E3E3E8] first:border-t-0 dark:border-[#2A2A2F]">
            <button type="button" onClick={() => setOpen(open === t.id ? null : t.id)} className="flex w-full items-center gap-3 px-3.5 py-2.5 text-left">
              <div className="min-w-0 flex-1">
                <p className={`${ttl} truncate`}><span style={{ color: a.color }}>{a.name}</span> · {t.title}</p>
                <p className={`${sub} truncate`}>{p?.full_name || p?.email || 'user'} · {dm(t.created_at)} {hm(t.created_at)}</p>
              </div>
              <span className={tag(tc)}>{label}</span>
            </button>
            {open === t.id && t.result && <p className="whitespace-pre-wrap px-3.5 pb-3 text-[12px] text-slate-600 dark:text-slate-300">{t.result}</p>}
          </div>
        );
      })}
      {rows.length > 8 && (
        <button type="button" onClick={() => setAll(!all)} className={`${rowCls} w-full justify-center text-[12px] font-bold text-slate-600 dark:text-slate-300`}>
          {all ? 'SHOW LESS' : `SHOW ALL ${rows.length}`}
        </button>
      )}
    </>
  );
};

/* ---------- B · Ideas (admin's own TEAM IDEAS) ---------- */
type ISet = { enabled: boolean; times: string[]; voice: boolean; gmail: boolean; google: boolean };
type Run = { id: string; summary: string | null; status: string; created_at: string };
type Idea = { id: string; agent: string; tag: string; title: string; body: string | null; why: string | null; kind: 'do' | 'caption' | 'app_update' | 'info'; extra: string | null; status: string; decided_at: string | null };
const DEF: ISet = { enabled: true, times: ['09:00', '14:00', '20:00'], voice: true, gmail: true, google: true };

const Ideas: React.FC<{ uid: string; onChange: () => void }> = ({ uid, onChange }) => {
  const [s, setS] = useState<ISet | null>(null);
  const [run, setRun] = useState<Run | null>(null);
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState<string | null>(null);

  const load = useCallback(async () => {
    const [{ data: st }, { data: r }, { data: i }] = await Promise.all([
      supabase.from('team_idea_settings').select('*').eq('user_id', uid).maybeSingle(),
      supabase.from('team_idea_runs').select('id,summary,status,created_at').eq('user_id', uid).order('created_at', { ascending: false }).limit(1),
      supabase.from('team_ideas').select('*').eq('user_id', uid).order('created_at', { ascending: false }).limit(40),
    ]);
    if (!st) { await supabase.from('team_idea_settings').insert({ user_id: uid }); setS(DEF); } else setS({ ...DEF, ...(st as ISet) });
    setRun(((r as Run[]) || [])[0] || null);
    setIdeas((i as Idea[]) || []);
  }, [uid]);
  useEffect(() => {
    void load();
    const ch = supabase.channel(`admin_team_ideas_${uid}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'team_ideas', filter: `user_id=eq.${uid}` }, () => void load())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'team_idea_runs', filter: `user_id=eq.${uid}` }, () => void load())
      .subscribe();
    return () => void supabase.removeChannel(ch);
  }, [uid, load]);

  const save = async (p: Partial<ISet>) => {
    if (!s) return;
    setS({ ...s, ...p });
    await supabase.from('team_idea_settings').update({ ...p, updated_at: new Date().toISOString() }).eq('user_id', uid);
  };
  const setTime = (i: number, v: string) => {
    if (!s) return;
    const t = [...s.times];
    if (v) t[i] = v; else t.splice(i, 1);
    void save({ times: [...new Set(t.filter((x) => /^\d{2}:\d{2}$/.test(x)))].sort() });
  };
  const runNow = async () => {
    setBusy(true); setMsg('টিম কাজ শুরু করেছে… ১–২ মিনিট লাগবে।');
    const { data, error } = await supabase.functions.invoke('team-ideas', { body: { action: 'run' } });
    const d = data as { ok?: boolean; reason?: string; ideas?: number } | null;
    setBusy(false);
    if (error || !d) return setMsg('এখন চালানো গেল না, একটু পরে আবার চেষ্টা করুন।');
    if (d.ok) setMsg(`নাইরা রিপোর্ট দিয়েছে · ${d.ideas || 0}টা পরামর্শ।`);
    else setMsg(d.reason === 'wait' ? 'শেষ রিপোর্ট ১০ মিনিটের কম আগে এসেছে, একটু পরে আবার দিন।' : d.reason === 'no_premium' ? 'TEAM IDEAS চালাতে ROSE Premium লাগে।' : d.reason === 'no_business' ? 'আগে Business Profile পূরণ করুন অথবা ওয়েবসাইট খুলুন।' : 'এখন চালানো গেল না।');
    void load();
  };
  const decide = async (id: string, st: 'yes' | 'later' | 'no') => {
    const { error } = await supabase.rpc('team_idea_decide', { p_id: id, p_status: st });
    if (error) setMsg(error.message);
    void load(); onChange();
  };
  const copy = async (t: string) => {
    try { await navigator.clipboard.writeText(t); setMsg('কপি হয়েছে। Claude-কে পেস্ট করে দিন।'); } catch { setMsg(t); }
  };

  if (!s) return <Spin />;
  const waiting = ideas.filter((x) => x.status === 'new' || x.status === 'later');
  const done = ideas.filter((x) => x.status === 'yes' || x.status === 'done').slice(0, 4);
  return (
    <>
      <div className={rowCls}>
        <div className="min-w-0 flex-1">
          <p className={ttl}>NAIRA · {run ? `report ${dm(run.created_at)} ${hm(run.created_at)}` : 'no report yet'}</p>
          <p className={`${sub} line-clamp-2`}>{run?.summary || `Every day at ${s.times.join(' · ')} the team checks your data and gives ideas.`}</p>
        </div>
        <button type="button" disabled={busy} onClick={() => void runNow()} className={bPlain}>{busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'RUN NOW'}</button>
      </div>
      {msg && <p className="border-t border-[#E3E3E8] px-3.5 py-2 text-[12px] text-teal-700 dark:border-[#2A2A2F] dark:text-teal-300">{msg}</p>}
      {waiting.length === 0 && <div className="border-t border-[#E3E3E8] dark:border-[#2A2A2F]"><Empty t="এখন কোনো খোলা পরামর্শ নেই।" /></div>}
      {waiting.map((x) => {
        const yesLabel = x.kind === 'caption' ? 'CAPTION' : x.kind === 'app_update' ? 'COPY' : 'YES';
        return (
          <div key={x.id} className="border-t border-[#E3E3E8] dark:border-[#2A2A2F]">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 px-3.5 py-2.5">
              <div className="min-w-[180px] flex-1">
                <p className={ttl}>{x.title}{x.status === 'later' && <span className={`ml-2 ${tag(T_GRAY)}`}>LATER</span>}</p>
                <p className={sub}>{x.agent === 'rose' ? 'ADMIN' : x.agent.toUpperCase()} · {x.tag}{x.body ? ` · ${x.body}` : ''}</p>
                {x.why && <p className="text-[11.5px] text-slate-400">কেন: {x.why}</p>}
              </div>
              <div className="flex gap-1.5">
                <button type="button" className={bGreen} onClick={() => {
                  if (x.kind === 'caption') setOpen(open === x.id ? null : x.id);
                  else if (x.kind === 'app_update') { void copy(x.extra || x.title); void decide(x.id, 'yes'); }
                  else void decide(x.id, 'yes');
                }}>{yesLabel}</button>
                {x.status !== 'later' && <button type="button" className={bAmber} onClick={() => void decide(x.id, 'later')}>LATER</button>}
                <button type="button" className={bPlain} onClick={() => void decide(x.id, 'no')}>NO</button>
              </div>
            </div>
            {open === x.id && x.extra && (
              <div className="mx-3.5 mb-3 border border-[#E3E3E8] p-2.5 dark:border-[#2A2A2F]">
                <p className="whitespace-pre-wrap text-[12.5px] text-slate-800 dark:text-slate-100">{x.extra}</p>
                <button type="button" onClick={() => void copy(x.extra || '')} className="mt-2 flex items-center gap-1 text-[11px] font-bold text-teal-700 dark:text-teal-300"><Copy className="h-3.5 w-3.5" /> COPY</button>
              </div>
            )}
          </div>
        );
      })}
      {done.map((x) => (
        <div key={x.id} className={rowCls}>
          <div className="min-w-0 flex-1"><p className={`${ttl} truncate opacity-80`}>✓ {x.title}</p><p className={sub}>{x.agent.toUpperCase()}{x.decided_at ? ` · ${hm(x.decided_at)}` : ''}{x.kind === 'do' ? ' · TEAM LIVE' : ''}</p></div>
          <span className={tag(T_GREEN)}>DONE</span>
        </div>
      ))}
      {([['enabled', 'Team ideas on / off', `times ${s.times.join(' · ')}`], ['voice', 'ROSE says it', 'when the app is open'], ['gmail', 'Send to Gmail', 'a copy of each report'], ['google', 'Search Google too', 'trends for ideas']] as Array<[keyof ISet, string, string]>).map(([k, l, d]) => (
        <div key={k} className={rowCls}>
          <div className="min-w-0 flex-1"><p className={ttl}>{l}</p><p className={sub}>{d}</p></div>
          <Switch on={Boolean(s[k])} onClick={() => void save({ [k]: !s[k] } as Partial<ISet>)} />
        </div>
      ))}
      <div className={`${rowCls} flex-wrap`}>
        <div className="min-w-[120px] flex-1"><p className={ttl}>Times</p><p className={sub}>Bangladesh time · max 3 · empty a box to remove</p></div>
        {s.times.map((t, i) => (
          <input key={t + i} type="time" value={t} onChange={(e) => setTime(i, e.target.value)} className="h-8 w-[108px] border border-[#D4D4DA] bg-transparent px-1.5 text-[12px] font-semibold text-slate-900 dark:border-[#3A3A40] dark:text-slate-100" />
        ))}
        {s.times.length < 3 && <button type="button" onClick={() => setTime(s.times.length, '12:00')} className={bPlain}>+ ADD</button>}
      </div>
    </>
  );
};

/* ---------- C · Study brain ---------- */
type SB = { id: string; level: string | null; subject: string | null; chapter: string | null; topic: string | null; question: string; answer: string | null;
  steps: Array<{ title: string; say: string; math?: string }>; concept: string | null; practical: string | null; status: string; helped: number; wrong: number };

const StudyBrain: React.FC<{ onChange: () => void }> = ({ onChange }) => {
  const [rows, setRows] = useState<SB[] | null>(null);
  const [q, setQ] = useState('');
  const [tab, setTab] = useState<'all' | 'new' | 'verified' | 'removed'>('all');
  const [open, setOpen] = useState<string | null>(null);
  const load = useCallback(async () => {
    let s = supabase.from('study_brain').select('*').order('updated_at', { ascending: false }).limit(200);
    if (tab !== 'all') s = s.eq('status', tab);
    const k = q.trim().replace(/[%,()]/g, '');
    if (k) s = s.or(`question.ilike.%${k}%,subject.ilike.%${k}%`);
    const { data } = await s;
    setRows((data as SB[]) || []);
  }, [tab, q]);
  useEffect(() => { void load(); }, [tab]); // eslint-disable-line react-hooks/exhaustive-deps
  const set = async (id: string, status: string) => { await supabase.from('study_brain').update({ status, updated_at: new Date().toISOString() }).eq('id', id); void load(); onChange(); };
  const del = async (id: string) => { if (!window.confirm('এটা পুরোপুরি মুছে দেব?')) return; await supabase.from('study_brain').delete().eq('id', id); void load(); onChange(); };
  return (
    <>
      <div className={`${rowCls} flex-wrap`}>
        {(['all', 'new', 'verified', 'removed'] as const).map((t) => (
          <button key={t} type="button" onClick={() => setTab(t)} className={`${btn} ${tab === t ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900' : 'border border-[#D4D4DA] text-slate-600 dark:border-[#3A3A40] dark:text-slate-300'}`}>
            {t === 'all' ? 'ALL' : t === 'verified' ? 'CHECKED' : t.toUpperCase()}
          </button>
        ))}
        <input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') void load(); }} placeholder="Search question / subject" className="h-8 min-w-[160px] flex-1 border border-[#D4D4DA] bg-transparent px-2.5 text-[12.5px] text-slate-900 dark:border-[#3A3A40] dark:text-slate-100" />
      </div>
      {rows === null ? <Spin /> : !rows.length ? <div className="border-t border-[#E3E3E8] dark:border-[#2A2A2F]"><Empty t="এখনো কিছু শেখা হয়নি।" /></div> : rows.map((r) => {
        const st = r.status === 'verified' ? ['CHECKED', T_GREEN] : r.status === 'removed' ? ['REMOVED', T_RED] : ['NEW', T_BLUE];
        return (
          <div key={r.id} className="border-t border-[#E3E3E8] dark:border-[#2A2A2F]">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 px-3.5 py-2.5">
              <button type="button" onClick={() => setOpen(open === r.id ? null : r.id)} className="min-w-[180px] flex-1 text-left">
                <p className={ttl}>{r.question}</p>
                <p className={sub}>{[r.level, r.subject, r.chapter || r.topic].filter(Boolean).join(' · ')} · {r.helped} বুঝেছি · {r.wrong} ভুল</p>
              </button>
              <div className="flex items-center gap-1.5">
                <span className={tag(st[1])}>{st[0]}</span>
                {r.status !== 'verified' && <button type="button" className={bGreen} onClick={() => void set(r.id, 'verified')}>CHECK</button>}
                {r.status !== 'removed' && <button type="button" className={bPlain} onClick={() => void set(r.id, 'removed')}>REMOVE</button>}
              </div>
            </div>
            {open === r.id && (
              <div className="space-y-1 px-3.5 pb-3 text-[12.5px] text-slate-600 dark:text-slate-300">
                {r.answer && <p className="text-emerald-700 dark:text-emerald-400">✅ {r.answer}</p>}
                {(r.steps || []).map((s, i) => <p key={i}><b>{i + 1}. {s.title}</b> — {s.say}{s.math ? <code className="ml-1 text-emerald-700 dark:text-emerald-400">{s.math}</code> : null}</p>)}
                {r.concept && <p><b>মনে রাখো:</b> {r.concept}</p>}
                {r.practical && <p><b>প্র্যাকটিক্যাল:</b> {r.practical}</p>}
                <button type="button" className={`${bRed} mt-1`} onClick={() => void del(r.id)}>DELETE</button>
              </div>
            )}
          </div>
        );
      })}
    </>
  );
};

/* ---------- D · Imtiaz list ---------- */
type Item = { id: string; section: string; title: string; details: string | null; link: string | null; done: boolean; done_at: string | null; sort: number; assignee_emails: string[]; created_at: string };
const LIST = 'IMTIAZ LIST';

const ImtiazList: React.FC<{ onChange: () => void }> = ({ onChange }) => {
  const [items, setItems] = useState<Item[] | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [msg, setMsg] = useState('');
  const [form, setForm] = useState({ section: '1 · INSTALL ON THE PC', title: '', details: '', link: '', emails: 'mdimtiazkhan.official@gmail.com, mdimtiazkhan560@gmail.com' });
  const load = useCallback(async () => {
    const { data } = await supabase.from('team_checklist').select('*').eq('list_name', LIST).order('sort').order('created_at');
    setItems((data as Item[]) || []);
  }, []);
  useEffect(() => { void load(); }, [load]);
  const toggle = async (it: Item) => {
    setItems((l) => (l || []).map((x) => (x.id === it.id ? { ...x, done: !x.done } : x)));
    await supabase.from('team_checklist').update({ done: !it.done }).eq('id', it.id);
    onChange();
  };
  const remove = async (it: Item) => {
    if (!window.confirm(`Delete "${it.title}"?`)) return;
    await supabase.from('team_checklist').delete().eq('id', it.id);
    void load(); onChange();
  };
  const add = async () => {
    if (!form.title.trim()) return setMsg('Write a title.');
    const emails = form.emails.split(/[,\s]+/).map((e) => e.trim().toLowerCase()).filter((e) => e.includes('@'));
    const { error } = await supabase.from('team_checklist').insert({ list_name: LIST, section: form.section.trim() || 'GENERAL', title: form.title.trim(), details: form.details.trim() || null, link: form.link.trim() || null, assignee_emails: emails, sort: ((items || [])[(items || []).length - 1]?.sort || 0) + 1 });
    if (error) return setMsg(error.message);
    setForm({ ...form, title: '', details: '', link: '' }); setAdding(false); setMsg('');
    void load(); onChange();
  };
  if (!items) return <Spin />;
  const inp = 'mt-1 h-9 w-full border border-[#D4D4DA] bg-transparent px-2.5 text-[12.5px] text-slate-900 dark:border-[#3A3A40] dark:text-slate-100';
  const doneN = items.filter((i) => i.done).length;
  return (
    <>
      <div className={rowCls}>
        <div className="min-w-0 flex-1"><p className={ttl}>Done {doneN} / {items.length}</p><div className="mt-1.5 h-1 bg-slate-200 dark:bg-slate-700"><div className="h-full bg-emerald-600" style={{ width: `${items.length ? (doneN / items.length) * 100 : 0}%` }} /></div></div>
      </div>
      {items.map((it) => (
        <div key={it.id} className="border-t border-[#E3E3E8] dark:border-[#2A2A2F]">
          <div className="flex items-center gap-3 px-3.5 py-2.5">
            <button type="button" onClick={() => setOpen(open === it.id ? null : it.id)} className="min-w-0 flex-1 text-left">
              <p className={`${ttl} truncate ${it.done ? 'text-slate-400 line-through dark:text-slate-500' : ''}`}>{it.done ? '☑' : '☐'} {it.title}</p>
              <p className={`${sub} truncate`}>{it.done && it.done_at ? `done ${dm(it.done_at)}` : `added ${dm(it.created_at)}`} · {it.section}</p>
            </button>
            <button type="button" onClick={() => void toggle(it)} className={it.done ? `${btn} border border-emerald-600 text-emerald-600 dark:text-emerald-400` : bGreen}>DONE</button>
          </div>
          {open === it.id && (
            <div className="space-y-2 px-3.5 pb-3">
              {it.details && <p className="whitespace-pre-wrap text-[12.5px] text-slate-600 dark:text-slate-300">{it.details}</p>}
              {it.link && <a href={it.link} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 break-all text-[12px] font-semibold text-blue-600 dark:text-blue-400"><ExternalLink className="h-3.5 w-3.5 shrink-0" /> {it.link}</a>}
              <div className="flex items-center gap-2"><span className={`${sub} min-w-0 flex-1 truncate`}>{it.assignee_emails.join(', ')}</span><button type="button" className={bRed} onClick={() => void remove(it)}>DELETE</button></div>
            </div>
          )}
        </div>
      ))}
      {adding ? (
        <div className="space-y-2 border-t border-[#E3E3E8] px-3.5 py-3 dark:border-[#2A2A2F]">
          {([['section', 'SECTION'], ['title', 'TASK'], ['details', 'DETAILS'], ['link', 'LINK'], ['emails', 'FOR (GMAIL)']] as Array<[keyof typeof form, string]>).map(([k, l]) => (
            <label key={k} className="block text-[10.5px] font-bold tracking-wider text-slate-500">{l}<input className={inp} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} /></label>
          ))}
          {msg && <p className="text-[12px] text-amber-600">{msg}</p>}
          <div className="flex gap-1.5"><button type="button" className={`${bGreen} flex-1`} onClick={() => void add()}>SAVE TASK</button><button type="button" className={bPlain} onClick={() => setAdding(false)}>CANCEL</button></div>
        </div>
      ) : (
        <button type="button" onClick={() => { setAdding(true); setMsg(''); }} className={`${rowCls} w-full justify-center text-[12px] font-bold text-slate-700 dark:text-slate-200`}><Plus className="h-4 w-4" /> ADD TASK</button>
      )}
    </>
  );
};

/* ---------- the page ---------- */
export const AdminTeamPage: React.FC = () => {
  const [uid, setUid] = useState<string | null>(null);
  const [n, setN] = useState<[number, number, number, number] | null>(null);
  const count = useCallback(async (u: string | null) => {
    const start = new Date(`${dhakaDay()}T00:00:00+06:00`).toISOString();
    const c = (r: { count: number | null }) => r.count || 0;
    const [a, b, s, d] = await Promise.all([
      supabase.from('agent_tasks').select('id', { count: 'exact', head: true }).gte('created_at', start),
      u ? supabase.from('team_ideas').select('id', { count: 'exact', head: true }).eq('user_id', u).in('status', ['new', 'later']) : Promise.resolve({ count: 0 }),
      supabase.from('study_brain').select('id', { count: 'exact', head: true }).eq('status', 'new'),
      supabase.from('team_checklist').select('id', { count: 'exact', head: true }).eq('list_name', LIST).eq('done', false),
    ]);
    setN([c(a), c(b as { count: number | null }), c(s), c(d)]);
  }, []);
  useEffect(() => {
    void supabase.auth.getUser().then(({ data }) => { const u = data.user?.id || null; setUid(u); void count(u); });
  }, [count]);
  const [nums, setNums] = useState<number | null>(null); // numbers still to write to
  useEffect(() => { void supabase.rpc('mira_numbers', { p_days: 30 }).then(({ data }) => { if (Array.isArray(data)) setNums((data as Array<{ done: string | null }>).filter((x) => !x.done).length); }); }, []);
  const [wait, setWait] = useState<number | null>(null); // people who wait for him
  const countWait = useCallback(() => { void supabase.rpc('needs_you').then(({ data }) => { if (Array.isArray(data)) setWait(data.length); }); }, []);
  useEffect(() => { countWait(); }, [countWait]);
  const recount = () => void count(uid);
  const box = (el: React.ReactNode) => <div className={card}>{el}</div>;
  // 🔒 Dec 30 2026 10:32 (owner): bars in one row on top, only the chosen part under them (was A · B · C … one under another)
  return (
    <div data-testid="admin-team-page">
      <AdminBars id="team" bars={[
        { t: 'Activity', n: n?.[0], s: 'what the team did · number = jobs today', el: box(<Activity />) },
        { t: 'Needs you', n: wait, hot: true, s: 'people who want a call, MIRA’s questions, ARIN’s ads · number = waiting', el: <NeedsYou onChange={countWait} /> },
        { t: 'Scores', s: 'who worked how well in the last 7 days', el: <TeamScores /> },
        { t: 'WhatsApp', logo: 'whatsapp', n: nums, hot: true, s: 'people who gave their number in our Messenger · you send, nothing goes by itself', el: box(<MiraNumbers />) },
        { t: 'MIRA check', s: 'what went wrong in our Messenger, and what the customer did after', el: box(<MiraCheck />) },
        { t: 'Ideas', n: n?.[1], hot: true, s: 'from your own data · 2–3 times a day', el: box(uid ? <Ideas uid={uid} onChange={recount} /> : <Spin />) },
        { t: 'Study brain', n: n?.[2], s: 'what ROSE learned for students · number = new', el: box(<StudyBrain onChange={recount} />) },
        { t: 'Connectors', s: 'where ROSE looks for research · which apps are connected', el: box(<AdminConnectors />) },
        { t: 'Imtiaz list', n: n?.[3], s: 'laptop jobs for MD IMTIAZ KHAN · number = left', el: box(<ImtiazList onChange={recount} />) },
      ]} />
    </div>
  );
};
export default AdminTeamPage;
