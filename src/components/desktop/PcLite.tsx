/**
 * 🔒 LOCKED (owner MD YOUSUF KHAN, Dec 1 2026 8:10 PM — approved mockup "pc-home-mockup"):
 * PC home for PERSONAL and STUDENT users (wide window, signed in). Business users and the admin keep DesktopHub.
 * Left menu: ☰ · rose logo · ROSE, then Home, Chat, Talk to ROSE, History, Tools, Personality, Settings,
 * Help & Support, Upgrade to Pro, light/dark switch. ☰ closes it to icons only (the picture moves left, no gap).
 * Home: ROSE picture on the left, "Welcome to ROSE", 4 buttons and the message box (owner's design picture).
 * Other menu items open the same pages as the phone, shown full width. Its own file — change only when the owner asks.
 */
import React, { useEffect, useState } from 'react';
import {
  Bell, Crown, HelpCircle, History, Home, Languages, LayoutGrid, Menu, MessageCircle, Mic, MicOff, Monitor, Moon, Store, BarChart3, Shield,
  Plus, Send, Settings, Smile, Sparkles, Sun, Wand2, Wrench,
} from 'lucide-react';
import { RoseLogo } from '../brand/RoseLogo';
import { setVoiceMuted, isVoiceMuted, onVoiceMuted } from '../../lib/voiceMute';
import { canDictate, startDictation } from './pcDictation';

export type PcLiteNav = 'home' | 'chat' | 'voice' | 'history' | 'tools' | 'pc' | 'personality' | 'settings' | 'help' | 'pro' | 'website' | 'analytics' | 'admin' | 'business';

// LOCKED (owner, Dec 2 2026 12:51 AM — approved pc-menu-v3-mockup): Home, Chat, PC Control, Settings (opens under
// itself), Business / Website / Admin Panel when they apply, Support at the bottom. History, Tools and Personality
// now live inside Settings (CHATS & MEMORY, WORKSPACE, VOICE & LANGUAGE) — same bars as the phone.
const ITEMS: Array<[PcLiteNav, string, React.ReactNode]> = [
  ['home', 'Home', <Home key="h" className="h-5 w-5" />],
  ['chat', 'Chat', <MessageCircle key="c" className="h-5 w-5" />],
  ['pc', 'PC Control', <Monitor key="pc" className="h-5 w-5" />],
  ['settings', 'Settings', <Settings key="s" className="h-5 w-5" />],
];

const LIGHT_KEY = 'rose_pc_light';
export const usePcLight = (): [boolean, (v: boolean) => void] => {
  const [light, setLight] = useState(() => {
    try { return localStorage.getItem(LIGHT_KEY) === '1'; } catch { return false; }
  });
  const set = (v: boolean) => {
    setLight(v);
    try { localStorage.setItem(LIGHT_KEY, v ? '1' : '0'); } catch { /* ignore */ }
  };
  return [light, set];
};

