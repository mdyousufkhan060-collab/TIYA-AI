import { BoldText } from '../chat/BoldText'; // 🔒 Jan 1 2027: no ** on the screen
import { IrisButton } from '../iris/IrisButton';
import { usePanelLight } from '../../hooks/usePanelLight';
import { WorkNowCard } from '../WorkNowCard'; // 🔒 Dec 27 2026 (owner OK)
import { useWorkNow } from '../../lib/workNow';
import { RoseVoiceOrb } from '../RoseVoiceOrb';
import { useReplyMode } from '../../lib/replyMode';
import { setVoiceMuted, isVoiceMuted, onVoiceMuted } from '../../lib/voiceMute';
import { SpokenOnly } from '../ui/SpokenOnly';
import { maskEmail } from '../site/GoogleAccount';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  Bell,
  Camera,
  CameraOff,
  CreditCard,
  FileText,
  LogIn,
  Package,
  UserPlus,
  X,
  CheckCircle2,
  Crown,
  LayoutDashboard,
  Monitor,
  ListChecks,
  Loader2,
  LogOut,
  Mic,
  MicOff,
  Send,
  Settings,
  ShoppingCart,
  Smartphone,
  Users,
  Wallet,
  XCircle,
  Flag,
  Trash2,
  Menu,
  Store,
  Plus,
  ExternalLink,
  MessageCircle,
  Search,
  BarChart3,
  FolderOpen,
  BookOpen,
  Workflow,
  HelpCircle,
  Wand2,
  Zap,
  Star,
  ChevronRight,
  Bot,
  Moon,
  Sun,
  ScanLine,
  MessageSquare,
  AudioLines,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { loadProfilesByEmail, loadProfilesById } from '../admin/UserAvatar';
import { AgentOffice } from './AgentOffice'
import { talkAgent } from '../../lib/agentTalk';
import { IRIS_INFO } from '../../lib/agentBrains/iris';
import { AGENTS, AgentTask, agentById } from '../../lib/agents';
import { ChatMessage, SettingsPageId, VoiceState } from '../../types/tiya';
import { ChatComposer, ChatEmpty, ChatPlusSheet, RED, RoseMark, chatColors, type PlusItem } from '../chat/ChatKit';
import { canDictate, startDictation } from './pcDictation';
import { TeamLive } from '../team/TeamLive';
import { MessageActions } from '../MessageActions';
import { ReportSheet } from '../ReportSheet';
import { MiniFace } from '../MiniFace';

/**
 * PC layout (wide screens). One top bar (no duplicate buttons), the centre shows
 * DASHBOARD / TEAM / APP, the right side shows ROSE with the chat box.
 * Small windows and phones keep the normal mobile app.
 */
export type DesktopTab = 'dashboard' | 'team' | 'writer' | 'app' | 'admin' | 'pc';

// ---------- camera preview (real camera, nothing is recorded or uploaded) ----------
const CameraModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [err, setErr] = useState('');
  const [facing, setFacing] = useState<'user' | 'environment'>('user');
  useEffect(() => {
    let stream: MediaStream | null = null;
    navigator.mediaDevices
      ?.getUserMedia({ video: { facingMode: facing }, audio: false })
      .then((s) => {
        stream = s;
        if (videoRef.current) videoRef.current.srcObject = s;
      })
      .catch(() => setErr('Camera blocked. Allow camera access in the browser (lock icon next to the address).'));
    return () => stream?.getTracks().forEach((t) => t.stop());
  }, [facing]);
  return (
    // Dec 5 2026 16:36 (owner): a small camera window in the bottom-right corner, not a big box in the middle
    <div className="fixed bottom-5 right-5 z-50">
      <div className="w-[240px] overflow-hidden rounded-[12px] border border-white/15 bg-[#120F22] shadow-2xl">
        <div className="flex items-center justify-between px-2.5 py-1.5">
          <p className="flex items-center gap-2 text-sm font-bold text-white">
            <Camera className="h-3.5 w-3.5 text-fuchsia-300" /> Camera
          </p>
          <div className="flex gap-2">
            <button type="button" onClick={() => setFacing((f) => (f === 'user' ? 'environment' : 'user'))} className="h-6 rounded-[6px] border border-white/15 px-2 text-[10px] text-slate-200">
              SWITCH
            </button>
            <button type="button" onClick={onClose} className="flex h-6 w-6 items-center justify-center rounded-[6px] border border-white/15 text-slate-200">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
        {err ? (
          <p className="px-4 pb-6 text-sm text-rose-300">{err}</p>
        ) : (
          <video ref={videoRef} autoPlay playsInline muted className="aspect-video w-full bg-black object-cover" />
        )}
      </div>
    </div>
  );
};

