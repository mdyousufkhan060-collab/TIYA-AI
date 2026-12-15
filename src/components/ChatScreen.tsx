import { BoldText } from './chat/BoldText';
import { useReplyMode } from '../lib/replyMode';
import { SpokenOnly } from './ui/SpokenOnly';
import { ReplyStylePill } from './ui/ReplyStylePill';
import { AGENTS } from '../lib/agents';
import { IRIS_INFO } from '../lib/agentBrains/iris';
import React, { useEffect, useRef, useState } from 'react';
import { Flag, Home, Mic, MicOff, Send, Square, Trash2 } from 'lucide-react';
import { ChatMessage, PhoneAction, TiyaSettings } from '../types/tiya';
import { ActionConfirmCard } from './ActionConfirmCard';
import { TiyaNeonNav } from './TiyaNeonNav';
import { MessageActions } from './MessageActions';
import { ReportSheet } from './ReportSheet';
import { MiniFace } from './MiniFace';
import { canDictate, startDictation } from './desktop/pcDictation';
import { phoneStepTitle } from '../utils/phoneActions';
import { openQuietMic, type QuietMic } from '../lib/quietMic';
import { premiumStt } from '../lib/premium';
import { PcShotCard } from './desktop/PcShotCard';
import { typedPart, useVoiceCaptions } from '../lib/voiceCaptions';
import { isVoiceMuted, onVoiceMuted, setVoiceMuted } from '../lib/voiceMute';

interface ChatScreenProps {
  settings: TiyaSettings;
  messages: ChatMessage[];
  isSending: boolean;
  chatError: string;
  actionLinks: Record<string, string>;
  onSendMessage: (text: string) => Promise<void>;
  onConfirmAction: (msgId: string, action: PhoneAction) => void;
  onCancelAction: (msgId: string) => void;
  onClearChats: () => void;
  onOpenConnections: () => void;
  isVoiceOn: boolean;
  onToggleVoice: () => void;
  onOpenHome: () => void;
  onOpenChatHistory: () => void;
  onOpenTools: () => void;
  onOpenMore: () => void;
  userAvatar?: string | null;
  /** 🔒 Dec 1 8:35 PM (owner): PC Personal/Student — no left mic; a dictation mic inside the box (right); no phone bottom bar */
  pcMode?: boolean;
  dictLang?: string;
}

