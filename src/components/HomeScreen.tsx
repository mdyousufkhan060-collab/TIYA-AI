import { IrisButton } from './iris/IrisButton';
import { RoseVoiceOrb } from './RoseVoiceOrb';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Bell, Camera, CameraOff, Crown, Mic, MicOff } from 'lucide-react';
import { isVoiceMuted, onVoiceMuted, setVoiceMuted } from '../lib/voiceMute';
import { ChatMessage, PhoneAction, TiyaSettings, VoiceState } from '../types/tiya';
import { ActionConfirmCard } from './ActionConfirmCard';
import { TiyaNeonNav } from './TiyaNeonNav';
import { typedPart, useVoiceCaptions } from '../lib/voiceCaptions';

interface HomeScreenProps {
  settings: TiyaSettings;
  voiceState: VoiceState;
  errorLabel: string;
  errorDetail: string;
  audioLevel: number;
  messages: ChatMessage[];
  actionLinks: Record<string, string>;
  unreadNotifications: number;
  isAdmin: boolean;
  /** Premium customers / admin can chat without their own key */
  canUseWithoutKey?: boolean;
  onToggleVoice: () => void;
  onOpenConnections: () => void;
  onOpenNotifications: () => void;
  onOpenAdmin: () => void;
  onOpenMotivation: () => void;
  onOpenHome: () => void;
  onOpenChatHistory: () => void;
  onOpenChat: () => void;
  onOpenTools: () => void;
  onOpenMore: () => void;
  onConfirmAction: (msgId: string, action: PhoneAction) => void;
  onCancelAction: (msgId: string) => void;
  cameraOn?: boolean;
  onToggleCamera?: () => void;
}

/**
 * ROSE HOME — Rose-style: full-screen ROSE picture, small ADMIN pill (admin only),
 * ROSE title, bell, live caption, and a bottom bar with two buttons on each side of
 * the round voice button. The round button ONLY turns voice on/off.
 */
