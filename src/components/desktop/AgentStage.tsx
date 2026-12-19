/**
 * 🔒 AGENT STAGE (owner MD YOUSUF KHAN, Dec 10 2026 16:07, Maya-AI video: JARVIS / FRIDAY / ULTRON screens):
 * "মিরাকে ডাকো" → over the office the called agent comes as a big glowing orb — first a short intro (her name + ONLINE),
 * then her own screen: LEFT her vitals (jobs, done %, working, NAIRA's score) and her skills, CENTRE the big orb with
 * rings and voice dots that move with the sound, RIGHT her modules (her buttons → ask her) and her own tasks.
 * ONLY her things — never another agent's. "রোজকে ডাকো" / × → the office again. Opened by agentTalk.ts
 * (event rose-agent-stage). Own file.
 */
import { spokenName } from '../../utils/spokenName';
import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { AGENTS, type AgentTask } from '../../lib/agents';
import { setTalkAgent, talkAgent } from '../../lib/agentTalk';
import { supabase } from '../../lib/supabase';
import { usePanelLight } from '../../hooks/usePanelLight';
import { mono } from './monoTheme';
// 🔒 Dec 19 2026 (owner): an agent's page is white with white in ☀ and black with black in 🌙 (monoTheme.ts)
let stageLight = false;
const SP = () => mono(stageLight);
import { BarChart3, Bell, BookOpen, Briefcase, Calendar, CheckCircle2, ClipboardCheck, Cpu, Film, Hash, Heart, Lightbulb, MessageCircle, MessagesSquare, Newspaper, Package, PenLine, Receipt, Search, Send, ShieldCheck, Store, TrendingUp, Truck, Users, Wallet } from 'lucide-react';

type Work = { m: string; how: string; I: React.ComponentType<{ className?: string; style?: React.CSSProperties }> };
// 🔒 Dec 10 2026 17:14 (owner: "ছবি না দিয়ে ওরা কী কাজ করে আর কিভাবে করে ওগুলো উপরে বুঝাও"): around her, her works —
// an icon, the work and in a few words HOW she does it. Tap = ask her to do it.
const WORKS: Record<string, Work[]> = {
  rose: [
    { m: 'Team task', how: 'বুঝে ঠিক জনকে দেয়', I: Users },
    { m: 'PC control', how: 'পিসিতে অ্যাপ খোলে, চালায়', I: Cpu },
    { m: 'My shop today', how: 'আসল অর্ডার-বিক্রি দেখে', I: Store },
    { m: 'News today', how: 'আজকের খবর ছোট করে', I: Newspaper },
    { m: 'Talk with me', how: 'মন দিয়ে শোনে, কথা বলে', I: Heart },
  ],
  mira: [
    { m: 'Customer replies', how: 'মন বুঝে সত্যি তথ্যে উত্তর', I: MessageCircle },
    { m: 'Facebook comments', how: 'কমেন্ট বাছাই করে জবাব', I: MessagesSquare },
    { m: 'Offers · FAQ', how: 'দোকানের তথ্য থেকে লেখে', I: BookOpen },
    { m: 'Follow-up messages', how: 'নরম করে, দুইবারের বেশি না', I: Send },
    { m: 'Stories · poems', how: 'অনুভূতি আর ছোট মোড়', I: PenLine },
  ],
  arin: [
    { m: 'Orders today', how: 'নতুন, অপেক্ষা, দেরি দেখে', I: Package },
    { m: 'Stock check', how: 'বিক্রি দেখে কম স্টক ধরে', I: ClipboardCheck },
    { m: 'Courier booking', how: 'ঝুঁকি দেখে কুরিয়ারে দেয়', I: Truck },
    { m: 'Sales summary', how: 'সংখ্যায় পরিষ্কার হিসাব', I: TrendingUp },
    { m: 'Ad plan (paused)', how: 'প্ল্যান বানায়, টাকা আপনার YES-এ', I: Briefcase },
  ],
  zayan: [
    { m: 'Reel captions', how: 'প্রথম ৩ সেকেন্ডের হুক', I: Film },
    { m: 'Titles · hashtags', how: 'কৌতূহল জাগানো টাইটেল', I: Hash },
    { m: 'Post plan', how: 'সেরা সময় ধরে সাজায়', I: Calendar },
    { m: 'Video ideas', how: '৩টা আইডিয়া, আপনি বাছবেন', I: Lightbulb },
    { m: 'Social check', how: 'কোন পোস্ট চলছে দেখে', I: Search },
  ],
  naira: [
    { m: 'Check work', how: '০-১০ নম্বর, কারণসহ', I: CheckCircle2 },
    { m: 'Profit report', how: 'আসল সংখ্যা মিলিয়ে', I: BarChart3 },
    { m: 'Expenses', how: 'কোথায় খরচ বেশি', I: Wallet },
    { m: 'Find problems', how: 'দুর্বল জায়গা খুঁজে বলে', I: Search },
    { m: 'Daily report', how: '৩টা জরুরি সংখ্যা আগে', I: Receipt },
  ],
};
// her own rules, shown on her screen (the same are in her brain)
const RULES: Record<string, string[]> = {
  rose: ['Real data before answers', 'Money · send · delete need your YES', 'Never pretends work is done'],
  mira: ['Nothing sent without your YES', 'Never invents price or stock', 'Stops follow-ups when they reply'],
  arin: ['Ads always built PAUSED', 'Spending needs your YES', 'Flags risky COD orders'],
  zayan: ['Never posts or boosts by himself', 'Hook first, then caption', 'Gives 3 options to pick'],
  naira: ['Marks unproven facts', 'Never hides bad news', 'Short and true reports'],
};
const TOOLS: Record<string, string[]> = {
  rose: ['ROSE brain', 'PC helper', 'Shop data', 'News search'],
  mira: ['Meta Messenger / comments', 'Shop facts', 'Customer memory'],
  arin: ['Orders', 'Steadfast · Pathao · RedX', 'Order Shield', 'Meta Ads (paused)'],
  zayan: ['Page insights', 'Caption writer', 'Post planner'],
  naira: ['Orders · money data', 'Team work log', 'Score sheet'],
};
void Bell; void ShieldCheck;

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

