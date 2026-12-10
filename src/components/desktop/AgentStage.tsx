/**
 * 🔒 AGENT STAGE (owner MD YOUSUF KHAN, Dec 10 2026 16:07, Maya-AI video: JARVIS / FRIDAY / ULTRON screens):
 * "মিরাকে ডাকো" → over the office the called agent comes as a big glowing orb — first a short intro (her name + ONLINE),
 * then her own screen: LEFT her vitals (jobs, done %, working, NAIRA's score) and her skills, CENTRE the big orb with
 * rings and voice dots that move with the sound, RIGHT her modules (her buttons → ask her) and her own tasks.
 * ONLY her things — never another agent's. "রোজকে ডাকো" / × → the office again. Opened by agentTalk.ts
 * (event rose-agent-stage). Own file.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { AGENTS, type AgentTask } from '../../lib/agents';
import { setTalkAgent, talkAgent } from '../../lib/agentTalk';
import { supabase } from '../../lib/supabase';

const MODULES: Record<string, string[]> = {
  rose: ['Team task', 'PC control', 'My shop today', 'News today', 'Talk with me'],
  mira: ['Customer replies', 'Facebook comments', 'Offers · FAQ', 'Follow-up messages', 'Stories · poems'],
  arin: ['Orders today', 'Stock check', 'Courier booking', 'Sales summary', 'Ad plan (paused)'],
  zayan: ['Reel captions', 'Titles · hashtags', 'Post plan', 'Video ideas', 'Social check'],
  naira: ['Check work', 'Profit report', 'Expenses', 'Find problems', 'Daily report'],
};
const ASK: Record<string, string> = {
  'Team task': 'টিমকে আজকের একটা কাজ দাও', 'PC control': 'পিসিতে কী কী করতে পারো বলো', 'My shop today': 'আজ দোকানের অবস্থা কী', 'News today': 'আজকের খবর বলো', 'Talk with me': 'একটু গল্প করি',
  'Customer replies': 'নতুন কাস্টমার মেসেজগুলোর উত্তর লেখো', 'Facebook comments': 'আজকের ফেসবুক কমেন্টগুলোর উত্তর লেখো',
  'Offers · FAQ': 'একটা নতুন অফার আর FAQ লেখো', 'Follow-up messages': 'আগ্রহী কাস্টমারদের ফলো-আপ মেসেজ লেখো', 'Stories · poems': 'একটা ছোট গল্প শোনাও',
  'Orders today': 'আজকের অর্ডারগুলো বলো', 'Stock check': 'কোন প্রোডাক্টের স্টক কম দেখো', 'Courier booking': 'কোন অর্ডার কুরিয়ারে দেওয়া বাকি দেখো',
  'Sales summary': 'এই সপ্তাহের বিক্রির হিসাব বলো', 'Ad plan (paused)': 'একটা অ্যাড প্ল্যান বানাও, চালু করবে না',
  'Reel captions': 'নতুন রিলের ক্যাপশন লেখো', 'Titles · hashtags': 'ভিডিওর টাইটেল আর হ্যাশট্যাগ দাও', 'Post plan': 'এই সপ্তাহের পোস্ট প্ল্যান বানাও',
  'Video ideas': 'নতুন ভিডিও আইডিয়া দাও', 'Social check': 'পেজের পোস্টগুলো কেমন চলছে দেখো',
  'Check work': 'টিমের আজকের কাজ চেক করো', 'Profit report': 'এই মাসের লাভের রিপোর্ট দাও', Expenses: 'খরচগুলো দেখো',
  'Find problems': 'কোথায় সমস্যা আছে খুঁজে বলো', 'Daily report': 'আজকের রিপোর্ট দাও',
};

const Gauge: React.FC<{ v: number; label: string; text: string; c: string }> = ({ v, label, text, c }) => {
  const r = 26, len = 2 * Math.PI * r, p = Math.max(0, Math.min(1, v));
  return (
    <div className="flex flex-col items-center gap-1">
      <svg viewBox="0 0 64 64" className="h-16 w-16 -rotate-90">
        <circle cx="32" cy="32" r={r} fill="none" stroke="#ffffff14" strokeWidth="5" />
        <circle cx="32" cy="32" r={r} fill="none" stroke={c} strokeWidth="5" strokeLinecap="round" strokeDasharray={`${len * p} ${len}`} style={{ filter: `drop-shadow(0 0 4px ${c})` }} />
        <text x="32" y="36" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="800" transform="rotate(90 32 32)">{text}</text>
      </svg>
      <span className="text-[9.5px] font-bold tracking-[0.12em] text-slate-300">{label}</span>
    </div>
  );
};

// 🔒 Dec 10 2026 16:35 (owner: "মোবাইল পিসি দুই জায়গায় একরকম"): mounted once in App for PC AND phone; reads its own tasks
export const AgentStage: React.FC<{ userId: string; level?: number; onAsk?: (text: string) => void; userName?: string }> = ({ userId, level = 0, onAsk, userName }) => {
  const [tasks, setTasks] = useState<AgentTask[]>([]);
  const [id, setId] = useState<string | null>(() => talkAgent());
  const [intro, setIntro] = useState(false);
  // 🔒 Dec 10 2026 16:35 (owner): the called one fills the WHOLE screen (the chat panel is gone); the small floating orb
  // takes him back to the home page with the chat. A page load never opens it by itself.
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = (e: Event) => { const v = ((e as CustomEvent).detail?.id as string | null) || null; setOpen(!!v); setId((old) => { if (v && v !== old) setIntro(true); return v; }); };
    window.addEventListener('rose-agent-stage', on);
    return () => window.removeEventListener('rose-agent-stage', on);
  }, []);
  useEffect(() => { if (!intro) return; const t = window.setTimeout(() => setIntro(false), 2300); return () => window.clearTimeout(t); }, [intro, id]);
  useEffect(() => {
    if (!open || !userId) return;
    const load = () => void supabase.from('agent_tasks').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(80).then(({ data }) => setTasks((data as AgentTask[]) || []));
    load();
    const t = window.setInterval(load, 10000);
    return () => window.clearInterval(t);
  }, [open, userId, id]);
  const [tick, setTick] = useState(0);
  useEffect(() => { if (!id) return; const t = window.setInterval(() => setTick((x) => x + 1), 90); return () => window.clearInterval(t); }, [id]);

  const a = AGENTS.find((x) => x.id === id);
  const mine = useMemo(() => tasks.filter((t) => t.agent === id), [tasks, id]);
  if (!a || !open) return null;
  const done = mine.filter((t) => t.status === 'done').length;
  const working = mine.filter((t) => t.status === 'working' || t.status === 'queued').length;
  const scores = mine.map((t) => Number(t.check_score) || 0).filter(Boolean);
  const avg = scores.length ? scores.reduce((x, y) => x + y, 0) / scores.length : 0;
  const pct = mine.length ? done / mine.length : 0;
  const skills = a.skills.split(/[;.]/).map((x) => x.trim()).filter((x) => x.length > 3).slice(0, 4);
  // her voice: while the app plays the reply (window.__roseSpeakUntil) the dots dance even when the mic level is 0
  const talking = Date.now() < ((window as unknown as { __roseSpeakUntil?: number }).__roseSpeakUntil || 0);
  const lv = Math.max(Math.min(1, level * 1.6), talking ? 0.35 + Math.abs(Math.sin(tick / 3)) * 0.4 : 0);
  const dots = Array.from({ length: 25 }, (_, i) => 5 + Math.abs(Math.sin(tick / 2.2 + i * 0.7)) * (lv > 0.03 ? 6 + lv * 30 : 3));

  return (
    createPortal(<div className="fixed inset-0 z-[60] overflow-hidden" style={{ background: 'radial-gradient(ellipse at center, #0b1638 0%, #050b22 70%)' }}>
      {/* the floating orb: tap → back to the home page and the chat (she keeps talking) */}
      <button type="button" onClick={() => setOpen(false)} aria-label="Open the chat and home" title="Chat · Home"
        className="fixed bottom-6 right-6 z-[61] grid h-20 w-20 place-items-center rounded-full" style={{ background: `radial-gradient(circle,#fff 0%, ${a.color} 32%, ${a.color}33 62%, transparent 72%)`, boxShadow: `0 0 ${30 + lv * 40}px ${a.color}`, transform: `scale(${1 + lv * 0.1})` }}>
        <span className="absolute -inset-2 rounded-full border-2 border-dashed" style={{ borderColor: a.color, animation: 'st-spin 8s linear infinite' }} />
        <span className="relative text-[10px] font-extrabold tracking-widest text-white">CHAT</span>
      </button>
      <style>{`@keyframes st-spin{to{transform:rotate(360deg)}} @keyframes st-in{from{opacity:0;transform:scale(.9)}to{opacity:1;transform:none}} @keyframes st-flash{0%{opacity:0;transform:scale(.2)}25%{opacity:1}100%{opacity:0;transform:scale(2.4)}}`}</style>
      <button type="button" aria-label="Back to the office" onClick={() => setTalkAgent(null)} className="absolute right-4 top-3 z-30 rounded-full border border-white/15 px-2.5 py-0.5 text-[12px] font-bold text-slate-200 hover:bg-white/10">× ROSE</button>
      {intro ? (
        <div className="flex h-full flex-col items-center justify-center" style={{ animation: 'st-in .5s ease-out' }}>
          {/* 🔒 16:45 (owner): she comes in with a burst of light first */}
          <span aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 h-[60vmin] w-[60vmin] -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: `radial-gradient(circle, #ffffff 0%, ${a.color} 30%, transparent 70%)`, animation: 'st-flash 1.1s ease-out forwards' }} />
          <p className="mb-3 text-[10px] font-bold tracking-[0.3em]" style={{ color: a.color }}>LINK SECURE</p>
          <div className="relative grid h-36 w-36 place-items-center">
            <span className="absolute inset-0 rounded-full border-2 border-dashed" style={{ borderColor: a.color, animation: 'st-spin 6s linear infinite' }} />
            <span className="absolute inset-4 rounded-full" style={{ background: `radial-gradient(circle,#fff 0%, ${a.color} 30%, transparent 70%)`, boxShadow: `0 0 60px ${a.color}` }} />
          </div>
          <p className="mt-5 text-[40px] font-extrabold tracking-[0.35em] text-white" style={{ textShadow: `0 0 22px ${a.color}` }}>{a.name}</p>
          <div className="my-1 h-[2px] w-64" style={{ background: a.color }} />
          <p className="text-[12px] font-bold tracking-[0.5em]" style={{ color: a.color }}>• ONLINE</p>
          <p className="mt-4 text-[15px] font-bold text-white/90">{(userName || 'ইউসুফ')}, বলো, আমি এসেছি।</p>
        </div>
      ) : (
        <div className="grid h-full grid-cols-1 grid-rows-[minmax(0,1fr)_auto] gap-2 overflow-y-auto p-3 pb-28 pt-12 sm:pb-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)_minmax(0,1fr)] sm:grid-rows-1 sm:p-6 sm:pt-14" style={{ animation: 'st-in .4s ease-out' }}>
          {/* LEFT: only her vitals and skills (PC; hidden on a phone) */}
          <div className="hidden min-h-0 flex-col sm:flex gap-2 rounded-[12px] border p-2.5" style={{ borderColor: `${a.color}44`, background: '#0a1430cc' }}>
            <p className="text-[10px] font-extrabold tracking-[0.16em]" style={{ color: a.color }}>{a.name} · VITALS</p>
            <div className="grid grid-cols-2 gap-1">
              <Gauge v={Math.min(1, mine.length / 20)} label="JOBS" text={String(mine.length)} c={a.color} />
              <Gauge v={pct} label="DONE" text={`${Math.round(pct * 100)}%`} c={a.color} />
              <Gauge v={Math.min(1, working / 3)} label="WORKING" text={String(working)} c={a.color} />
              <Gauge v={avg / 10} label="NAIRA" text={avg ? `${avg.toFixed(1)}` : '—'} c={a.color} />
            </div>
            <p className="mt-1 text-[10px] font-extrabold tracking-[0.16em]" style={{ color: a.color }}>SKILLS</p>
            <div className="min-h-0 space-y-1 overflow-y-auto">
              {skills.map((s) => <p key={s} className="truncate rounded-md bg-white/[0.04] px-2 py-1 text-[11px] text-slate-200">• {s}</p>)}
            </div>
          </div>
          {/* CENTRE: the big orb */}
          <div className="order-first flex min-h-0 flex-col items-center justify-center sm:order-none">
            <div className="relative grid aspect-square w-[min(72%,230px)] place-items-center">
              <span className="absolute inset-0 rounded-full border-2 border-dashed" style={{ borderColor: `${a.color}aa`, animation: 'st-spin 14s linear infinite' }} />
              <span className="absolute inset-3 rounded-full border-2" style={{ borderColor: 'transparent', borderTopColor: a.color, borderBottomColor: a.color, animation: 'st-spin 5s linear infinite reverse' }} />
              <span className="absolute inset-8 rounded-full" style={{ background: `radial-gradient(circle,#ffffff 0%, ${a.color} 26%, ${a.color}22 60%, transparent 72%)`, boxShadow: `0 0 ${50 + lv * 60}px ${a.color}`, transform: `scale(${1 + lv * 0.12})`, transition: 'transform .09s' }} />
              <img src={a.photo} alt={a.name} className="relative h-[34%] w-[34%] rounded-full border-2 object-cover opacity-90" style={{ borderColor: a.color }} />
            </div>
            <p className="mt-2 text-[26px] font-extrabold tracking-[0.3em] text-white" style={{ textShadow: `0 0 16px ${a.color}` }}>{a.name}</p>
            <p className="text-[10px] font-bold tracking-[0.22em]" style={{ color: a.color }}>● SYSTEM ONLINE · {a.role.toUpperCase()}</p>
            <div className="mt-2 flex h-9 items-end gap-[3px]" aria-hidden>
              {dots.map((h, i) => <i key={i} className="block w-[5px] rounded-full" style={{ height: h, background: a.color, opacity: 0.45 + h / 70 }} />)}
            </div>
          </div>
          {/* RIGHT: only her modules and her tasks */}
          <div className="flex min-h-0 flex-col gap-2 rounded-[12px] border p-2.5" style={{ borderColor: `${a.color}44`, background: '#0a1430cc' }}>
            <p className="text-[10px] font-extrabold tracking-[0.16em]" style={{ color: a.color }}>{a.name} · MODULES</p>
            <div className="space-y-1">
              {(MODULES[a.id] || []).map((m) => (
                <button key={m} type="button" onClick={() => onAsk?.(`${a.nameBn}, ${ASK[m] || m}`)} className="flex w-full items-center justify-between rounded-md border px-2 py-1 text-left text-[11px] font-semibold text-slate-100 hover:bg-white/[0.06]" style={{ borderColor: `${a.color}33` }}>
                  <span className="truncate">{m}</span><span className="rounded px-1.5 text-[9px] font-extrabold" style={{ background: `${a.color}33`, color: a.color }}>RUN</span>
                </button>
              ))}
            </div>
            <p className="mt-1 text-[10px] font-extrabold tracking-[0.16em]" style={{ color: a.color }}>ACTIVE TASKS</p>
            <div className="min-h-0 flex-1 space-y-1 overflow-y-auto">
              {mine.length === 0 ? <p className="text-[11px] text-slate-400">এখন কোনো কাজ নেই।</p> : mine.slice(0, 6).map((t) => (
                <p key={t.id} className="flex items-center gap-1.5 truncate text-[11px] text-slate-200">
                  <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: t.status === 'done' ? '#34d399' : t.status === 'failed' ? '#f43f5e' : a.color }} />
                  <span className="truncate">{t.title}</span>
                </p>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>, document.body)
  );
};

export default AgentStage;