export const ChatScreen: React.FC<ChatScreenProps> = ({
  settings,
  messages,
  isSending,
  chatError,
  actionLinks,
  onSendMessage,
  onConfirmAction,
  onCancelAction,
  onClearChats,
  onOpenConnections,
  isVoiceOn,
  onToggleVoice,
  onOpenHome,
  onOpenChatHistory,
  onOpenTools,
  onOpenMore,
  userAvatar = null,
  pcMode = false,
  dictLang = 'bn-BD',
}) => {
  const [input, setInput] = useState('');
  // PC: the mic inside the box writes what he says into the box (pcDictation.ts)
  const [pcDict, setPcDict] = useState(false);
  const pcStopRef = React.useRef<(() => void) | null>(null);
  const togglePcDict = () => {
    if (pcDict) { pcStopRef.current?.(); setPcDict(false); return; }
    if (!canDictate()) { toggleMicInput(); return; }
    const before = input.trim();
    setPcDict(true);
    pcStopRef.current = startDictation(dictLang, (t) => setInput((before ? before + ' ' : '') + t), () => setPcDict(false));
  };
  useEffect(() => () => pcStopRef.current?.(), []);
  const [isRecordingMic, setIsRecordingMic] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [micError, setMicError] = useState('');
  const [reportOpen, setReportOpen] = useState(false);

  const listEndRef = useRef<HTMLDivElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const listRef = useRef<HTMLDivElement | null>(null);
  // live voice captions: his words while he talks, ROSE's reply typing in step with her voice
  const captions = useVoiceCaptions();
  const typingLen = captions.typing ? typedPart(captions.typing.text, captions).length : 0;
  useEffect(() => {
    // scroll only the message list (scrollIntoView also pushed the whole page up)
    const el = listRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: settings.reduceMotion ? 'auto' : 'smooth' });
  }, [messages.length, isSending, settings.reduceMotion, captions.userLive, typingLen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;
    // Dec 7 2026: "থামো" always goes through while ROSE works on the PC (the job stops before its next step)
    if (isSending && /^\s*(থামো|থামাও|থাম|থেমে যাও|বন্ধ করো|stop)\s*[।!.]?\s*$/i.test(trimmed)) { setInput(''); window.dispatchEvent(new Event('rose-pc-stop')); return; }
    if (isSending) return;
    setInput('');
    await onSendMessage(trimmed);
  };

  const premMicRef = useRef<QuietMic | null>(null);
  const replyMode = useReplyMode();
  const [muted, setMuted] = useState(isVoiceMuted());
  useEffect(() => onVoiceMuted(setMuted), []);
  // voice switched off: the mute is cleared so the next talk starts hearing him
  useEffect(() => {
    if (!isVoiceOn) setVoiceMuted(false);
  }, [isVoiceOn]);
  useEffect(() => () => premMicRef.current?.close(), []);
  const stopRecordingAndTranscribe = () => {
    // ROSE PREMIUM dictation: send the last words, then close the mic
    if (premMicRef.current) {
      const mic = premMicRef.current;
      premMicRef.current = null;
      mic.flush();
      mic.close();
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setIsRecordingMic(false);
  };

  const toggleMicInput = async () => {
    setMicError('');
    if (isRecordingMic) {
      stopRecordingAndTranscribe();
      return;
    }

    // No own key (Gemini or Groq): Premium customers and the admin dictate through the ROSE server. The mic
    // stays open (no phone beep) and each sentence is written into the box when he pauses; tap again to stop.
    if (!settings.apiKey.trim() && !(settings.providerConnections?.groq?.apiKey || '').trim()) {
      try {
        const mic = await openQuietMic(async (wav) => {
          setIsTranscribing(true);
          const r = await premiumStt(wav, String(settings.language || 'Bengali'));
          setIsTranscribing(false);
          if (r.ok && r.text) setInput((prev) => (prev.trim() ? `${prev.trim()} ${r.text}` : r.text!));
          else if (!r.ok) setMicError(r.message || 'শুনতে সমস্যা হলো।');
        });
        premMicRef.current = mic;
        mic.setListening(true);
        setIsRecordingMic(true);
      } catch {
        setMicError('মাইক চালু করা যায়নি। মাইকের অনুমতি দিন।');
      }
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };

      recorder.onstop = async () => {
        for (const track of stream.getTracks()) track.stop();
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        if (blob.size < 100) return;

        setIsTranscribing(true);
        try {
          const buffer = await blob.arrayBuffer();
          const bytes = new Uint8Array(buffer);
          let binary = '';
          const step = 0x8000;
          for (let i = 0; i < bytes.length; i += step) {
            binary += String.fromCharCode(...bytes.subarray(i, Math.min(i + step, bytes.length)));
          }
          const audioBase64 = btoa(binary);

          const res = await fetch('/api/gemini/transcribe', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-gemini-api-key': settings.apiKey.trim(),
            },
            body: JSON.stringify({
              audioBase64,
              mimeType: blob.type || 'audio/webm',
              language: settings.language,
            }),
          });
          const data = (await res.json()) as { ok?: boolean; text?: string; detail?: string };
          if (data.ok && data.text) {
            setInput((prev) => (prev ? `${prev} ${data.text}` : data.text!));
          } else {
            setMicError(data.detail || 'Could not transcribe audio.');
          }
        } catch {
          setMicError('Transcription request failed.');
        } finally {
          setIsTranscribing(false);
        }
      };

      recorder.start();
      setIsRecordingMic(true);
    } catch {
      setMicError('Microphone permission denied.');
    }
  };

  const assistantTitle = settings.assistantName.trim() || 'ROSE';

  const assistantTs = messages.filter((m) => m.role === 'assistant').map((m) => m.timestamp);
  return (
    <div className="relative flex h-full min-h-0 flex-1 flex-col overflow-hidden bg-[#020714] text-slate-100">
      {/* Same ROSE picture as HOME, blurred and darkened behind the chat */}
      {/* 🔒 Dec 1 8:42 PM (owner OK, pc-chat-mockup): PC uses its own clear dark-plum background (public/brand/pc-chat-bg.jpg) */}
      <img
        src={pcMode ? '/brand/pc-chat-bg.jpg?v=1' : '/tiya-home.jpg?v=4'}
        alt=""
        aria-hidden="true"
        draggable={false}
        className={pcMode ? 'pointer-events-none absolute inset-0 h-full w-full object-cover select-none' : 'pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover object-top blur-[6px] select-none'}
      />
      {!pcMode && <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[#020714]/70" />}

      {/* Top row: HOME · ROSE · clear */}
      <header className="relative z-20 grid shrink-0 grid-cols-[auto_1fr_auto] items-center gap-2 px-3 pt-[env(safe-area-inset-top)] [min-height:calc(3.5rem+env(safe-area-inset-top))]">
        <div className="flex justify-start">
          {/* Dec 5 2026 (owner OK): HOME moved to the bottom bar; on PC it stays here (no bottom bar there) */}
          {pcMode ? (
            <button type="button" onClick={onOpenHome} aria-label="Home" className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0A1428]/70 text-cyan-100 ring-1 ring-cyan-300/40 backdrop-blur-sm active:scale-95">
              <Home className="h-[18px] w-[18px]" />
            </button>
          ) : <span className="h-9 w-9" aria-hidden="true" />}
        </div>
        {/* LOCKED (owner, Nov 30): ROSE's name + REPLY STYLE signs right of it (ReplyStylePill.tsx) */}
        <div className="flex min-w-0 items-center justify-center gap-2">
          <h1 className="font-display truncate text-center text-lg font-bold tracking-[0.3em] text-white drop-shadow-[0_0_10px_rgba(56,189,248,0.75)]">
            {assistantTitle.toUpperCase()}
          </h1>
          <ReplyStylePill compact />
        </div>
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onToggleVoice}
            aria-label={isVoiceOn ? 'Stop talking with ROSE' : 'Talk with ROSE'}
            aria-pressed={isVoiceOn}
            className={`flex h-9 w-9 items-center justify-center rounded-full ring-1 backdrop-blur-sm active:scale-95 ${
              isVoiceOn
                ? 'bg-emerald-500/80 text-white ring-emerald-300 shadow-[0_0_14px_rgba(52,211,153,0.7)]'
                : 'bg-[#0A1428]/70 text-cyan-100 ring-cyan-300/40'
            }`}
          >
            {isVoiceOn ? <Square className="h-4 w-4" /> : <Mic className="h-[18px] w-[18px]" />}
          </button>
          {messages.length > 0 && (
            <button
              type="button"
              onClick={onClearChats}
              aria-label="Clear chat history"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0A1428]/70 text-cyan-100 ring-1 ring-cyan-300/40 backdrop-blur-sm hover:text-rose-400 active:scale-95"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </header>

      {/* Messages */}
      <div ref={listRef} data-testid="chat-message-list" className={`tiya-scroll relative z-10 min-h-0 flex-1 overflow-y-auto ${pcMode ? 'space-y-5 px-[5%] py-6' : 'space-y-3 px-3 py-3'}`}>
        {messages.length === 0 && pcMode ? (
          /* PC empty chat: ROSE picture, hello, 4 quick asks (pc-chat-mockup 1) */
          <div className="flex h-full min-h-[420px] flex-col items-center justify-center px-6 text-center" data-testid="pc-chat-empty">
            <div className="rounded-full p-1.5 ring-4 ring-pink-500 shadow-[0_0_40px_-6px_#ec4899]">
              <img src="/agents/rose.png?v=4" alt="ROSE" className="h-36 w-36 rounded-full object-cover" />
            </div>
            <p className="mt-6 text-[clamp(30px,3.2vw,48px)] font-extrabold text-white">Hi! আমি ROSE 👋</p>
            <p className="mt-2 text-[clamp(17px,1.5vw,22px)] text-pink-100/90">আজ আপনাকে কীভাবে সাহায্য করতে পারি?</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              {['আমাকে একটা ব্যবসার আইডিয়া দাও', 'একটা ফেসবুক পোস্ট লিখে দাও', 'একটা বিষয় সহজ করে বোঝাও', 'আজকের দিনের পরিকল্পনা করে দাও'].map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => void onSendMessage(q)}
                  disabled={isSending}
                  className="rounded-full border-2 border-pink-400/70 bg-white/10 px-6 py-3 text-[16px] font-medium text-white backdrop-blur-sm transition hover:bg-pink-500/25"
                >
                  {q}
                </button>
              ))}
            </div>
            <p className="mt-6 text-[14px] text-pink-100/60">একটা বেছে নিন, নিচে লিখুন, অথবা মাইকে বলুন</p>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex h-full min-h-[200px] flex-col items-center justify-center px-6 text-center">
            <p className="font-display text-sm font-semibold text-white">Start a conversation</p>
            <p className="mt-1.5 text-xs leading-relaxed text-cyan-100/70">
              Type a message or tap the mic.
            </p>
          </div>
        ) : (
          messages.map((msg) => (
            <div key={msg.id} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
              <div className="mb-1 flex items-center gap-1.5 text-[10px] font-medium text-cyan-100/60">
                <span>{msg.role === 'user' ? settings.yourName.trim() || 'You' : ((msg.agent as string) === 'iris' ? IRIS_INFO.name : msg.agent && msg.agent !== 'rose' ? AGENTS.find((x) => x.id === msg.agent)?.name : null) || assistantTitle}</span>
                <span aria-hidden="true">·</span>
                <span>{msg.source === 'voice' ? 'Voice' : 'Text'}</span>
              </div>
              <div className={`flex max-w-full items-end gap-2 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              {msg.role === 'user' ? (
                pcMode ? null : <MiniFace src={userAvatar} name={settings.yourName || 'You'} />
              ) : (
                (() => { const ag = (msg.agent as string) === 'iris' ? IRIS_INFO : msg.agent && msg.agent !== 'rose' ? AGENTS.find((x) => x.id === msg.agent) : null; return ag ? <MiniFace src={ag.photo} name={ag.name} /> : <MiniFace src="/agents/rose.png?v=4" name="ROSE" rose />; })()
              )}
              {!(msg.pendingAction && phoneStepTitle(msg.pendingAction) && /খোলা হচ্ছে…?$/.test(msg.text.trim())) && <div
                className={pcMode
                  ? `max-w-[min(72%,820px)] rounded-3xl px-5 py-3.5 text-[16.5px] leading-relaxed shadow-lg ${
                      msg.role === 'user'
                        ? 'bg-gradient-to-br from-pink-500 to-pink-700 text-white'
                        : 'border border-white/15 bg-[#120c28]/90 text-[#f5f0fc] backdrop-blur-sm'
                    }`
                  : `max-w-[80vw] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed backdrop-blur-sm sm:max-w-[320px] ${
                  msg.role === 'user'
                    ? 'bg-gradient-to-br from-sky-500/90 to-blue-700/90 text-white'
                    : 'border border-cyan-400/25 bg-[#06122A]/80 text-slate-100'
                }`}
              >
                <p className="whitespace-pre-wrap break-words">
                  {/* LOCKED (Nov 30): REPLY STYLE "শুধু ভয়েস" hides ROSE's words (replyMode.ts · SpokenOnly.tsx) */}
                  {msg.role === 'assistant' && replyMode === 'voice'
                    ? <SpokenOnly text={msg.text} />
                    : msg.role === 'assistant' && msg.source === 'voice'
                    ? typedPart(msg.text, captions) || <span className="inline-block animate-pulse tracking-widest text-cyan-200/80">•••</span>
                    : msg.role === 'assistant' ? <BoldText text={msg.text} /> : msg.text}
                </p>
              </div>}
              </div>
              {/* Dec 3 2026 (owner OK): PC screen picture after a PC job sent from the phone (PcShotCard.tsx) */}
              {msg.role === 'assistant' && !pcMode && <PcShotCard ts={msg.timestamp} allTs={assistantTs} />}
              {msg.role === 'assistant' && msg.text.trim() && !(msg.pendingAction && phoneStepTitle(msg.pendingAction) && /খোলা হচ্ছে…?$/.test(msg.text.trim())) && (() => {
                const i = messages.findIndex((m) => m.id === msg.id);
                const prevUser = [...messages.slice(0, i)].reverse().find((m) => m.role === 'user');
                return (
                  <MessageActions
                    apiKey={settings.apiKey}
                    text={msg.text}
                    question={prevUser?.text}
                    voiceName={settings.voiceName}
                    onRegenerate={prevUser && !isSending ? () => void onSendMessage(prevUser.text) : undefined}
                  />
                );
              })()}
              {msg.pendingAction && (
                <div className="w-full max-w-[85%]">
                  <ActionConfirmCard
                    action={msg.pendingAction}
                    status={msg.actionStatus || 'pending'}
                    note={msg.actionNote}
                    fallbackUrl={actionLinks[msg.id]}
                    onConfirm={() => onConfirmAction(msg.id, msg.pendingAction!)}
                    onCancel={() => onCancelAction(msg.id)}
                  />
                </div>
              )}
            </div>
          ))
        )}
        {captions.userLive && (
          <div className="flex flex-col items-end" data-testid="voice-live-caption">
            <div className="mb-1 text-[10px] font-medium text-cyan-100/60">{settings.yourName.trim() || 'You'} · Voice · LIVE</div>
            <div className="max-w-[80vw] rounded-2xl bg-gradient-to-br from-sky-500/60 to-blue-700/60 px-3.5 py-2.5 text-sm italic leading-relaxed text-white/90 sm:max-w-[320px]">
              <LiveWords text={captions.userLive} />…
            </div>
          </div>
        )}

        {isSending && (
          <div className="flex items-start">
            <div className="rounded-2xl border border-cyan-400/25 bg-[#06122A]/80 px-3.5 py-2.5 text-xs text-cyan-100/80">
              Thinking...
            </div>
          </div>
        )}
        <div ref={listEndRef} />
      </div>

      {/* Lower deck: error · input · same bottom bar as HOME */}
      <div className={`relative z-20 shrink-0 space-y-2 ${pcMode ? 'px-[5%] pb-6 pt-2' : 'px-3 pb-3 pt-1'}`}>
        {(chatError || micError) && (
          <div className="flex items-center justify-between gap-2 rounded-xl border border-rose-500/40 bg-[#080D1B]/90 px-3 py-1.5 text-[11px] text-rose-300">
            <span className="min-w-0 truncate">{micError || chatError}</span>
            {(chatError.includes('No API key') || micError.includes('No API key')) && (
              <button
                type="button"
                onClick={onOpenConnections}
                className="shrink-0 rounded-lg bg-cyan-500/20 px-2.5 py-1 text-[10px] font-semibold text-cyan-200"
              >
                Connections
              </button>
            )}
          </div>
        )}

        {/* Nov 30 7:25 PM (owner: "কিছুই শুনছে না"): the mic was on MUTE (red button) — now it says so plainly */}
        {isVoiceOn && muted && (
          <button type="button" onClick={() => setVoiceMuted(false)} className="mb-2 flex w-full items-center justify-center gap-2 rounded-full bg-rose-600/90 px-3 py-1.5 text-[12.5px] font-bold text-white" data-testid="mic-off-banner">
            🔇 মাইক বন্ধ — ROSE আপনার কথা শুনছে না · চালু করতে এখানে চাপুন
          </button>
        )}
        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          {pcMode ? null : isVoiceOn ? (
            // voice is on: this button is MUTE (ROSE stays on but does not hear him until he taps again)
            <button
              type="button"
              onClick={() => setVoiceMuted(!muted)}
              aria-label={muted ? 'Unmute microphone' : 'Mute microphone'}
              data-testid="voice-mute"
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ring-1 transition-colors active:scale-95 ${
                muted ? 'bg-rose-600 text-white ring-rose-400' : 'bg-[#06122A]/90 text-cyan-100 ring-cyan-400/40'
              }`}
            >
              {muted ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            </button>
          ) : (
          <button
            type="button"
            onClick={toggleMicInput}
            aria-label={isRecordingMic ? 'Stop voice dictation' : 'Record voice message'}
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ring-1 transition-colors active:scale-95 ${
              isRecordingMic
                ? 'bg-rose-600 text-white ring-rose-400'
                : 'bg-[#06122A]/90 text-cyan-100 ring-cyan-400/40'
            }`}
          >
            {isRecordingMic ? <Square className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
          </button>
          )}
          <div className="relative min-w-0 flex-1">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={pcDict ? 'বলুন… আমি লিখছি' : isTranscribing ? 'Transcribing...' : isRecordingMic ? 'Recording... tap stop' : `Message ${assistantTitle}...`}
            aria-label="Chat message input"
            className={pcMode
              ? 'h-14 w-full rounded-full border-2 border-pink-400/50 bg-[#0c0a20]/90 pl-7 pr-14 text-[16px] text-white placeholder:text-pink-100/50 focus:border-pink-400 focus:outline-none'
              : 'h-11 w-full rounded-full border border-cyan-400/30 bg-[#06122A]/90 px-4 text-sm text-white placeholder:text-cyan-100/40 focus:border-cyan-300 focus:outline-none'}
          />
          {pcMode && (
            <button
              type="button"
              onClick={togglePcDict}
              aria-label={pcDict ? 'Stop' : 'Speak to type'}
              title={pcDict ? 'Stop' : 'Speak to type'}
              data-testid="pc-chat-dictate"
              className={`absolute right-2.5 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full transition ${pcDict ? 'animate-pulse bg-rose-600 text-white' : 'text-pink-400 ring-1 ring-pink-400/60 hover:bg-pink-500/15'}`}
            >
              <Mic className="h-4 w-4" />
            </button>
          )}
          </div>
          <button
            type="button"
            onClick={() => setReportOpen(true)}
            aria-label="Report a problem"
            title="Report a problem"
            className="flex h-11 w-9 shrink-0 items-center justify-center rounded-full text-cyan-100/50 hover:text-rose-300 active:scale-95"
          >
            <Flag className="h-4 w-4" />
          </button>
          <button
            type="submit"
            disabled={!input.trim() || (isSending && !/^\s*(থামো|থামাও|থাম|stop)\s*$/i.test(input))}
            aria-label="Send message"
            className={pcMode
              ? 'flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-pink-500 to-fuchsia-600 text-white shadow-[0_0_18px_rgba(236,72,153,0.6)] disabled:opacity-50 active:scale-95'
              : 'flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-sky-500 to-blue-700 text-white shadow-[0_0_14px_rgba(56,189,248,0.5)] disabled:opacity-40 active:scale-95'}
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>

      <ReportSheet open={reportOpen} onClose={() => setReportOpen(false)} page="chat" />

      {/* Same bottom bar as HOME, fixed to the screen bottom (not on PC — the left menu does this) */}
      {!pcMode && <TiyaNeonNav
        active="chat"
        onOpenHome={onOpenHome}
        onOpenChat={() => undefined}
        onOpenChatHistory={onOpenChatHistory}
        onOpenTools={onOpenTools}
        onOpenMore={onOpenMore}
      />}
    </div>
  );
};

/**
 * LOCKED (owner, Nov 29 10:10 AM): his live words TYPE themselves word by word (not all at once with a jump);
 * each new piece the server hears is typed on from where the bubble already is.
 */
function LiveWords({ text }: { text: string }) {
  const [shown, setShown] = useState('');
  useEffect(() => {
    // the new text starts the same as what is shown: keep it and type the rest; otherwise start from the shared part
    let i = 0;
    while (i < shown.length && i < text.length && shown[i] === text[i]) i++;
    let at = i;
    if (at >= text.length) {
      setShown(text);
      return;
    }
    const iv = window.setInterval(() => {
      const sp = text.indexOf(' ', at + 1);
      at = sp === -1 ? text.length : sp;
      setShown(text.slice(0, at));
      if (at >= text.length) window.clearInterval(iv);
    }, 110);
    return () => window.clearInterval(iv);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);
  return <>{shown}</>;
}