/** Round voice orb: tap to talk; dots bounce while ROSE listens or speaks */
/** LOCKED (owner, Nov 30 2026 · Top-buttons-mockup): the big voice button — glowing orb + TALK TO ROSE / LISTENING / … */
const VOICE_WORD: Record<string, string> = { connecting: 'CONNECTING', listening: 'LISTENING', thinking: 'THINKING', speaking: 'ROSE TALKING' };
const VoiceOrb: React.FC<{ on: boolean; state: string; muted?: boolean; onClick: () => void }> = ({ on, state, muted, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    title={on ? 'Stop voice' : 'Talk to ROSE'}
    data-testid="pc-talk"
    className={`relative flex h-[42px] shrink-0 items-center gap-2.5 rounded-full bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-600 pl-[5px] pr-4 text-[13px] font-extrabold tracking-wide text-white transition-all ${
      on ? 'shadow-[0_0_26px_-2px_#d946ef]' : 'shadow-[0_0_18px_-6px_#d946ef] hover:shadow-[0_0_24px_-2px_#d946ef]'
    }`}
  >
    <span className="relative h-8 w-8 shrink-0 rounded-full bg-[radial-gradient(circle_at_35%_30%,#fff,#f0abfc_30%,#a21caf_75%)] shadow-[0_0_12px_#f0abfc]">
      {on && <span className="absolute inset-0 animate-ping rounded-full bg-fuchsia-300/40" />}
    </span>
    <span className="whitespace-nowrap">{on ? `${VOICE_WORD[state] || 'LISTENING'}${muted ? ' · MIC OFF' : ''}` : 'TALK TO ROSE'}</span>
    {on && !muted && (
      <span className="flex h-4 items-center gap-[3px]">
        {[0, 1, 2, 3, 4].map((i) => (
          <span key={i} className="w-[3px] animate-bounce rounded-full bg-white" style={{ height: `${[8, 15, 11, 16, 7][i]}px`, animationDelay: `${i * 0.11}s`, animationDuration: state === 'speaking' ? '0.6s' : '0.9s' }} />
        ))}
      </span>
    )}
    {on && <span className="ml-0.5 inline-block h-2.5 w-2.5 rounded-[2px] bg-white/90" aria-hidden />}
  </button>
);

// ---------- top bar ----------
export const DesktopTopBar: React.FC<{
  onMenu: () => void;
  onSearch: (q: string) => void;
  unread: number;
  onBell: () => void;
  voiceOn: boolean;
  voiceState?: string;
  onVoice: () => void;
  onMicSettings: () => void;
  email?: string | null;
  avatar?: string | null;
  name?: string | null;
  onSignOut: () => void;
  /** 🔒 Dec 4 2026 11:01 (owner OK): the 👑 ADMIN corner button — only when the server says is_admin (2 Gmails) */
  onAdmin?: () => void;
  adminOn?: boolean;
}> = ({ onMenu, onSearch: _onSearch, unread, onBell, voiceOn, voiceState = 'idle', onVoice, onMicSettings: _micSettings, email, avatar, name, onSignOut, onAdmin, adminOn }) => {
  const [micMuted, setMicMuted] = useState(isVoiceMuted());
  useEffect(() => onVoiceMuted(setMicMuted), []);
  const [camOpen, setCamOpen] = useState(false);
  const [q, setQ] = useState('');
  const [online, setOnline] = useState(typeof navigator === 'undefined' ? true : navigator.onLine);
  const searchRef = useRef<HTMLInputElement | null>(null);
  useEffect(() => {
    const up = () => setOnline(true);
    const down = () => setOnline(false);
    const key = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); searchRef.current?.focus(); } };
    window.addEventListener('online', up);
    window.addEventListener('offline', down);
    window.addEventListener('keydown', key);
    return () => { window.removeEventListener('online', up); window.removeEventListener('offline', down); window.removeEventListener('keydown', key); };
  }, []);
  // 🔒 Dec 19 2026 20:48 (owner OK, admin_frame_mockup): square, small (36 px), calm colours, no glow; light = white, dark = dark.
  // Same buttons and jobs as before; the one ☀ / 🌙 switch now lives here too.
  const [light, flipLight] = usePanelLight();
  const T = light
    ? { bg: '#FFFFFF', card: '#F4F4F6', line: '#E3E3E8', text: '#121214', mute: '#6B6B75' }
    : { bg: '#0B0B0D', card: '#1C1C1F', line: '#2A2A2F', text: '#F3F3F5', mute: '#9C9CA6' };
  const sq = 'relative flex h-9 w-9 shrink-0 items-center justify-center border transition hover:opacity-80';
  const sqS = { borderColor: T.line, background: T.card, color: T.text };
  return (
    <header className="col-[1/-1] row-start-1 flex h-14 items-center gap-2 border px-3" data-testid="pc-topbar-v2"
      style={{ background: T.bg, borderColor: T.line, ['--tb-card' as string]: T.card }}>
      {/* 🔒 Dec 22 2026 (owner OK, PC demo 6): ☰ · logo · ROSE in place of the search box */}
      <button type="button" onClick={onMenu} aria-label="Menu" data-testid="pc-menu-btn" className={sq} style={sqS}><Menu className="h-[18px] w-[18px]" /></button>
      <img src="/brand/myrosebd-logo.jpg?v=1" alt="MY ROSE BD" className="h-9 w-9 shrink-0 object-cover" style={{ borderRadius: '50%', background: '#fff' }} />
      <b className="mr-auto text-[17px] font-extrabold tracking-[0.14em]" style={{ color: T.text }}>ROSE</b>
      {onAdmin && (
        <button type="button" onClick={onAdmin} data-testid="pc-admin-btn" title="Admin (only the 2 admins)"
          className="flex h-9 shrink-0 items-center gap-1.5 border px-3 text-[12px] font-bold tracking-wide"
          style={{ borderColor: '#D97706', color: adminOn ? '#fff' : '#D97706', background: adminOn ? '#D97706' : T.card }}>
          <Crown className="h-4 w-4" /> ADMIN
        </button>
      )}
      {onAdmin && <IrisButton pc />}
      <div className="flex shrink-0 items-center gap-2" data-testid="pc-topstrip">
        <span className="flex h-9 items-center gap-2 border px-3 text-[12.5px] font-semibold" style={{ borderColor: T.line, background: T.card, color: T.text }}>
          <span className={`h-2 w-2 rounded-full ${online ? 'bg-[#16A34A]' : 'bg-[#E11D48]'}`} /> {online ? 'Online' : 'Offline'}
        </span>
        {false && <VoiceOrb on={voiceOn} state={voiceState} muted={micMuted} onClick={onVoice} />}
        {/* LOCKED (owner, Nov 30 2026): the mic button MUTES his mic (ROSE still talks); voice off → it starts the voice */}
        <button type="button" onClick={() => (voiceOn ? setVoiceMuted(!micMuted) : onVoice())}
          title={!voiceOn ? 'Start voice' : micMuted ? 'Mic off · tap to un-mute' : 'Mute my mic'} data-testid="pc-mic"
          className={sq} style={micMuted && voiceOn ? { borderColor: '#E11D48', background: '#E11D48', color: '#fff' } : { ...sqS, color: '#E11D48' }}>
          {micMuted && voiceOn ? <MicOff className="h-[17px] w-[17px]" /> : <Mic className="h-[17px] w-[17px]" />}
        </button>
        <button type="button" onClick={() => setCamOpen(true)} title="Camera" className={sq} style={sqS}>
          {camOpen ? <CameraOff className="h-[17px] w-[17px]" /> : <Camera className="h-[17px] w-[17px]" />}
        </button>
        <button type="button" onClick={onBell} title="Notifications" className={sq} style={sqS}>
          <Bell className="h-[17px] w-[17px]" />
          {unread > 0 && <span className="absolute -right-1.5 -top-1.5 flex h-[16px] min-w-[16px] items-center justify-center bg-[#E11D48] px-1 text-[10px] font-bold text-white">{unread}</span>}
        </button>
        <button type="button" onClick={flipLight} title="Light or dark" data-testid="pc-theme" className={sq} style={sqS}>
          {light ? <Moon className="h-[17px] w-[17px]" /> : <Sun className="h-[17px] w-[17px]" />}
        </button>
        <span title={email || ''} className="flex h-9 items-center gap-2 border pl-1 pr-1 min-[1400px]:pr-2.5" style={{ borderColor: T.line, background: T.card }}>
          {avatar ? (
            <img src={avatar} alt="" referrerPolicy="no-referrer" className="h-7 w-7 rounded-full object-cover" />
          ) : (
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#EA580C] text-[12px] font-bold text-white">{(name || email || '?')[0].toUpperCase()}</span>
          )}
          <b className="hidden max-w-[130px] truncate text-[12.5px] uppercase min-[1400px]:block" style={{ color: T.text }}>{(name || (email || '').split('@')[0]).split(' ').slice(0, 2).join(' ')}</b>
        </span>
        <button type="button" onClick={onSignOut} title="Sign out" className={sq} style={{ ...sqS, color: '#E11D48' }}>
          <LogOut className="h-4 w-4" />
        </button>
      </div>
      {camOpen && <CameraModal onClose={() => setCamOpen(false)} />}
    </header>
  );
};

