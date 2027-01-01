/**
 * 🔒 Dec 25 2026 (owner OK 23:21 on ROSE-team-entry-demo): the coloured PHONE home (new look). Old look = NeonHome, unchanged.
 * Header (logo · ROSE · admin 👑 · RAFI · ☀ · 🔔 · 🎤 · 📷) → the big picture ring in the chosen colour → name, LISTENING, wave →
 * the talk → STOP/TALK → TEAM · MEMORY · INBOX · SETTINGS → news · tasks → HOME · CHATS · TOOLS · ME. Everything the neon home
 * could open is still here. Square boxes; one ☀/🌙 switch. App.tsx places LookHome; it chooses by roseLook.ts.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { SettingsPageId } from '../../types/tiya';
import { NeonHome } from '../home/NeonHome';
import { ActionConfirmCard } from '../ActionConfirmCard';
import { IrisButton } from '../iris/IrisButton';
import { isVoiceMuted, onVoiceMuted, setVoiceMuted } from '../../lib/voiceMute';
import { typedPart, useVoiceCaptions } from '../../lib/voiceCaptions';
import { usePanelLight } from '../../hooks/usePanelLight';
import { openNewsView } from '../../lib/newsLive';
import { useRoseLook } from '../../lib/roseLook';
import { WorkNowCard, useWorkBig } from '../WorkNowCard'; // 🔒 Dec 27 2026 (owner OK)
import { PcButton, PcCard } from '../PcMode'; // 🔒 Jan 1 2027 (owner OK)
import { LookBall, LookWave } from './LookBall';
import { bn, clock, useLookAgent, lookOn, lookText, useLookNews, useLookTasks } from './lookData';

type P = React.ComponentProps<typeof NeonHome>;
const LOGO = '/brand/myrosebd-logo.jpg?v=1';
const EMO = '"Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif';

export const LookHome: React.FC<P> = (p) => (useRoseLook() === 'old' ? <NeonHome {...p} /> : <NewHome {...p} />);

const NewHome: React.FC<P> = (p) => {
  const [light, flipLight] = usePanelLight();
  const still = Boolean(p.settings.reduceMotion);
  const who = useLookAgent();
  const c = who.color, ct = lookText(c, light); // ct = the colour as letters
  const dark = !light;
  const ink = light ? '#141414' : '#fff', mute = light ? '#5a5d66' : '#b9bcc6';
  const [micMuted, setMicMuted] = useState(isVoiceMuted());
  useEffect(() => onVoiceMuted(setMicMuted), []);
  const vs = p.voiceState;
  const voiceOn = ['connecting', 'listening', 'thinking', 'speaking'].includes(vs);
  const speaking = vs === 'speaking';
  const lvl = voiceOn && !micMuted ? Math.min(1, Math.max(0, p.audioLevel || 0)) : 0;
  const hasKey = Boolean(p.settings.apiKey.trim()) || Boolean(p.canUseWithoutKey);
  const business = p.isAdmin || p.accountMode === 'business';
  const label = vs === 'connecting' ? 'CONNECTING...' : vs === 'listening' ? (micMuted ? 'MIC OFF' : 'LISTENING...') : vs === 'thinking' ? 'THINKING...' : speaking ? 'SPEAKING' : vs === 'error' ? (p.errorLabel || 'ERROR').toUpperCase() : 'TAP TO TALK';

  const captions = useVoiceCaptions();
  const lines = useMemo(() => {
    const out = p.messages.filter((m) => (m.role === 'user' || m.role === 'assistant') && m.text.trim()).slice(-6)
      .map((m) => ({ id: m.id, me: m.role === 'user', at: m.timestamp, who: m.role === 'user' ? 'আপনি' : ((m.agent as string) === 'iris' ? 'RAFI' : (m.agent || 'ROSE').toUpperCase()), text: (m.role === 'assistant' && m.source === 'voice' ? typedPart(m.text, captions) : m.text).trim() })).filter((m) => m.text);
    const heard = voiceOn ? captions.userLive.trim() : '';
    if (heard) out.push({ id: 'live', me: true, at: Date.now(), who: 'আপনি', text: heard });
    return out;
  }, [p.messages, captions, voiceOn]);
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => { const el = list.current; if (el) el.scrollTop = el.scrollHeight; }, [lines]);
  const pending = useMemo(() => { for (let i = p.messages.length - 1; i >= 0; i--) { const m = p.messages[i]; if (m.pendingAction && (m.actionStatus === 'pending' || !m.actionStatus)) return m; } return null; }, [p.messages]);

  const news = useLookNews();
  const tasks = useLookTasks(p.userId);
  const left = tasks.filter((t) => !t.done);

  // the ring is as big as the phone allows (small phones keep room for the talk)
  const [size, setSize] = useState(300);
  const big = useWorkBig(); // while the WORKING NOW card is open the ring makes room for it
  const [short, setShort] = useState(false); // a short phone: no news / tasks row, a smaller ring
  useEffect(() => { const f = () => { const h = window.innerHeight, sh = h < 690; setShort(sh); setSize(Math.round(Math.max(150, Math.min(340, window.innerWidth * 0.76, h * (sh ? 0.32 : 0.36))))); }; f(); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f); }, []);

  const hb: React.CSSProperties = { width: p.isAdmin ? 32 : 36, height: 36, display: 'grid', placeItems: 'center', position: 'relative', flex: 'none', border: `1.5px solid ${c}88`, background: light ? '#fff' : '#0e0e10', transition: 'border-color .5s' };
  const emo = (e: string, s = 19) => <span aria-hidden="true" style={{ fontSize: s, lineHeight: 1, fontFamily: EMO }}>{e}</span>;
  const cut = <i aria-hidden="true" style={{ position: 'absolute', width: 26, height: 2.5, background: '#e11d48', transform: 'rotate(-45deg)' }} />;
  const card: React.CSSProperties = { border: `1.5px solid ${c}66`, background: light ? '#fff' : '#0e0e10', transition: 'border-color .5s' };
  const quick: Array<[string, string, () => void, number?]> = [
    ['TEAM', '👥', () => (business ? p.onGo('workspace', 'team') : p.onGo('voice_language' as SettingsPageId))],
    ['MEMORY', '💡', () => p.onGo('chats_memory' as SettingsPageId)],
    ['INBOX', '✉️', () => (business ? p.onGo('workspace', 'page_inbox') : p.onOpenChat()), business ? p.unreadNotifications : 0],
    ['SETTINGS', '⚙️', () => { try { sessionStorage.setItem('rose_nav_path', JSON.stringify(business ? ['grp:rose'] : [])); } catch { /* */ } p.onOpenMore(); }],
  ];

  return (
    <div data-testid="phone-home" className="relative flex h-full min-h-0 flex-1 flex-col overflow-hidden"
      style={{ color: ink, background: `radial-gradient(circle at 50% 30%, ${c}${dark ? '66' : '3a'}, transparent 60%), linear-gradient(180deg, transparent 62%, ${c}${dark ? '26' : '2a'}), ${dark ? '#000' : '#fff'}` }}>
      <header className={`relative z-10 flex shrink-0 items-center px-3 ${p.isAdmin ? 'gap-1' : 'gap-1.5'} pt-[env(safe-area-inset-top)] [min-height:calc(3.4rem+env(safe-area-inset-top))]`}>
        <img src={LOGO} alt="MY ROSE BD" width={34} height={34} style={{ width: 34, height: 34, background: '#fff', flex: 'none' }} />
        <b className="mr-auto min-w-0 overflow-hidden whitespace-nowrap text-[18px] font-extrabold tracking-[0.08em]" style={{ marginLeft: 4 }}>{(p.settings.assistantName.trim() || 'ROSE').toUpperCase()}</b>
        {p.isAdmin && <button type="button" onClick={p.onOpenAdmin} data-testid="home-admin-bar" aria-label="Admin" style={hb}>{emo('👑', 17)}</button>}
        {p.isAdmin && <IrisButton icon />}
        <button type="button" onClick={flipLight} aria-label={light ? 'Dark' : 'Light'} style={hb}>{emo(light ? '🌙' : '☀️')}</button>
        <button type="button" onClick={p.onOpenNotifications} aria-label="Notifications" data-testid="notifications-bell-button" style={hb}>{emo('🔔')}
          {p.unreadNotifications > 0 && <b data-testid="notifications-unread-count" style={{ position: 'absolute', top: -7, right: -7, minWidth: 18, height: 18, padding: '0 4px', background: '#ff1f4b', color: '#fff', fontSize: 10.5, display: 'grid', placeItems: 'center' }}>{p.unreadNotifications > 99 ? '99+' : p.unreadNotifications}</b>}
        </button>
        <button type="button" onClick={() => setVoiceMuted(!micMuted)} data-testid="home-mic-button" aria-label={micMuted ? 'Mic off — ROSE talks, does not hear you. Tap to turn on' : 'Turn my mic off'} style={{ ...hb, ...(micMuted ? { borderColor: '#e11d48' } : {}) }}>{emo('🎙️')}{micMuted && cut}</button>
        {p.onToggleCamera && <button type="button" onClick={p.onToggleCamera} data-testid="home-camera-button" aria-label={p.cameraOn ? 'Turn camera off' : 'Turn camera on'} style={{ ...hb, ...(p.cameraOn ? { borderColor: c, boxShadow: `0 0 0 2px ${c}` } : {}) }}>{emo('📷')}</button>}
        <PcButton userId={p.userId} style={hb} voiceOn={voiceOn} talk={p.onToggleVoice} tight={p.isAdmin} />
      </header>

      <div className="flex shrink-0 flex-col items-center pt-1">
        <LookBall who={who} color={c} size={big ? Math.round(size * (short ? 0.42 : 0.5)) : size} light={light} still={still} voiceOn={voiceOn} speaking={speaking} level={lvl} onTap={p.onToggleVoice} />
        <b className="pl-[0.3em] text-[30px] font-extrabold leading-[1.15] tracking-[0.3em]" style={{ color: light ? ct : '#fff', textShadow: light ? 'none' : `0 0 18px ${c}` }}>{who.name}</b>
        <b className="text-[12px]" style={{ color: vs === 'error' ? '#e11d48' : ct }}>{label}</b>
        <LookWave color={c} on={voiceOn} speaking={speaking} level={lvl} h={26} still={still} />
      </div>

      <div ref={list} className="mx-3 mt-1.5 min-h-[62px] flex-1 overflow-y-auto px-3 py-2 text-[14px] leading-snug" style={{ ...card, borderLeft: `5px solid ${c}`, background: light ? '#ffffffee' : '#000000b0' }}>
        <PcCard light={light} className="mb-2" />
        {lines.length === 0 && <p style={{ color: mute }}>ছবিটা ছুঁয়ে কথা বলুন। কথাগুলো এখানে দেখা যাবে।</p>}
        {lines.map((m) => <p key={m.id} className="mb-1.5 whitespace-pre-wrap break-words" style={{ color: m.me ? mute : ink }}><b style={{ color: m.me ? mute : ct }}>{m.who}:</b> {m.text}</p>)}
      </div>

      <div className="shrink-0 px-3 pt-2">
        <WorkNowCard light={light} className="mb-2" tight />
        {pending?.pendingAction && <div className="mb-2"><ActionConfirmCard action={pending.pendingAction} status={pending.actionStatus || 'pending'} note={pending.actionNote} fallbackUrl={p.actionLinks[pending.id]} onConfirm={() => p.onConfirmAction(pending.id, pending.pendingAction!)} onCancel={() => p.onCancelAction(pending.id)} /></div>}
        {vs === 'error' && p.errorDetail ? (
          <div className="mb-2 flex items-center justify-between gap-2 px-3 py-2 text-[11px]" style={{ ...card, borderColor: '#e11d48', color: '#e11d48' }}><span className="truncate">{p.errorDetail}</span>
            {(p.errorLabel === 'No API key' || p.errorLabel === 'Invalid API key') && <button type="button" onClick={p.onOpenConnections} className="shrink-0 font-bold" style={{ color: ink }}>Connections ›</button>}</div>
        ) : !hasKey ? <button type="button" onClick={p.onOpenConnections} className="mb-2 w-full px-3 py-2 text-[11.5px] font-semibold" style={card}>Add your Gemini key to talk ›</button> : null}
        <div className="flex justify-center">
          <button type="button" onClick={p.onToggleVoice} data-testid="home-stop" className="flex h-10 w-[150px] items-center justify-center gap-2 text-[15px] font-extrabold active:scale-95" style={{ background: c, color: lookOn(c), boxShadow: `0 0 14px ${c}`, transition: 'background .5s' }}>{voiceOn ? <i style={{ width: 12, height: 12, background: lookOn(c) }} /> : <span className="text-[12px]">▶</span>}{voiceOn ? 'STOP' : 'TALK'}</button>
        </div>
        <div className={`mt-2.5 grid-cols-4 gap-1.5 ${short && big ? 'hidden' : 'grid'}`}>
          {quick.map(([n, e, go, badge]) => (
            <button key={n} type="button" onClick={go} data-testid={`home-box-${n.toLowerCase()}`} className="relative flex h-[46px] flex-col items-center justify-center gap-0.5 text-[10px] font-extrabold active:scale-95" style={card}>{emo(e, 17)}{n}
              {Boolean(badge) && <b style={{ position: 'absolute', right: -3, top: -7, minWidth: 18, height: 18, padding: '0 4px', background: '#ff1f4b', color: '#fff', fontSize: 10, display: 'grid', placeItems: 'center' }}>{(badge || 0) > 99 ? '99+' : badge}</b>}
            </button>))}
        </div>
        {!short && !big && <div className="mt-1.5 grid grid-cols-2 gap-1.5 text-left text-[11.5px]">
          <button type="button" onClick={() => openNewsView('', 'chat')} className="min-w-0 px-2.5 py-1.5 text-left" style={card}><b className="block text-[10px] font-extrabold" style={{ color: ct }}>TODAY NEWS</b><span className="block truncate">{news[0] || 'খবর আসছে…'}</span></button>
          <button type="button" onClick={() => p.onGo('reminders' as SettingsPageId)} className="min-w-0 px-2.5 py-1.5 text-left" style={card}><b className="block text-[10px] font-extrabold" style={{ color: ct }}>TODAY TASKS</b><span className="block truncate">{left.length ? `${clock(left[0].due_at)} · ${left[0].title}` : tasks.length ? `সব শেষ ✓ (${bn(tasks.length)}টা)` : 'আজ কোনো কাজ নেই'}</span></button>
        </div>}
      </div>

      <nav className="relative z-10 mt-2 flex shrink-0 pb-[env(safe-area-inset-bottom)]" style={{ borderTop: `1.5px solid ${c}66`, background: light ? '#ffffffdd' : '#000000aa' }}>
        {([['HOME', '🏠', () => undefined, true], ['CHATS', '💬', p.onOpenChat, false], ['TOOLS', '🛠️', p.onOpenTools, false], ['ME', '👤', () => { try { sessionStorage.setItem('rose_nav_path', '[]'); } catch { /* */ } p.onOpenMore(); }, false]] as Array<[string, string, () => void, boolean]>).map(([n, e, go, on]) => (
          <button key={n} type="button" onClick={go} className="flex h-[58px] flex-1 flex-col items-center justify-center gap-1 text-[11.5px] font-extrabold" style={{ color: on ? ct : ink }}>{emo(e, 21)}{n}<i aria-hidden="true" style={{ width: 52, height: 3, background: on ? c : 'transparent' }} /></button>))}
      </nav>
    </div>
  );
};
export default LookHome;
