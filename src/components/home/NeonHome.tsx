import { PcButton, PcCard } from '../PcMode'; // 🔒 Jan 1 2027 (owner OK)
import { BoldText } from '../chat/BoldText'; // 🔒 Jan 1 2027: no ** on the screen
/**
 * 🔒 Dec 22 2026 (owner MD YOUSUF KHAN, OK on ROSE-phone-home-demo-10 + his reference picture "সেম টু সেম"):
 * the NEON phone home. Same for Personal, Student and Business. Own file; App.tsx shows it instead of PhoneHome
 * (PhoneHome.tsx is kept unchanged).
 * - Header: MY ROSE BD logo (black rose on white) · ROSE · | · (admin: crown, RAFI) · ☀/🌙 · 🔔 · 🎤 · 📷.
 *   🎤 at the top = his mic OFF/ON: OFF = ROSE does not hear him but still talks.
 * - TRANSCRIPT: the last lines of the talk (same messages as CHATS), newest at the bottom.
 * - Stage: four boxes TEAM · MEMORY · INBOX · SETTINGS. A neon line leaves the MIDDLE of each box's right edge and all
 *   four meet at ONE point on the ball's round edge (they never go inside the ball). Light dots run along the lines
 *   while ROSE is working (more and faster on the line of the job being done).
 * - Ball: glass ball with the called agent's picture, in that agent's colour (ROSE pink, MIRA teal, RAFI red…).
 *   Tap the ball = talk / stop.
 * - LISTENING… + voice wave, small STOP (TALK when off). (Dec 22 15:28: the round mic beside it left — same as the top 🎤.)
 * - TODAY NEWS (main news, tap = news view) and TODAY TASKS (his open tasks for today).
 */
import { BallRim } from './BallRim';
import React, { useEffect, useMemo, useState } from 'react';
import { ChatMessage, PhoneAction, SettingsPageId, TiyaSettings, VoiceState } from '../../types/tiya';
import { ActionConfirmCard } from '../ActionConfirmCard';
import { IrisButton } from '../iris/IrisButton';
import { useStageAgent } from './LiveAvatar';
import { isVoiceMuted, onVoiceMuted, setVoiceMuted } from '../../lib/voiceMute';
import { typedPart, useVoiceCaptions } from '../../lib/voiceCaptions';
import { usePanelLight } from '../../hooks/usePanelLight';
import { WorkNowCard } from '../WorkNowCard';
import { useWorkNow } from '../../lib/workNow';
import { supabase } from '../../lib/supabase';
import { fetchNews, openNewsView } from '../../lib/newsLive';

const LOGO = '/brand/myrosebd-logo.jpg?v=1';
const EMO = '"Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif';
const BN = '০১২৩৪৫৬৭৮৯';
const bn = (s: string | number) => String(s).replace(/\d/g, (d) => BN[+d]);

interface Props {
  settings: TiyaSettings;
  voiceState: VoiceState;
  errorLabel: string;
  errorDetail: string;
  audioLevel: number;
  messages: ChatMessage[];
  actionLinks: Record<string, string>;
  unreadNotifications: number;
  isAdmin: boolean;
  canUseWithoutKey?: boolean;
  accountMode?: string | null;
  userId?: string | null;
  onToggleVoice: () => void;
  onOpenConnections: () => void;
  onOpenNotifications: () => void;
  onOpenAdmin: () => void;
  onOpenChat: () => void;
  onOpenTools: () => void;
  onOpenMore: () => void;
  onGo: (page: SettingsPageId, sub?: string | null) => void;
  onAsk?: (q: string) => void;
  onConfirmAction: (msgId: string, action: PhoneAction) => void;
  onCancelAction: (msgId: string) => void;
  onOpenMotivation?: () => void;
  onOpenHome?: () => void;
  onOpenChatHistory?: () => void;
  cameraOn?: boolean;
  onToggleCamera?: () => void;
}

// ---- stage geometry (one 360 × 236 drawing, scaled to the phone's width) ----
const VW = 360, VH = 236;
const BX = 10, BW = 92, BH = 34;
const BY = [24, 76, 128, 180];
const GX = 272, GY = 118, R = 62;
const JX = GX - R - 1, JY = GY; // the one joint on the ball's edge
const lineD = (i: number) => {
  const x0 = BX + BW, y0 = BY[i] + BH / 2; // exact middle of the box's right edge
  return `M${x0} ${y0} C ${x0 + 52} ${y0}, ${JX - 52} ${JY}, ${JX} ${JY}`;
};
const pct = (v: number, of: number) => `${(v / of) * 100}%`;