// ---------- left menu (PC, his design). The same bars as the phone open from here ----------
export type DesktopNav = 'dashboard' | 'chat' | 'tools' | 'pc' | 'pc_live' | 'pc_files' | 'pc_safety' | 'pc_recipes' | 'analytics' | 'projects' | 'knowledge' | 'automation' | 'website' | 'settings' | 'subscription' | 'help' | 'admin';
export const DESKTOP_NAV_ITEMS: Array<[DesktopNav, string]> = [
  ['dashboard', 'Dashboard'], ['chat', 'Chat Assistant'], ['tools', 'AI Tools'], ['pc', 'PC Control'], ['analytics', 'Analytics'], ['projects', 'Projects'],
  ['knowledge', 'Knowledge Base'], ['automation', 'Automation'], ['website', 'Website Admin'], ['settings', 'Settings'], ['subscription', 'Subscription'], ['help', 'Help & Support'], ['admin', 'Admin Panel'],
];
const NAV_ICON: Record<DesktopNav, React.ReactNode> = {
  dashboard: <LayoutDashboard className="h-[18px] w-[18px]" />, chat: <MessageCircle className="h-[18px] w-[18px]" />, tools: <Bot className="h-[18px] w-[18px]" />, pc: <Monitor className="h-[18px] w-[18px]" />, analytics: <BarChart3 className="h-[18px] w-[18px]" />,
  projects: <FolderOpen className="h-[18px] w-[18px]" />, knowledge: <BookOpen className="h-[18px] w-[18px]" />, automation: <Workflow className="h-[18px] w-[18px]" />, website: <Store className="h-[18px] w-[18px]" />,
  settings: <Settings className="h-[18px] w-[18px]" />, subscription: <Crown className="h-[18px] w-[18px]" />, help: <HelpCircle className="h-[18px] w-[18px]" />, admin: <Crown className="h-[18px] w-[18px]" />,
};
const NAV_COLOR: Record<DesktopNav, string> = {
  dashboard: '#a78bfa', chat: '#38bdf8', tools: '#f472b6', pc: '#e879f9', analytics: '#34d399', projects: '#fbbf24', knowledge: '#93c5fd',
  automation: '#fb923c', website: '#2dd4bf', settings: '#94a3b8', subscription: '#facc15', help: '#60a5fa', admin: '#f59e0b',
};
export const DesktopSideNav: React.FC<{ active: DesktopNav; isAdmin: boolean; open: boolean; onToggle: () => void; onPick: (k: DesktopNav) => void; onSignOut: () => void }> = ({ active, isAdmin, open, onToggle, onPick }) => {
  const items = DESKTOP_NAV_ITEMS.filter(([k]) => k !== 'admin' || isAdmin);
  return (
    <aside className={`col-start-1 row-span-2 row-start-1 flex min-h-0 flex-col overflow-y-auto rounded-[14px] border border-sky-400/20 bg-[#060E26] ${open ? 'w-[232px] p-3' : 'w-[68px] items-center p-2'} [scrollbar-width:none] [&::-webkit-scrollbar]:hidden`}>
      {/* ☰ · logo · name */}
      <div className={`mb-4 flex items-center gap-2 ${open ? '' : 'flex-col'}`}>
        <button type="button" aria-label="Menu" onClick={onToggle} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] text-slate-200 hover:bg-white/[0.06]">
          <Menu className="h-5 w-5" />
        </button>
        <img src="/icons/shop-admin-192.png?v=1" alt="ROSE" className="h-11 w-11 shrink-0 rounded-xl bg-white object-contain p-0.5 shadow" /* 🔒 Dec 19 2026 (owner): MY ROSE BD logo */ />
        {open && (
          <div className="min-w-0 leading-tight">
            <p className="text-[19px] font-extrabold text-white">ROSE AI</p>
            <p className="truncate text-[11px] text-slate-300">Your Intelligent AI Agent</p>
          </div>
        )}
      </div>
      <nav className="flex flex-col gap-1.5">
        {items.map(([k, label]) => (
          // LOCKED (owner, Nov 30 — approved demo Sidebar-demo): the same .rose-bar look as every ROSE bar
          <button
            key={k}
            type="button"
            title={label}
            onClick={() => onPick(k)}
            className={`rose-bar ${active === k ? 'on' : ''} ${open ? '' : '!w-11 !min-h-[2.75rem] !justify-center !p-0'}`}
            style={{ ['--c' as string]: NAV_COLOR[k], minHeight: '2.85rem' }}
          >
            <i className="rb-c1" />
            <i className="rb-c2" />
            <span className="rb-ic" style={{ width: '2rem', height: '2rem' }}>{NAV_ICON[k]}</span>
            {open && <span className="rb-t" style={{ textTransform: 'none', letterSpacing: '.02em', fontSize: 14 }}>{label}</span>}
            {open && k === 'tools' && <ChevronRight size={16} className="rb-ch" />}
          </button>
        ))}
      </nav>
      {open && !isAdmin && (
        <div className="mt-auto rounded-[14px] border border-sky-400/40 bg-[#0A1640] p-4 text-center shadow-[0_0_28px_-12px_#38bdf8]">
          <Crown className="mx-auto h-7 w-7 text-amber-300" />
          <p className="mt-1 text-[16px] font-extrabold text-white">Upgrade to Pro</p>
          <p className="mt-1 text-[12px] leading-snug text-slate-300">Unlock more powerful features with ROSE AI.</p>
          <button type="button" onClick={() => onPick('subscription')} className="mt-3 inline-flex h-10 items-center gap-1.5 rounded-full bg-gradient-to-r from-blue-600 to-sky-500 px-6 text-sm font-bold text-white">
            Go Pro <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </aside>
  );
};

// ---------- data for the dashboard ----------
interface Tile {
  label: string;
  value: string;
  icon: React.ReactNode;
  grad: string;
}

export interface FeedItem {
  id: string;
  at: string;
  text: string;
  who: string;
  color: string;
  photo?: string;
  icon?: React.ReactNode;
  state?: 'done' | 'failed' | 'working' | 'info';
}

function useDashboardData(userId: string, isAdmin: boolean) {
  const [tiles, setTiles] = useState<Tile[] | null>(null);
  const [feed, setFeed] = useState<FeedItem[]>([]);
  const [series, setSeries] = useState<{ label: string; value: number }[]>([]);
  const [seriesName, setSeriesName] = useState('');
  const [tasks, setTasks] = useState<AgentTask[]>([]);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      const [{ data: biz }, { data: t }] = await Promise.all([
        supabase.rpc('business_dashboard'),
        supabase.from('agent_tasks').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(80),
      ]);
      if (!alive) return;
      const taskList = (t as AgentTask[]) || [];
      setTasks(taskList);
      const items: FeedItem[] = taskList.slice(0, 30).map((x) => {
        const a = agentById(x.agent);
        return {
          id: `t_${x.id}`,
          at: x.updated_at,
          who: a.name,
          color: a.color,
          photo: a.photo,
          text: x.title,
          state: x.status === 'done' ? 'done' : x.status === 'failed' ? 'failed' : 'working',
        };
      });
      const pending = taskList.filter((x) => x.status === 'working' || x.status === 'queued').length;
      const tk = (n: number) => `৳${Number(n || 0).toLocaleString('en-IN')}`;
      const days = Array.from({ length: 7 }, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - (6 - i));
        return d;
      });
      const dayKey = (d: Date) => d.toISOString().slice(0, 10);
      const dayLabel = (d: Date) => d.toLocaleDateString('en-GB', { weekday: 'short' });

      if (biz && (biz as any).ok) {
        const b = biz as any;
        setTiles([
          { label: 'Total Orders', value: String(b.orders_total), icon: <ShoppingCart className="h-5 w-5" />, grad: 'from-violet-600 to-fuchsia-600' },
          { label: 'Revenue (30 days)', value: tk(b.sales_month), icon: <Wallet className="h-5 w-5" />, grad: 'from-emerald-500 to-green-600' },
          { label: 'Customers', value: String(b.customers), icon: <Users className="h-5 w-5" />, grad: 'from-blue-500 to-indigo-600' },
          { label: 'Pending Orders', value: String(b.orders_pending), icon: <Activity className="h-5 w-5" />, grad: 'from-amber-500 to-orange-500' },
          { label: 'Team Tasks Running', value: String(pending), icon: <ListChecks className="h-5 w-5" />, grad: 'from-cyan-500 to-sky-600' },
        ]);
        const since = dayKey(days[0]);
        const { data: orders } = await supabase
          .from('business_orders')
          .select('total,created_at,status')
          .gte('created_at', since)
          .neq('status', 'cancelled')
          .limit(2000);
        if (!alive) return;
        const [{ data: recentOrders }, { data: appr }] = await Promise.all([
          supabase.from('business_orders').select('id,total,status,note,created_at,updated_at').order('updated_at', { ascending: false }).limit(15),
          supabase.from('business_approvals').select('id,kind,message,status,created_at').order('created_at', { ascending: false }).limit(10),
        ]);
        if (!alive) return;
        (recentOrders || []).forEach((o: any) =>
          items.push({
            id: `o_${o.id}`,
            at: o.updated_at || o.created_at,
            who: 'ORDER',
            color: '#60A5FA',
            icon: <Package className="h-4 w-4" />,
            text: `${tk(o.total)} · ${String(o.status).toUpperCase()}${o.note ? ` · ${String(o.note).slice(0, 40)}` : ''}`,
            state: o.status === 'cancelled' ? 'failed' : o.status === 'delivered' ? 'done' : 'info',
          }),
        );
        (appr || []).forEach((a: any) =>
          items.push({
            id: `a_${a.id}`,
            at: a.created_at,
            who: 'APPROVAL',
            color: '#FBBF24',
            icon: <CheckCircle2 className="h-4 w-4" />,
            text: `${String(a.kind).toUpperCase()} · ${String(a.message || '').slice(0, 50)} · ${String(a.status).toUpperCase()}`,
            state: a.status === 'approved' ? 'done' : a.status === 'rejected' ? 'failed' : 'working',
          }),
        );
        setSeriesName('Sales, last 7 days (৳)');
        setSeries(
          days.map((d) => ({
            label: dayLabel(d),
            value: (orders || []).filter((o: any) => o.created_at.slice(0, 10) === dayKey(d)).reduce((s: number, o: any) => s + Number(o.total || 0), 0),
          })),
        );
      } else if (isAdmin) {
        const { data: ov } = await supabase.rpc('admin_overview');
        if (!alive) return;
        const o = (ov as any) || {};
        setTiles([
          { label: 'Total Users', value: String(o.users ?? 0), icon: <Users className="h-5 w-5" />, grad: 'from-violet-600 to-fuchsia-600' },
          { label: 'Premium Users', value: String(o.premium ?? 0), icon: <Crown className="h-5 w-5" />, grad: 'from-emerald-500 to-green-600' },
          { label: 'Business Users', value: String(o.business ?? 0), icon: <ShoppingCart className="h-5 w-5" />, grad: 'from-blue-500 to-indigo-600' },
          { label: 'Active (24h)', value: String(o.active_24h ?? 0), icon: <Activity className="h-5 w-5" />, grad: 'from-amber-500 to-orange-500' },
          { label: 'Team Tasks Running', value: String(pending), icon: <ListChecks className="h-5 w-5" />, grad: 'from-cyan-500 to-sky-600' },
        ]);
        const since = dayKey(days[0]);
        const [{ data: logins }, { data: pays }, { data: newUsers }] = await Promise.all([
          supabase.from('login_events').select('id,email,event,platform,created_at').gte('created_at', since).order('created_at', { ascending: false }).limit(500),
          supabase.from('payment_requests').select('id,user_id,plan_name,amount_bdt,method,status,created_at').order('created_at', { ascending: false }).limit(10),
          supabase.from('profiles').select('id,email,full_name,avatar_url,created_at').gte('created_at', since).order('created_at', { ascending: false }).limit(20),
        ]);
        if (!alive) return;
        const byMail = await loadProfilesByEmail((logins || []).slice(0, 25).map((l: any) => l.email));
        const byId = await loadProfilesById((pays || []).map((p: any) => p.user_id));
        if (!alive) return;
        (logins || []).slice(0, 25).forEach((l: any) =>
          items.push({
            id: `l_${l.id}`,
            at: l.created_at,
            who: l.event === 'login' ? 'LOGIN' : l.event === 'signup' ? 'SIGN UP' : String(l.event).toUpperCase().replace('_', ' '),
            color: l.event === 'forced_logout' ? '#FB7185' : '#34D399',
            icon: <LogIn className="h-4 w-4" />,
            photo: byMail.get(String(l.email || '').toLowerCase())?.avatar_url || undefined,
            text: `${byMail.get(String(l.email || '').toLowerCase())?.full_name || l.email || 'user'}${l.platform ? ` · ${l.platform}` : ''}`,
            state: 'info',
          }),
        );
        (newUsers || []).forEach((u: any) =>
          items.push({ id: `u_${u.id}`, at: u.created_at, who: 'NEW USER', color: '#A78BFA', icon: <UserPlus className="h-4 w-4" />, photo: u.avatar_url || undefined, text: u.full_name ? `${u.full_name} · ${u.email}` : u.email || 'new account', state: 'info' }),
        );
        (pays || []).forEach((p: any) =>
          items.push({
            id: `p_${p.id}`,
            at: p.created_at,
            who: 'PAYMENT',
            color: '#FBBF24',
            icon: <CreditCard className="h-4 w-4" />,
            photo: byId.get(p.user_id)?.avatar_url || undefined,
            text: `${byId.get(p.user_id)?.full_name || byId.get(p.user_id)?.email || ''} · ${p.plan_name} · ${tk(p.amount_bdt)} · ${p.method} · ${String(p.status).toUpperCase()}`,
            state: p.status === 'approved' ? 'done' : p.status === 'rejected' ? 'failed' : 'working',
          }),
        );
        setSeriesName('Logins, last 7 days');
        setSeries(
          days.map((d) => ({
            label: dayLabel(d),
            value: (logins || []).filter((l: any) => l.event === 'login' && l.created_at.slice(0, 10) === dayKey(d)).length,
          })),
        );
      } else {
        setTiles([]);
      }
      items.sort((a, b) => (a.at < b.at ? 1 : -1));
      if (alive) setFeed(items.slice(0, 40));
    };
    void load();
    const ch = supabase
      .channel(`dash_${userId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'agent_tasks', filter: `user_id=eq.${userId}` }, () => void load())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'business_orders' }, () => void load())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'business_approvals' }, () => void load())
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'login_events' }, () => void load())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'payment_requests' }, () => void load())
      .subscribe();
    const timer = window.setInterval(load, 30000);
    return () => {
      alive = false;
      window.clearInterval(timer);
      void supabase.removeChannel(ch);
    };
  }, [userId, isAdmin]);

  return { tiles, series, seriesName, tasks, feed };
}

// ---------- small SVG area chart ----------
const AreaChart: React.FC<{ data: { label: string; value: number }[] }> = ({ data }) => {
  const W = 560;
  const H = 190;
  const pad = 28;
  const max = Math.max(1, ...data.map((d) => d.value));
  const pts = data.map((d, i) => [pad + (i * (W - pad * 2)) / Math.max(1, data.length - 1), H - pad - (d.value / max) * (H - pad * 2)]);
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0]},${p[1]}`).join(' ');
  const area = `${line} L${pts[pts.length - 1]?.[0] ?? pad},${H - pad} L${pad},${H - pad} Z`;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-full w-full">
      <defs>
        <linearGradient id="roseArea" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#a855f7" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#a855f7" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0, 0.5, 1].map((f) => (
        <line key={f} x1={pad} x2={W - pad} y1={pad + f * (H - pad * 2)} y2={pad + f * (H - pad * 2)} stroke="rgba(255,255,255,0.06)" />
      ))}
      {data.length > 1 && <path d={area} fill="url(#roseArea)" />}
      {data.length > 1 && <path d={line} fill="none" stroke="#c084fc" strokeWidth="2.5" />}
      {pts.map((p, i) => (
        <g key={i}>
          <circle cx={p[0]} cy={p[1]} r="4" fill="#0D0B1A" stroke="#e9d5ff" strokeWidth="2" />
          <text x={p[0]} y={H - 8} textAnchor="middle" fontSize="11" fill="#94a3b8">
            {data[i].label}
          </text>
        </g>
      ))}
      <text x={pad} y={14} fontSize="10" fill="#64748b">
        max {max.toLocaleString('en-IN')}
      </text>
    </svg>
  );
};