// 🔒 Dec 10 2026 17:09: her way of thinking, shown on her screen (the same steps are in her brain, agentBrains.ts)
const BRAIN_STEPS: Record<string, string[]> = {
  rose: ['Understand what he really wants', 'Pick the right teammate', 'Check the real data', 'Tell him the honest result'],
  mira: ['Read the customer\'s feeling', 'Find the real need', 'Answer from shop facts', 'Close kindly · ask nothing extra'],
  arin: ['Look at the real orders', 'Spot late · risky orders', 'Courier · stock next step', 'Money needs his YES'],
  zayan: ['Who watches · what hooks them', 'First 3 seconds hook', 'Caption · title · tags', 'Best time to post'],
  naira: ['Check facts and numbers', 'Score the work 0-10', 'Find the weak point', 'Report short and true'],
};

const Gauge: React.FC<{ v: number; label: string; text: string; c: string }> = ({ v, label, text, c }) => {
  const r = 26, len = 2 * Math.PI * r, p = Math.max(0, Math.min(1, v));
  return (
    <div className="flex flex-col items-center gap-1">
      <svg viewBox="0 0 64 64" className="h-16 w-16 -rotate-90">
        <circle cx="32" cy="32" r={r} fill="none" stroke={SP().line} strokeWidth="5" />
        <circle cx="32" cy="32" r={r} fill="none" stroke={c} strokeWidth="5" strokeLinecap="round" strokeDasharray={`${len * p} ${len}`} style={{ filter: `drop-shadow(0 0 4px ${c})` }} />
        <text x="32" y="36" textAnchor="middle" fill={SP().ink} fontSize="13" fontWeight="800" transform="rotate(90 32 32)">{text}</text>
      </svg>
      <span className="text-[9.5px] font-bold tracking-[0.12em]" style={{ color: SP().mute }}>{label}</span>
    </div>
  );
};