export const PcLiteSide: React.FC<{
  open: boolean;
  onToggle: () => void;
  active: PcLiteNav;
  voiceOn: boolean;
  light: boolean;
  onLight: (v: boolean) => void;
  onPick: (k: PcLiteNav) => void;
  /** Dec 1 11:30 PM (owner): one PC design for everyone — Business / Admin get these extra items */
  extras?: Array<[PcLiteNav, string]>;
  /** Dec 2 2026: which item is unfolded, and what sits under it (Settings bars / Business bars) */
  unfold?: PcLiteNav | null;
  panel?: React.ReactNode;
  bizPanel?: React.ReactNode;
}> = ({ open, onToggle, active, voiceOn, light, onLight, onPick, extras = [], unfold = null, panel, bizPanel }) => {
  // Dec 2 2026 (owner): black and white only
  const box = light ? 'bg-white text-slate-900 border-r border-neutral-200' : 'bg-[#0b0f1a] text-white border-r border-white/10';
  return (
    <aside data-testid="pc-lite-menu" className={`flex h-[100dvh] shrink-0 flex-col overflow-y-auto transition-[width] duration-200 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${box} ${open ? (unfold ? 'w-[460px] px-3 py-5' : 'w-[300px] px-4 py-5') : 'w-[76px] items-center px-2 py-5'}`}>
      {/* ☰ · logo · name */}
      <div className={`mb-6 flex items-center gap-3 ${open ? '' : 'flex-col'}`}>
        <button type="button" onClick={onToggle} aria-label="Menu" className="grid h-10 w-10 shrink-0 place-items-center rounded-lg hover:bg-white/10">
          <Menu className="h-6 w-6" />
        </button>
        {open && (
          <>
            <RoseLogo size={40} />
            <span className="text-[24px] font-extrabold tracking-[0.28em]">ROSE</span>
          </>
        )}
      </div>
      {(() => {
        const row = (k: PcLiteNav, label: string, icon: React.ReactNode, note?: string) => {
          const on = active === k || unfold === k || (k === 'voice' && voiceOn);
          const folds = k === 'settings' || k === 'business';
          return (
            <div key={k}>
              <button
                type="button"
                onClick={() => onPick(k)}
                title={label}
                data-testid={`pc-lite-${k}`}
                className={`relative flex w-full items-center gap-3 text-left text-[16px] font-extrabold tracking-wide transition ${open ? 'rounded-lg px-3 py-2.5' : 'h-12 w-12 justify-center rounded-lg'} ${on ? (light ? 'bg-neutral-100' : 'bg-white/[0.07]') : light ? 'hover:bg-neutral-50' : 'hover:bg-white/[0.04]'}`}
              >
                {on && open && <span className={`absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded ${light ? 'bg-black' : 'bg-white'}`} />}
                {icon}
                {open && <span className="flex-1 truncate">{label}</span>}
                {open && note && <span className={`text-[11px] font-bold tracking-wider ${light ? 'text-neutral-500' : 'text-neutral-400'}`}>{note}</span>}
                {open && folds && <span className="w-4 text-center text-[18px] font-bold">{unfold === k ? '–' : '+'}</span>}
              </button>
              {open && <div className={`mx-2 h-px ${light ? 'bg-neutral-200' : 'bg-white/[0.08]'}`} />}
              {open && unfold === k && k === 'settings' && <div className="pc-side py-1.5 pl-2">{panel}</div>}
              {open && unfold === k && k === 'business' && <div className="pc-side py-1.5 pl-2">{bizPanel}</div>}
            </div>
          );
        };
        const exIcon = (k: PcLiteNav) => (k === 'website' ? <Store className="h-5 w-5" /> : k === 'business' ? <LayoutGrid className="h-5 w-5" /> : k === 'analytics' ? <BarChart3 className="h-5 w-5" /> : <Shield className="h-5 w-5" />);
        return (
          <>
            <nav className="flex flex-col">{ITEMS.map(([k, label, icon]) => row(k, label, icon, k === 'chat' || k === 'pc' ? 'PC' : undefined))}</nav>
            {extras.length > 0 && <nav className="mt-1 flex flex-col">{extras.map(([k, label]) => row(k, label, exIcon(k)))}</nav>}
            <nav className="mt-4 flex flex-col">{row('help', 'Support', <HelpCircle className="h-5 w-5" />, 'HELP')}</nav>
          </>
        );
      })()}
      <div className="mt-auto flex flex-col gap-4 pt-6">
        <button
          type="button"
          onClick={() => onPick('pro')}
          title="Upgrade to Pro"
          className={`flex items-center gap-3 rounded-2xl ${open ? 'px-4 py-3' : 'h-12 w-12 justify-center'} ${light ? 'bg-neutral-100' : 'bg-white/10'}`}
        >
          <Crown className="h-6 w-6 shrink-0" />
          {open && (
            <span className="leading-tight">
              <span className="block text-[15px] font-bold">Upgrade to Pro</span>
              <span className={`block text-[12px] ${light ? 'text-slate-500' : 'text-neutral-400'}`}>Unlock more features</span>
            </span>
          )}
        </button>
        <button type="button" onClick={() => onLight(!light)} title={light ? 'Dark' : 'Light'} className={`flex items-center gap-3 ${open ? 'px-2' : 'justify-center'}`}>
          {light ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          {open && (
            <span className={`relative h-7 w-12 rounded-full ${light ? 'bg-neutral-900' : 'bg-white/20'}`}>
              <span className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-all ${light ? 'left-6' : 'left-1'}`} />
            </span>
          )}
        </button>
        {open && <p className={`px-2 text-[11px] ${light ? 'text-slate-400' : 'text-neutral-500'}`}>© 2026 MY ROSE BD</p>}
      </div>
    </aside>
  );
};

export const PcLiteHome: React.FC<{
  name?: string | null;
  avatar?: string | null;
  unread: number;
  voiceOn: boolean;
  voiceState: string;
  onPick: (k: PcLiteNav) => void;
  onBell: () => void;
  onAccount: () => void;
  onSend: (text: string) => void;
  dictLang: string;
}> = ({ name, avatar, unread, voiceOn, voiceState, onPick, onBell, onAccount, onSend, dictLang }) => {
  const [text, setText] = useState('');
  const send = () => {
    const t = text.trim();
    if (!t) return;
    setText('');
    onSend(t);
  };
  // Dec 1 8:26 PM (owner): the box mic writes what he says into the box (not a voice talk)
  const [dict, setDict] = useState(false);
  const stopRef = React.useRef<(() => void) | null>(null);
  const toggleDict = () => {
    if (dict) { stopRef.current?.(); setDict(false); return; }
    if (!canDictate()) { onPick('voice'); return; }
    const before = text.trim();
    setDict(true);
    stopRef.current = startDictation(dictLang, (t) => setText((before ? before + ' ' : '') + t), () => setDict(false));
  };
  useEffect(() => () => stopRef.current?.(), []);
  // Dec 1 8:26 PM (owner): mute MY mic — ROSE still talks, she does not hear me (same switch as the phone)
  const [muted, setMuted] = useState(isVoiceMuted());
  useEffect(() => onVoiceMuted(setMuted), []);
  const [hi, setHi] = useState(false);
  useEffect(() => { const t = setTimeout(() => setHi(true), 120); return () => clearTimeout(t); }, []);
  const status = voiceOn
    ? voiceState === 'speaking' ? 'ROSE বলছে…' : voiceState === 'thinking' ? 'ROSE ভাবছে…' : 'ROSE শুনছে…'
    : null;
  // Dec 1 8:26 PM (owner): the 4 buttons are smaller and always in ONE line, just above the message box
  const btn = 'flex h-[74px] w-[122px] shrink-0 flex-col items-center justify-center gap-1.5 rounded-2xl border border-white/40 bg-white/25 text-[13.5px] font-semibold text-white shadow-lg backdrop-blur-md transition hover:bg-white/35';
  const round = 'grid h-12 w-12 place-items-center rounded-full bg-white/30 text-[#3b0a2f] backdrop-blur-md hover:bg-white/45';
  return (
    <section data-testid="pc-lite-home" className="relative h-[100dvh] min-w-0 flex-1 overflow-hidden bg-[#f9a8d4]">
      {/* soft pink room behind everything */}
      <img src="/tiya-home.jpg?v=4" alt="" aria-hidden className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover object-[center_35%] opacity-60 blur-[6px]" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-pink-200/40 via-pink-300/50 to-fuchsia-400/50" />
      {/* ROSE picture, left */}
      <img
        src="/tiya-home.jpg?v=4"
        alt="ROSE"
        className="absolute inset-y-0 left-0 h-full w-[52%] object-cover object-[center_30%]"
        style={{ WebkitMaskImage: 'linear-gradient(to right, black 70%, transparent)', maskImage: 'linear-gradient(to right, black 70%, transparent)' }}
      />
      {/* big glowing rose, right */}
      <RoseLogo size={210} className="pointer-events-none absolute right-[4%] top-[12%] text-white/70 drop-shadow-[0_0_22px_#ec4899]" />

      {/* top-right: Talk to ROSE · mute my mic · language · bell · account (Dec 1 8:26 PM owner) */}
      <div className="absolute right-6 top-5 z-10 flex items-center gap-3">
        <button
          type="button"
          onClick={() => onPick('voice')}
          title={voiceOn ? 'Stop talking' : 'Talk to ROSE'}
          data-testid="pc-lite-talk"
          className={`flex h-12 items-center gap-2 rounded-full px-5 text-[15px] font-bold text-white shadow-lg ${voiceOn ? 'animate-pulse bg-gradient-to-r from-pink-600 to-fuchsia-600 shadow-[0_0_18px_#ec4899]' : 'bg-gradient-to-r from-pink-500 to-fuchsia-500 hover:from-pink-600 hover:to-fuchsia-600'}`}
        >
          <Mic className="h-5 w-5" />{voiceOn ? 'Talking…' : 'Talk to ROSE'}
        </button>
        <button
          type="button"
          onClick={() => setVoiceMuted(!muted)}
          title={muted ? 'My mic is off · tap to turn on' : 'Mute my mic (ROSE still talks)'}
          data-testid="pc-lite-mute"
          className={muted ? 'grid h-12 w-12 place-items-center rounded-full bg-rose-700 text-white shadow-[0_0_12px_#ef4444]' : round}
        >
          {muted ? <MicOff className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
        </button>
        <button type="button" onClick={() => onPick('personality')} title="Language" className={round}>
          <Languages className="h-6 w-6" />
        </button>
        <button type="button" onClick={onBell} title="Notifications" className={`relative ${round}`}>
          <Bell className="h-6 w-6" />
          {unread > 0 && <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-red-600 px-1 text-[11px] font-bold text-white">{unread > 9 ? '9+' : unread}</span>}
        </button>
        <button type="button" onClick={onAccount} title="My account" className="grid h-12 w-12 place-items-center overflow-hidden rounded-full bg-[#2a0a24] text-lg font-bold text-white">
          {avatar ? <img src={avatar} alt="" referrerPolicy="no-referrer" className="h-full w-full object-cover" /> : (name || 'R').charAt(0).toUpperCase()}
        </button>
      </div>

      {/* welcome text */}
      <div className={`absolute left-[54%] right-[4%] top-[13%] z-10 text-[#1f0619] transition-all duration-500 ${hi ? 'opacity-100' : 'translate-y-2 opacity-0'}`}>
        <p className="text-[clamp(28px,3vw,46px)] font-semibold leading-none">Welcome to</p>
        <p className="mt-1 text-[clamp(56px,6.5vw,110px)] font-black leading-[0.95] tracking-tight">ROSE</p>
        <p className="mt-3 text-[clamp(16px,1.4vw,22px)] font-medium">Your AI Assistant Always Here For You</p>
        <div className="mt-6 inline-flex max-w-[440px] items-center gap-3 rounded-[28px] border border-white/60 bg-white/45 px-6 py-4 shadow-lg backdrop-blur-md">
          <Sparkles className="h-7 w-7 shrink-0 text-fuchsia-600" />
          <span className="text-[16px] leading-snug">
            {status ? <b className="text-pink-700">{status}</b> : <>Hi{name ? ` ${name}` : ''}! I&apos;m ROSE 👋<br />How can I help you today?</>}
          </span>
        </div>
      </div>

      {/* 4 buttons */}
      <div className="absolute bottom-[112px] right-[3%] z-10 flex flex-nowrap justify-end gap-3">
        <button type="button" onClick={() => onPick('chat')} className={btn}><MessageCircle className="h-8 w-8" />Start Chat</button>
        <button type="button" onClick={() => onPick('tools')} className={btn}><Wand2 className="h-8 w-8" />Explore Tools</button>
        <button type="button" onClick={() => onPick('settings')} className={btn}><LayoutGrid className="h-8 w-8" />More Features</button>
        <button type="button" onClick={() => onPick('pro')} className={btn}><Crown className="h-8 w-8 text-amber-300" />Go Pro</button>
      </div>

      {/* message box: + · text · mic · send */}
      <div className="absolute bottom-8 left-[34%] right-[3%] z-10 flex items-center gap-3">
        <button type="button" onClick={() => onPick('chat')} title="Open chat" className="grid h-14 w-14 shrink-0 place-items-center rounded-full border border-white/50 bg-white/30 text-white backdrop-blur-md hover:bg-white/45">
          <Plus className="h-7 w-7" />
        </button>
        <div className="flex h-16 min-w-0 flex-1 items-center gap-3 rounded-full border border-white/70 bg-white/80 pl-6 pr-2 shadow-xl">
          <Sparkles className="h-6 w-6 shrink-0 text-fuchsia-500" />
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') send(); }}
            placeholder={dict ? 'বলুন… আমি লিখছি' : 'Type your message...'}
            data-testid="pc-lite-input"
            className="min-w-0 flex-1 bg-transparent text-[17px] text-slate-900 outline-none placeholder:text-slate-400"
          />
          <button type="button" onClick={toggleDict} title={dict ? 'Stop' : 'Speak to type'} data-testid="pc-lite-dictate" className={`grid h-12 w-12 shrink-0 place-items-center rounded-full ${dict ? 'animate-pulse bg-rose-600 text-white' : 'text-pink-600 hover:bg-pink-50'}`}>
            <Mic className="h-6 w-6" />
          </button>
          <button type="button" onClick={send} title="Send" className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-pink-500 text-white shadow-lg hover:bg-pink-600">
            <Send className="h-5 w-5" />
          </button>
        </div>
      </div>
    </section>
  );
};