const ago = (iso: string) => {
  const s = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 1000));
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.round(s / 60)}m ago`;
  if (s < 86400) return `${Math.round(s / 3600)}h ago`;
  return new Date(iso).toLocaleDateString('en-GB');
};

// ---------- dashboard (his design: banner · 4 numbers · analytics + quick tools · recent activity + system status · team) ----------
type QuickKey = 'chat' | 'writer' | 'product' | 'voice' | 'team';
const panel = 'rounded-[14px] border border-sky-400/20 bg-[#081233]/90';
const MultiLine: React.FC<{ labels: string[]; lines: Array<{ name: string; color: string; values: number[] }> }> = ({ labels, lines }) => {
  const W = 620, H = 210, pl = 34, pr = 12, pt = 14, pb = 26;
  const max = Math.max(1, ...lines.flatMap((l) => l.values));
  const x = (i: number) => pl + (i * (W - pl - pr)) / Math.max(1, labels.length - 1);
  const y = (v: number) => H - pb - (v / max) * (H - pt - pb);
  const step = Math.max(1, Math.ceil(labels.length / 6));
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-full w-full">
      {[0, 0.5, 1].map((f) => (
        <g key={f}>
          <line x1={pl} x2={W - pr} y1={pt + f * (H - pt - pb)} y2={pt + f * (H - pt - pb)} stroke="rgba(148,197,255,0.10)" />
          <text x={pl - 6} y={pt + f * (H - pt - pb) + 4} textAnchor="end" fontSize="10" fill="#94a3b8">{Math.round(max * (1 - f))}</text>
        </g>
      ))}
      {lines.map((l) => {
        const d = l.values.map((v, i) => `${i ? 'L' : 'M'}${x(i)},${y(v)}`).join(' ');
        return (
          <g key={l.name}>
            <path d={`${d} L${x(l.values.length - 1)},${H - pb} L${pl},${H - pb} Z`} fill={l.color} opacity="0.12" />
            <path d={d} fill="none" stroke={l.color} strokeWidth="2.5" strokeLinejoin="round" />
          </g>
        );
      })}
      {labels.map((lb, i) => (i % step === 0 || i === labels.length - 1) && (
        <text key={i} x={x(i)} y={H - 6} textAnchor="middle" fontSize="10.5" fill="#cbd5e1">{lb}</text>
      ))}
    </svg>
  );
};
const Ring: React.FC<{ ok: boolean | null; label: string; light?: boolean }> = ({ ok, label, light }) => {
  const c = ok === null ? '#64748b' : ok ? '#34d399' : '#f87171';
  return (
    <div className="flex flex-col items-center gap-1.5">
      <span className="relative flex h-16 w-16 items-center justify-center rounded-full" style={{ background: `conic-gradient(${c} ${ok ? 360 : ok === null ? 120 : 60}deg, ${light ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.08)'} 0)` }}>
        <span className="flex h-[52px] w-[52px] items-center justify-center rounded-full text-[11px] font-extrabold" style={{ color: c, background: light ? '#FFFFFF' : '#0E0E10' }}>{ok === null ? '…' : ok ? 'OK' : 'OFF'}</span>
      </span>
      <span className={`text-[12px] ${light ? 'text-[#6B6B75]' : 'text-[#8E8E98]'}`}>{label}</span>
    </div>
  );
};
export const DesktopDashboard: React.FC<{
  userId: string; isAdmin: boolean; userName?: string; chatCount?: number; hasAiKey?: boolean;
  onOpenTeam: () => void; onAction?: (k: 'product' | 'orders' | 'shop' | 'bars') => void; onQuick?: (k: QuickKey) => void;
  /** 🔒 Dec 10 2026: the voice level (the called agent's orb dots) and a way to ask her from her modules */
  level?: number; onAsk?: (text: string) => void;
}> = ({ userId, isAdmin, userName, chatCount = 0, hasAiKey, onOpenTeam, onAction, onQuick }) => {
  const { tiles, tasks, feed } = useDashboardData(userId, isAdmin);
  // 🔒 Dec 19 2026 (owner, home_mockup.png): white with white / black with black, no navy (monoTheme.ts)
  const [light] = usePanelLight();
  const K = light
    ? { panel: 'border border-[#E3E3E8] bg-white', item: 'border border-[#E3E3E8] bg-[#F5F5F7] hover:border-[#B5B5BD]', ink: 'text-[#111114]', mute: 'text-[#6B6B75]', track: 'bg-[#E3E3E8]', dot: 'border-white' }
    : { panel: 'border border-[#26262B] bg-[#0E0E10]', item: 'border border-[#26262B] bg-[#161619] hover:border-[#3A3A42]', ink: 'text-[#F2F2F4]', mute: 'text-[#8E8E98]', track: 'bg-[#26262B]', dot: 'border-black' };
  const [range, setRange] = useState<7 | 30>(30);
  const [orders, setOrders] = useState<Array<{ created_at: string; total: number }>>([]);
  const [db, setDb] = useState<boolean | null>(null);
  const [mic, setMic] = useState<boolean | null>(null);
  const [net, setNet] = useState<boolean>(typeof navigator === 'undefined' ? true : navigator.onLine);
  useEffect(() => {
    void supabase.from('agent_tasks').select('id', { head: true, count: 'exact' }).eq('user_id', userId).then(({ error }) => setDb(!error));
    void (navigator as any).permissions?.query({ name: 'microphone' }).then((p: any) => setMic(p.state !== 'denied')).catch(() => setMic(null));
    const up = () => setNet(true); const down = () => setNet(false);
    window.addEventListener('online', up); window.addEventListener('offline', down);
    void (async () => {
      const [{ data: own }, { data: staff }] = await Promise.all([supabase.from('stores').select('id').eq('owner_id', userId), supabase.rpc('my_staff_stores')]);
      const ids = [...((own as Array<{ id: string }>) || []).map((x) => x.id), ...((staff as Array<{ store_id: string }>) || []).map((x) => x.store_id)];
      if (!ids.length) return;
      const since = new Date(Date.now() - 31 * 864e5).toISOString();
      const { data } = await supabase.from('store_orders').select('created_at,total').in('store_id', ids).gte('created_at', since).limit(5000);
      setOrders((data as Array<{ created_at: string; total: number }>) || []);
    })();
    return () => { window.removeEventListener('online', up); window.removeEventListener('offline', down); };
  }, [userId]);
  const agentStats = useMemo(
    () =>
      AGENTS.map((a) => {
        const mine = tasks.filter((t) => t.agent === a.id);
        const done = mine.filter((t) => t.status === 'done').length;
        const working = mine.filter((t) => t.status === 'working' || t.status === 'queued').length;
        return { a, total: mine.length, done, working, pct: mine.length ? Math.round((done / mine.length) * 100) : 0 };
      }),
    [tasks],
  );
  const doneAll = tasks.filter((t) => t.status === 'done').length;
  const success = tasks.length ? Math.round((doneAll / tasks.length) * 100) : 0;
  const ordersTile = tiles?.find((t) => /order/i.test(t.label) && /total/i.test(t.label))?.value ?? String(orders.length);
  const chart = useMemo(() => {
    const days = Array.from({ length: range }, (_, i) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (range - 1 - i)); return d; });
    const key = (d: Date | string) => new Date(d).toDateString();
    const count = (arr: Array<{ created_at: string }>) => days.map((d) => arr.filter((x) => key(x.created_at) === key(d)).length);
    return {
      labels: days.map((d) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })),
      lines: [
        { name: 'Tasks', color: '#c084fc', values: count(tasks as unknown as Array<{ created_at: string }>) },
        { name: 'Orders', color: '#38bdf8', values: count(orders) },
      ],
    };
  }, [range, tasks, orders]);
  const stat = (label: string, value: string, icon: React.ReactNode, grad: string, line: string) => (
    <div className={`${panel} relative overflow-hidden p-4`}>
      <div className="flex items-center gap-3">
        <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-[12px] bg-gradient-to-br ${grad} text-white shadow-lg`}>{icon}</span>
        <span className="min-w-0">
          <span className="block text-[13px] text-slate-300">{label}</span>
          <span className="block text-[26px] font-extrabold leading-tight text-white">{value}</span>
        </span>
      </div>
      <svg viewBox="0 0 120 24" className="absolute bottom-1 right-2 h-6 w-28 opacity-80"><path d="M0 20 Q15 18 25 14 T50 15 T75 8 T100 10 T120 4" fill="none" stroke={line} strokeWidth="2" /></svg>
    </div>
  );
  const quick: Array<[QuickKey, string, React.ReactNode, string]> = [
    ['chat', 'New Chat', <Send key="c" className="h-4 w-4" />, 'from-blue-600 to-sky-500'],
    ['writer', 'Create Document', <FolderOpen key="w" className="h-4 w-4" />, 'from-violet-600 to-fuchsia-500'],
    ['product', 'Add Product', <Plus key="p" className="h-4 w-4" />, 'from-emerald-600 to-teal-500'],
    ['team', 'Team Task', <Bot key="t" className="h-4 w-4" />, 'from-orange-500 to-amber-500'],
    ['voice', 'Voice Assistant', <Mic key="v" className="h-4 w-4" />, 'from-purple-600 to-indigo-500'],
  ];
  const quickGo = (k: QuickKey) => {
    if (onQuick) return onQuick(k);
    if (k === 'product') onAction?.('product');
    else if (k === 'team') onOpenTeam();
  };
  return (
    <div className="flex h-full min-h-0 flex-col gap-3 overflow-y-auto pr-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {/* 🔒 Dec 10 2026 (owner OK, Maya-office look): the team cards on top, then the office, then the tools row */}
      <section className={`${K.panel} shrink-0 px-3 py-2.5`}>
        <div className="grid grid-cols-5 gap-2">
          {agentStats.map(({ a, total, working, pct }) => (
            <button
              key={a.id}
              type="button"
              onClick={onOpenTeam}
              className={`flex items-center gap-2 ${K.item} px-2 py-1.5 text-left`}
              style={working ? { borderColor: a.color, boxShadow: `0 0 18px -8px ${a.color}` } : undefined}
            >
              <span className="relative shrink-0">
                <img src={a.photo} alt={a.name} className="h-9 w-9 rounded-full border-2 object-cover" style={{ borderColor: a.color }} />
                <span className={`absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 ${K.dot} ${working ? 'animate-pulse bg-amber-300' : 'bg-emerald-400'}`} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center justify-between gap-1">
                  <span className={`truncate text-[11px] font-extrabold tracking-wider ${K.ink}`}>{a.name} <span className={`text-[9.5px] font-semibold tracking-normal ${K.mute}`}>{a.nameBn}</span></span>
                  <span className={`text-[9.5px] ${K.mute}`}>{total}</span>
                </span>
                <span className={`block truncate text-[9.5px] ${K.mute}`}>{working ? 'Working…' : a.role}</span>
                <span className={`mt-1 block h-1 overflow-hidden ${K.track}`}>
                  <span className="block h-full" style={{ width: `${pct}%`, background: a.color }} />
                </span>
              </span>
            </button>
          ))}
        </div>
      </section>
      {/* LOCKED (owner OK, Dec 10 2026): the team office (AgentOffice.tsx) replaces the banner, the 4 numbers and
          Analytics Overview. Quick Tools stay, as one row under the office. */}
      <section className="relative shrink-0">
        <AgentOffice tasks={tasks} onOpenTeam={onOpenTeam} />
      </section>
      {/* 🔒 Dec 10 2026 (owner OK, rose_home_office_hud_mockup): one row under the office — QUICK TOOLS · RECENT ACTIVITY · SYSTEM STATUS */}
      <div className="grid shrink-0 grid-cols-1 gap-3 lg:grid-cols-3">
      <section className={`${K.panel} min-w-0 p-3`}>
        <h3 className={`mb-2 text-[12px] font-extrabold tracking-[0.14em] ${K.ink}`}>QUICK TOOLS</h3>
        <div className="grid grid-cols-1 gap-2 2xl:grid-cols-2">
          {quick.map(([k, label, icon, grad]) => (
            <button key={k} type="button" onClick={() => quickGo(k)} className={`flex h-11 w-full items-center gap-3 ${K.item} pr-3 text-left text-[13px] font-semibold ${K.ink}`}>
              <span className={`flex h-11 w-11 shrink-0 items-center justify-center ${K.ink}`} data-grad={grad}>{icon}</span>
              <span className="min-w-0 flex-1 truncate">{label}</span>
            </button>
          ))}
        </div>
      </section>

        <section className={`${K.panel} p-4`}>
          <div className="mb-2 flex items-center gap-2">
            <Activity className={`h-5 w-5 ${K.ink}`} />
            <h3 className={`text-[16px] font-bold ${K.ink}`}>Recent Activity</h3>
            <button type="button" onClick={onOpenTeam} className={`ml-auto text-[13px] font-semibold ${K.ink}`}>View All →</button>
          </div>
          {feed.length === 0 ? (
            <p className={`py-6 text-center text-xs ${K.mute}`}>New work, logins and orders show here.</p>
          ) : (
            <div className="space-y-1.5">
              {feed.slice(0, 4).map((f) => (
                <div key={f.id} className="flex items-center gap-2.5 text-[13px]">
                  <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${f.state === 'failed' ? 'bg-rose-500' : f.state === 'working' ? 'bg-amber-500' : 'bg-emerald-500'} text-white`}>
                    {f.state === 'failed' ? <XCircle className="h-3.5 w-3.5" /> : f.state === 'working' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
                  </span>
                  <span className={`min-w-0 flex-1 truncate ${K.ink}`}><b style={{ color: f.color }}>{f.who}</b> {f.text}</span>
                  <span className={`shrink-0 text-[11px] ${K.mute}`}>{ago(f.at)}</span>
                </div>
              ))}
            </div>
          )}
        </section>
        <section className={`${K.panel} p-4`}>
          <div className="mb-3 flex items-center gap-2">
            <Activity className={`h-5 w-5 ${K.ink}`} />
            <h3 className={`text-[16px] font-bold ${K.ink}`}>System Status</h3>
            {(() => { const all = net && db !== false && hasAiKey !== false && mic !== false; return (
              <span className={`ml-2 border px-2.5 py-0.5 text-[11px] font-semibold ${all ? 'border-emerald-600 text-emerald-600' : 'border-amber-500 text-amber-600'}`}>{all ? 'All Systems Operational' : 'Check the red ones'}</span>
            ); })()}
          </div>
          <div className="flex justify-around">
            <Ring light={light} ok={net} label="Internet" />
            <Ring light={light} ok={db} label="Database" />
            <Ring light={light} ok={hasAiKey ?? null} label="AI" />
            <Ring light={light} ok={mic} label="Microphone" />
          </div>
        </section>
      </div>

    </div>
  );
};

