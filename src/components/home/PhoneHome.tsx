/**
 * 🔒 Dec 20 2026 (owner MD YOUSUF KHAN, OK on rose_new_home_2.png): the new PHONE home.
 * Square, white with white / black with black, one red accent. Same layout for Personal, Student and Business;
 * only the QUICK buttons and the list under them change.
 * - Tap the rose logo = talk to ROSE (the same voice as before, onToggleVoice). Everything said goes into CHATS,
 *   because voice and chat share the same messages.
 * - Calling an agent by voice ("জায়ানকে ডাকো") is untouched: App.tsx still opens the agent stage / AgentArrive.
 * - Greeting follows the saved name: Bangla letters → Bangla greeting and Bangla date; English letters → English.
 * The old home (HomeScreen.tsx) is kept unchanged; App.tsx only swaps which one it shows.
 */
import React, { useEffect, useMemo, useState } from 'react';
import {
  AlarmClock, ArrowUp, BarChart3, Bell, CalendarClock, CalendarDays, Camera, CameraOff, Crown, HelpCircle, Inbox,
  LayoutGrid, Menu, MessageSquare, Mic, MicOff, Moon, PenLine, ScanLine, Smartphone, Store, Sun, Timer, User, Users, Home,
  Plus, Square, AudioLines,
} from 'lucide-react';
import { LiveAvatar, useStageAgent, type AvatarMode } from './LiveAvatar';
import { isVoiceMuted, onVoiceMuted, setVoiceMuted } from '../../lib/voiceMute';
import { ChatMessage, PhoneAction, SettingsPageId, TiyaSettings, VoiceState } from '../../types/tiya';
import { ActionConfirmCard } from '../ActionConfirmCard';
import { IrisButton } from '../iris/IrisButton';
import { typedPart, useVoiceCaptions } from '../../lib/voiceCaptions';
import { usePanelLight } from '../../hooks/usePanelLight';
import { supabase } from '../../lib/supabase';
import { AGENTS } from '../../lib/agents';

const MARK = '/brand/rose-mark.png?v=1';
const RED = '#E11D48';

type Kind = 'personal' | 'student' | 'business';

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
  /** Dec 20 2026: a PICKED FOR YOU line — send it to ROSE and open CHATS */
  onAsk?: (q: string) => void;
  onConfirmAction: (msgId: string, action: PhoneAction) => void;
  onCancelAction: (msgId: string) => void;
  /** kept so App can pass the same props as the old home */
  onOpenMotivation?: () => void;
  onOpenHome?: () => void;
  onOpenChatHistory?: () => void;
  cameraOn?: boolean;
  onToggleCamera?: () => void;
}

// ---------- greeting (by the name's letters) ----------
const BN_DIGIT = '০১২৩৪৫৬৭৮৯';
const bnNum = (n: number | string) => String(n).replace(/\d/g, (d) => BN_DIGIT[Number(d)]);
const BN_DAY = ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'];
const BN_MON = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
const EN_DAY = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
const EN_MON = ['JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE', 'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'];

function greeting(name: string, now: Date) {
  const n = name.trim();
  const bn = !n || /[\u0980-\u09FF]/.test(n); // no name yet → Bangla (ROSE speaks Bangla)
  const h = now.getHours();
  const slot = h >= 5 && h < 12 ? 0 : h >= 12 && h < 17 ? 1 : h >= 17 && h < 21 ? 2 : 3;
  const word = bn ? ['শুভ সকাল', 'শুভ দুপুর', 'শুভ সন্ধ্যা', 'শুভ রাত্রি'][slot] : ['Good morning', 'Good afternoon', 'Good evening', 'Good night'][slot];
  const date = bn
    ? `${BN_DAY[now.getDay()]} · ${bnNum(now.getDate())} ${BN_MON[now.getMonth()]}`
    : `${EN_DAY[now.getDay()]} · ${now.getDate()} ${EN_MON[now.getMonth()]}`;
  return { line: n ? `${word}, ${n}` : word, word, name: n, date, bn };
}