function hm(ts: number) {
  const d = new Date(ts);
  const h = d.getHours() % 12 || 12;
  return `${h}:${String(d.getMinutes()).padStart(2, '0')}`;
}

/** main news titles, kept 30 min so the home doesn't ask again on every visit */
function useHomeNews() {
  const [list, setList] = useState<string[]>(() => {
    try {
      const c = JSON.parse(sessionStorage.getItem('rose_home_news') || 'null') as { at: number; t: string[] } | null;
      return c && Date.now() - c.at < 30 * 60000 ? c.t : [];
    } catch { return []; }
  });
  useEffect(() => {
    if (list.length) return;
    let stop = false;
    void fetchNews('').then((r) => {
      if (stop || !r.ok) return;
      const t = r.stories.slice(0, 2).map((s) => s.title).filter(Boolean);
      setList(t);
      try { sessionStorage.setItem('rose_home_news', JSON.stringify({ at: Date.now(), t })); } catch { /* ignore */ }
    }).catch(() => undefined);
    return () => { stop = true; };
  }, [list.length]);
  return list;
}

/** his own open tasks for today (user_tasks is his own rows only — RLS) */
function useTodayTasks(userId: string | null | undefined) {
  const [rows, setRows] = useState<{ total: number; done: number; next: string[] }>({ total: 0, done: 0, next: [] });
  useEffect(() => {
    if (!userId) return;
    let stop = false;
    const look = async () => {
      const a = new Date(); a.setHours(0, 0, 0, 0);
      const b = new Date(a.getTime() + 864e5);
      const { data } = await supabase.from('user_tasks').select('title,done,remind_at,due_at')
        .eq('user_id', userId).gte('due_at', a.toISOString()).lt('due_at', b.toISOString()).order('due_at').limit(20);
      if (stop) return;
      const list = (data as Array<{ title: string; done: boolean }> | null) || [];
      setRows({ total: list.length, done: list.filter((x) => x.done).length, next: list.filter((x) => !x.done).slice(0, 2).map((x) => x.title) });
    };
    void look();
    const iv = window.setInterval(() => { if (!document.hidden) void look(); }, 60000);
    return () => { stop = true; window.clearInterval(iv); };
  }, [userId]);
  return rows;
}

const Petal: React.FC<{ x: number; y: number; r: number; s: number; o: number; d: number; still: boolean }> = ({ x, y, r, s, o, d, still }) => (
  <svg aria-hidden="true" width={s} height={s * 0.62} viewBox="0 0 20 12"
    style={{ position: 'absolute', left: pct(x, VW), top: pct(y, VH), opacity: o, transform: `rotate(${r}deg)`, filter: 'drop-shadow(0 0 4px #FF2E93)', animation: still ? undefined : `nh-float 6s ease-in-out ${d}s infinite` }}>
    <path d="M1 6C5 -1 15 -1 19 6 15 12 5 12 1 6z" fill="#FF4FA3" />
  </svg>
);

