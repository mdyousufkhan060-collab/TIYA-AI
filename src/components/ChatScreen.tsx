import { BoldText } from './chat/BoldText';
import { useReplyMode } from '../lib/replyMode';
import { SpokenOnly } from './ui/SpokenOnly';
import { AGENTS } from '../lib/agents';
import { IRIS_INFO } from '../lib/agentBrains/iris';
import React, { useEffect, useRef, useState } from 'react';
import { History, Home, LayoutGrid, Menu, PenLine, ScanLine, Smartphone, Trash2 } from 'lucide-react';
import { usePanelLight } from '../hooks/usePanelLight';
import { WorkNowCard } from './WorkNowCard'; // 🔒 Dec 27 2026 (owner OK)
import { useWorkNow } from '../lib/workNow';
import { ChatComposer, ChatEmpty, ChatPlusSheet, RED, RoseMark, chatColors, type PlusItem } from './chat/ChatKit';
import { ChatMessage, PhoneAction, SettingsPageId, TiyaSettings } from '../types/tiya';
import { ActionConfirmCard } from './ActionConfirmCard';
import { NeonNav } from './nav/NeonNav';
import { MessageActions } from './MessageActions';
import { ReportSheet } from './ReportSheet';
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
  /** Dec 20 2026: open a page from ＋ (Scan, Writer, Phone) */
  onGo?: (page: SettingsPageId, sub?: string | null) => void;
  /** 🔒 Dec 20 2026 11:01 (owner): the signed-in person's Gmail photo beside his own messages */
  myPhoto?: string | null;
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
  onGo,
  myPhoto,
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
  const wk = useWorkNow(), workLen = wk ? wk.id * 1000 + wk.steps.length * 10 + wk.end.length : 0; // 🔒 Dec 27 2026: the card stays in view
  const typingLen = captions.typing ? typedPart(captions.typing.text, captions).length : 0;
  useEffect(() => {
    // scroll only the message list (scrollIntoView also pushed the whole page up)
    const el = listRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: settings.reduceMotion ? 'auto' : 'smooth' });
  }, [messages.length, isSending, settings.reduceMotion, captions.userLive, typingLen, workLen]);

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
  // 🔒 Dec 20 2026 (owner OK, rose_chat_demo.png): square chat, white with white / black with black, one red (ChatKit.tsx)
  const [light] = usePanelLight();
  const C = chatColors(light);
  const [plusOpen, setPlusOpen] = useState(false);
  const [askClear, setAskClear] = useState(false);
  const dictating = pcMode ? pcDict : isRecordingMic;
  const go = onGo || (() => undefined);
  const plusTiles: PlusItem[] = [
    { key: 'scan', icon: <ScanLine className="h-4 w-4" />, title: 'Scan', onPick: () => go('scan_learn') },
    { key: 'writer', icon: <PenLine className="h-4 w-4" />, title: 'Writer', onPick: () => go('workspace', 'writer') },
    ...(pcMode ? [] : [{ key: 'phone', icon: <Smartphone className="h-4 w-4" />, title: 'Phone', onPick: () => go('phone_control') }]),
    { key: 'tools', icon: <LayoutGrid className="h-4 w-4" />, title: 'Tools', onPick: onOpenTools },
  ];
  const plusRows: PlusItem[] = AGENTS.filter((a) => a.id !== 'rose').map((a) => ({
    key: a.id,
    icon: <img src={a.photo} alt="" className="h-8 w-8 shrink-0 object-cover" style={{ background: a.color }} />,
    title: `Call ${a.name}`,
    sub: a.role,
    onPick: () => void onSendMessage(`${a.nameBn}কে ডাকো`),
  }));
  const nameOf = (msg: ChatMessage) =>
    msg.role === 'user'
      ? settings.yourName.trim() || 'You'
      : ((msg.agent as string) === 'iris' ? IRIS_INFO.name : msg.agent && msg.agent !== 'rose' ? AGENTS.find((x) => x.id === msg.agent)?.name : null) || assistantTitle.toUpperCase();
  const faceOf = (msg: ChatMessage) => {
    const ag = (msg.agent as string) === 'iris' ? IRIS_INFO : msg.agent && msg.agent !== 'rose' ? AGENTS.find((x) => x.id === msg.agent) : null;
    return ag ? (
      <img src={ag.photo} alt="" className="mt-0.5 h-6 w-6 shrink-0 object-cover" />
    ) : (
      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center" style={{ border: `1px solid ${C.line}` }}><RoseMark size={14} color={C.ink} /></span>
    );
  };
  const wide = pcMode ? 'mx-auto w-full max-w-[760px]' : '';

  return (
    <div className="relative flex h-full min-h-0 flex-1 flex-col overflow-hidden" style={{ background: C.bg, color: C.ink }} data-testid="chat-screen">
      {/* header: ☰ (the ROSE menu) · logo · ROSE · reply style · clear */}
      <header className="relative z-20 flex shrink-0 items-center gap-2 px-3 pt-[env(safe-area-inset-top)] [min-height:calc(3.25rem+env(safe-area-inset-top))]" style={{ background: C.card, borderBottom: `1px solid ${C.line}` }}>
        {pcMode ? (
          <button type="button" onClick={onOpenHome} aria-label="Home" className="flex h-8 w-8 items-center justify-center"><Home className="h-5 w-5" /></button>
        ) : (
          <button type="button" onClick={onOpenMore} aria-label="Menu" data-testid="chat-menu" className="flex h-8 w-8 items-center justify-center"><Menu className="h-5 w-5" /></button>
        )}
        <RoseMark size={22} color={C.ink} />
        <h1 className="shrink-0 text-[14px] font-bold tracking-[0.3em]">{assistantTitle.toUpperCase()}</h1>
        {/* 🔒 Dec 20 2026 11:01 (owner crossed it out): the reply-style pill is no longer in the chat header */}
        <span className="flex-1" />
        <button type="button" onClick={onOpenChatHistory} aria-label="Chat history" className="flex h-8 w-8 items-center justify-center" style={{ border: `1px solid ${C.line}` }}>
          <History className="h-4 w-4" />
        </button>
        {messages.length > 0 && (
          <button type="button" onClick={() => setAskClear((v) => !v)} aria-label="Clear chat history" className="flex h-8 w-8 items-center justify-center" style={{ border: `1px solid ${askClear ? RED : C.line}`, color: askClear ? RED : C.ink }}>
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </header>
      {askClear && (
        <div className="flex shrink-0 items-center gap-2 px-3 py-2 text-[12px]" style={{ background: C.soft, borderBottom: `1px solid ${C.line}` }}>
          <span className="flex-1">এই চ্যাটের সব কথা মুছে যাবে। মুছবেন?</span>
          <button type="button" onClick={() => { setAskClear(false); onClearChats(); }} className="h-7 px-3 text-[11px] font-bold text-white" style={{ background: RED }}>DELETE</button>
          <button type="button" onClick={() => setAskClear(false)} className="h-7 px-3 text-[11px] font-bold" style={{ border: `1px solid ${C.line}` }}>NO</button>
        </div>
      )}

      {/* Messages */}
      <div ref={listRef} data-testid="chat-message-list" className={`tiya-scroll relative z-10 min-h-0 flex-1 overflow-y-auto ${pcMode ? 'px-[4%] py-6' : 'px-3.5 py-4'}`}>
        {messages.length === 0 ? (
          <ChatEmpty C={C} onAsk={(q) => void onSendMessage(q)} disabled={isSending} compact={!pcMode} />
        ) : (
          <div className={`flex flex-col gap-4 ${wide}`}>
            {messages.map((msg) => {
              const hideText = Boolean(msg.pendingAction && phoneStepTitle(msg.pendingAction) && /খোলা হচ্ছে…?$/.test(msg.text.trim()));
              const body =
                msg.role === 'assistant' && replyMode === 'voice'
                  ? <SpokenOnly text={msg.text} />
                  : msg.role === 'assistant' && msg.source === 'voice'
                  ? typedPart(msg.text, captions) || <span className="inline-block animate-pulse tracking-widest" style={{ color: C.mu }}>•••</span>
                  : msg.role === 'assistant' ? <BoldText text={msg.text} /> : msg.text;
              return (
                <div key={msg.id} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-stretch'}`}>
                  {msg.role === 'user' ? (
                    <>
                      <div className="flex max-w-[88%] items-start gap-2">
                        <div className="min-w-0 whitespace-pre-wrap break-words px-3 py-2 text-[14px] leading-relaxed" style={{ background: C.me }}>{body}</div>
                        {myPhoto ? (
                          <img src={myPhoto} alt="" referrerPolicy="no-referrer" className="mt-0.5 h-6 w-6 shrink-0 object-cover" style={{ border: `1px solid ${C.line}` }} />
                        ) : (
                          <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center text-[11px] font-bold" style={{ border: `1px solid ${C.line}` }}>{(settings.yourName.trim() || 'Y').slice(0, 1).toUpperCase()}</span>
                        )}
                      </div>
                      <span className="mt-1 mr-8 text-[10px]" style={{ color: C.mu }}>{msg.source === 'voice' ? 'Voice' : 'Text'}</span>
                    </>
                  ) : (
                    <div className="flex gap-2.5">
                      {faceOf(msg)}
                      <div className="min-w-0 flex-1">
                        <div className="mb-0.5 text-[10.5px] font-bold tracking-[0.12em]" style={{ color: C.mu }}>
                          {nameOf(msg)}{msg.source === 'voice' ? ' · VOICE' : ''}
                        </div>
                        {!hideText && <div className="whitespace-pre-wrap break-words text-[14px] leading-relaxed">{body}</div>}
                        {/* Dec 3 2026 (owner OK): PC screen picture after a PC job sent from the phone (PcShotCard.tsx) */}
                        {!pcMode && <PcShotCard ts={msg.timestamp} allTs={assistantTs} />}
                        {msg.text.trim() && !hideText && (() => {
                          const i = messages.findIndex((m) => m.id === msg.id);
                          const prevUser = [...messages.slice(0, i)].reverse().find((m) => m.role === 'user');
                          return (
                            <div className="[&_button]:!text-current" style={{ color: C.mu }}><MessageActions
                              apiKey={settings.apiKey}
                              text={msg.text}
                              question={prevUser?.text}
                              voiceName={settings.voiceName}
                              onRegenerate={prevUser && !isSending ? () => void onSendMessage(prevUser.text) : undefined}
                            /></div>
                          );
                        })()}
                      </div>
                    </div>
                  )}
                  {msg.pendingAction && (
                    <div className="mt-2 w-full max-w-[90%]">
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
              );
            })}
            {captions.userLive && (
              <div className="flex flex-col items-end" data-testid="voice-live-caption">
                <div className="max-w-[82%] px-3 py-2 text-[14px] italic leading-relaxed" style={{ background: C.me, color: C.mu }}>
                  <LiveWords text={captions.userLive} />…
                </div>
                <span className="mt-1 text-[10px]" style={{ color: RED }}>Voice · LIVE</span>
              </div>
            )}
            {isSending && (
              <div className="flex items-center gap-2.5 text-[12px]" style={{ color: C.mu }}>
                <span className="flex h-6 w-6 items-center justify-center" style={{ border: `1px solid ${C.line}` }}><RoseMark size={14} color={C.ink} /></span>
                Thinking…
              </div>
            )}
          </div>
        )}
        <WorkNowCard light={light} className="mt-4" />{/* 🔒 Dec 27 2026 (owner OK): what she works on now */}
        <div ref={listEndRef} />
      </div>

      {/* Lower deck: error · live talk strip · composer */}
      <div className={`relative z-20 shrink-0 space-y-2 ${pcMode ? 'px-[4%] pb-5 pt-2' : 'px-3 pb-2.5 pt-1'}`}>
        <div className={`space-y-2 ${wide}`}>
          {(chatError || micError) && (
            <div className="flex items-center justify-between gap-2 px-3 py-1.5 text-[11.5px]" style={{ border: `1px solid ${RED}`, color: RED, background: C.card }}>
              <span className="min-w-0 truncate">{micError || chatError}</span>
              {(chatError.includes('No API key') || micError.includes('No API key')) && (
                <button type="button" onClick={onOpenConnections} className="shrink-0 font-bold" style={{ color: C.ink }}>Connections ›</button>
              )}
            </div>
          )}
          {/* Nov 30 (owner: "কিছুই শুনছে না"): the mic is on MUTE — say so plainly */}
          {isVoiceOn && muted && (
            <button type="button" onClick={() => setVoiceMuted(false)} className="flex w-full items-center justify-center gap-2 px-3 py-1.5 text-[12.5px] font-bold text-white" style={{ background: RED }} data-testid="mic-off-banner">
              🔇 মাইক বন্ধ — ROSE আপনার কথা শুনছে না · চালু করতে এখানে চাপুন
            </button>
          )}
          {isVoiceOn && !muted && (
            <div className="flex items-center gap-2 px-3 py-2 text-[11px] font-bold tracking-[0.12em]" style={{ border: `1px solid ${RED}`, background: C.card }} data-testid="chat-live-strip">
              <span className="h-2 w-2 animate-pulse" style={{ background: RED }} />
              LIVE TALK
              <span className="font-normal tracking-normal" style={{ color: C.mu }}>· কথা এখানে লেখা হচ্ছে</span>
            </div>
          )}
          {plusOpen && pcMode && <ChatPlusSheet C={C} tiles={plusTiles} rows={plusRows} onClose={() => setPlusOpen(false)} inline />}
          <ChatComposer
            C={C}
            value={input}
            onChange={setInput}
            onSubmit={() => void handleSubmit({ preventDefault() {} } as React.FormEvent)}
            placeholder={pcDict ? 'বলুন… আমি লিখছি' : isTranscribing ? 'Transcribing…' : isRecordingMic ? 'বলুন… শেষ হলে আবার চাপুন' : `Message ${assistantTitle}…`}
            sending={isSending}
            onPlus={() => setPlusOpen((v) => !v)}
            plusOpen={plusOpen}
            dictating={dictating}
            onDictate={pcMode ? togglePcDict : toggleMicInput}
            voiceOn={isVoiceOn}
            onTalk={onToggleVoice}
            muted={muted}
            onMute={() => setVoiceMuted(!muted)}
            onReport={() => setReportOpen(true)}
          />
        </div>
      </div>

      {plusOpen && !pcMode && <ChatPlusSheet C={C} tiles={plusTiles} rows={plusRows} onClose={() => setPlusOpen(false)} />}
      <ReportSheet open={reportOpen} onClose={() => setReportOpen(false)} page="chat" />

      {/* the same tabs as the new phone home (not on PC — the left menu does this) */}
      {/* 🔒 Dec 22 2026 16:06 (owner): the same neon bottom bar as the home and Settings (NeonNav) */}
      {!pcMode && <NeonNav on="chats" onHome={onOpenHome} onChats={() => undefined} onTools={onOpenTools} onMe={() => { try { sessionStorage.setItem('rose_nav_path', '[]'); } catch { /* ignore */ } onOpenMore(); }} />}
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