function ago(ts: number | undefined, bn: boolean) {
  if (!ts) return '';
  const m = Math.max(0, Math.round((Date.now() - ts) / 60000));
  if (m < 1) return bn ? 'এইমাত্র' : 'just now';
  if (m < 60) return bn ? `${bnNum(m)} মিনিট আগে` : `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return bn ? `${bnNum(h)} ঘণ্টা আগে` : `${h} h ago`;
  const d = Math.round(h / 24);
  return bn ? `${bnNum(d)} দিন আগে` : `${d} d ago`;
}

// ---------- business: what the team did today (read-only) ----------
type TeamRow = { agent: string; count: number; title: string };
function useTeamToday(userId: string | null | undefined, on: boolean) {
  const [rows, setRows] = useState<TeamRow[] | null>(null);
  useEffect(() => {
    if (!on || !userId) return;
    let stop = false;
    const look = async () => {
      const start = new Date();
      start.setHours(0, 0, 0, 0);
      const { data } = await supabase
        .from('agent_tasks')
        .select('agent,title,created_at')
        .eq('user_id', userId)
        .gte('created_at', start.toISOString())
        .order('created_at', { ascending: false })
        .limit(60);
      if (stop) return;
      const map = new Map<string, TeamRow>();
      for (const t of (data as Array<{ agent: string; title: string | null }> | null) || []) {
        const r = map.get(t.agent);
        if (r) r.count++;
        else map.set(t.agent, { agent: t.agent, count: 1, title: t.title || '' });
      }
      setRows([...map.values()].filter((r) => AGENTS.some((a) => a.id === r.agent)).slice(0, 3));
    };
    void look();
    const iv = window.setInterval(() => { if (!document.hidden) void look(); }, 30000);
    return () => { stop = true; window.clearInterval(iv); };
  }, [userId, on]);
  return rows;
}

export const PhoneHome: React.FC<Props> = (p) => {
  const [light, flipLight] = usePanelLight();
  const C = light
    ? { bg: '#F4F4F6', card: '#FFFFFF', line: '#E6E6EB', ink: '#0F0F12', mu: '#6E6E78', soft: '#F4F4F6' }
    : { bg: '#000000', card: '#111113', line: '#232327', ink: '#F3F3F5', mu: '#8C8C96', soft: '#1A1A1D' };

  const [micMuted, setMicMuted] = useState(isVoiceMuted());
  useEffect(() => onVoiceMuted(setMicMuted), []);
  const vs = p.voiceState;
  const voiceOn = ['connecting', 'listening', 'thinking', 'speaking'].includes(vs);
  const active = vs === 'listening' || vs === 'speaking';
  const hasKey = Boolean(p.settings.apiKey.trim()) || Boolean(p.canUseWithoutKey);

  const kind: Kind = p.isAdmin || p.accountMode === 'business' ? 'business' : p.accountMode === 'student' ? 'student' : 'personal';

  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const t = window.setInterval(() => setNow(new Date()), 60000); return () => window.clearInterval(t); }, []);
  const g = greeting(p.settings.yourName || '', now);

  const label = (() => {
    switch (vs) {
      case 'connecting': return 'CONNECTING…';
      case 'listening': return 'LISTENING…';
      case 'thinking': return 'THINKING…';
      case 'speaking': return 'SPEAKING';
      case 'error': return (p.errorLabel || 'ERROR').toUpperCase();
      default: return 'TAP OR SAY “রোজ”';
    }
  })();

  // live words under the logo while talking (the full talk is in CHATS)
  const captions = useVoiceCaptions();
  const live = useMemo(() => {
    if (!voiceOn) return '';
    if (captions.userLive.trim()) return captions.userLive.trim();
    for (let i = p.messages.length - 1; i >= 0; i--) {
      const m = p.messages[i];
      if (m.role === 'assistant' && m.text.trim()) return (m.source === 'voice' ? typedPart(m.text, captions) : m.text).trim();
      if (m.role === 'user') break;
    }
    return '';
  }, [voiceOn, captions, p.messages]);

  const pending = useMemo(() => {
    for (let i = p.messages.length - 1; i >= 0; i--) {
      const m = p.messages[i];
      if (m.pendingAction && (m.actionStatus === 'pending' || !m.actionStatus)) return m;
    }
    return null;
  }, [p.messages]);

  const stage = useStageAgent();
  const avMode: AvatarMode = vs === 'speaking' ? 'talk' : vs === 'listening' ? 'listen' : vs === 'thinking' || vs === 'connecting' ? 'think' : 'idle';
  const picks = g.bn
    ? kind === 'business'
      ? ['আজকের অর্ডারগুলো দেখাও', 'কমেন্টের উত্তরগুলো দেখাও', 'আজ রাতের জন্য একটা অফার পোস্ট বানাও']
      : kind === 'student'
        ? ['একটা অঙ্ক সহজ করে বুঝিয়ে দাও', '৫টা প্রশ্ন দিয়ে আমার কুইজ নাও', 'পরীক্ষা পর্যন্ত পড়ার রুটিন বানাও']
        : ['আজকের দিনটা সাজিয়ে দাও', 'একটা সুন্দর মেসেজ লিখে দাও', 'এই মাসে কত খরচ হলো?']
    : kind === 'business'
      ? ['Show today’s orders', 'Show the comment replies waiting for me', 'Make an offer post for tonight']
      : kind === 'student'
        ? ['Explain a math problem simply', 'Quiz me with 5 questions', 'Plan my study till the exam']
        : ['Plan my day', 'Write a nice message for me', 'How much did I spend this month?'];
  const recent = useMemo(
    () => p.messages.filter((m) => m.role === 'user' && m.text.trim()).slice(-3).reverse(),
    [p.messages],
  );
  const team = useTeamToday(p.userId, false); // Dec 20 2026: TEAM TODAY list left the home (owner); kept off

  const quick: Array<[React.ReactNode, string, () => void]> =
    kind === 'business'
      ? [
          [<Store key="s" className="h-4 w-4" />, 'Shop', () => p.onGo('workspace', 'store')],
          [<Inbox key="i" className="h-4 w-4" />, 'Inbox', () => p.onGo('workspace', 'page_inbox')],
          [<Users key="v" className="h-4 w-4" />, 'Visitors', () => p.onGo('workspace', 'visitors')],
          [<BarChart3 key="r" className="h-4 w-4" />, 'Reports', () => p.onGo('workspace', 'shop_analytics')],
        ]
      : kind === 'student'
        ? [
            [<CalendarClock key="c" className="h-4 w-4" />, 'Routine', () => p.onGo('class_routine' as SettingsPageId)],
            [<ScanLine key="s" className="h-4 w-4" />, 'Scan', () => p.onGo('scan_learn')],
            [<HelpCircle key="q" className="h-4 w-4" />, 'Quiz', () => p.onGo('quiz_me' as SettingsPageId)],
            [<Timer key="t" className="h-4 w-4" />, 'Timer', () => p.onGo('study_timer' as SettingsPageId)],
          ]
        : [
            [<AlarmClock key="a" className="h-4 w-4" />, 'Remind', () => p.onGo('reminders' as SettingsPageId)],
            [<PenLine key="w" className="h-4 w-4" />, 'Write', () => p.onGo('workspace', 'writer')],
            [<Smartphone key="p" className="h-4 w-4" />, 'Phone', () => p.onGo('phone_control')],
            [<CalendarDays key="d" className="h-4 w-4" />, 'Today', () => p.onGo('my_day' as SettingsPageId)],
          ];

  const box = { background: C.card, border: `1px solid ${C.line}` };
  const iconBtn = 'flex h-8 w-8 items-center justify-center active:scale-95';
  const mark = (size: number, color = C.ink) => (
    <span aria-hidden="true" style={{ width: size, height: size, background: color, WebkitMask: `url(${MARK}) center/contain no-repeat`, mask: `url(${MARK}) center/contain no-repeat`, display: 'inline-block' }} />
  );
  const bars = [0.25, 0.5, 0.8, 0.45, 0.95, 0.6, 0.35, 0.7, 1, 0.55, 0.4, 0.75, 0.5, 0.3];
  const lvl = Math.min(1, Math.max(0, p.audioLevel || 0));

  const row = (key: string, av: React.ReactNode, title: string, sub: string, onClick: () => void) => (
    <button key={key} type="button" onClick={onClick} className="flex w-full items-center gap-2.5 px-3 py-2.5 text-left" style={{ borderTop: `1px solid ${C.line}` }}>
      {av}
      <span className="min-w-0 flex-1">
        <b className="block truncate text-[13px] font-semibold" style={{ color: C.ink }}>{title}</b>
        <small className="block truncate text-[11px]" style={{ color: C.mu }}>{sub}</small>
      </span>
      <span style={{ color: C.mu }}>›</span>
    </button>
  );
  const roseAv = <span className="flex h-8 w-8 shrink-0 items-center justify-center" style={{ background: light ? '#0F0F12' : '#1A1A1D' }}>{mark(16, '#fff')}</span>;

  return (
    <div className="relative flex h-full min-h-0 flex-1 flex-col overflow-hidden" style={{ background: C.bg, color: C.ink }} data-testid="phone-home">
      {/* header: ☰ · logo · ROSE · mic · camera · bell · ☀/🌙 */}
      <header className="flex shrink-0 items-center gap-2 px-3 pt-[env(safe-area-inset-top)] [min-height:calc(3.25rem+env(safe-area-inset-top))]" style={{ background: C.card, borderBottom: `1px solid ${C.line}` }}>
        <button type="button" onClick={p.onOpenMore} aria-label="Menu" className={iconBtn}><Menu className="h-5 w-5" /></button>
        {mark(22)}
        <b className="flex-1 text-[14px] font-bold tracking-[0.32em]">{(p.settings.assistantName.trim() || 'ROSE').toUpperCase()}</b>
        <button
          type="button"
          onClick={() => (voiceOn ? setVoiceMuted(!micMuted) : p.onToggleVoice())}
          aria-label={!voiceOn ? 'Start voice' : micMuted ? 'Mic off, tap to un-mute' : 'Mute my mic'}
          data-testid="home-mic-button"
          className={iconBtn}
          style={micMuted && voiceOn ? { background: RED, color: '#fff' } : { border: `1px solid ${C.line}` }}
        >
          {micMuted && voiceOn ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
        </button>
        {p.onToggleCamera && (
          <button type="button" onClick={p.onToggleCamera} aria-label={p.cameraOn ? 'Turn camera off' : 'Turn camera on'} data-testid="home-camera-button" className={iconBtn} style={p.cameraOn ? { background: RED, color: '#fff' } : { border: `1px solid ${C.line}` }}>
            {p.cameraOn ? <Camera className="h-4 w-4" /> : <CameraOff className="h-4 w-4" />}
          </button>
        )}
        <button type="button" onClick={p.onOpenNotifications} aria-label="Notifications" data-testid="notifications-bell-button" className={`relative ${iconBtn}`} style={{ border: `1px solid ${C.line}` }}>
          <Bell className="h-4 w-4" />
          {p.unreadNotifications > 0 && (
            <span data-testid="notifications-unread-count" className="absolute -top-1.5 -right-1.5 flex h-4 min-w-4 items-center justify-center px-1 text-[9px] font-bold text-white" style={{ background: RED }}>
              {p.unreadNotifications > 99 ? '99+' : p.unreadNotifications}
            </span>
          )}
        </button>
        <button type="button" onClick={flipLight} aria-label={light ? 'Dark' : 'Light'} className={iconBtn} style={{ border: `1px solid ${C.line}` }}>
          {light ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-3.5 pt-3.5 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {/* greeting — one line (owner, Dec 20 demo) */}
        <div className="flex items-start gap-2">
          <div className="min-w-0 flex-1">
            <p className="text-[10.5px] font-semibold tracking-[0.22em]" style={{ color: C.mu }}>{g.date}</p>
            <p className="mt-1 truncate text-[24px] leading-tight" style={{ color: C.mu, fontWeight: 300 }}>
              {g.word}{g.name ? ', ' : ''}<b style={{ color: C.ink, fontWeight: 800 }}>{g.name}</b>
            </p>
          </div>
          {p.isAdmin && (
            <div className="flex shrink-0 items-center gap-1.5 pt-1">
              <button type="button" onClick={p.onOpenAdmin} data-testid="home-admin-bar" className="flex h-7 items-center gap-1 px-2 text-[10px] font-bold tracking-wider" style={{ border: `1px solid ${C.line}`, background: C.card }}>
                <Crown className="h-3 w-3" style={{ color: '#D97706' }} />ADMIN
              </button>
              <IrisButton />
            </div>
          )}
        </div>

        {/* 🔒 Dec 20 2026: the tall live stage — ROSE (or the called agent) talks here. Tap = talk / stop. */}
        <button
          type="button"
          onClick={p.onToggleVoice}
          data-testid="voice-status-text"
          aria-label={voiceOn ? 'Stop talking' : `Talk with ${stage.name}`}
          className="relative mt-3 block w-full overflow-hidden text-left"
          style={{ height: 'min(58vh, 520px)', minHeight: 360, border: `1px solid ${active ? stage.color : C.line}` }}
        >
          <LiveAvatar agent={stage} mode={avMode} level={lvl} reduceMotion={p.settings.reduceMotion} bg={C.card} />
          <span className="absolute top-2.5 left-3 z-10 flex items-center gap-1.5 bg-black/55 px-2 py-1 text-[9.5px] font-bold tracking-[0.16em] text-white">
            <span className="h-[7px] w-[7px]" style={{ background: !hasKey ? '#D97706' : voiceOn ? stage.color : '#16A34A' }} />
            {!hasKey ? 'ADD KEY' : voiceOn ? label.replace(' “রোজ”', '') : 'ONLINE'}
          </span>
          <span className="absolute top-2 right-3 z-10 px-2 py-0.5 text-[10px] font-extrabold tracking-[0.2em] text-white" style={{ background: 'rgba(0,0,0,.55)', border: `1px solid ${stage.color}` }}>
            {stage.name}
          </span>
          {live && (
            <span className="absolute right-3 bottom-16 left-3 z-10 line-clamp-3 px-3 py-2 text-[13.5px] leading-snug" style={{ background: C.card, color: C.ink, border: `2px solid ${stage.color}` }}>
              {live}
            </span>
          )}
          <span className="absolute inset-x-0 bottom-7 z-10 flex h-5 items-end justify-center gap-[3px]" aria-hidden="true">
            {bars.map((v, i) => (
              <i key={i} className="block w-[3px] transition-[height] duration-100" style={{ height: 3 + (active ? v * (6 + lvl * 14) : 0), background: stage.color, opacity: active ? 0.95 : 0.35 }} />
            ))}
          </span>
          <span className="absolute inset-x-0 bottom-2 z-10 text-center text-[9.5px] font-bold tracking-[0.24em]" style={{ color: vs === 'error' ? RED : '#fff', textShadow: '0 1px 4px rgba(0,0,0,.6)' }}>
            {voiceOn || vs === 'error' ? label : `TAP OR SAY “${stage.id === 'rose' ? 'রোজ' : stage.name}”`}
          </span>
        </button>

        {/* waiting phone action (yes / no) */}
        {pending?.pendingAction && (
          <div className="mt-3">
            <ActionConfirmCard
              action={pending.pendingAction}
              status={pending.actionStatus || 'pending'}
              note={pending.actionNote}
              fallbackUrl={p.actionLinks[pending.id]}
              onConfirm={() => p.onConfirmAction(pending.id, pending.pendingAction!)}
              onCancel={() => p.onCancelAction(pending.id)}
            />
          </div>
        )}

        {vs === 'error' && p.errorDetail ? (
          <div className="mt-2 flex items-center justify-between gap-2 px-3 py-2 text-[11px]" style={{ ...box, color: RED }}>
            <span className="truncate">{p.errorDetail}</span>
            {(p.errorLabel === 'No API key' || p.errorLabel === 'Invalid API key') && (
              <button type="button" onClick={p.onOpenConnections} className="shrink-0 font-bold" style={{ color: C.ink }}>Connections ›</button>
            )}
          </div>
        ) : !hasKey ? (
          <button type="button" onClick={p.onOpenConnections} className="mt-2 w-full px-3 py-2 text-left text-[11.5px] font-semibold" style={box}>
            Add your Gemini key to talk ›
          </button>
        ) : null}

        {/* PICKED FOR YOU — tap sends it to ROSE and opens CHATS */}
        <div className="mt-4 mb-1 flex items-baseline justify-between">
          <b className="text-[10.5px] tracking-[0.2em]">{g.bn ? 'ROSE-এর বাছাই' : 'PICKED FOR YOU'}</b>
          <button type="button" onClick={p.onOpenTools} className="text-[11px]" style={{ color: C.mu }}>{g.bn ? 'সব টুল ›' : 'All tools ›'}</button>
        </div>
        <div>
          {picks.map((q, i) => (
            <button key={q} type="button" onClick={() => (p.onAsk ? p.onAsk(q) : p.onOpenChat())} className="flex w-full items-center gap-3 py-3 text-left text-[14px]" style={{ borderTop: `1px solid ${C.line}`, borderBottom: i === picks.length - 1 ? `1px solid ${C.line}` : undefined }}>
              <em className="w-5 text-[9.5px] font-bold tracking-[0.12em] not-italic" style={{ color: C.mu }}>0{i + 1}</em>
              <span className="min-w-0 flex-1 truncate">{q}</span>
              <span style={{ color: C.mu }}>→</span>
            </button>
          ))}
        </div>
      </div>

      {/* write box: opens CHATS · ＋ · 🎤 (mute while talking) · TALK / END */}
      <div className="shrink-0 px-3 pb-2">
        <div className="flex h-12 w-full items-center gap-1.5 pr-1.5 pl-3.5" style={box}>
          <button type="button" onClick={p.onOpenChat} className="h-full min-w-0 flex-1 truncate text-left text-[13px]" style={{ color: C.mu }}>
            {g.bn ? 'রোজকে লিখুন…' : `Write to ${stage.id === 'rose' ? 'ROSE' : stage.name}…`}
          </button>
          <button type="button" onClick={p.onOpenChat} aria-label="More" className="flex h-9 w-9 items-center justify-center" style={{ border: `1px solid ${C.line}` }}><Plus className="h-4 w-4" /></button>
          <button
            type="button"
            onClick={() => (voiceOn ? setVoiceMuted(!micMuted) : p.onOpenChat())}
            aria-label={voiceOn ? (micMuted ? 'Unmute my mic' : 'Mute my mic') : 'Speak to type'}
            className="flex h-9 w-9 items-center justify-center"
            style={micMuted && voiceOn ? { background: RED, color: '#fff' } : { border: `1px solid ${C.line}` }}
          >
            {micMuted && voiceOn ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={p.onToggleVoice}
            data-testid="home-talk"
            className="flex h-9 items-center gap-1.5 px-3 text-[10.5px] font-bold tracking-[0.12em]"
            style={voiceOn ? { background: stage.color, color: '#fff' } : { background: C.ink, color: C.bg }}
          >
            {voiceOn ? <><Square className="h-3.5 w-3.5" /> END</> : <><AudioLines className="h-4 w-4" /> TALK</>}
          </button>
        </div>
      </div>

      {/* bottom tabs */}
      <nav className="flex shrink-0 pb-[env(safe-area-inset-bottom)]" style={{ background: C.card, borderTop: `1px solid ${C.line}` }}>
        {([
          [<Home key="h" className="h-4 w-4" />, 'HOME', () => {}, true],
          [<MessageSquare key="c" className="h-4 w-4" />, 'CHATS', p.onOpenChat, false],
          [<LayoutGrid key="t" className="h-4 w-4" />, 'TOOLS', p.onOpenTools, false],
          [<User key="m" className="h-4 w-4" />, 'ME', p.onOpenMore, false],
        ] as Array<[React.ReactNode, string, () => void, boolean]>).map(([ic, name, go, on]) => (
          <button key={name} type="button" onClick={go} className="flex h-[58px] flex-1 flex-col items-center justify-center gap-1 text-[9.5px] font-bold tracking-[0.06em]" style={{ color: on ? RED : C.mu }}>
            {ic}
            {name}
          </button>
        ))}
      </nav>
    </div>
  );
};

export default PhoneHome;
