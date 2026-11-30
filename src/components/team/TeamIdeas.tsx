import React, { useCallback, useEffect, useState } from 'react';
import { Copy, Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';

/**
 * LOCKED (owner, Nov 30 2026 — approved mockup "TeamIdeas-pc"): TEAM IDEAS. 2–3 times a day the team (ARIN, MIRA, ZAYAN,
 * ROSE for the admin) looks at his own data and NAIRA checks it; this page shows the report and the ideas with
 * YES / LATER / NO. YES on a "do" idea becomes a TEAM LIVE job (team_idea_decide); a caption idea shows its caption;
 * an APP UPDATE idea copies a request for Claude. Settings: on/off, times, voice, Gmail, Google search.
 * Server: edge function team-ideas (cron every 5 minutes). Its own file.
 */
type Settings = { enabled: boolean; times: string[]; voice: boolean; gmail: boolean; google: boolean };
type Run = { id: string; slot: string | null; summary: string | null; chips: string[]; status: string; created_at: string };
type Idea = { id: string; run_id: string; agent: string; tag: string; title: string; body: string | null; why: string | null; kind: 'do' | 'caption' | 'app_update' | 'info'; extra: string | null; status: 'new' | 'yes' | 'later' | 'no' | 'done'; created_at: string; decided_at: string | null };

const box = 'rounded-xl border border-white/[0.08] bg-[#11151E] p-3';
const head = 'text-[11px] font-bold tracking-[0.14em] text-slate-400';
const TAG: Record<string, string> = { SALES: '#fbbf24', CUSTOMERS: '#34d399', CONTENT: '#f472b6', WEBSITE: '#38bdf8', STOCK: '#fb923c', 'APP UPDATE': '#7dd3fc' };
const DEF: Settings = { enabled: true, times: ['09:00', '14:00', '20:00'], voice: true, gmail: true, google: true };
const pic = (a: string) => `/agents/${['mira', 'arin', 'zayan', 'naira', 'rose'].includes(a) ? a : 'rose'}.png`;
const hm = (iso: string) => new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Dhaka' });

const Switch: React.FC<{ on: boolean; onClick: () => void; disabled?: boolean }> = ({ on, onClick, disabled }) => (
  <button type="button" disabled={disabled} onClick={onClick} className={`relative h-[22px] w-[40px] shrink-0 rounded-full transition ${on ? 'bg-emerald-600' : 'bg-slate-600'} disabled:opacity-50`}>
    <span className={`absolute top-[3px] h-4 w-4 rounded-full bg-white transition-all ${on ? 'right-[3px]' : 'left-[3px]'}`} />
  </button>
);

export const TeamIdeas: React.FC<{ userId: string }> = ({ userId }) => {
  const [s, setS] = useState<Settings | null>(null);
  const [runs, setRuns] = useState<Run[]>([]);
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState<string | null>(null);

  const load = useCallback(async () => {
    const [{ data: st }, { data: r }, { data: i }] = await Promise.all([
      supabase.from('team_idea_settings').select('*').eq('user_id', userId).maybeSingle(),
      supabase.from('team_idea_runs').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(6),
      supabase.from('team_ideas').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(40),
    ]);
    if (!st) {
      // first visit: TEAM IDEAS on with the 3 default times
      await supabase.from('team_idea_settings').insert({ user_id: userId });
      setS(DEF);
    } else setS({ ...DEF, ...(st as Settings) });
    setRuns((r as Run[]) || []);
    setIdeas((i as Idea[]) || []);
  }, [userId]);

  useEffect(() => {
    void load();
    const ch = supabase
      .channel(`team_ideas_${userId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'team_ideas', filter: `user_id=eq.${userId}` }, () => void load())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'team_idea_runs', filter: `user_id=eq.${userId}` }, () => void load())
      .subscribe();
    return () => void supabase.removeChannel(ch);
  }, [userId, load]);

  const save = async (p: Partial<Settings>) => {
    if (!s) return;
    const next = { ...s, ...p };
    setS(next);
    await supabase.from('team_idea_settings').update({ ...p, updated_at: new Date().toISOString() }).eq('user_id', userId);
  };
  const setTime = (i: number, v: string) => {
    if (!s) return;
    const t = [...s.times];
    if (v) t[i] = v; else t.splice(i, 1);
    void save({ times: [...new Set(t.filter((x) => /^\d{2}:\d{2}$/.test(x)))].sort() });
  };
  const runNow = async () => {
    setBusy(true);
    setMsg('টিম কাজ শুরু করেছে… ১–২ মিনিট লাগবে।');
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
    void load();
  };
  const copy = async (t: string) => {
    try {
      await navigator.clipboard.writeText(t);
      setMsg('কপি হয়েছে। Claude-কে পেস্ট করে দিন।');
    } catch {
      setMsg(t);
    }
  };

  if (!s) return <div className="flex justify-center p-6"><Loader2 className="h-5 w-5 animate-spin text-teal-400" /></div>;
  const last = runs[0];
  const lastIdeas = last ? ideas.filter((x) => x.run_id === last.id) : [];
  const open_ = ideas.filter((x) => x.status === 'new' || x.status === 'later');
  const done = ideas.filter((x) => x.status === 'yes' || x.status === 'done').slice(0, 6);
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Dhaka' });
  const ranToday = (t: string) => runs.some((r) => r.slot === `${today} ${t}` && r.status === 'done');
  const nowHm = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Dhaka' });
  const nextT = s.times.find((t) => t > nowHm);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <p className="bg-gradient-to-r from-violet-400 to-pink-400 bg-clip-text text-[22px] font-black tracking-[0.2em] text-transparent">TEAM IDEAS</p>
        <span className="flex-1" />
        {s.times.map((t) => (
          <span key={t} className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-bold ${ranToday(t) ? 'border-emerald-500/40 text-emerald-300' : t === nextT && s.enabled ? 'border-amber-500/50 bg-amber-500/10 text-amber-300' : 'border-white/10 text-slate-400'}`}>
            {t}{ranToday(t) ? ' ✓' : t === nextT && s.enabled ? ' · NEXT' : ''}
          </span>
        ))}
        <button type="button" disabled={busy} onClick={() => void runNow()} className="flex h-8 items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 text-[11px] font-bold text-slate-100 disabled:opacity-60">
          {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />} RUN NOW
        </button>
      </div>
      {msg && <p className="px-1 text-[12px] text-teal-200">{msg}</p>}

      <div className="grid gap-3 2xl:grid-cols-[1.75fr_1fr]">
        <div className="space-y-3">
          <div className={box}>
            <div className="mb-2 flex items-center gap-2">
              <p className={head + ' flex-1'}>NAIRA · {last ? `${last.slot === 'now' ? 'RUN NOW' : 'REPORT'} ${hm(last.created_at)}` : 'NO REPORT YET'}</p>
              {last?.status === 'done' && <span className="text-[10.5px] font-bold tracking-wider text-emerald-400">CHECKED ✓</span>}
              {last?.status === 'working' && <span className="text-[10.5px] font-bold tracking-wider text-amber-300">WORKING…</span>}
            </div>
            <div className="flex items-start gap-3">
              <img src={pic('naira')} alt="" className="h-11 w-11 shrink-0 rounded-full border-2 border-violet-400 object-cover" />
              <p className="text-[13px] leading-relaxed text-slate-100">
                {last?.summary || `প্রতিদিন ${s.times.join(', ')}-এ টিম আপনার অর্ডার, ভিজিটর, কাস্টমারের প্রশ্ন আর Google দেখে পরামর্শ দেবে। এখনই দেখতে RUN NOW চাপুন।`}
              </p>
            </div>
            {last?.chips?.length ? (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {last.chips.map((c) => <span key={c} className="rounded-md border border-white/10 bg-white/5 px-2 py-1 text-[10.5px] font-bold text-slate-200">{c}</span>)}
              </div>
            ) : null}
          </div>

          <div className={box}>
            <p className={head + ' mb-2'}>IDEAS · {open_.length} OPEN{lastIdeas.length ? ` · ${lastIdeas.length} NEW` : ''}</p>
            {open_.length === 0 && <p className="text-[12px] text-slate-400">এখন কোনো খোলা পরামর্শ নেই।</p>}
            {open_.map((x) => {
              const col = TAG[x.tag] || '#a5b4fc';
              const yesLabel = x.kind === 'caption' ? 'SHOW CAPTION' : x.kind === 'app_update' ? 'COPY FOR CLAUDE' : 'YES, DO IT';
              return (
                <div key={x.id} className="mb-2 flex flex-col gap-3 rounded-xl border border-white/10 bg-black/20 p-3 sm:flex-row">
                  <img src={pic(x.agent)} alt="" className="h-10 w-10 shrink-0 rounded-full object-cover" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap gap-1.5">
                      <span className="rounded px-2 py-0.5 text-[10px] font-extrabold tracking-wider" style={{ color: col, background: `${col}22` }}>{x.tag}</span>
                      <span className="rounded bg-indigo-500/15 px-2 py-0.5 text-[10px] font-extrabold tracking-wider text-indigo-300">{x.agent === 'rose' ? 'ADMIN ONLY' : x.agent.toUpperCase()}</span>
                      {x.status === 'later' && <span className="rounded bg-white/10 px-2 py-0.5 text-[10px] font-extrabold text-slate-300">LATER</span>}
                    </div>
                    <p className="mt-1.5 text-[14px] font-bold text-white">{x.title}</p>
                    {x.body && <p className="mt-0.5 text-[12.5px] leading-relaxed text-slate-300">{x.body}</p>}
                    {x.why && <p className="mt-1 text-[11.5px] text-slate-500">কেন: {x.why}</p>}
                    {open === x.id && x.extra && (
                      <div className="mt-2 rounded-lg border border-white/10 bg-black/30 p-2.5">
                        <p className="whitespace-pre-wrap text-[12.5px] text-slate-100">{x.extra}</p>
                        <button type="button" onClick={() => void copy(x.extra || '')} className="mt-2 flex items-center gap-1 text-[11px] font-bold text-teal-300"><Copy className="h-3.5 w-3.5" /> COPY</button>
                      </div>
                    )}
                  </div>
                  <div className="flex shrink-0 gap-1.5 sm:w-[124px] sm:flex-col">
                    <button
                      type="button"
                      onClick={() => {
                        if (x.kind === 'caption') setOpen(open === x.id ? null : x.id);
                        else if (x.kind === 'app_update') { void copy(x.extra || x.title); void decide(x.id, 'yes'); }
                        else void decide(x.id, 'yes');
                      }}
                      className="h-9 flex-1 rounded-lg bg-emerald-600 px-2 text-[11px] font-bold text-white"
                    >
                      {yesLabel}
                    </button>
                    {x.status !== 'later' && <button type="button" onClick={() => void decide(x.id, 'later')} className="h-9 flex-1 rounded-lg bg-indigo-900/60 text-[11px] font-bold text-indigo-200">LATER</button>}
                    <button type="button" onClick={() => void decide(x.id, 'no')} className="h-9 flex-1 rounded-lg bg-rose-950/70 text-[11px] font-bold text-rose-300">NO</button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-3">
          <div className={box}>
            <p className={head + ' mb-2'}>HOW IT WORKS</p>
            <div className="grid grid-cols-2 gap-2">
              {([['arin', 'ARIN', 'orders · sales · stock'], ['mira', 'MIRA', 'customer questions'], ['zayan', 'ZAYAN', 'Google trends · content'], ['naira', 'NAIRA', 'checks all · report']] as const).map(([a, n, d]) => (
                <div key={a} className="flex items-center gap-2 rounded-lg border border-white/10 bg-black/20 p-2">
                  <img src={pic(a)} alt="" className="h-8 w-8 rounded-full object-cover" />
                  <div className="min-w-0"><p className="text-[11.5px] font-bold text-white">{n}</p><p className="truncate text-[10.5px] text-slate-400">{d}</p></div>
                </div>
              ))}
            </div>
            <p className="mt-2 text-[11px] text-slate-400">YES দিলে কাজটা TEAM LIVE-এ যায়, টিম পুরোটা তৈরি করে দেয়। আপনার YES ছাড়া কিছুই বদলায় না, টাকা খরচ হয় না।</p>
          </div>
          <div className={box}>
            <p className={head + ' mb-1'}>SETTINGS</p>
            {([['enabled', 'TEAM IDEAS ON'], ['voice', '🔊 ROSE SAYS IT (app open)'], ['gmail', '✉️ SEND TO GMAIL'], ['google', '🔎 SEARCH GOOGLE TOO']] as Array<[keyof Settings, string]>).map(([k, l]) => (
              <div key={k} className="flex items-center gap-2 border-b border-white/10 py-2.5 last:border-0">
                <p className="flex-1 text-[12.5px] text-slate-100">{l}</p>
                <Switch on={Boolean(s[k])} onClick={() => void save({ [k]: !s[k] } as Partial<Settings>)} />
              </div>
            ))}
            <div className="flex flex-wrap items-center gap-1.5 py-2.5">
              <p className="flex-1 text-[12.5px] text-slate-100">TIMES</p>
              {s.times.map((t, i) => (
                <input key={t + i} type="time" value={t} onChange={(e) => setTime(i, e.target.value)} className="w-[86px] rounded-md border border-white/10 bg-black/30 px-1.5 py-1 text-[11.5px] font-bold text-white" />
              ))}
              {s.times.length < 3 && <button type="button" onClick={() => setTime(s.times.length, '12:00')} className="rounded-md border border-white/10 px-2 py-1 text-[11px] font-bold text-teal-300">+ ADD</button>}
            </div>
            <div className="flex items-center gap-2 py-1">
              <p className="flex-1 text-[12.5px] text-slate-100">🟢 WHATSAPP <span className="text-[10.5px] text-slate-500">SOON</span></p>
              <Switch on={false} onClick={() => undefined} disabled />
            </div>
            <p className="mt-1 text-[10.5px] text-slate-500">সময় বাংলাদেশ সময়ে। একটা সময় মুছতে ঘরটা খালি করুন। সর্বোচ্চ ৩ বার।</p>
          </div>
          <div className={box}>
            <p className={head + ' mb-2'}>DONE BY YES</p>
            {done.length === 0 && <p className="text-[12px] text-slate-400">এখনো কিছু নেই।</p>}
            {done.map((x) => (
              <div key={x.id} className="mb-1.5 rounded-lg border border-white/10 bg-black/20 p-2 opacity-80">
                <p className="text-[12px] text-slate-100">✓ {x.title}</p>
                <p className="text-[10.5px] text-slate-500">{x.decided_at ? hm(x.decided_at) : ''} · {x.agent.toUpperCase()}{x.kind === 'do' ? ' · TEAM LIVE' : ''}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

/** Admin → 29 TEAM IDEAS: the admin's own TEAM IDEAS (with APP UPDATE ideas about ROSE itself). */
export const AdminTeamIdeas: React.FC = () => {
  const [uid, setUid] = useState<string | null>(null);
  useEffect(() => {
    void supabase.auth.getUser().then(({ data }) => setUid(data.user?.id || null));
  }, []);
  if (!uid) return <div className="flex justify-center p-6"><Loader2 className="h-5 w-5 animate-spin text-teal-400" /></div>;
  return <TeamIdeas userId={uid} />;
};
