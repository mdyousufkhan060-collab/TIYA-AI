/**
 * 🔒 AGENT ARRIVES (owner MD YOUSUF KHAN, Dec 10 2026 15:58: "মোবাইলে পিসি দুইটা এক রকম — মোবাইলে যদি আমি ডাকি তাহলে আসে,
 * লাইটিং হয়ে যেন আসে"). On the PHONE, when ROSE gives a job to MIRA / ARIN / ZAYAN / NAIRA (a new agent_tasks row), the
 * agent comes in with light: her photo inside a glowing ring in her colour, her name and "READY · the job", for ~2.6 s,
 * then it fades. The ROSE picture home stays as it is underneath. The PC shows the same flash inside the office
 * (AgentOffice v3). Own file; App.tsx shows it on the phone only. Read-only: it never changes a task.
 */
import React, { useEffect, useRef, useState } from 'react';
import { supabase } from '../lib/supabase';
import { AGENTS } from '../lib/agents';

type Show = { id: string; agent: string; title: string };

export const AgentArrive: React.FC<{ userId: string }> = ({ userId }) => {
  const [show, setShow] = useState<Show | null>(null);
  const seen = useRef<Set<string>>(new Set());
  const started = useRef(Date.now());

  useEffect(() => {
    if (!userId) return;
    let stop = false;
    const look = async () => {
      const { data } = await supabase.from('agent_tasks').select('id,agent,title,created_at').eq('user_id', userId).order('created_at', { ascending: false }).limit(5);
      if (stop) return;
      for (const t of (data as Array<{ id: string; agent: string; title: string | null; created_at: string }> | null) || []) {
        if (seen.current.has(t.id)) continue;
        seen.current.add(t.id);
        const fresh = new Date(t.created_at).getTime() > Math.max(started.current, Date.now() - 20000);
        if (fresh && t.agent !== 'rose' && AGENTS.some((a) => a.id === t.agent)) { setShow({ id: t.id, agent: t.agent, title: t.title || '' }); break; }
      }
    };
    void look();
    const ch = supabase
      .channel(`arrive-${userId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'agent_tasks', filter: `user_id=eq.${userId}` }, () => void look())
      .subscribe();
    const iv = window.setInterval(() => { if (!document.hidden) void look(); }, 6000); // backup when realtime is off
    // 🔒 Dec 10 2026 (owner): "মিরাকে ডাকো" on the phone → she arrives with light too (agentTalk.ts)
    const called = (e: Event) => { const id = (e as CustomEvent).detail?.id as string | null; if (id) setShow({ id: `call-${Date.now()}`, agent: id, title: 'আপনার সাথে কথা বলছে' }); };
    void called; // 16:35: a call now opens the full-screen stage (AgentStage) on the phone too; jobs keep this light
    return () => { stop = true; window.clearInterval(iv); void supabase.removeChannel(ch); };
  }, [userId]);

  useEffect(() => {
    if (!show) return;
    const t = window.setTimeout(() => setShow(null), 2600);
    return () => window.clearTimeout(t);
  }, [show]);

  if (!show) return null;
  const a = AGENTS.find((x) => x.id === show.agent)!;
  return (
    <div key={show.id} className="agent-arrive pointer-events-auto fixed inset-0 z-[70] flex flex-col items-center justify-center bg-[#050b22]/80 backdrop-blur-[2px]" onClick={() => setShow(null)} role="status" aria-live="polite">
      <style>{`
        .agent-arrive{animation:aa-in .35s ease-out, aa-out .45s ease-in 2.15s forwards}
        .aa-ring{animation:aa-spin 6s linear infinite}
        .aa-glow{animation:aa-pulse 1.1s ease-in-out infinite alternate}
        @keyframes aa-in{from{opacity:0}to{opacity:1}}
        @keyframes aa-out{to{opacity:0}}
        @keyframes aa-spin{to{transform:rotate(360deg)}}
        @keyframes aa-pulse{from{transform:scale(.94);opacity:.75}to{transform:scale(1.06);opacity:1}}
      `}</style>
      <div className="relative grid h-44 w-44 place-items-center">
        <span className="aa-glow absolute inset-0 rounded-full" style={{ background: `radial-gradient(circle, #ffffff 0%, ${a.color} 28%, ${a.color}88 52%, transparent 74%)`, boxShadow: `0 0 90px 24px ${a.color}, 0 0 180px 60px ${a.color}88` }} />{/* 🔒 Dec 11 2026 14:26 (owner OK agent-name-mockup.png): much brighter light when she comes */}
        <span className="aa-ring absolute -inset-3 rounded-full border-2 border-dashed" style={{ borderColor: a.color }} />
        <img src={a.photo} alt={a.name} className="relative h-28 w-28 rounded-full border-4 object-cover" style={{ borderColor: a.color, boxShadow: `0 0 30px 12px ${a.color}` }} />
      </div>
      <p className="mt-6 text-[28px] font-extrabold tracking-[0.3em] text-white" style={{ textShadow: `0 0 18px ${a.color}` }}>{a.name}<span className="ml-2 align-middle text-[0.5em] font-semibold tracking-normal text-white/80">{a.nameBn}</span></p>
      <p className="mt-1 max-w-[86vw] truncate px-4 text-center text-[13px] font-bold tracking-wider" style={{ color: a.color }}>✓ READY · {show.title || a.role}</p>
    </div>
  );
};

export default AgentArrive;
