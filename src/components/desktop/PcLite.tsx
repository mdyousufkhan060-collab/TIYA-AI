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
  Bell, Crown, HelpCircle, History, Home, Languages, LayoutGrid, Menu, MessageCircle, Mic, Moon,
  Plus, Send, Settings, Smile, Sparkles, Sun, Wand2, Wrench,
} from 'lucide-react';
import { RoseLogo } from '../brand/RoseLogo';

export type PcLiteNav = 'home' | 'chat' | 'voice' | 'history' | 'tools' | 'personality' | 'settings' | 'help' | 'pro';

const ITEMS: Array<[PcLiteNav, string, React.ReactNode]> = [
  ['home', 'Home', <Home key="h" className="h-5 w-5" />],
  ['chat', 'Chat', <MessageCircle key="c" className="h-5 w-5" />],
  ['voice', 'Talk to ROSE', <Mic key="v" className="h-5 w-5" />],
  ['history', 'History', <History key="hi" className="h-5 w-5" />],
  ['tools', 'Tools', <Wrench key="t" className="h-5 w-5" />],
  ['personality', 'Personality', <Smile key="p" className="h-5 w-5" />],
  ['settings', 'Settings', <Settings key="s" className="h-5 w-5" />],
  ['help', 'Help & Support', <HelpCircle key="he" className="h-5 w-5" />],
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
}> = ({ open, onToggle, active, voiceOn, light, onLight, onPick }) => {
  const box = light ? 'bg-white text-slate-900 border-r border-pink-100' : 'bg-[#4a1d4a] text-white';
  return (
    <aside data-testid="pc-lite-menu" className={`flex h-[100dvh] shrink-0 flex-col overflow-y-auto transition-[width] duration-200 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${box} ${open ? 'w-[260px] px-4 py-5' : 'w-[76px] items-center px-2 py-5'}`}>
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
      <nav className="flex flex-col gap-1.5">
        {ITEMS.map(([k, label, icon]) => {
          const on = active === k || (k === 'voice' && voiceOn);
          return (
            <button
              key={k}
              type="button"
              onClick={() => onPick(k)}
              title={label}
              data-testid={`pc-lite-${k}`}
              className={`flex items-center gap-3 rounded-2xl text-left text-[16px] font-semibold transition ${open ? 'px-4 py-3' : 'h-12 w-12 justify-center'} ${on ? 'bg-pink-500 text-white shadow-[0_6px_20px_-6px_#ec4899]' : light ? 'hover:bg-pink-50' : 'hover:bg-white/10'}`}
            >
              {icon}
              {open && <span className="truncate">{label}</span>}
            </button>
          );
        })}
      </nav>
      <div className="mt-auto flex flex-col gap-4 pt-6">
        <button
          type="button"
          onClick={() => onPick('pro')}
          title="Upgrade to Pro"
          className={`flex items-center gap-3 rounded-2xl ${open ? 'px-4 py-3' : 'h-12 w-12 justify-center'} ${light ? 'bg-amber-50' : 'bg-white/10'}`}
        >
          <Crown className="h-6 w-6 shrink-0 text-amber-400" />
          {open && (
            <span className="leading-tight">
              <span className="block text-[15px] font-bold">Upgrade to Pro</span>
              <span className={`block text-[12px] ${light ? 'text-slate-500' : 'text-pink-100/80'}`}>Unlock more features</span>
            </span>
          )}
        </button>
        <button type="button" onClick={() => onLight(!light)} title={light ? 'Dark' : 'Light'} className={`flex items-center gap-3 ${open ? 'px-2' : 'justify-center'}`}>
          {light ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          {open && (
            <span className={`relative h-7 w-12 rounded-full ${light ? 'bg-pink-500' : 'bg-white/20'}`}>
              <span className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-all ${light ? 'left-6' : 'left-1'}`} />
            </span>
          )}
        </button>
        {open && <p className={`px-2 text-[11px] ${light ? 'text-slate-400' : 'text-pink-100/60'}`}>© 2026 MY ROSE BD</p>}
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
}> = ({ name, avatar, unread, voiceOn, voiceState, onPick, onBell, onAccount, onSend }) => {
  const [text, setText] = useState('');
  const send = () => {
    const t = text.trim();
    if (!t) return;
    setText('');
    onSend(t);
  };
  const [hi, setHi] = useState(false);
  useEffect(() => { const t = setTimeout(() => setHi(true), 120); return () => clearTimeout(t); }, []);
  const status = voiceOn
    ? voiceState === 'speaking' ? 'ROSE বলছে…' : voiceState === 'thinking' ? 'ROSE ভাবছে…' : 'ROSE শুনছে…'
    : null;
  const btn = 'flex h-[104px] w-[150px] flex-col items-center justify-center gap-2 rounded-2xl border border-white/40 bg-white/25 text-[16px] font-semibold text-white shadow-lg backdrop-blur-md transition hover:bg-white/35';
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

      {/* top-right: language · bell · account */}
      <div className="absolute right-6 top-5 z-10 flex items-center gap-3">
        <button type="button" onClick={() => onPick('personality')} title="Language" className="grid h-12 w-12 place-items-center rounded-full bg-white/30 text-[#3b0a2f] backdrop-blur-md hover:bg-white/45">
          <Languages className="h-6 w-6" />
        </button>
        <button type="button" onClick={onBell} title="Notifications" className="relative grid h-12 w-12 place-items-center rounded-full bg-white/30 text-[#3b0a2f] backdrop-blur-md hover:bg-white/45">
          <Bell className="h-6 w-6" />
          {unread > 0 && <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-red-600 px-1 text-[11px] font-bold text-white">{unread > 9 ? '9+' : unread}</span>}
        </button>
        <button type="button" onClick={onAccount} title="My account" className="grid h-12 w-12 place-items-center overflow-hidden rounded-full bg-[#2a0a24] text-lg font-bold text-white">
          {avatar ? <img src={avatar} alt="" referrerPolicy="no-referrer" className="h-full w-full object-cover" /> : (name || 'R').charAt(0).toUpperCase()}
        </button>
      </div>

      {/* welcome text */}
      <div className={`absolute left-[54%] right-[4%] top-[20%] z-10 text-[#1f0619] transition-all duration-500 ${hi ? 'opacity-100' : 'translate-y-2 opacity-0'}`}>
        <p className="text-[clamp(28px,3vw,46px)] font-semibold leading-none">Welcome to</p>
        <p className="mt-1 text-[clamp(64px,7.5vw,120px)] font-black leading-[0.95] tracking-tight">ROSE</p>
        <p className="mt-3 text-[clamp(16px,1.4vw,22px)] font-medium">Your AI Assistant Always Here For You</p>
        <div className="mt-6 inline-flex max-w-[440px] items-center gap-3 rounded-[28px] border border-white/60 bg-white/45 px-6 py-4 shadow-lg backdrop-blur-md">
          <Sparkles className="h-7 w-7 shrink-0 text-fuchsia-600" />
          <span className="text-[16px] leading-snug">
            {status ? <b className="text-pink-700">{status}</b> : <>Hi{name ? ` ${name}` : ''}! I&apos;m ROSE 👋<br />How can I help you today?</>}
          </span>
        </div>
      </div>

      {/* 4 buttons */}
      <div className="absolute bottom-[132px] left-[44%] right-[3%] z-10 flex flex-wrap justify-end gap-4">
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
            placeholder="Type your message..."
            data-testid="pc-lite-input"
            className="min-w-0 flex-1 bg-transparent text-[17px] text-slate-900 outline-none placeholder:text-slate-400"
          />
          <button type="button" onClick={() => onPick('voice')} title="Talk to ROSE" className={`grid h-12 w-12 shrink-0 place-items-center rounded-full ${voiceOn ? 'animate-pulse bg-pink-600 text-white' : 'text-pink-600 hover:bg-pink-50'}`}>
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
