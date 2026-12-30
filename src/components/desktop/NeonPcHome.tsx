/**
 * 🔒 Dec 22 2026 16:58 (owner MD YOUSUF KHAN OK, ROSE-PC-neon-demo-5): the NEON PC home — same system as the phone.
 * Middle column of the PC (the ☰ menu and the top bar stay; the chat on the right is DesktopRosePanel = TRANSCRIPT).
 * - Left: TEAM ON SCREEN — ROSE · MIRA · ARIN · ZAYAN · NAIRA, what each is doing now (agent_tasks), green = working.
 * - Centre: TEAM · MEMORY · INBOX · SETTINGS boxes, lines from the middle of each box meet at ONE point on the glass
 *   ball's edge, dots run on them; the ball shows the called agent's picture (faint, glass, two rings over it that turn
 *   with HIS voice), in her colour. Under it: who is speaking + wave, STOP/TALK · TAKE THE SCREEN · 🎤 (mic off/on).
 * - Bottom: TODAY'S WORK — what each did today, with times (tap = the team page to read all).
 * On top of the stage: a short Bangla line about the one on stage (ABOUT, changes by itself).
 * The whole stage is drawn once at 760 × 640 and scaled to the screen, so big screens get it big and small ones small.
 * Own file; App.tsx shows it instead of DesktopDashboard (kept unchanged).
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { AGENTS, type AgentTask } from '../../lib/agents';
import { BallRim } from '../home/BallRim';
import { AgentReport } from './AgentReport';
import { IRIS_INFO } from '../../lib/agentBrains/iris';
import { useStageAgent } from '../home/LiveAvatar';
import { isVoiceMuted, onVoiceMuted, setVoiceMuted } from '../../lib/voiceMute';
import { usePanelLight } from '../../hooks/usePanelLight';
import type { VoiceState } from '../../types/tiya';
import { PcThinking } from './PcThinking';

const EMO = '"Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif';
const BN = '০১২৩৪৫৬৭৮৯';
const bn = (s: string) => s.replace(/\d/g, (d) => BN[+d]);
const hm = (iso: string) => { const d = new Date(iso); return bn(`${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')}`); };

const SW = 760, SH = 640;
const BX = 20, BW = 160, BH = 46, BY = [210, 285, 360, 435];
const GX = 520, GY = 330, R = 150;
const JX = GX - R - 2, JY = GY;
// 🔒 Dec 22 2026 16:59 (owner): a short Bangla line on top of the stage — what the one on stage does (changes by itself)
const ABOUT: Record<string, [string, string]> = {
  rose: ['ROSE · দলের নেতা', 'আপনার কথা শুনে কাজটা বোঝে, তারপর ঠিক জনকে দেয়: লেখা ও উত্তর MIRA-কে, অর্ডার-কুরিয়ার-বিজ্ঞাপন ARIN-কে, ভিডিও-পোস্ট ZAYAN-কে, হিসাব-রিপোর্ট NAIRA-কে। সব শেষে আপনাকে জানায়।'],
  mira: ['MIRA · লেখা আর উত্তর', 'কাস্টমারের মেসেজ ও কমেন্টের উত্তর, অফারের পোস্ট, প্রশ্নোত্তর আর গল্প লেখে। পাঠানোর আগে আপনার হ্যাঁ নেয়।'],
  arin: ['ARIN · অর্ডার, কুরিয়ার, বিজ্ঞাপন', 'অর্ডার দেখে, দাম-স্টক মেলায়, কুরিয়ারে পাঠায়, ভুয়া অর্ডার ধরে, বিজ্ঞাপনের প্ল্যান বানায় — টাকা খরচ আপনার হ্যাঁ ছাড়া নয়।'],
  zayan: ['ZAYAN · ভিডিও আর সোশ্যাল', 'রিল আর ভিডিওর আইডিয়া, ক্যাপশন, টাইটেল, হ্যাশট্যাগ আর সপ্তাহের পোস্ট প্ল্যান বানায়।'],
  naira: ['NAIRA · হিসাব আর রিপোর্ট', 'হিসাব, খরচ আর লাভ মেলায়, ভুল খোঁজে, দিনের রিপোর্ট দেয়, আর বাকিদের লেখা পাঠানোর আগে চেক করে।'],
  iris: ['RAFI · নজরদারি', 'আপনার জন্য খোঁজ রাখে, নতুন সুযোগ আর সমস্যা খুঁজে জানায়।'],
};
const lineD = (i: number, bx = BX) => { const x0 = bx + BW, y0 = BY[i] + BH / 2; return `M${x0} ${y0} C ${x0 + 95} ${y0}, ${JX - 95} ${JY}, ${JX} ${JY}`; };

function useTodayTeam(userId: string) {
  const [rows, setRows] = useState<AgentTask[]>([]);
  useEffect(() => {
    let stop = false;
    const load = async () => {
      const a = new Date(); a.setHours(0, 0, 0, 0);
      const { data } = await supabase.from('agent_tasks').select('id,agent,title,status,created_at,updated_at')
        .eq('user_id', userId).gte('created_at', a.toISOString()).order('created_at', { ascending: false }).limit(120);
      if (!stop) setRows((data as AgentTask[]) || []);
    };
    void load();
    const iv = window.setInterval(() => { if (!document.hidden) void load(); }, 20000);
    return () => { stop = true; window.clearInterval(iv); };
  }, [userId]);
  return rows;
}

const MINE: [string, string] = ['ROSE · আপনার সঙ্গী', 'কথা বলুন, প্রশ্ন করুন, পড়াশোনা আর দিনের কাজে সাহায্য নিন']; // Dec 30 2026: Personal / Student
export const NeonPcHome: React.FC<{
  userId: string;
  voiceState: VoiceState;
  level: number;
  unread: number;
  business: boolean;
  onToggleVoice: () => void;
  onTeam: () => void;
  onMemory: () => void;
  onInbox: () => void;
  onSettings: () => void;
  onTakeScreen: () => void;
  /** 🔒 Dec 22 2026 17:14 (owner OK, demo 6): admin sees 6 (RAFI last, owner only); ☰ open = the menu takes the TEAM place */
  isAdmin?: boolean;
  hideTeam?: boolean;
}> = (p) => {
  const [light] = usePanelLight();
  const P = '#FF2E93';
  const ink = light ? '#1b1340' : '#f5f0ff';
  const mute = light ? '#5b5280' : '#b9b0d0';
  const card: React.CSSProperties = { borderRadius: 16, border: `1.5px solid ${light ? '#efd3e4' : '#5b3fa8'}`, background: light ? '#fffcfe' : 'rgba(22,10,44,.88)', boxShadow: light ? '0 2px 10px #e7c8de88' : '0 0 12px #7b4dff66' };
  const stage = useStageAgent();
  const C = stage.color || P;
  const vs = p.voiceState;
  const voiceOn = ['connecting', 'listening', 'thinking', 'speaking'].includes(vs);
  const [micMuted, setMicMuted] = useState(isVoiceMuted());
  useEffect(() => onVoiceMuted(setMicMuted), []);
  const lvl = Math.min(1, Math.max(0, p.level || 0));
  const label = vs === 'speaking' ? `${stage.name} SPEAKING` : vs === 'listening' ? (micMuted ? 'MIC OFF' : 'LISTENING...') : vs === 'thinking' ? 'THINKING...' : vs === 'connecting' ? 'CONNECTING...' : 'TAP TO TALK';
  const tasks = useTodayTeam(p.userId);
  const team = useMemo(() => {
    const list: Array<{ id: string; name: string; tag: string; color: string; photo: string; role: string }> = AGENTS.map((a) => ({ id: a.id, name: a.name, tag: a.id === 'rose' ? ' · নেতা' : '', color: a.color, photo: a.photo, role: a.role }));
    if (p.isAdmin) list.push({ id: 'iris', name: IRIS_INFO.name, tag: ' · শুধু আপনার', color: IRIS_INFO.color, photo: IRIS_INFO.photo, role: IRIS_INFO.role });
    return list.map((a) => {
      const mine = tasks.filter((t) => t.agent === a.id);
      const now = mine.find((t) => t.status === 'working' || t.status === 'queued' || t.status === 'checking');
      return { a, mine, now };
    });
  }, [tasks, p.isAdmin]);

  // scale the stage to the room it has (big screen = big, small = small)
  const box = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(1);
  // 🔒 Dec 22 2026 17:21 (owner): the 4 boxes sit at the far left of the free room, so the lines get longer and no gap is left
  const [bx, setBx] = useState(BX);
  useEffect(() => {
    const el = box.current; if (!el) return;
    const fit = () => { const kk = Math.max(0.45, Math.min(el.clientWidth / SW, el.clientHeight / SH)); setK(kk); setBx(BX - Math.max(0, Math.min(260, (el.clientWidth / kk - SW) / 2))); };
    fit();
    const ro = new ResizeObserver(fit); ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // rings turn only with HIS voice; wave jumps (one animation loop, no re-render)
  const ringA = useRef<SVGGElement>(null), ringB = useRef<SVGGElement>(null);
  // 🔒 Dec 22 2026 17:31 (owner OK): tap a card → that agent's own report on the stage (AgentReport.tsx)
  const [rep, setRep] = useState<string | null>(null);
  const closeRep = useCallback(() => setRep(null), []);
  const rim = useRef<SVGGElement>(null); // 🔒 Dec 22 2026: turning white rim (BallRim.tsx)
  const bars = useRef<Array<HTMLElement | null>>([]);
  const live = useRef({ me: 0, any: 0 });
  live.current = { me: voiceOn && vs !== 'speaking' && !micMuted ? lvl : 0, any: voiceOn ? (vs === 'speaking' ? 0.45 : lvl) : 0 };
  useEffect(() => {
    let raf = 0, rimA = 0, a = 0, b = 0, sm = 0, last = performance.now();
    const tick = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000); last = t;
      sm += (live.current.me - sm) * 0.25;
      const sp = sm > 0.03 ? 40 + sm * 520 : 0;
      a += sp * dt; b -= sp * 0.8 * dt;
      ringA.current?.setAttribute('transform', `rotate(${a % 360} ${GX} ${GY})`);
      ringB.current?.setAttribute('transform', `rotate(${b % 360} ${GX} ${GY})`);
      rimA += (22 + Math.min(1, live.current.any * 1.6) * 260) * dt; rim.current?.setAttribute('transform', `rotate(${rimA % 360} ${GX} ${GY})`);
      const v = live.current.any;
      bars.current.forEach((el, i) => {
        if (!el) return;
        const base = Math.sin((Math.PI * i) / 29);
        el.style.height = `${(v > 0.02 ? 3 + 26 * Math.min(1, v * 1.6) * base * (0.35 + 0.65 * Math.random()) : 3 + 2 * base).toFixed(1)}px`;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const boxes: Array<{ n: string; c: string; e: string; badge?: number; go: () => void }> = [
    { n: 'TEAM', c: '#2F8BFF', e: '👥', go: p.onTeam },
    { n: 'MEMORY', c: '#1FD07A', e: '💡', go: p.onMemory },
    { n: 'INBOX', c: '#FF8A00', e: '✉️', badge: p.business ? p.unread : 0, go: p.onInbox },
    { n: 'SETTINGS', c: '#7B4DFF', e: '⚙️', go: p.onSettings },
  ];
  const glowBox = (c: string): React.CSSProperties => light
    ? { border: `2.5px solid ${c}`, background: `linear-gradient(180deg,#fff,${c}26), #fff`, boxShadow: `0 0 10px ${c}77` }
    : { border: `2.5px solid ${c}`, background: `linear-gradient(180deg,${c}55,${c}22), #0b0618`, boxShadow: `0 0 10px ${c}, 0 0 22px ${c}aa, inset 0 0 12px ${c}88` };
  const emo = (e: string, s = 18) => <span aria-hidden="true" style={{ fontSize: s, lineHeight: 1, fontFamily: EMO }}>{e}</span>;
  const pill = (bd: string): React.CSSProperties => ({ height: 42, borderRadius: 21, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontWeight: 800, fontSize: 14, border: `2.5px solid ${bd}`, boxShadow: `0 0 12px ${bd}`, color: light ? bd : '#fff', background: light ? '#fff' : '#12040f' });

  return (
    <div data-testid="neon-pc-home" className="relative flex h-full min-h-0 flex-col gap-3 overflow-hidden p-1" style={{ color: ink }}>
      <PcThinking light={light} />{/* Dec 23 2026 (owner OK): live steps while ROSE works on the PC */}
      <div className="flex min-h-0 flex-1 gap-3">
        {/* TEAM ON SCREEN */}
        {!p.hideTeam && p.business && <div className="flex w-[250px] shrink-0 flex-col p-3" style={card}>
          <b className="text-[12px] tracking-[0.12em]" style={{ color: P }}>● TEAM ON SCREEN</b>
          <div className="mt-2 flex min-h-0 flex-1 flex-col justify-around gap-2">
            {team.map(({ a, mine, now }) => (
              <button key={a.id} type="button" onClick={() => setRep(rep === a.id ? null : a.id)} data-testid={`pc-team-${a.id}`} className="flex items-center gap-2.5 px-2.5 py-2.5 text-left"
                style={{ borderRadius: 13, border: `2px solid ${a.color}`, background: `linear-gradient(90deg, ${a.color}2e, transparent)`, boxShadow: rep === a.id ? `0 0 0 3px ${a.color}66, 0 0 18px ${a.color}` : stage.id === a.id ? `0 0 14px ${a.color}` : 'none' }}>
                <img src={a.photo} alt="" className="h-11 w-11 shrink-0 object-cover" style={{ borderRadius: '50%', border: `2px solid ${a.color}`, boxShadow: `0 0 10px ${a.color}`, background: '#fff' }} />
                <span className="min-w-0 flex-1">
                  <b className="block text-[14px]">{a.name}<span className="text-[12px] font-semibold" style={{ color: a.color }}>{a.tag}</span></b>
                  <small className="block truncate text-[11px]" style={{ color: mute }}>{now ? now.title : mine.length ? `আজ ${bn(String(mine.length))}টা কাজ` : a.role}</small>
                </span>
                <i style={{ width: 9, height: 9, borderRadius: '50%', background: now ? '#22c55e' : '#94a3b8', boxShadow: now ? '0 0 6px #22c55e' : 'none' }} />
              </button>
            ))}
          </div>
        </div>}

        {rep && (() => { const x = team.find((t) => t.a.id === rep)?.a; if (!x) return null; const ab = ABOUT[x.id] || [x.name, x.role]; return (
          <div className="min-h-0 min-w-0 flex-1"><AgentReport userId={p.userId} agent={{ id: x.id, name: x.name, color: x.color, photo: x.photo, title: ab[0], line: ab[1] }} light={light} onClose={closeRep} /></div>); })()}
        {/* STAGE (scaled to the screen) */}
        <div ref={box} className="relative min-h-0 min-w-0 flex-1 overflow-hidden" style={rep ? { display: 'none' } : undefined}>
          <div className="absolute left-1/2 top-1/2" style={{ width: SW, height: SH, transform: `translate(-50%,-50%) scale(${k})` }}>
            <div className="absolute text-center" style={{ left: 30, top: 8, width: SW - 60 }}>
              <b className="text-[17px]" style={{ color: C }}>{(p.business ? ABOUT[stage.id] || ABOUT.rose : MINE)[0]}</b>
              <p className="mx-auto mt-1 max-w-[640px] text-[14px] leading-relaxed" style={{ color: ink }}>{(p.business ? ABOUT[stage.id] || ABOUT.rose : MINE)[1]}</p>
            </div>
            <svg width={SW} height={SH} className="absolute inset-0 overflow-visible" aria-hidden="true">
              {boxes.map((b, i) => {
                const d = lineD(i, bx);
                const dur = voiceOn ? 1.6 + i * 0.15 : 3.2 + i * 0.2;
                return (
                  <g key={b.n}>
                    <path d={d} stroke={b.c} strokeOpacity={light ? 0.35 : 0.6} strokeWidth="13" fill="none" style={{ filter: 'blur(4px)' }} />
                    <path d={d} stroke={b.c} strokeWidth="5" fill="none" strokeLinecap="round" />
                    <path d={d} stroke="#fff" strokeOpacity={light ? 0.6 : 0.95} strokeWidth="1.5" fill="none" />
                    <circle cx={bx + BW} cy={BY[i] + BH / 2} r="4" fill={b.c} stroke="#fff" strokeWidth="1.2" />
                    {Array.from({ length: voiceOn ? 2 : 1 }, (_, n) => (
                      <circle key={n} r="3.6" fill="#fff" style={{ filter: `drop-shadow(0 0 5px ${b.c})` }}>
                        <animateMotion dur={`${dur}s`} begin={`${(n * dur) / 2}s`} repeatCount="indefinite" path={d} />
                      </circle>
                    ))}
                  </g>
                );
              })}
            </svg>
            <div aria-hidden="true" className="pointer-events-none absolute" style={{ left: GX - R - 40, top: GY - R - 40, width: 2 * R + 80, height: 2 * R + 80, borderRadius: '50%', background: `radial-gradient(circle, ${C}66 0, transparent 66%)` }} />
            <button type="button" onClick={p.onToggleVoice} data-testid="pc-ball" aria-label={voiceOn ? `Stop ${stage.name}` : `Talk with ${stage.name}`} className="absolute overflow-hidden active:scale-95"
              style={{ left: GX - R, top: GY - R, width: 2 * R, height: 2 * R, borderRadius: '50%', border: '3px solid #ffffffd0', outline: `2px solid ${C}`,
                boxShadow: `0 0 20px ${C}, 0 0 44px ${C}99, inset 0 0 30px ${C}`, background: light ? `radial-gradient(circle at 40% 35%,#fff,${C}33 60%,${C}88)` : `radial-gradient(circle at 40% 35%,#5a2a8a,#1c0a3a 60%,${C}55)` }}>
              <img src={stage.photo} alt="" draggable={false} className="h-full w-full" style={{ objectFit: 'cover', opacity: 0.9, WebkitMaskImage: 'radial-gradient(circle,#000 58%,transparent 74%)', maskImage: 'radial-gradient(circle,#000 58%,transparent 74%)' }} />
              <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" style={{ opacity: 0.3 }} aria-hidden="true">
                {[17, 33].map((r) => <ellipse key={r} cx="50" cy="50" rx={r} ry="50" fill="none" stroke="#fff" strokeWidth=".5" />)}
                {[17, 33].map((r) => <ellipse key={'h' + r} cx="50" cy="50" rx="50" ry={r} fill="none" stroke="#fff" strokeWidth=".5" />)}
              </svg>
              <i aria-hidden="true" style={{ position: 'absolute', left: '14%', top: '9%', width: '38%', height: '20%', borderRadius: '50%', background: 'linear-gradient(180deg,#ffffffaa,#fff0)', transform: 'rotate(-25deg)' }} />
            </button>
            <svg width={SW} height={SH} className="pointer-events-none absolute inset-0" aria-hidden="true">
              <BallRim ref={rim} cx={GX} cy={GY} r={R} color={C} w={5} />
              <g ref={ringA}><ellipse cx={GX} cy={GY} rx={R + 50} ry={32} fill="none" stroke={C} strokeWidth="2.4" transform={`rotate(-28 ${GX} ${GY})`} style={{ filter: `drop-shadow(0 0 6px ${C})` }} /></g>
              <g ref={ringB}><ellipse cx={GX} cy={GY} rx={R + 40} ry={24} fill="none" stroke="#c45cff" strokeWidth="1.8" transform={`rotate(18 ${GX} ${GY})`} style={{ filter: 'drop-shadow(0 0 4px #c45cff)' }} /></g>
              <circle cx={JX} cy={JY} r="6" fill="#fff" stroke={C} strokeWidth="2.5" style={{ filter: `drop-shadow(0 0 6px ${C})` }} />
            </svg>
            {boxes.map((b, i) => (
              <button key={b.n} type="button" onClick={b.go} data-testid={`pc-box-${b.n.toLowerCase()}`} className="absolute flex items-center gap-2.5 px-3 active:scale-95"
                style={{ left: bx, top: BY[i], width: BW, height: BH, borderRadius: 13, ...glowBox(b.c) }}>
                {emo(b.e)}
                <b className="text-[13.5px]" style={{ color: light ? '#1b1340' : '#fff' }}>{b.n}</b>
                {Boolean(b.badge) && <b style={{ position: 'absolute', right: -8, top: -10, minWidth: 21, height: 21, padding: '0 4px', borderRadius: 11, background: '#ff1f4b', color: '#fff', fontSize: 11, display: 'grid', placeItems: 'center', border: '1.5px solid #fff' }}>{(b.badge || 0) > 99 ? '99+' : b.badge}</b>}
              </button>
            ))}
            <div className="absolute text-center" style={{ left: GX - 170, top: GY + R + 16, width: 340 }}>
              <b className="text-[13px] tracking-[0.06em]" style={{ color: C }}>● {label}</b>
              <div className="mt-1 flex h-[30px] items-center justify-center gap-[3px]" aria-hidden="true">
                {Array.from({ length: 30 }, (_, i) => <i key={i} ref={(el) => { bars.current[i] = el; }} style={{ width: 3, height: 4, borderRadius: 2, background: C, boxShadow: light ? 'none' : `0 0 4px ${C}`, transition: 'height .07s' }} />)}
              </div>
            </div>
            <div className="absolute flex items-center justify-center gap-3" style={{ left: GX - 230, top: GY + R + 86, width: 460 }}>
              <button type="button" onClick={p.onToggleVoice} data-testid="pc-stop" style={{ ...pill(P), width: 130, ...(light ? { background: 'linear-gradient(180deg,#ffd6ea,#ffb0d6)' } : {}) }}>
                {voiceOn ? <i style={{ width: 12, height: 12, borderRadius: 2, background: P }} /> : <span style={{ fontSize: 12 }}>▶</span>}{voiceOn ? 'STOP' : 'TALK'}
              </button>
              {p.business && <button type="button" onClick={p.onTakeScreen} data-testid="pc-take-screen" style={{ ...pill('#7B4DFF'), width: 210 }}>{emo('🖥️', 16)} TAKE THE SCREEN</button>}
              <button type="button" onClick={() => setVoiceMuted(!micMuted)} aria-label={micMuted ? 'Mic off, tap to turn on' : 'Turn my mic off'} className="relative grid place-items-center"
                style={{ width: 44, height: 44, borderRadius: 22, border: '2px solid #7b4dff', background: light ? '#fff' : '#120826', boxShadow: micMuted ? '0 0 0 2px #e11d48, 0 0 10px #e11d48' : '0 0 10px #7b4dff' }}>
                {emo('🎙️', 19)}
                {micMuted && <i aria-hidden="true" style={{ position: 'absolute', width: 26, height: 2.5, background: '#e11d48', transform: 'rotate(-45deg)' }} />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* TODAY'S WORK · business only (Dec 30 2026) */}
      {p.business && <div className="shrink-0">
        <div className="flex justify-between px-1">
          <b className="text-[12px] tracking-[0.12em]" style={{ color: P }}>● TODAY&apos;S WORK — কে আজ কী করলো</b>
          <button type="button" onClick={p.onTeam} className="text-[12px]" style={{ color: mute }}>চাপ দিলে পুরোটা পড়া যাবে ›</button>
        </div>
        <div className="mt-1.5 grid gap-2.5" style={{ gridTemplateColumns: `repeat(${team.length}, minmax(0,1fr))` }}>
          {team.map(({ a, mine }) => (
            <button key={a.id} type="button" onClick={() => setRep(a.id)} data-testid={`pc-work-${a.id}`} className="min-w-0 p-2.5 text-left text-[12px]" style={{ ...card, borderRadius: 14, borderTop: `4px solid ${a.color}`, ...(rep === a.id ? { boxShadow: `0 0 0 2px ${a.color}` } : {}) }}>
              <b style={{ color: a.color }}>{a.name}</b>
              {mine.length ? mine.slice(0, 3).map((t) => (
                <div key={t.id} className="mt-1 flex gap-1.5"><i className="shrink-0 not-italic" style={{ color: mute, minWidth: 34 }}>{hm((t as unknown as { created_at: string }).created_at)}</i><span className="truncate">{t.title}</span></div>
              )) : <div className="mt-1" style={{ color: mute }}>আজ এখনো কাজ নেই</div>}
            </button>
          ))}
        </div>
      </div>}
    </div>
  );
};

export default NeonPcHome;