// ---------- team tab ----------
// LOCKED (owner, Nov 29 2026 9:15 PM): the Team tab is TEAM LIVE (TeamLive.tsx, approved design); email is kept in props
export const DesktopTeam: React.FC<{ userId: string; email?: string | null }> = ({ userId }) => (
  <div className="flex h-full min-h-0 flex-col">
    <TeamLive userId={userId} />
  </div>
);

// ---------- right side: full chat, ROSE picture as a soft background ----------
export const DesktopRosePanel: React.FC<{
  messages: ChatMessage[];
  isSending: boolean;
  voiceState: VoiceState;
  onSend: (t: string) => void;
  onVoice: () => void;
  /** send a ROSE reply into the WRITER */
  onToWriter?: (text: string) => void;
  onClear?: () => void;
  userAvatar?: string | null;
  userName?: string;
  apiKey?: string;
  voiceName?: string;
  /** Dec 10 2026 (owner): his mic level, so the orb shakes while he talks on PC too */
  level?: number;
  /** Dec 20 2026: open a ROSE page from the chat's ☰ / ＋ */
  onGo?: (page: SettingsPageId, sub?: string | null) => void;
  onOpenWriter?: () => void;
}> = ({ messages, isSending, voiceState, onSend, onVoice, onToWriter, onClear, userAvatar, userName, apiKey, voiceName, level, onGo, onOpenWriter }) => {
  // 🔒 Dec 10 2026 (owner): while an agent is called, the chat header shows HER (agentTalk.ts)
  const [talkId, setTalkId] = useState<string | null>(() => talkAgent());
  useEffect(() => { const on = (e: Event) => setTalkId(((e as CustomEvent).detail?.id as string | null) || null); window.addEventListener('rose-agent-stage', on); return () => window.removeEventListener('rose-agent-stage', on); }, []);
  const talkA = talkId === 'iris' ? (IRIS_INFO as unknown as typeof AGENTS[number]) : talkId ? AGENTS.find((x) => x.id === talkId && x.id !== 'rose') : undefined; // iris: Dec 15 2026, owner only
  const [reportOpen, setReportOpen] = useState(false);
  // 🔒 Dec 19 2026 (owner, home_mockup.png): the chat is plain white in ☀ and plain black in 🌙
  const [light] = usePanelLight();
  const C = light
    ? { aside: 'border-[#E3E3E8] bg-white', line: 'border-[#E3E3E8]', ink: 'text-[#111114]', mute: 'text-[#6B6B75]', bub: 'border border-[#E3E3E8] bg-[#F2F2F5] text-[#111114]', input: 'border-[#E3E3E8] bg-[#F5F5F7] text-[#111114] placeholder:text-[#8E8E98]', btn: 'border-[#E3E3E8] bg-white text-[#6B6B75]' }
    : { aside: 'border-[#26262B] bg-[#0E0E10]', line: 'border-[#26262B]', ink: 'text-[#F2F2F4]', mute: 'text-[#8E8E98]', bub: 'border border-[#26262B] bg-[#1A1A1E] text-[#F2F2F4]', input: 'border-[#26262B] bg-[#161619] text-[#F2F2F4] placeholder:text-[#6B6B75]', btn: 'border-[#26262B] bg-[#161619] text-[#8E8E98]' };
  const [text, setText] = useState('');
  const listRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  useEffect(() => {
    const f = () => inputRef.current?.focus();
    window.addEventListener('rose-focus-chat', f);
    return () => window.removeEventListener('rose-focus-chat', f);
  }, []);
  const recent = messages.slice(-60);
  const voiceOn = ['connecting', 'listening', 'thinking', 'speaking'].includes(voiceState);
  const replyMode = useReplyMode();
  const work = useWorkNow();

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [recent[recent.length - 1]?.id, recent.length, isSending, work?.id /* 🔒 Dec 30 2026: the list holds 60, so its length stops changing; the last line's id does not */, work?.steps.length, work?.end]);

  const send = () => {
    const v = text.trim();
    if (!v) return;
    // Dec 7 2026 (owner test: "থামো" stayed in the box while ROSE worked on the PC): a stop word always goes through
    if (isSending && /^\s*(থামো|থামাও|থাম|থেমে যাও|বন্ধ করো|stop)\s*[।!.]?\s*$/i.test(v)) { setText(''); window.dispatchEvent(new Event('rose-pc-stop')); return; }
    if (isSending) return;
    setText('');
    onSend(v);
  };

  // 🔒 Dec 20 2026 (owner OK, rose_chat_menu_demo.png): square chat like the phone, its own small ☰ inside the chat
  // (the left ☰ of the main admin is not touched), ＋ and 🎤 in the box; the round orb stays as the talk button (owner, Dec 7)
  const K = chatColors(light);
  const [menuOpen, setMenuOpen] = useState(false);
  const [plusOpen, setPlusOpen] = useState(false);
  const [askClear, setAskClear] = useState(false);
  const [dict, setDict] = useState(false);
  const [micMuted, setMicMuted] = useState(isVoiceMuted());
  useEffect(() => onVoiceMuted(setMicMuted), []);
  const dictStop = useRef<(() => void) | null>(null);
  useEffect(() => () => dictStop.current?.(), []);
  const toggleDict = () => {
    if (dict) { dictStop.current?.(); setDict(false); return; }
    if (!canDictate()) return;
    const before = text.trim();
    setDict(true);
    dictStop.current = startDictation('bn-BD', (t) => setText((before ? before + ' ' : '') + t), () => setDict(false));
  };
  const goPage = onGo || (() => undefined);
  const callAgent = (a: typeof AGENTS[number]) => onSend(`${a.nameBn}কে ডাকো`);
  const plusTiles: PlusItem[] = [
    { key: 'writer', icon: <FileText className="h-4 w-4" />, title: 'Writer', onPick: () => (onOpenWriter ? onOpenWriter() : goPage('workspace', 'writer')) },
    { key: 'scan', icon: <ScanLine className="h-4 w-4" />, title: 'Scan', onPick: () => goPage('scan_learn') },
    { key: 'hist', icon: <MessageSquare className="h-4 w-4" />, title: 'Chats', onPick: () => goPage('chats_memory') },
  ];
  const agentRows: PlusItem[] = AGENTS.filter((a) => a.id !== 'rose').map((a) => ({
    key: a.id,
    icon: <img src={a.photo} alt="" className="h-7 w-7 shrink-0 object-cover" style={{ background: a.color }} />,
    title: `Call ${a.name}`,
    sub: a.role,
    onPick: () => callAgent(a),
  }));
  const menuRow = (key: string, icon: React.ReactNode, title: string, sub: string, onClick: () => void, danger = false) => (
    <button key={key} type="button" onClick={() => { setMenuOpen(false); onClick(); }} className="flex w-full items-center gap-2.5 px-3 py-2.5 text-left" style={{ borderBottom: `1px solid ${K.line}`, color: danger ? RED : K.ink }}>
      <span className="flex h-7 w-7 shrink-0 items-center justify-center" style={{ border: `1px solid ${K.line}` }}>{icon}</span>
      <span className="min-w-0 flex-1"><b className="block text-[12.5px] font-semibold">{title}</b><small className="block text-[10.5px]" style={{ color: K.mu }}>{sub}</small></span>
      <span style={{ color: K.mu }}>›</span>
    </button>
  );

  return (
    <aside className="relative flex min-h-0 w-full flex-col overflow-hidden" style={{ background: K.bg, color: K.ink, border: `1px solid ${K.line}` }} data-testid="pc-rose-chat">
      <div className="relative flex shrink-0 items-center gap-2 px-2.5 py-2" style={{ background: K.card, borderBottom: `1px solid ${K.line}` }}>
        <button type="button" onClick={() => setMenuOpen((v) => !v)} aria-label="Chat menu" data-testid="pc-chat-menu" className="flex h-8 w-8 items-center justify-center" style={{ border: `1px solid ${menuOpen ? RED : K.line}`, color: menuOpen ? RED : K.ink }}>
          {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
        {talkA ? (
          <img src={talkA.photo} alt={talkA.name} className="h-8 w-8 object-cover" style={{ border: `2px solid ${talkA.color}` }} />
        ) : (
          <RoseMark size={20} color={K.ink} />
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-extrabold tracking-[0.25em]" style={talkA ? { color: talkA.color } : undefined}>{talkA ? talkA.name : 'ROSE'}</p>
          <p className="flex items-center gap-1.5 text-[10.5px]" style={{ color: voiceOn ? RED : '#16A34A' }}>
            <span className={`h-1.5 w-1.5 ${voiceOn ? 'animate-pulse' : ''}`} style={{ background: voiceOn ? RED : '#16A34A' }} />
            {voiceOn ? voiceState.toUpperCase() : 'ONLINE'}
          </p>
        </div>
        {onClear && recent.length > 0 && (
          <button type="button" onClick={() => setAskClear((v) => !v)} title="Delete chat" aria-label="Delete chat" className="flex h-8 w-8 items-center justify-center" style={{ border: `1px solid ${askClear ? RED : K.line}`, color: askClear ? RED : K.ink }}>
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>
      {askClear && onClear && (
        <div className="flex shrink-0 items-center gap-2 px-3 py-2 text-[12px]" style={{ background: K.soft, borderBottom: `1px solid ${K.line}` }}>
          <span className="flex-1">সব কথা মুছে যাবে। মুছবেন?</span>
          <button type="button" onClick={() => { setAskClear(false); onClear(); }} className="h-7 px-3 text-[11px] font-bold text-white" style={{ background: RED }}>DELETE</button>
          <button type="button" onClick={() => setAskClear(false)} className="h-7 px-3 text-[11px] font-bold" style={{ border: `1px solid ${K.line}` }}>NO</button>
        </div>
      )}

      <div ref={listRef} className="tiya-scroll relative min-h-0 flex-1 overflow-y-auto px-3 py-3">
        {recent.length === 0 ? (
          <ChatEmpty C={K} onAsk={(q) => onSend(q)} disabled={isSending} compact />
        ) : (
          <div className="flex flex-col gap-3.5">
            {recent.map((m) => {
              const ag = (m.agent as string) === 'iris' ? IRIS_INFO : m.agent && m.agent !== 'rose' ? AGENTS.find((x) => x.id === m.agent) : null;
              const body = m.role !== 'user' && replyMode === 'voice' ? <SpokenOnly text={m.text} /> : m.role !== 'user' ? <BoldText text={m.text} /> : m.text;
              if (m.role === 'user') {
                return (
                  <div key={m.id} className="flex justify-end">
                    <p className="max-w-[86%] whitespace-pre-wrap break-words px-3 py-2 text-[13px] leading-relaxed" style={{ background: K.me }}>{body}</p>
                  </div>
                );
              }
              const i = recent.findIndex((x) => x.id === m.id);
              const prevUser = [...recent.slice(0, i)].reverse().find((x) => x.role === 'user');
              return (
                <div key={m.id} className="group flex gap-2">
                  {ag ? <img src={ag.photo} alt="" className="mt-0.5 h-6 w-6 shrink-0 object-cover" /> : <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center" style={{ border: `1px solid ${K.line}` }}><RoseMark size={13} color={K.ink} /></span>}
                  <div className="min-w-0 flex-1">
                    <div className="mb-0.5 text-[10px] font-bold tracking-[0.12em]" style={{ color: K.mu }}>{ag ? ag.name : 'ROSE'}</div>
                    <p className="whitespace-pre-wrap break-words text-[13px] leading-relaxed">{body}</p>
                    {m.text.trim() && (
                      <div className="[&_button]:!text-current" style={{ color: K.mu }}><MessageActions compact apiKey={apiKey} voiceName={voiceName} text={m.text} question={prevUser?.text} onRegenerate={prevUser && !isSending ? () => onSend(prevUser.text) : undefined} /></div>
                    )}
                    {onToWriter && m.text.length > 40 && (
                      <button type="button" onClick={() => onToWriter(m.text)} className="mt-0.5 hidden text-[10px] font-bold group-hover:inline" style={{ color: RED }}>
                        OPEN IN WRITER →
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
        {isSending && (
          <p className="mt-3 flex items-center gap-2 text-[11px]" style={{ color: K.mu }}>
            <span className="flex h-6 w-6 items-center justify-center" style={{ border: `1px solid ${K.line}` }}><RoseMark size={13} color={K.ink} /></span>
            ROSE is typing…
          </p>
        )}
        <WorkNowCard light={light} className="mt-3" />{/* 🔒 Dec 27 2026 (owner OK): what she works on now */}
      </div>

      {/* 🔒 Dec 20 2026 00:34 (owner, screenshot): no round orb on the PC any more — TALK in the box talks with ROSE, like the phone */}
      {voiceOn && (
        <div className="mx-2.5 mb-2 flex shrink-0 items-center gap-2 px-3 py-2 text-[11px] font-bold tracking-[0.12em]" style={{ border: `1px solid ${RED}`, background: K.card }} data-testid="pc-chat-live">
          <span className="h-2 w-2 animate-pulse" style={{ background: RED }} />
          {micMuted ? 'MIC OFF' : voiceState.toUpperCase()}
          <span className="font-normal tracking-normal" style={{ color: K.mu }}>· কথা এখানে লেখা হচ্ছে</span>
        </div>
      )}
      <ReportSheet open={reportOpen} onClose={() => setReportOpen(false)} page="pc-chat" />
      <div className="relative shrink-0 space-y-2 px-2.5 pb-2.5">
        {plusOpen && <ChatPlusSheet C={K} tiles={plusTiles} rows={[]} onClose={() => setPlusOpen(false)} inline />}
        <ChatComposer
          C={K}
          inputRef={inputRef}
          value={text}
          onChange={setText}
          onSubmit={send}
          placeholder={dict ? 'বলুন… আমি লিখছি' : 'Message ROSE…'}
          sending={isSending}
          onPlus={() => setPlusOpen((v) => !v)}
          plusOpen={plusOpen}
          dictating={dict}
          onDictate={toggleDict}
          voiceOn={voiceOn}
          onTalk={onVoice}
          muted={micMuted}
          onMute={() => setVoiceMuted(!micMuted)}
          onReport={() => setReportOpen(true)}
        />
      </div>

      {/* the chat's own ☰ — opens inside the chat only */}
      {menuOpen && (
        <div className="absolute inset-x-0 bottom-0 top-[49px] z-30 flex flex-col overflow-y-auto" style={{ background: K.card }} data-testid="pc-chat-menu-panel">
          <p className="px-3 pt-3 pb-1.5 text-[10px] font-bold tracking-[0.16em]" style={{ color: K.mu }}>CHAT</p>
          {menuRow('hist', <MessageSquare className="h-3.5 w-3.5" />, 'Chat history', 'old chats · search · pin', () => goPage('chats_memory'))}
          {menuRow('writer', <FileText className="h-3.5 w-3.5" />, 'Writer', 'send a reply into a document', () => (onOpenWriter ? onOpenWriter() : goPage('workspace', 'writer')))}
          {menuRow('style', <AudioLines className="h-3.5 w-3.5" />, 'ROSE & You', 'name · style · voice', () => goPage('voice_language'))}
          <p className="px-3 pt-3 pb-1.5 text-[10px] font-bold tracking-[0.16em]" style={{ color: K.mu }}>CALL AN AGENT</p>
          {AGENTS.filter((a) => a.id !== 'rose').map((a) => menuRow(a.id, <img src={a.photo} alt="" className="h-7 w-7 object-cover" />, a.name, a.role, () => callAgent(a)))}
          <p className="px-3 pt-3 pb-1.5 text-[10px] font-bold tracking-[0.16em]" style={{ color: K.mu }}>HELP</p>
          {menuRow('report', <Flag className="h-3.5 w-3.5" />, 'Report a problem', 'tell us what went wrong', () => setReportOpen(true))}
          {onClear && recent.length > 0 && menuRow('clear', <Trash2 className="h-3.5 w-3.5" />, 'Delete chat', 'clear all messages', () => setAskClear(true), true)}
        </div>
      )}
    </aside>
  );
};
