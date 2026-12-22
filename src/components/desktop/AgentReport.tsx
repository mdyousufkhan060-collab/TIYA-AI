import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

/**
 * 🔒 Dec 22 2026 17:31 (owner OK on ROSE-PC-agent-report-demo.png): tap an agent's card (TEAM ON SCREEN or TODAY'S WORK)
 * → this panel takes the stage and shows ONLY that agent's day: counts, every job of today with time, who gave it,
 * status and the full text (tap to open), who talked to whom, and today's ideas. ROSE: her own hand-outs.
 * RAFI (owner only, RLS): today's RAFI report. ✕ CLOSE (and Esc) returns to the ball. Read-only; own rows only (RLS).
 */
type Task = { id: string; agent: string; title: string; status: string; result: string | null; source: string | null; check_score: number | null; progress: number | null; task_no: number | null; created_at: string; updated_at: string | null };
type Log = { id: number; from_who: string; to_who: string; text: string; created_at: string };
type Idea = { id: string; title: string; body: string | null; status: string; created_at: string };
export type ReportAgent = { id: string; name: string; color: string; photo: string; title: string; line: string };

const bn = (s: string) => s.replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[+d]);
const hm = (iso: string) => bn(new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Dhaka' }));
const SRC: Record<string, string> = { voice: 'আপনি ভয়েসে দিয়েছেন', chat: 'আপনি চ্যাটে দিয়েছেন', pc: 'আপনি TEAM LIVE-এ দিয়েছেন', idea: 'আইডিয়া থেকে', rose: 'ROSE দিয়েছে' };
const ST: Record<string, [string, string, string]> = {
  done: ['DONE', '#dcfce7', '#15803d'], working: ['RUNNING', '#fef3c7', '#b45309'], queued: ['WAITING', '#e0f2fe', '#0369a1'],
  checking: ['NAIRA CHECKING', '#ede9fe', '#6d28d9'], needs_you: ['YOUR YES', '#fee2e2', '#b91c1c'], failed: ['FAILED', '#fee2e2', '#b91c1c'],
};

export const AgentReport: React.FC<{ userId: string; agent: ReportAgent; light: boolean; onClose: () => void }> = ({ userId, agent, light, onClose }) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [logs, setLogs] = useState<Log[]>([]);
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [rafi, setRafi] = useState<{ summary: string | null; created_at: string } | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const C = agent.color, isRose = agent.id === 'rose', isRafi = agent.id === 'iris';
  const ink = light ? '#1b1340' : '#f5f0ff', mute = light ? '#6b6585' : '#b9b0d6';
  const card: React.CSSProperties = { border: `1px solid ${light ? '#e7e3ef' : '#3a2f5c'}`, borderRadius: 12, background: light ? '#fff' : '#120a24' };

  useEffect(() => {
    let stop = false;
    const load = async () => {
      const a = new Date(); a.setHours(0, 0, 0, 0); const since = a.toISOString();
      const NAME = agent.name.toUpperCase();
      const tq = supabase.from('agent_tasks').select('id,agent,title,status,result,source,check_score,progress,task_no,created_at,updated_at')
        .eq('user_id', userId).gte('created_at', since).order('created_at', { ascending: false }).limit(60);
      const [t, l, i, r] = await Promise.all([
        isRafi ? Promise.resolve({ data: [] }) : isRose ? tq : tq.eq('agent', agent.id),
        isRafi ? Promise.resolve({ data: [] }) : supabase.from('team_log').select('id,from_who,to_who,text,created_at').eq('user_id', userId).gte('created_at', since)
          .or(`from_who.eq.${NAME},to_who.eq.${NAME}`).order('id', { ascending: false }).limit(30),
        isRafi ? Promise.resolve({ data: [] }) : supabase.from('team_ideas').select('id,title,body,status,created_at').eq('user_id', userId).eq('agent', agent.id).gte('created_at', since).order('created_at', { ascending: false }).limit(5),
        isRafi ? supabase.from('iris_reports').select('summary,created_at').gte('created_at', since).order('created_at', { ascending: false }).limit(1).maybeSingle() : Promise.resolve({ data: null }),
      ]);
      if (stop) return;
      setTasks((t.data as Task[]) || []); setLogs((l.data as Log[]) || []); setIdeas((i.data as Idea[]) || []);
      setRafi((r.data as { summary: string | null; created_at: string } | null) || null); setLoading(false);
    };
    setLoading(true); setOpen(null); void load();
    const iv = window.setInterval(() => { if (!document.hidden) void load(); }, 20000);
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', esc);
    return () => { stop = true; window.clearInterval(iv); window.removeEventListener('keydown', esc); };
  }, [userId, agent.id, agent.name, isRose, isRafi, onClose]);

  const n = (f: (t: Task) => boolean) => bn(String(tasks.filter(f).length));
  const scores = tasks.map((t) => t.check_score).filter((x): x is number => typeof x === 'number' && x > 0);
  const avg = scores.length ? bn(String(Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10))) + '%' : '—';
  const stats: Array<[string, string, string]> = isRafi ? [] : [
    [isRose ? n(() => true) : n(() => true), isRose ? 'আজ টিমের মোট কাজ' : 'আজ মোট কাজ', ink],
    [n((t) => t.status === 'done'), 'শেষ হয়েছে', '#15803d'],
    [n((t) => ['working', 'queued', 'checking'].includes(t.status)), 'চলছে', '#b45309'],
    [n((t) => t.status === 'needs_you' || t.status === 'failed'), 'আপনার হ্যাঁ / দেখা লাগবে', '#b91c1c'],
    [avg, 'NAIRA-র চেকে নম্বর', ink],
  ];

  return (
    <div data-testid="agent-report" className="flex h-full min-h-0 flex-col gap-3 p-4" style={{ color: ink, borderRadius: 16, border: `2px solid ${C}`, boxShadow: `0 0 18px ${C}55`, background: light ? '#fff' : '#0b0618' }}>
      <div className="flex items-center gap-3.5">
        <img src={agent.photo} alt="" className="h-[64px] w-[64px] shrink-0 object-cover" style={{ borderRadius: '50%', border: `3px solid ${C}`, boxShadow: `0 0 14px ${C}`, background: '#fff' }} />
        <div className="min-w-0 flex-1">
          <b className="block text-[21px]" style={{ color: C }}>{agent.name} · আজকের পুরো রিপোর্ট</b>
          <p className="text-[13px]" style={{ color: mute }}>{agent.title} — {agent.line}</p>
        </div>
        <button type="button" onClick={onClose} data-testid="agent-report-close" className="shrink-0 px-3 py-1.5 text-[13px] font-bold" style={{ borderRadius: 10, border: `1.5px solid ${light ? '#ccc' : '#555'}`, color: mute }}>✕ CLOSE</button>
      </div>

      {stats.length > 0 && (
        <div className="grid grid-cols-5 gap-2.5">
          {stats.map(([v, l, c]) => (
            <div key={l} className="px-3 py-2" style={card}><b className="block text-[22px]" style={{ color: c }}>{v}</b><span className="text-[12px]" style={{ color: mute }}>{l}</span></div>
          ))}
        </div>
      )}

      <div className="flex min-h-0 flex-1 gap-3">
        <div className="flex min-h-0 flex-[1.6] flex-col gap-2 overflow-y-auto pr-1">
          {loading && <p className="text-[13px]" style={{ color: mute }}>লোড হচ্ছে…</p>}
          {isRafi && !loading && (
            <div className="p-3 text-[13.5px] leading-relaxed" style={{ ...card, borderLeft: `4px solid ${C}` }}>
              {rafi ? <><span className="text-[12px]" style={{ color: mute }}>{hm(rafi.created_at)} · RAFI-র রিপোর্ট</span><p className="mt-1 whitespace-pre-wrap">{rafi.summary || 'রিপোর্টে লেখা নেই।'}</p></> : 'RAFI আজ এখনো রিপোর্ট দেয়নি।'}
            </div>
          )}
          {!isRafi && !loading && !tasks.length && <p className="p-3 text-[13.5px]" style={card}>{agent.name} আজ এখনো কোনো কাজ পায়নি।</p>}
          {tasks.map((t) => {
            const [lab, bg, fg] = ST[t.status] || [t.status.toUpperCase(), '#eee', '#555'];
            const full = String(t.result || '').trim(); const isOpen = open === t.id;
            return (
              <button key={t.id} type="button" onClick={() => setOpen(isOpen ? null : t.id)} className="w-full px-3 py-2.5 text-left" style={{ ...card, borderLeft: `4px solid ${t.status === 'done' ? C : fg}` }}>
                <span className="flex flex-wrap items-center gap-2 text-[12px]" style={{ color: mute }}>
                  {hm(t.created_at)}
                  <span className="px-1.5 py-0.5 text-[10.5px] font-bold" style={{ background: bg, color: fg, borderRadius: 6 }}>{lab}{t.status === 'working' && t.progress ? ` ${bn(String(t.progress))}%` : ''}</span>
                  {SRC[String(t.source || '')] || 'ROSE দিয়েছে'}{isRose ? ` → ${t.agent.toUpperCase()}` : ''}
                </span>
                <b className="mt-0.5 block text-[14px]">{t.task_no ? `#${bn(String(t.task_no))} · ` : ''}{t.title}</b>
                {full && <p className={`mt-1 whitespace-pre-wrap text-[13px] leading-relaxed ${isOpen ? '' : 'line-clamp-2'}`} style={{ color: light ? '#444' : '#ddd' }}>{full}</p>}
                {full && <span className="mt-0.5 block text-[12px] font-semibold" style={{ color: C }}>{isOpen ? 'ছোট করুন ‹' : 'পুরোটা পড়ুন ›'}</span>}
              </button>
            );
          })}
        </div>
        {!isRafi && (
          <div className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto">
            <div className="p-3 text-[13px] leading-relaxed" style={card}>
              <b className="mb-1 block text-[12px] tracking-[0.08em]" style={{ color: '#e11d74' }}>● {isRose ? 'কাকে কী কাজ দিল, কে কী জানাল' : 'কার সাথে কথা হলো'}</b>
              {logs.length ? logs.slice(0, 12).map((l) => (
                <p key={l.id} className="mb-1"><b>{l.from_who === 'YOU' ? 'আপনি' : l.from_who} → {l.to_who === 'YOU' ? 'আপনি' : l.to_who}</b>: {l.text} <span style={{ color: mute }}>· {hm(l.created_at)}</span></p>
              )) : <span style={{ color: mute }}>আজ এখনো কথা হয়নি।</span>}
            </div>
            <div className="p-3 text-[13px] leading-relaxed" style={card}>
              <b className="mb-1 block text-[12px] tracking-[0.08em]" style={{ color: '#e11d74' }}>● {agent.name}-র আজকের আইডিয়া</b>
              {ideas.length ? ideas.map((i) => <p key={i.id} className="mb-1">• {i.title}{i.status !== 'new' ? <span style={{ color: mute }}> · {i.status.toUpperCase()}</span> : ''}</p>) : <span style={{ color: mute }}>আজ এখনো আইডিয়া নেই। (TEAM › TEAM IDEAS-এ দিনে ২–৩ বার আসে)</span>}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