export const HomeScreen: React.FC<HomeScreenProps> = ({
  settings,
  voiceState,
  errorLabel,
  errorDetail,
  audioLevel,
  messages,
  actionLinks,
  unreadNotifications,
  isAdmin,
  canUseWithoutKey = false,
  onToggleVoice,
  onOpenConnections,
  onOpenNotifications,
  onOpenAdmin,
  onOpenChatHistory,
  onOpenChat,
  onOpenTools,
  onOpenMore,
  onConfirmAction,
  onCancelAction,
  cameraOn = false,
  onToggleCamera,
}) => {
  // Dec 6 2026 (owner OK, LOCKED): the mic button on the phone's home top row — same as the PC: voice on → it mutes /
  // un-mutes HIS mic (ROSE stops hearing him); voice off → it starts the voice
  const [micMuted, setMicMuted] = useState(isVoiceMuted());
  useEffect(() => onVoiceMuted(setMicMuted), []);
  const voiceOn = ['connecting', 'listening', 'thinking', 'speaking'].includes(voiceState);
  const isSpeaking = voiceState === 'speaking';
  const hasKey = Boolean(settings.apiKey.trim());
  const assistantTitle = (settings.assistantName.trim() || 'ROSE').toUpperCase();

  const status = (() => {
    switch (voiceState) {
      case 'connecting':
        return { text: 'CONNECTING', tone: 'text-amber-300' };
      case 'listening':
        return { text: 'LISTENING', tone: 'text-emerald-300' };
      case 'thinking':
        return { text: 'THINKING', tone: 'text-cyan-300' };
      case 'speaking':
        return { text: 'SPEAKING', tone: 'text-emerald-300' };
      case 'error':
        return { text: errorLabel || 'ERROR', tone: 'text-rose-400' };
      default:
        return { text: 'TAP TO TALK', tone: 'text-sky-200/80' };
    }
  })();

  // Dec 5 2026 (owner): over the picture too, her words type along with her voice and his words show while he talks
  const captions = useVoiceCaptions();
  const capBox = useRef<HTMLDivElement | null>(null);
  // keep the newest words in view (as in the chat box)
  useEffect(() => { const el = capBox.current; if (el) el.scrollTop = el.scrollHeight; });
  const captionLines = useMemo(
    () =>
      messages
        .filter((m) => (m.role === 'user' || m.role === 'assistant') && m.text.trim())
        .slice(-8), // Dec 5 2026 (owner: "লেখাগুলো সরে যায়"): the same talk as the chat box, newest at the bottom
    [messages],
  );

  const pendingActionMessage = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i--) {
      const m = messages[i];
      if (m.pendingAction && (m.actionStatus === 'pending' || !m.actionStatus)) return m;
    }
    return null;
  }, [messages]);


  return (
    <div className="relative flex h-full min-h-0 flex-1 flex-col overflow-hidden bg-[#020714] text-slate-100">
      {/* Full-screen ROSE picture (stays while she talks; the light rings show outside the app) */}
      <img
        src="/tiya-home.jpg?v=4"
        alt=""
        aria-hidden="true"
        draggable={false}
        className={`pointer-events-none absolute inset-0 h-full w-full object-cover object-top select-none transition-transform duration-700 ${
          isSpeaking && !settings.reduceMotion ? 'scale-[1.015]' : 'scale-100'
        }`}
      />
      {/* soft dark fade at top and bottom so text stays readable */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#020714]/85 to-transparent" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[42%] bg-gradient-to-t from-[#020714] via-[#020714]/80 to-transparent" />

      {/* Top row: small ADMIN (admin only) · ROSE · bell */}
      <header className="relative z-20 grid shrink-0 grid-cols-3 items-center px-3 pt-[env(safe-area-inset-top)] [min-height:calc(3.5rem+env(safe-area-inset-top))]">
        <div className="flex justify-start">
          {isAdmin && (
            <button
              type="button"
              onClick={onOpenAdmin}
              data-testid="home-admin-bar"
              className="flex h-7 items-center gap-1 rounded-full border border-amber-300/50 bg-[#0A1428]/80 px-2.5 text-[10px] font-bold tracking-wider text-amber-200 backdrop-blur-sm active:scale-95"
            >
              <Crown className="h-3 w-3" />
              ADMIN
            </button>
          )}
          {/* Dec 15 2026 (owner): 👁 IRIS beside ADMIN, only his Gmail */}
          {isAdmin && <IrisButton />}
        </div>
        <h1 className="font-display text-center text-lg font-bold tracking-[0.35em] text-white drop-shadow-[0_0_10px_rgba(56,189,248,0.75)]">
          {assistantTitle}
        </h1>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={() => (voiceOn ? setVoiceMuted(!micMuted) : onToggleVoice())}
            aria-label={!voiceOn ? 'Start voice' : micMuted ? 'Mic off, tap to un-mute' : 'Mute my mic'}
            data-testid="home-mic-button"
            className={`flex h-9 w-9 items-center justify-center rounded-full backdrop-blur-sm active:scale-95 ${
              micMuted && voiceOn ? 'bg-rose-600/90 text-white ring-1 ring-rose-300/60' : 'bg-[#0A1428]/70 text-cyan-100 ring-1 ring-cyan-300/40'
            }`}
          >
            {micMuted && voiceOn ? <MicOff className="h-[18px] w-[18px]" /> : <Mic className="h-[18px] w-[18px]" />}
          </button>
          {onToggleCamera && (
            <button
              type="button"
              onClick={onToggleCamera}
              aria-label={cameraOn ? 'Turn camera off' : 'Turn camera on'}
              data-testid="home-camera-button"
              className={`flex h-9 w-9 items-center justify-center rounded-full backdrop-blur-sm active:scale-95 ${
                cameraOn ? 'bg-rose-500/80 text-white ring-1 ring-rose-300/60' : 'bg-[#0A1428]/70 text-cyan-100 ring-1 ring-cyan-300/40'
              }`}
            >
              {cameraOn ? <Camera className="h-[18px] w-[18px]" /> : <CameraOff className="h-[18px] w-[18px]" />}
            </button>
          )}
          <button
            type="button"
            onClick={onOpenNotifications}
            aria-label={`Notifications${unreadNotifications > 0 ? ` (${unreadNotifications} unread)` : ''}`}
            data-testid="notifications-bell-button"
            className="relative flex h-9 w-9 items-center justify-center rounded-full bg-[#0A1428]/70 text-cyan-100 ring-1 ring-cyan-300/40 backdrop-blur-sm active:scale-95"
          >
            <Bell className="h-[18px] w-[18px]" />
            {unreadNotifications > 0 && (
              <span
                data-testid="notifications-unread-count"
                className="font-mono-code absolute -top-1 -right-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white ring-2 ring-[#020714]"
              >
                {unreadNotifications > 99 ? '99+' : unreadNotifications}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Picture area. Dec 4 2026 (owner OK, LOCKED): the last words (his + ROSE's) rise here over the picture */}
      <div ref={capBox} className="relative z-10 flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-3 pt-2 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {captionLines.map((m) => {
          const shown = m.role === 'assistant' && m.source === 'voice' ? typedPart(m.text, captions) : m.text;
          if (!shown.trim()) return null;
          return (
          <p
            key={m.id}
            className={`max-w-[82%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-[13px] leading-snug shadow-lg ${
              m.role === 'user'
                ? 'self-end bg-violet-600/85 text-white'
                : 'self-start border border-white/20 bg-white/[0.14] text-white backdrop-blur-md'
            }`}
          >
            {shown}
          </p>
          );
        })}
        {captions.userLive.trim() && (
          <p className="max-w-[82%] self-end whitespace-pre-wrap rounded-2xl bg-violet-600/85 px-3 py-2 text-[13px] leading-snug text-white shadow-lg">
            {captions.userLive}
          </p>
        )}
      </div>

      {/* Lower deck: phone-action card / notice / caption, status, nav */}
      <div className="relative z-20 shrink-0 space-y-2 px-3 pb-3">
        {pendingActionMessage?.pendingAction && (
          <ActionConfirmCard
            action={pendingActionMessage.pendingAction}
            status={pendingActionMessage.actionStatus || 'pending'}
            note={pendingActionMessage.actionNote}
            fallbackUrl={actionLinks[pendingActionMessage.id]}
            onConfirm={() => onConfirmAction(pendingActionMessage.id, pendingActionMessage.pendingAction!)}
            onCancel={() => onCancelAction(pendingActionMessage.id)}
          />
        )}

        {voiceState === 'error' ? (
          <div className="flex items-center justify-between gap-2 rounded-xl border border-rose-500/40 bg-[#080D1B]/90 px-3 py-1.5">
            <p className="truncate text-[11px] font-medium text-rose-300">{errorDetail || errorLabel || 'Voice error'}</p>
            {(errorLabel === 'No API key' || errorLabel === 'Invalid API key') && (
              <button
                type="button"
                onClick={onOpenConnections}
                className="shrink-0 rounded-lg bg-cyan-500/20 px-2.5 py-1 text-[10px] font-semibold text-cyan-200"
              >
                Connections
              </button>
            )}
          </div>
        ) : !hasKey && !canUseWithoutKey ? (
          <button
            type="button"
            onClick={onOpenConnections}
            className="mx-auto block text-[11px] font-medium text-cyan-300/90 underline underline-offset-4"
          >
            Add Gemini API key in Settings
          </button>
        ) : null}


        {/* Dec 4 2026 (owner OK, LOCKED): the gold voice orb (RoseVoiceOrb) — tap to talk / stop */}
        <div className="flex justify-center pt-0.5" data-testid="voice-status-text">
          <RoseVoiceOrb state={voiceState} onClick={onToggleVoice} size={112} level={audioLevel} label={voiceState === 'idle' || voiceState === 'error' ? undefined : status.text} />
        </div>
      </div>

      {/* Bottom bar fixed to the screen bottom: HOME · CHAT · HISTORY · TOOLS · SETTINGS (Dec 5 2026) */}
      <TiyaNeonNav
        onOpenChat={onOpenChat}
        onOpenChatHistory={onOpenChatHistory}
        onOpenTools={onOpenTools}
        onOpenMore={onOpenMore}
      />
    </div>
  );
};