export const NeonHome: React.FC<Props> = (p) => {
  const [light, flipLight] = usePanelLight();
  const P = '#FF2E93';
  const ink = light ? '#1b1340' : '#f5f0ff';
  const mute = light ? '#4b4270' : '#d8d0ee';
  const still = Boolean(p.settings.reduceMotion);

  const [micMuted, setMicMuted] = useState(isVoiceMuted());
  useEffect(() => onVoiceMuted(setMicMuted), []);
  const vs = p.voiceState;
  const voiceOn = ['connecting', 'listening', 'thinking', 'speaking'].includes(vs);
  const hasKey = Boolean(p.settings.apiKey.trim()) || Boolean(p.canUseWithoutKey);
  const business = p.isAdmin || p.accountMode === 'business';
  const lvl = Math.min(1, Math.max(0, p.audioLevel || 0));
  const stage = useStageAgent();
  const C = stage.color || P;

  const label = vs === 'connecting' ? 'CONNECTING...' : vs === 'listening' ? (micMuted ? 'MIC OFF' : 'LISTENING...') : vs === 'thinking' ? 'THINKING...'
    : vs === 'speaking' ? `${stage.name} SPEAKING` : vs === 'error' ? (p.errorLabel || 'ERROR').toUpperCase() : `TAP TO TALK`;

  // transcript: the last lines (same messages as CHATS) + his live words
  const captions = useVoiceCaptions();
  const lines = useMemo(() => {
    const out = p.messages.filter((m) => (m.role === 'user' || m.role === 'assistant') && m.text.trim()).slice(-6)
      .map((m) => ({ id: m.id, me: m.role === 'user', at: m.timestamp, who: m.role === 'user' ? 'YOU' : (m.agent || stage.name || 'ROSE').toUpperCase(),
        text: (m.role === 'assistant' && m.source === 'voice' ? typedPart(m.text, captions) : m.text).trim() }))
      .filter((m) => m.text);
    const heard = voiceOn ? captions.userLive.trim() : '';
    if (heard) out.push({ id: 'live', me: true, at: Date.now(), who: 'YOU', text: heard });
    return out;
  }, [p.messages, captions, voiceOn, stage.name]);
  const endRef = React.useRef<HTMLDivElement>(null);
  const work = useWorkNow();
  useEffect(() => { endRef.current?.scrollIntoView({ block: 'end' }); }, [lines, work?.id, work?.steps.length, work?.end]);

  const pending = useMemo(() => {
    for (let i = p.messages.length - 1; i >= 0; i--) {
      const m = p.messages[i];
      if (m.pendingAction && (m.actionStatus === 'pending' || !m.actionStatus)) return m;
    }
    return null;
  }, [p.messages]);

  // 🔒 Dec 22 2026 15:15 (owner: "রিংগুলো আমার সাউন্ড শুনে ঘুরতে থাকবে … ডটগুলো আরো বেশি লাফায়"): the two rings turn
  // only with HIS voice (never with ROSE's), the louder the faster; the wave bars jump with the voice
  const ringA = React.useRef<SVGGElement>(null);
  const rim = React.useRef<SVGGElement>(null); // 🔒 Dec 22 2026: turning white rim (BallRim.tsx)
  const ringB = React.useRef<SVGGElement>(null);
  const bars = React.useRef<Array<HTMLElement | null>>([]);
  const live = React.useRef({ me: 0, any: 0 });
  live.current = { me: voiceOn && vs !== 'speaking' && !micMuted ? lvl : 0, any: voiceOn ? (vs === 'speaking' ? 0.45 : lvl) : 0 };
  useEffect(() => {
    if (still) return;
    let raf = 0, rimA = 0, a = 0, b = 0, sm = 0, last = performance.now();
    const tick = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000); last = t;
      const me = live.current.me;
      sm += (me - sm) * 0.25;
      const sp = sm > 0.03 ? 40 + sm * 520 : 0; // degrees per second
      a += sp * dt; b -= sp * 0.8 * dt;
      ringA.current?.setAttribute('transform', `rotate(${a % 360} ${GX} ${GY})`);
      ringB.current?.setAttribute('transform', `rotate(${b % 360} ${GX} ${GY})`);
      rimA += (22 + Math.min(1, live.current.any * 1.6) * 260) * dt; rim.current?.setAttribute('transform', `rotate(${rimA % 360} ${GX} ${GY})`);
      const v = live.current.any;
      bars.current.forEach((el, k) => {
        if (!el) return;
        const base = Math.sin((Math.PI * k) / 21);
        const h = v > 0.02 ? 3 + 26 * Math.min(1, v * 1.6) * base * (0.35 + 0.65 * Math.random()) : 3 + 2 * base;
        el.style.height = `${h.toFixed(1)}px`;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [still]);

  const news = useHomeNews();
  const tasks = useTodayTasks(p.userId);

  const boxes: Array<{ n: string; c: string; e: string; badge?: number; go: () => void }> = [
    { n: 'TEAM', c: '#2F8BFF', e: '👥', go: () => (business ? p.onGo('workspace', 'team') : p.onGo('voice_language' as SettingsPageId)) },
    { n: 'MEMORY', c: '#1FD07A', e: '💡', go: () => p.onGo('chats_memory' as SettingsPageId) },
    // 🔒 Dec 22 2026 15:28 (owner OK, no double buttons): Personal/Student INBOX = the talk (CHATS), the bell keeps notifications;
    // SETTINGS opens the menu with ROSE's settings already open (ME = the menu + account)
    { n: 'INBOX', c: '#FF8A00', e: '✉️', badge: business ? p.unreadNotifications : 0, go: () => (business ? p.onGo('workspace', 'page_inbox') : p.onOpenChat()) },
    { n: 'SETTINGS', c: '#7B4DFF', e: '⚙️', go: () => { try { sessionStorage.setItem('rose_nav_path', JSON.stringify(business ? ['grp:rose'] : [])); } catch { /* ignore */ } p.onOpenMore(); } },
  ];
  // which line carries data now: talking → all; thinking → TEAM (the team is working); idle → slow
  const busy = vs === 'thinking' || vs === 'speaking' || vs === 'listening';

  const hb: React.CSSProperties = {
    width: 36, height: 36, borderRadius: 11, display: 'grid', placeItems: 'center', position: 'relative', flex: 'none',
    border: `1.5px solid ${light ? '#cdbff0' : '#6a4cc8'}`, background: light ? 'linear-gradient(180deg,#fff,#f1ebff)' : 'linear-gradient(180deg,#26144e,#120826)',
    boxShadow: light ? '0 2px 6px #b9a6ee77' : '0 0 9px #7b4dffaa, inset 0 0 7px #7b4dff55',
  };
  const emo = (e: string, s = 19) => <span aria-hidden="true" style={{ fontSize: s, lineHeight: 1, fontFamily: EMO }}>{e}</span>;
  const off = (on: boolean) => (on ? { boxShadow: `0 0 0 2px #e11d48, 0 0 10px #e11d48` } : {});
  const glowBox = (c: string): React.CSSProperties => light
    ? { border: `2.5px solid ${c}`, background: `linear-gradient(180deg,#fff,${c}26), #fff`, boxShadow: `0 0 10px ${c}77, inset 0 0 8px ${c}33` }
    : { border: `2.5px solid ${c}`, background: `linear-gradient(180deg,${c}55,${c}22), #0b0618`, boxShadow: `0 0 10px ${c}, 0 0 22px ${c}aa, inset 0 0 12px ${c}88` };
  const card: React.CSSProperties = {
    borderRadius: 15, border: `1.5px solid ${light ? '#eadcf2' : '#5b3fa8'}`, background: light ? '#fffcfe' : 'rgba(22,10,44,.88)',
    boxShadow: light ? '0 2px 10px #e7c8de88' : '0 0 12px #7b4dff66', padding: '9px 11px', textAlign: 'left', minWidth: 0,
  };
  const micBtn = () => setVoiceMuted(!micMuted);

  return (
    <div data-testid="phone-home" className="relative flex h-full min-h-0 flex-1 flex-col overflow-hidden"
      style={{ color: ink, background: light
        ? 'radial-gradient(90% 40% at 0% 55%,#ffd6ec 0,transparent 60%),radial-gradient(90% 35% at 100% 95%,#ffc9e5 0,transparent 60%),#fff6fb'
        : 'radial-gradient(70% 30% at 0% 52%,#3a14a088 0,transparent 60%),radial-gradient(90% 30% at 50% 100%,#ff2e9355 0,transparent 60%),#04020b' }}>
      <style>{`
        @keyframes nh-float{0%,100%{translate:0 0}50%{translate:4px -7px}}
        @keyframes nh-glow{0%,100%{opacity:.75}50%{opacity:1}}
      `}</style>

      {/* header: logo · ROSE · | · (admin) · ☀ · 🔔 · 🎤 · 📷 */}
      <header className="relative z-10 flex shrink-0 items-center gap-1.5 px-3 pt-[env(safe-area-inset-top)] [min-height:calc(3.6rem+env(safe-area-inset-top))]"
        style={{ borderBottom: `2.5px solid ${P}`, boxShadow: `0 6px 14px -8px ${P}` }}>
        <img src={LOGO} alt="MY ROSE BD" width={34} height={34} style={{ width: 34, height: 34, borderRadius: '50%', background: '#fff', flex: 'none', boxShadow: `0 0 8px ${P}88` }} />
        <b className="min-w-0 overflow-hidden whitespace-nowrap text-[18px] font-extrabold tracking-[0.08em]" style={{ marginLeft: 4 }}>{(p.settings.assistantName.trim() || 'ROSE').toUpperCase()}</b>
        <i aria-hidden="true" style={{ width: 2, height: 22, background: P, opacity: 0.7, margin: '0 auto 0 8px' }} />
        {p.isAdmin && (
          <button type="button" onClick={p.onOpenAdmin} data-testid="home-admin-bar" aria-label="Admin" style={hb}>{emo('👑', 17)}</button>
        )}
        {p.isAdmin && <IrisButton icon />}
        <button type="button" onClick={flipLight} aria-label={light ? 'Dark' : 'Light'} style={hb}>{emo(light ? '🌙' : '☀️')}</button>
        <button type="button" onClick={p.onOpenNotifications} aria-label="Notifications" data-testid="notifications-bell-button" style={hb}>
          {emo('🔔')}
          {p.unreadNotifications > 0 && (
            <b data-testid="notifications-unread-count" style={{ position: 'absolute', top: -7, right: -7, minWidth: 18, height: 18, padding: '0 4px', borderRadius: 9, background: '#ff1f4b', color: '#fff', fontSize: 10.5, display: 'grid', placeItems: 'center' }}>
              {p.unreadNotifications > 99 ? '99+' : p.unreadNotifications}
            </b>
          )}
        </button>
        <button type="button" onClick={micBtn} data-testid="home-mic-button" aria-label={micMuted ? 'Mic off — ROSE talks, does not hear you. Tap to turn on' : 'Turn my mic off'} style={{ ...hb, ...off(micMuted) }}>
          {emo('🎙️')}
          {micMuted && <i aria-hidden="true" style={{ position: 'absolute', width: 26, height: 2.5, background: '#e11d48', transform: 'rotate(-45deg)' }} />}
        </button>
        {p.onToggleCamera && (
          <button type="button" onClick={p.onToggleCamera} data-testid="home-camera-button" aria-label={p.cameraOn ? 'Turn camera off' : 'Turn camera on'} style={{ ...hb, ...(p.cameraOn ? { boxShadow: `0 0 0 2px ${P}, 0 0 10px ${P}` } : {}) }}>
            {emo('📷')}
          </button>
        )}
        <PcButton userId={p.userId} style={hb} voiceOn={voiceOn} talk={p.onToggleVoice} tight={p.isAdmin} />
      </header>

      {/* TRANSCRIPT */}
      <div className="flex min-h-[90px] flex-1 flex-col overflow-hidden px-3 pt-2">
        <div className="flex shrink-0 items-center justify-between text-[14px] font-extrabold">
          <span style={{ color: P }}>● TRANSCRIPT</span>
          <button type="button" onClick={p.onOpenChat} className="text-[12.5px]" style={{ color: ink }}><span style={{ color: P, animation: still ? undefined : 'nh-glow 1.6s infinite' }}>●</span> Live</button>
        </div>
        <div className="mt-2 flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto pb-1 text-[13.5px] leading-snug">
          <PcCard light={light} />
          {lines.length === 0 && (
            <div className="m-auto text-center text-[12.5px]" style={{ color: mute }}>বলটা ছুঁয়ে কথা বলুন — এখানে কথাগুলো দেখা যাবে</div>
          )}
          {lines.map((m) => (
            <div key={m.id} style={{
              alignSelf: m.me ? 'flex-end' : 'flex-start', maxWidth: m.me ? '78%' : '86%', borderRadius: 15, padding: '7px 12px',
              border: `1.5px solid ${light ? '#f4b6d4' : '#5b3fa8'}`, borderLeft: m.me ? undefined : `4px solid ${C}`,
              background: light ? '#ffe3f0' : 'rgba(26,14,52,.85)', boxShadow: light ? 'none' : '0 0 10px #7b4dff55',
            }}>
              <div className="whitespace-pre-wrap break-words"><BoldText text={m.text} /></div>
              <div className="text-[10.5px]" style={{ color: m.me ? mute : C, fontWeight: m.me ? 500 : 700, textAlign: m.me ? 'right' : 'left' }}>{m.who} · {hm(m.at)}</div>
            </div>
          ))}
          <WorkNowCard light={light} className="mt-2" />{/* 🔒 Dec 27 2026 (owner OK): what she works on now */}
          <div ref={endRef} />
        </div>
      </div>

      {/* STAGE: four boxes → lines → one joint on the ball's edge */}
      <div className="relative shrink-0" style={{ width: '100%', aspectRatio: `${VW} / ${VH}`, maxHeight: 250 }}>
        <svg viewBox={`0 0 ${VW} ${VH}`} className="absolute inset-0 h-full w-full" aria-hidden="true">
          {boxes.map((b, i) => {
            const d = lineD(i);
            const dots = busy ? 2 : 1;
            const dur = busy ? 1.6 + i * 0.15 : 3.2 + i * 0.2;
            return (
              <g key={b.n}>
                <path d={d} stroke={b.c} strokeOpacity={light ? 0.35 : 0.6} strokeWidth="12" fill="none" style={{ filter: 'blur(4px)' }} />
                <path d={d} stroke={b.c} strokeWidth="4.6" fill="none" strokeLinecap="round" />
                <path d={d} stroke="#fff" strokeOpacity={light ? 0.6 : 0.95} strokeWidth="1.5" fill="none" />
                <circle cx={BX + BW} cy={BY[i] + BH / 2} r="3.6" fill={b.c} stroke="#fff" strokeWidth="1.2" />
                {!still && Array.from({ length: dots }, (_, k) => (
                  <circle key={k} r="3.3" fill="#fff" style={{ filter: `drop-shadow(0 0 4px ${b.c}) drop-shadow(0 0 7px ${b.c})` }}>
                    <animateMotion dur={`${dur}s`} begin={`${(k * dur) / dots}s`} repeatCount="indefinite" path={d} />
                  </circle>
                ))}
              </g>
            );
          })}
        </svg>

        {/* glass ball with the called agent's picture — tap = talk / stop */}
        <div aria-hidden="true" className="pointer-events-none absolute" style={{ left: pct(GX - R - 30, VW), top: pct(GY - R - 30, VH), width: pct((R + 30) * 2, VW), aspectRatio: '1', borderRadius: '50%', background: `radial-gradient(circle, ${C}${light ? '55' : '66'} 0, transparent 66%)`, animation: still ? undefined : 'nh-glow 2.4s ease-in-out infinite' }} />
        <button type="button" onClick={p.onToggleVoice} data-testid="home-ball" aria-label={voiceOn ? `Stop ${stage.name}` : `Talk with ${stage.name}`}
          className="absolute overflow-hidden active:scale-95"
          style={{ left: pct(GX - R, VW), top: pct(GY - R, VH), width: pct(R * 2, VW), aspectRatio: '1', borderRadius: '50%',
            border: `2.5px solid ${light ? '#ffffff' : '#ffffffcc'}`, outline: `2px solid ${C}`,
            boxShadow: `0 0 18px ${C}, 0 0 40px ${C}99, inset 0 0 24px ${C}`,
            background: light ? `radial-gradient(circle at 40% 35%,#fff,${C}33 60%,${C}88)` : `radial-gradient(circle at 40% 35%,#5a2a8a,#1c0a3a 60%,${C}55)`,
            transform: `scale(${1 + (voiceOn && vs !== 'speaking' ? lvl * 0.04 : 0)})`, transition: 'transform .08s, box-shadow .4s, outline-color .4s' }}>
          <img src={stage.photo} alt="" draggable={false} className="h-full w-full" style={{ objectFit: 'cover', opacity: 0.94, WebkitMaskImage: 'radial-gradient(circle,#000 58%,transparent 74%)', maskImage: 'radial-gradient(circle,#000 58%,transparent 74%)' }} />
          <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" style={{ opacity: 0.3 }} aria-hidden="true">
            {[0.35, 0.65].map((f) => <ellipse key={f} cx="50" cy="50" rx={50 * f} ry="50" fill="none" stroke="#fff" strokeWidth=".5" />)}
            {[0.35, 0.65].map((f) => <ellipse key={'h' + f} cx="50" cy="50" rx="50" ry={50 * f} fill="none" stroke="#fff" strokeWidth=".5" />)}
          </svg>
          <i aria-hidden="true" style={{ position: 'absolute', left: '14%', top: '9%', width: '38%', height: '20%', borderRadius: '50%', background: 'linear-gradient(180deg,#ffffffaa,#fff0)', transform: 'rotate(-25deg)' }} />
        </button>
        {/* rings round the ball + the joint */}
        <svg viewBox={`0 0 ${VW} ${VH}`} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
          <BallRim ref={rim} cx={GX} cy={GY} r={R} color={C} w={2.6} />
          <g ref={ringA}>
            <ellipse cx={GX} cy={GY} rx={R + 32} ry={21} fill="none" stroke={C} strokeWidth="2.2" transform={`rotate(-32 ${GX} ${GY})`} style={{ filter: `drop-shadow(0 0 5px ${C})` }} />
          </g>
          <g ref={ringB}>
            <ellipse cx={GX} cy={GY} rx={R + 26} ry={15} fill="none" stroke="#c45cff" strokeWidth="1.6" transform={`rotate(20 ${GX} ${GY})`} style={{ filter: 'drop-shadow(0 0 4px #c45cff)' }} />
          </g>
          <circle cx={JX} cy={JY} r="5" fill="#fff" stroke={C} strokeWidth="2" style={{ filter: `drop-shadow(0 0 6px ${C})` }} />
        </svg>

        {boxes.map((b, i) => (
          <button key={b.n} type="button" onClick={b.go} data-testid={`home-box-${b.n.toLowerCase()}`} className="absolute flex items-center active:scale-95"
            style={{ left: pct(BX, VW), top: pct(BY[i], VH), width: pct(BW, VW), height: pct(BH, VH), borderRadius: 12, gap: 5, padding: '0 7px', ...glowBox(b.c) }}>
            {emo(b.e, 15)}
            <b className="truncate text-[11px] tracking-[0.02em]" style={{ color: light ? '#1b1340' : '#fff' }}>{b.n}</b>
            {Boolean(b.badge) && (
              <b style={{ position: 'absolute', right: -8, top: -10, minWidth: 20, height: 20, padding: '0 4px', borderRadius: 10, background: '#ff1f4b', color: '#fff', fontSize: 11, display: 'grid', placeItems: 'center', boxShadow: '0 0 8px #ff1f4b', border: '1.5px solid #fff' }}>
                {(b.badge || 0) > 99 ? '99+' : b.badge}
              </b>
            )}
          </button>
        ))}
        {([[176, 2, -25, 18, 0.9], [318, 8, 30, 15, 0.8], [130, 222, 15, 18, 0.85], [334, 214, -40, 16, 0.9], [214, 210, 50, 12, 0.6]] as const).map(([x, y, r, s, o], k) => (
          <Petal key={k} x={x} y={y} r={r} s={s} o={o} d={k * 0.9} still={still} />
        ))}
      </div>

      {/* 🔒 Dec 22 2026 16:06 (owner): TODAY NEWS over TODAY TASKS on the left (one on top of the other, in the empty space);
          LISTENING · wave · TALK/STOP lower on the right */}
      <div className="shrink-0 px-3">
        {pending?.pendingAction && (
          <div className="mb-2">
            <ActionConfirmCard action={pending.pendingAction} status={pending.actionStatus || 'pending'} note={pending.actionNote}
              fallbackUrl={p.actionLinks[pending.id]} onConfirm={() => p.onConfirmAction(pending.id, pending.pendingAction!)} onCancel={() => p.onCancelAction(pending.id)} />
          </div>
        )}
        {vs === 'error' && p.errorDetail ? (
          <div className="mb-2 flex items-center justify-between gap-2 px-3 py-2 text-[11px]" style={{ ...card, border: '1.5px solid #e11d48', color: '#e11d48' }}>
            <span className="truncate">{p.errorDetail}</span>
            {(p.errorLabel === 'No API key' || p.errorLabel === 'Invalid API key') && (
              <button type="button" onClick={p.onOpenConnections} className="shrink-0 font-bold" style={{ color: ink }}>Connections ›</button>
            )}
          </div>
        ) : !hasKey ? (
          <button type="button" onClick={p.onOpenConnections} className="mb-2 w-full text-[11.5px] font-semibold" style={card}>Add your Gemini key to talk ›</button>
        ) : null}

        <div className="flex items-end gap-3">
          <div className="flex min-w-0 flex-1 flex-col gap-2 text-[12.5px] leading-snug">
            <button type="button" onClick={() => openNewsView('', 'chat')} style={{ ...card, padding: '8px 10px' }}>
              <b className="text-[12.5px] font-extrabold">TODAY NEWS ›</b>
              <div className="mt-1" style={{ borderLeft: `3.5px solid ${P}`, paddingLeft: 6 }}>
                {(news.length ? news : ['খবর আসছে…']).map((t) => <div key={t} className="line-clamp-1">{t}</div>)}
              </div>
            </button>
            <button type="button" onClick={() => p.onGo('reminders' as SettingsPageId)} style={{ ...card, padding: '8px 10px' }}>
              <b className="text-[12.5px] font-extrabold">TODAY TASKS ›</b>
              {tasks.total > 0 && (
                <div className="mt-1 h-[3px]" style={{ background: light ? '#f0dbe8' : '#3a2a6a' }}><div className="h-[3px]" style={{ width: `${(tasks.done / tasks.total) * 100}%`, background: P }} /></div>
              )}
              <div className="mt-1">
                {tasks.next.length ? tasks.next.slice(0, 1).map((t) => <div key={t} className="line-clamp-1">○ {t}</div>)
                  : <div style={{ color: mute }}>{tasks.total ? `সব কাজ শেষ ✓ (${bn(tasks.done)}টা)` : 'আজ কোনো কাজ নেই'}</div>}
              </div>
            </button>
          </div>
        <div className="flex w-[150px] shrink-0 flex-col items-center justify-end">
          <b className="text-[12.5px] tracking-[0.04em]" style={{ color: vs === 'error' ? '#e11d48' : C }}>● {label}</b>
          <div className="mt-1 flex h-[30px] items-center gap-[3px]" aria-hidden="true">
            {Array.from({ length: 22 }, (_, k) => (
              <i key={k} ref={(el) => { bars.current[k] = el; }} style={{ width: 3, height: 3 + 2 * Math.sin((Math.PI * k) / 21), borderRadius: 2, background: C, boxShadow: light ? 'none' : `0 0 4px ${C}`, transition: 'height .07s' }} />
            ))}
          </div>
          <div className="mt-2 flex items-center gap-2">
          <button type="button" onClick={p.onToggleVoice} data-testid="home-stop" className="flex items-center justify-center gap-2 active:scale-95"
            style={{ width: 104, height: 40, borderRadius: 20, border: `2.5px solid ${voiceOn ? P : C}`, background: light ? 'linear-gradient(180deg,#ffd6ea,#ffb0d6)' : 'linear-gradient(180deg,#2a0a24,#12040f)', boxShadow: `0 0 12px ${P}, inset 0 0 10px ${P}66`, color: light ? '#e0106f' : '#fff', fontWeight: 800, fontSize: 15 }}>
            {voiceOn ? <i style={{ width: 12, height: 12, borderRadius: 2, background: P }} /> : <span style={{ fontSize: 12 }}>▶</span>}
            {voiceOn ? 'STOP' : 'TALK'}
          </button>
          {/* 🔒 Dec 22 2026 16:56 (owner): the round mic is back beside TALK — anyone can silence ROSE's hearing from here too */}
          <button type="button" onClick={micBtn} data-testid="home-mic-bottom" aria-label={micMuted ? 'Mic off, tap to turn on' : 'Turn my mic off'} className="relative grid place-items-center active:scale-95"
            style={{ width: 40, height: 40, borderRadius: 20, border: `2px solid ${light ? '#cdbff0' : '#7b4dff'}`, background: light ? '#fff' : '#120826', boxShadow: light ? '0 2px 8px #b9a6ee88' : '0 0 10px #7b4dff', ...off(micMuted) }}>
            {emo('🎙️', 18)}
            {micMuted && <i aria-hidden="true" style={{ position: 'absolute', width: 24, height: 2.5, background: '#e11d48', transform: 'rotate(-45deg)' }} />}
          </button>
          </div>
        </div>
        </div>
      </div>

      {/* bottom tabs */}
      <nav className="relative z-10 mt-2 flex shrink-0 pb-[env(safe-area-inset-bottom)]" style={{ borderTop: `1.5px solid ${light ? '#ffb3d6' : '#7b4dff'}` }}>
        {([['HOME', '🏠', () => {}, true], ['CHATS', '💬', p.onOpenChat, false], ['TOOLS', '🛠️', p.onOpenTools, false], ['ME', '👤', () => { try { sessionStorage.setItem('rose_nav_path', '[]'); } catch { /* ignore */ } p.onOpenMore(); }, false]] as Array<[string, string, () => void, boolean]>).map(([n, e, go, on]) => (
          <button key={n} type="button" onClick={go} className="flex h-[62px] flex-1 flex-col items-center justify-center gap-1 text-[11.5px] font-extrabold" style={{ color: on ? P : ink }}>
            {emo(e, 22)}
            {n}
            <i aria-hidden="true" style={{ width: 52, height: 3.5, borderRadius: 2, background: on ? P : 'transparent' }} />
          </button>
        ))}
      </nav>
    </div>
  );
};

export default NeonHome;