// 🔒 Dec 10 2026 16:35 (owner: "মোবাইল পিসি দুই জায়গায় একরকম"): mounted once in App for PC AND phone; reads its own tasks
export const AgentStage: React.FC<{ userId: string; level?: number; onAsk?: (text: string) => void; userName?: string }> = ({ userId, level = 0, onAsk, userName }) => {
  const [light] = usePanelLight();
  stageLight = light;
  const M = mono(light);
  const [tasks, setTasks] = useState<AgentTask[]>([]);
  const [id, setId] = useState<string | null>(() => talkAgent());
  const [intro, setIntro] = useState(false);
  // 🔒 Dec 10 2026 16:35 (owner): the called one fills the WHOLE screen (the chat panel is gone); the small floating orb
  // takes him back to the home page with the chat. A page load never opens it by itself.
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = (e: Event) => { const v = ((e as CustomEvent).detail?.id as string | null) || null; setOpen(!!v); const wake = !!(e as CustomEvent).detail?.wake; setId((old) => { if (v && (v !== old || wake)) setIntro(true); return v; }); }; // 🔒 Dec 13 2026: "রোজ" wake → the glowing arrival every time
    window.addEventListener('rose-agent-stage', on);
    // 🔒 Dec 13 2026 17:41 (owner): a PC job starts → the big stage closes (ROSE becomes the small ball, pcBubble.ts)
    const hide = () => setOpen(false);
    window.addEventListener('rose-stage-hide', hide);
    window.addEventListener('rose-stage-show', on); // only shows the stage (the live talk is not restarted)
    return () => { window.removeEventListener('rose-agent-stage', on); window.removeEventListener('rose-stage-hide', hide); window.removeEventListener('rose-stage-show', on); };
  }, []);
  useEffect(() => { if (!intro) return; const t = window.setTimeout(() => setIntro(false), 2800); return () => window.clearTimeout(t); }, [intro, id]);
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
    createPortal(<div className="fixed inset-0 z-[60] overflow-hidden" style={{ background: M.bg }}>
      {/* the floating orb: tap → back to the home page and the chat (she keeps talking) */}
      <button type="button" onClick={() => setOpen(false)} aria-label="Open the chat and home" title="Chat · Home"
        className="fixed bottom-6 right-6 z-[61] grid h-20 w-20 place-items-center rounded-full" style={{ background: `radial-gradient(circle,#fff 0%, ${a.color} 32%, ${a.color}33 62%, transparent 72%)`, boxShadow: `0 0 ${30 + lv * 40}px ${a.color}`, transform: `scale(${1 + lv * 0.1})` }}>
        <span className="absolute -inset-2 rounded-full border-2 border-dashed" style={{ borderColor: a.color, animation: 'st-spin 8s linear infinite' }} />
        <span className="relative text-[10px] font-extrabold tracking-widest text-white">CHAT</span>
      </button>
      <style>{`@keyframes st-spin{to{transform:rotate(360deg)}} @keyframes st-in{from{opacity:0;transform:scale(.9)}to{opacity:1;transform:none}} @keyframes st-orb{to{transform:rotate(360deg)}} @keyframes st-orbr{to{transform:rotate(-360deg)}} @keyframes st-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}} @keyframes st-grow{0%{transform:scale(.08);opacity:0}12%{transform:scale(.18);opacity:1}28%{transform:scale(.18)}40%{transform:scale(.42)}55%{transform:scale(.42)}68%{transform:scale(.72)}82%{transform:scale(.72)}100%{transform:scale(1)}} @keyframes st-flash{0%{opacity:0;transform:scale(.2)}25%{opacity:1}100%{opacity:0;transform:scale(2.4)}}`}</style>
      {/* 🔒 Dec 10 2026 17:09 (owner: "আরো সুন্দর"): her big soft picture behind everything */}
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 h-[120vmin] w-[120vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-cover bg-center opacity-[0.09] blur-[6px]" style={{ backgroundImage: `url(${a.photo})` }} />
      <button type="button" aria-label="Back to the office" onClick={() => setTalkAgent(null)} className="absolute right-4 top-3 z-30 border px-2.5 py-0.5 text-[12px] font-bold" style={{ borderColor: M.line, color: M.ink, background: M.panel }}>× ROSE</button>
      {intro ? (
        <div className="flex h-full flex-col items-center justify-center" style={{ animation: 'st-in .5s ease-out' }}>
          {/* 🔒 16:45 (owner): she comes in with a burst of light first */}
          <span aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 h-[60vmin] w-[60vmin] -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: `radial-gradient(circle, #ffffff 0%, ${a.color} 30%, transparent 70%)`, animation: 'st-flash 1.1s ease-out forwards' }} />
          <p className="mb-3 text-[10px] font-bold tracking-[0.3em]" style={{ color: a.color }}>LINK SECURE</p>
          {/* 🔒 Dec 10 2026 17:20 (owner: "বলটা ছোট থেকে ধাপে ধাপে বড়"): a small ball grows in steps into her big picture */}
          <div className="relative grid h-[min(46vh,70vw)] w-[min(46vh,70vw)] place-items-center" style={{ animation: 'st-grow 1.9s cubic-bezier(.3,1.4,.5,1) forwards' }}>
            <span className="absolute inset-0 rounded-full border-2 border-dashed" style={{ borderColor: a.color, animation: 'st-spin 6s linear infinite' }} />
            <span className="absolute inset-[6%] rounded-full" style={{ background: `radial-gradient(circle,#fff 0%, ${a.color} 32%, ${a.color}99 52%, transparent 72%)`, boxShadow: `0 0 110px 30px ${a.color}, 0 0 220px 80px ${a.color}77` }} />{/* 🔒 Dec 11 2026 14:26 (owner): brighter */}
            <img src={a.photo} alt={a.name} className="relative aspect-square w-[62%] rounded-full border-[3px] object-cover" style={{ borderColor: a.color, boxShadow: `0 0 34px 14px ${a.color}` }} />
          </div>
          <p className="mt-5 text-[40px] font-extrabold tracking-[0.35em]" style={{ color: M.ink, textShadow: light ? 'none' : `0 0 22px ${a.color}` }}>{a.name}<span className="ml-2 align-middle text-[0.5em] font-semibold tracking-normal" style={{ color: M.mute }}>{a.nameBn}</span></p>
          <div className="my-1 h-[2px] w-64" style={{ background: a.color }} />
          <p className="text-[12px] font-bold tracking-[0.5em]" style={{ color: a.color }}>• ONLINE</p>
          <p className="mt-4 text-[15px] font-bold" style={{ color: M.ink }}>{spokenName(userName)}, বলো, আমি এসেছি।</p>
        </div>
      ) : (
        <div className="flex h-full flex-col gap-3 overflow-y-auto p-3 pb-28 pt-14 sm:grid sm:gap-2 sm:pb-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)_minmax(0,1fr)] sm:grid-rows-1 sm:p-6 sm:pt-14" style={{ animation: 'st-in .4s ease-out' }}>
          {/* LEFT: only her vitals and skills (PC; hidden on a phone) */}
          <div className="hidden min-h-0 flex-col sm:flex gap-2 rounded-[12px] border p-2.5" style={{ borderColor: `${a.color}44`, background: M.panel }}>
            <p className="text-[10px] font-extrabold tracking-[0.16em]" style={{ color: a.color }}>{a.name} · VITALS</p>
            <div className="grid grid-cols-2 gap-1">
              <Gauge v={Math.min(1, mine.length / 20)} label="JOBS" text={String(mine.length)} c={a.color} />
              <Gauge v={pct} label="DONE" text={`${Math.round(pct * 100)}%`} c={a.color} />
              <Gauge v={Math.min(1, working / 3)} label="WORKING" text={String(working)} c={a.color} />
              <Gauge v={avg / 10} label="NAIRA" text={avg ? `${avg.toFixed(1)}` : '—'} c={a.color} />
            </div>
            <p className="mt-1 text-[10px] font-extrabold tracking-[0.16em]" style={{ color: a.color }}>SKILLS</p>
            <div className="min-h-0 space-y-1 overflow-y-auto">
              {skills.map((s) => <p key={s} className="truncate px-2 py-1 text-[11px]" style={{ background: M.sub, color: M.ink }}>• {s}</p>)}
            </div>
            <p className="mt-1 text-[10px] font-extrabold tracking-[0.16em]" style={{ color: a.color }}>HOW I THINK</p>
            <div className="space-y-1">
              {(BRAIN_STEPS[a.id] || []).map((x, i) => (
                <p key={x} className="flex items-center gap-2 px-2 py-1 text-[11px]" style={{ background: M.sub, color: M.ink }}>
                  <span className="grid h-4 w-4 shrink-0 place-items-center rounded-full text-[9px] font-extrabold text-black" style={{ background: a.color }}>{i + 1}</span>{x}
                </p>
              ))}
            </div>
            <p className="mt-1 text-[10px] font-extrabold tracking-[0.16em]" style={{ color: a.color }}>MY RULES</p>
            <div className="space-y-1">
              {(RULES[a.id] || []).map((x) => <p key={x} className="flex items-center gap-1.5 px-2 py-1 text-[11px]" style={{ background: M.sub, color: M.ink }}><ShieldCheck className="h-3.5 w-3.5 shrink-0" style={{ color: a.color }} />{x}</p>)}
            </div>
          </div>
          {/* CENTRE (🔒 Dec 10 2026 17:09, owner: "মাঝখানে বড়, চারপাশে ওদের ছবি"): her big picture in rings, her own small
              pictures orbit slowly with her work names (tap = ask her), the team below (tap = call that one) */}
          <div className="order-first flex shrink-0 flex-col items-center justify-center sm:order-none sm:min-h-0">
            <div className="relative grid aspect-square w-[min(84vw,56vh,520px)] place-items-center sm:w-[min(100%,64vh,540px)]">
              <span className="absolute inset-[4%] rounded-full border-2 border-dashed" style={{ borderColor: `${a.color}55`, animation: 'st-spin 30s linear infinite' }} />
              {/* orbit of her small pictures */}
              <div className="absolute inset-0" style={{ animation: 'st-orb 60s linear infinite' }}>
                {(WORKS[a.id] || []).map((w, i, arr) => {
                  const ang = (i / arr.length) * Math.PI * 2 - Math.PI / 2;
                  return (
                    <button key={w.m} type="button" onClick={() => onAsk?.(`${a.nameBn}, ${ASK[w.m] || w.m}`)} title={w.m}
                      className="absolute w-[30%] sm:w-[27%]" style={{ left: `${50 + Math.cos(ang) * 40}%`, top: `${50 + Math.sin(ang) * 40}%`, transform: 'translate(-50%,-50%)' }}>
                      <span className="flex flex-col items-center gap-0.5 rounded-xl border px-1.5 py-1.5 text-center backdrop-blur-sm" style={{ animation: 'st-orbr 60s linear infinite', borderColor: `${a.color}88`, background: M.panel, boxShadow: `0 0 14px ${a.color}33` }}>
                        <span className="grid h-7 w-7 place-items-center rounded-full sm:h-8 sm:w-8" style={{ background: `${a.color}26` }}><w.I className="h-4 w-4" style={{ color: a.color }} /></span>
                        <span className="text-[9.5px] font-extrabold leading-tight sm:text-[11px]" style={{ color: M.ink }}>{w.m}</span>
                        <span className="text-[8.5px] leading-tight sm:text-[10px]" style={{ color: M.mute }}>{w.how}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
              {/* the big picture */}
              <span className="absolute inset-[22%] rounded-full" style={{ boxShadow: `0 0 ${50 + lv * 70}px ${a.color}`, transform: `scale(${1 + lv * 0.06})`, transition: 'transform .09s' }} />
              <span className="absolute inset-[20%] rounded-full border-2" style={{ borderColor: 'transparent', borderTopColor: a.color, borderBottomColor: a.color, animation: 'st-spin 6s linear infinite reverse' }} />
              <img src={a.photo} alt={a.name} className="relative aspect-square w-[52%] rounded-full border-[3px] object-cover" style={{ borderColor: a.color, transform: `scale(${1 + lv * 0.05})`, transition: 'transform .09s', animation: 'st-float 5s ease-in-out infinite' }} />
            </div>
            <p className="mt-1 text-[28px] font-extrabold tracking-[0.3em] sm:text-[32px]" style={{ color: M.ink, textShadow: light ? 'none' : `0 0 16px ${a.color}` }}>{a.name}<span className="ml-2 align-middle text-[0.5em] font-semibold tracking-normal" style={{ color: M.mute }}>{a.nameBn}</span></p>
            <p className="text-center text-[10px] font-bold tracking-[0.22em]" style={{ color: a.color }}>● SYSTEM ONLINE · {a.role.toUpperCase()}</p>
            <div className="mt-2 flex h-9 items-end gap-[3px]" aria-hidden>
              {dots.map((h, i) => <i key={i} className="block w-[5px] rounded-full" style={{ height: h, background: a.color, opacity: 0.45 + h / 70 }} />)}
            </div>
            {/* the team: tap a picture → that one comes */}
            <div className="mt-2 flex items-center gap-2.5">
              <span className="text-[9px] font-bold tracking-[0.2em]" style={{ color: M.mute }}>TEAM</span>
              {AGENTS.filter((x) => x.id !== a.id).map((x) => (
                <button key={x.id} type="button" onClick={() => setTalkAgent(x.id)} title={`${x.name} — ${x.role}`} className="flex flex-col items-center opacity-70 transition hover:opacity-100">
                  <img src={x.photo} alt={x.name} className="h-10 w-10 rounded-full border object-cover" style={{ borderColor: x.color }} />
                  <span className="text-[8.5px] font-bold" style={{ color: x.color }}>{x.name} <span className="font-semibold opacity-80">{x.nameBn}</span></span>
                </button>
              ))}
            </div>
          </div>
          {/* RIGHT: only her modules and her tasks */}
          <div className="flex shrink-0 flex-col gap-2 rounded-[12px] border p-2.5 sm:min-h-0 sm:shrink" style={{ borderColor: `${a.color}44`, background: M.panel }}>
            {/* PC: her works are already around her in the middle → here what she did today; phone keeps the buttons */}
            <p className="hidden text-[10px] font-extrabold tracking-[0.16em] sm:block" style={{ color: a.color }}>{a.name} · DONE LATELY</p>
            <div className="hidden space-y-1 sm:block">
              {mine.filter((t) => t.status === 'done').length === 0 ? <p className="text-[11px]" style={{ color: M.mute }}>এখনো কোনো কাজ শেষ হয়নি।</p> : mine.filter((t) => t.status === 'done').slice(0, 5).map((t) => (
                <p key={t.id} className="flex items-center gap-1.5 truncate px-2 py-1 text-[11px]" style={{ background: M.sub, color: M.ink }}><CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" /><span className="truncate">{t.title}</span></p>
              ))}
            </div>
            <p className="text-[10px] font-extrabold tracking-[0.16em] sm:hidden" style={{ color: a.color }}>{a.name} · MODULES</p>
            <div className="space-y-1 sm:hidden">
              {(MODULES[a.id] || []).map((m) => (
                <button key={m} type="button" onClick={() => onAsk?.(`${a.nameBn}, ${ASK[m] || m}`)} className="flex w-full items-center justify-between border px-2 py-1 text-left text-[11px] font-semibold" style={{ borderColor: `${a.color}33`, color: M.ink }}>
                  <span className="truncate">{m}</span><span className="rounded px-1.5 text-[9px] font-extrabold" style={{ background: `${a.color}33`, color: a.color }}>RUN</span>
                </button>
              ))}
            </div>
            <p className="mt-1 text-[10px] font-extrabold tracking-[0.16em]" style={{ color: a.color }}>TOOLS I USE</p>
            <div className="flex flex-wrap gap-1">
              {(TOOLS[a.id] || []).map((x) => <span key={x} className="border px-2 py-0.5 text-[10px] font-semibold" style={{ borderColor: `${a.color}55`, background: `${a.color}14`, color: M.ink }}>{x}</span>)}
            </div>
            <p className="mt-1 text-[10px] font-extrabold tracking-[0.16em]" style={{ color: a.color }}>ACTIVE TASKS</p>
            <div className="min-h-0 flex-1 space-y-1 overflow-y-auto">
              {mine.length === 0 ? <p className="text-[11px]" style={{ color: M.mute }}>এখন কোনো কাজ নেই।</p> : mine.slice(0, 6).map((t) => (
                <p key={t.id} className="flex items-center gap-1.5 truncate text-[11px]" style={{ color: M.ink }}>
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
