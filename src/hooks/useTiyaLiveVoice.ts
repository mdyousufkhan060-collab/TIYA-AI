import { onPcSound, pcDeaf, pcHear, pcHush, soundOnPc } from '../lib/pcMode';
import { micHeld } from '../lib/voiceMute';
import { jobResult } from '../lib/sameJob';
import { voiceNow } from '../lib/agentTalk';
import { isVoiceMuted, setVoiceMuted } from '../lib/voiceMute';
import { vtrace } from '../lib/voiceTrace';
import { CaptionPacer } from '../lib/captionPacer';
import { herShift, herSound, herStop } from '../lib/bargeIn'; // 🔒 Dec 30 2026: he speaks → she is quiet
import { SameStart } from '../lib/sameStart'; // 🔒 Dec 30 2026 12:20: one sentence is not begun twice
import { ECHO_ALL, noteEcho } from '../lib/echoAll';
import { startMicTap, type MicTap } from '../lib/micTap';
import { guardMic } from '../lib/micGuard';
import { diag } from '../lib/voiceDiag';
import { createLiveSocket } from '../lib/clientApi';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ChatMessage, MemoryItem, PhoneAction, TiyaSettings, VoiceState } from '../types/tiya';
import {
  base64Pcm16ToFloat32,
  computeRmsEnergy,
  float32ToPcm16Base64,
} from '../utils/audioPcm';
import { liveStopWhy } from '../lib/liveToken'; // 🔒 Dec 27 2026
import { classifyGeminiError } from '../utils/errorClassifier';
import { ReplyUsageDecision } from '../utils/authErrors';
import { buildTiyaSystemPrompt } from '../utils/prompts';
import { makeDenoiser, type Denoiser } from '../lib/denoise';

/** 48 kHz → 16 kHz: the average of each 3 samples (also a small low-pass); leftover samples wait for the next piece */
function makeTo16k() {
  let carry = new Float32Array(0);
  return (d: Float32Array): Float32Array => {
    const a = new Float32Array(carry.length + d.length);
    a.set(carry);
    a.set(d, carry.length);
    const n = Math.floor(a.length / 3);
    const out = new Float32Array(n);
    for (let i = 0; i < n; i++) out[i] = (a[3 * i] + a[3 * i + 1] + a[3 * i + 2]) / 3;
    carry = a.slice(n * 3);
    return out;
  };
}
import { catchReplyMode, getReplyMode, setReplyMode } from '../lib/replyMode';
import { appendErrorLog } from '../utils/storage';
import { playThroughEchoLoop, type EchoLoop } from '../lib/echoLoopback';
import { roseLocked } from '../lib/businessLock';

// 🔒 Dec 9 2026: ROSE's voice plays through a local WebRTC loop so the browser removes it from the mic (echoLoopback.ts)
let echoLoop: EchoLoop | null = null;

import { NavigationCommand, parseNavigationCommand } from '../utils/tiyaNavigation';

// LOCKED (owner, Dec 3 2026 11:43 PM): the one voice model for every user (see connect below)
import { MIC_BACK_NOTE } from '../lib/careRule';
import { MicBack } from '../lib/micBack'; // 🔒 Dec 30 2026
export const FAST_LIVE_MODEL = 'gemini-3.8-live';
/** Dec 20 2026: owner-only trial of the newest Live model (see docs/work-notes/2026-12-20-live-1-trial.md) */
// 🔒 Dec 21 2026 22:05 (owner: "একটা বললে আরেকটা বলে, উল্টাপাল্টা"): voice_diag showed 3.8 Live writing his Bangla as Hindi/Banglish
// ("Arooj, kaisa ho tum?") and answering an old line after a tool. OWNER-ONLY trial of the native-audio model, which also takes
// the Bangla hint (bn-BD). If it does not open, 3.8 Live follows at once. Everyone else unchanged.
export const OWNER_TRIAL_MODEL = 'gemini-3.8-live'; // 22:15: back to the model everyone uses, now WITH the language hint (voiceLang.ts), so his test counts for all users // 12:12: trial of gemini-live-1 stopped — it picked the wrong tool for "মিরাকে ডেকে দাও" and replies took 4–7 s after tools
export const SPARE_LIVE_MODEL = 'gemini-2.5-flash-native-audio-preview-12-2025';

interface UseTiyaLiveVoiceOptions {
  settings: TiyaSettings;
  messages: ChatMessage[];
  memories?: MemoryItem[];
  userAge?: number | null;
  /** owner Gmail → emotional persona */
  isOwner?: boolean;
  checkReplyUsage?: () => Promise<ReplyUsageDecision>;
  onAppendVoiceMessage: (role: 'user' | 'assistant', text: string, action?: PhoneAction) => void;
  onUpdateLastVoiceMessage: (role: 'user' | 'assistant', text: string) => void;
  onPhoneAction: (action: PhoneAction) => void;
  onNavigate?: (cmd: NavigationCommand) => void;
  onRequestLatestMotivation?: () => Promise<{ title?: string | null; body: string } | null>;
  /** Dec 3 2026 (fast voice): ROSE PREMIUM — a server token instead of the user's key */
  getToken?: () => Promise<string | null>;
  /** fast voice could not start / broke → the app goes back to the old ROSE PREMIUM voice */
  onFastFail?: () => void;
  /** one voice credit a minute; false = no credit left */
  payMinute?: () => Promise<boolean>;
}

export function useTiyaLiveVoice({
  settings,
  messages,
  memories = [],
  userAge,
  isOwner = false,
  checkReplyUsage,
  onAppendVoiceMessage,
  onUpdateLastVoiceMessage,
  onPhoneAction,
  onNavigate,
  onRequestLatestMotivation,
  getToken,
  onFastFail,
  payMinute,
}: UseTiyaLiveVoiceOptions) {
  const [voiceState, setVoiceState] = useState<VoiceState>('idle');
  const [errorLabel, setErrorLabel] = useState<string>('');
  const [errorDetail, setErrorDetail] = useState<string>('');
  const [activeModel, setActiveModel] = useState<string>('');
  const [audioLevel, setAudioLevel] = useState<number>(0);

  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const messagesRef = useRef(messages);
  messagesRef.current = messages;
  const memoriesRef = useRef(memories);
  memoriesRef.current = memories;
  const userAgeRef = useRef(userAge);
  userAgeRef.current = userAge;
  const isOwnerRef = useRef(isOwner);
  isOwnerRef.current = isOwner;
  const checkReplyUsageRef = useRef(checkReplyUsage);
  checkReplyUsageRef.current = checkReplyUsage;
  const voiceStateRef = useRef(voiceState);
  voiceStateRef.current = voiceState;

  const wsRef = useRef<WebSocket | null>(null);
  const inputCtxRef = useRef<AudioContext | null>(null);
  const outputCtxRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<MicTap | null>(null);
  const activeSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const nextStartTimeRef = useRef<number>(0);
  // 🔒 Dec 31 2026 12:30 (falseStop.ts): a sound over her → she holds; nobody there → she goes on from the same place
  const holdRef = useRef<{ at: number; t: ReturnType<typeof setTimeout> } | null>(null);
  const goOn = useCallback((play: boolean) => {
    const h = holdRef.current; if (!h) return;
    holdRef.current = null; clearTimeout(h.t);
    const w = window as unknown as { __roseSpeakUntil?: number }, ms = Date.now() - h.at;
    if (play) { herShift(h.at, ms); w.__roseSpeakUntil = (w.__roseSpeakUntil || 0) + ms; }
    void outputCtxRef.current?.resume().catch(() => undefined);
  }, []);
  const connectWatchdogRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const currentUserTurnRef = useRef<string>('');
  const currentAssistantTurnRef = useRef<string>('');
  const hasStartedUserBubbleRef = useRef<boolean>(false);
  const hasStartedAssistantBubbleRef = useRef<boolean>(false);
  const heardAtRef = useRef(0);
  // 🔒 Dec 12 2026 21:27: chat cleared → his next words start a new bubble (the old one is gone)
  useEffect(() => {
    const on = () => { hasStartedUserBubbleRef.current = false; hasStartedAssistantBubbleRef.current = false; currentUserTurnRef.current = ''; currentAssistantTurnRef.current = ''; };
    window.addEventListener('rose-chat-cleared', on);
    return () => window.removeEventListener('rose-chat-cleared', on);
  }, []);
  // Dec 5 2026 (owner): her words type along with her voice, not all at once first (captionPacer.ts)
  const pacerRef = useRef<CaptionPacer | null>(null);
  const lastNavHandledRef = useRef<string>('');

  const callbacksRef = useRef({
    onAppendVoiceMessage,
    onUpdateLastVoiceMessage,
    onPhoneAction,
    onNavigate,
    onRequestLatestMotivation,
  });
  callbacksRef.current = {
    onAppendVoiceMessage,
    onUpdateLastVoiceMessage,
    onPhoneAction,
    onNavigate,
    onRequestLatestMotivation,
  };
  // Dec 3 2026 (fast voice): token / minute / fall-back callbacks, kept fresh
  const fastRef = useRef({ getToken, onFastFail, payMinute });
  fastRef.current = { getToken, onFastFail, payMinute };
  const minuteTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const stopMinutes = () => { if (minuteTimerRef.current) { clearInterval(minuteTimerRef.current); minuteTimerRef.current = null; } };

  const [pcSound, setPcSound] = useState(false);
  useEffect(() => onPcSound(setPcSound), []);
  // Sync live volume changes to GainNode immediately
  useEffect(() => {
    if (gainNodeRef.current && outputCtxRef.current) {
      gainNodeRef.current.gain.setTargetAtTime(
        soundOnPc() ? 0 : settings.volume, // 🔒 Jan 1 2027: PC speaker ON = her voice from one place only
        outputCtxRef.current.currentTime,
        0.02,
      );
    }
  }, [settings.volume, pcSound]);

  const stopPlaybackQueue = useCallback(() => {
    for (const source of activeSourcesRef.current) {
      try {
        source.stop();
        source.disconnect();
      } catch {
        // ignore already stopped
      }
    }
    activeSourcesRef.current.clear();
    // Dec 9 2026: she stopped — the echo guard ends a moment later (what is left in the room)
    try { (window as unknown as { __roseSpeakUntil?: number }).__roseSpeakUntil = Date.now() + 300; } catch { /* ignore */ }
    if (outputCtxRef.current) {
      nextStartTimeRef.current = outputCtxRef.current.currentTime;
    } else {
      nextStartTimeRef.current = 0;
    }
  }, []);

  const cleanupResources = useCallback(() => {
    if (connectWatchdogRef.current) {
      clearTimeout(connectWatchdogRef.current);
      connectWatchdogRef.current = null;
    }

    stopPlaybackQueue();
    if (holdRef.current) { clearTimeout(holdRef.current.t); holdRef.current = null; }

    if (processorRef.current) {
      try {
        processorRef.current.disconnect();
      } catch {
        // ignore
      }
      processorRef.current = null;
    }

    if (mediaStreamRef.current) {
      for (const track of mediaStreamRef.current.getTracks()) {
        track.stop();
      }
      mediaStreamRef.current = null;
    }

    if (inputCtxRef.current) {
      inputCtxRef.current.close().catch(() => {});
      inputCtxRef.current = null;
    }

    if (outputCtxRef.current) {
      outputCtxRef.current.close().catch(() => {});
      outputCtxRef.current = null;
    }
    try { echoLoop?.close(); } catch { /* ignore */ }
    echoLoop = null;
    gainNodeRef.current = null;

    if (wsRef.current) {
      try {
        if (wsRef.current.readyState === WebSocket.OPEN) {
          wsRef.current.send(JSON.stringify({ type: 'stop' }));
        }
        wsRef.current.close();
      } catch {
        // ignore
      }
      wsRef.current = null;
    }

    sameStartRef.current?.drop(); sameStartRef.current = null;
    pacerRef.current?.flush();
    currentUserTurnRef.current = '';
    currentAssistantTurnRef.current = '';
    hasStartedUserBubbleRef.current = false;
    hasStartedAssistantBubbleRef.current = false;
    setAudioLevel(0);
  }, [stopPlaybackQueue]);

  const stopVoice = useCallback(() => {
    vtrace('stop', voiceStateRef.current); // Dec 23 2026: timing check (owner: "অনেকক্ষণ পরে শোনে")
    stopMinutes();
    cleanupResources();
    setVoiceState('idle');
    setActiveModel('');
  }, [cleanupResources]);

  const playPcm = useCallback((float32: Float32Array) => {
    const ctx = outputCtxRef.current;
    const gainNode = gainNodeRef.current;
    if (!ctx || !gainNode) return;
    if (ctx.state === 'suspended' && !holdRef.current) void ctx.resume().catch(() => undefined); // 🔒 Dec 22 2026: phone paused the speaker → wake it

    if (float32.length === 0) return;

    // Dec 5 2026 (owner): the orb moves only with HIS voice, not with ROSE's

    const buffer = ctx.createBuffer(1, float32.length, 24000);
    buffer.getChannelData(0).set(float32);

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = settingsRef.current.speechSpeed || 1.0;
    const pitchRatio = settingsRef.current.pitch || 1.0;
    if (typeof source.detune !== 'undefined' && pitchRatio !== 1.0) {
      source.detune.value = (pitchRatio - 1.0) * 1200;
    }
    source.connect(gainNode);

    const now = ctx.currentTime;
    // 🔒 Dec 13 2026 17:41 (owner: "মোবাইলে কথা ভেঙে ভেঙে আসছে"): pieces were played back to back with no cushion, so a
    // piece arriving a moment late left a hole in her voice. When the queue has run dry, playing starts a little later
    // (phone 0.22 s, PC 0.08 s) so the next pieces arrive in time; every hole in the middle of a reply is noted (voice_trace)
    const dry = nextStartTimeRef.current < now;
    if (dry && activeSourcesRef.current.size > 0) vtrace('gap', /Android/i.test(navigator.userAgent) ? 'phone' : 'pc');
    const startAt = dry ? now + (/Android/i.test(navigator.userAgent) ? 0.22 : 0.08) : nextStartTimeRef.current;
    source.start(startAt);
    pacerRef.current?.audio(startAt);
    herSound(Date.now() + (startAt - now) * 1000, float32);
    nextStartTimeRef.current = startAt + buffer.duration / source.playbackRate.value;
    // Dec 9 2026 (owner, PC: his words broke into pieces + ROSE stopped after one word): while ROSE's own voice plays,
    // the mic needs a clearly louder voice to count as him (echoGuard in clientApi.gateNoise)
    try { (window as unknown as { __roseSpeakUntil?: number }).__roseSpeakUntil = Date.now() + Math.max(0, nextStartTimeRef.current - ctx.currentTime) * 1000 + (echoLoop?.ok ? 650 : 350); } catch { /* ignore */ }

    activeSourcesRef.current.add(source);
    source.onended = () => {
      activeSourcesRef.current.delete(source);
      if (
        activeSourcesRef.current.size === 0 &&
        voiceStateRef.current === 'speaking'
      ) {
        // Hands-free loop: return seamlessly to listening once TIYA finishes speaking
        setVoiceState('listening');
        setAudioLevel(0);
      }
    };
  }, []);
  const sameStartRef = useRef<SameStart | null>(null);
  const sameStart = useCallback(() => (sameStartRef.current ||= new SameStart(playPcm)), [playPcm]);
  const playPcmChunk = useCallback((base64Data: string) => sameStart().sound(base64Pcm16ToFloat32(base64Data)), [sameStart]);

  const startVoice = useCallback(async () => {
    vtrace('start', voiceStateRef.current); // Dec 23 2026: timing check
    if (roseLocked()) return; // 🔒 Dec 14 2026: Business free month over (lib/businessLock.ts)
    if (micHeld()) return; // 🔒 Jan 1 2027: he talks from his phone, this computer does not listen (pcMode.ts)
    // 🔒 Dec 20 2026 11:01 (owner: "দ্বিতীয়বার শোনে না"): a mic muted in an earlier talk (🎤 tap) stayed muted for every
    // next talk — the phone sent only silence (voice_diag: rms 0). A new talk always starts with the mic ON.
    setVoiceMuted(false);
    // 🔒 Dec 10 2026 16:50 (owner: "কোন ভয়েস নাই"): "words only" had been switched on (a misheard "…ভয়েস…বন্ধ"), and the
    // PC chat shows no sign of it — turning the voice talk on always brings her voice back
    if (getReplyMode() === 'text') setReplyMode('both');
    const currentSettings = settingsRef.current;
    let apiKey = currentSettings.apiKey.trim();
    // Dec 3 2026 (owner, fast voice): ROSE PREMIUM — a short server token, the AI key stays on the server
    const tokenMode = Boolean(fastRef.current.getToken);
    // Dec 5 2026 18:25 (owner: "প্রথম কথাটা দেরিতে আসে"): the mic opens WHILE the token comes, not after it
    // 🔒 Dec 20 2026 11:18 (owner OK, step 1): on the phone also ask Chrome for VOICE ISOLATION (keeps the person's voice,
    // drops the room). A phone that does not know it simply ignores it. Not on PC (WebView2 once muted the mic with extras).
    const isPhone = /Android|iPhone|iPad/i.test(navigator.userAgent);
    const micOpts = { audio: { echoCancellation: ECHO_ALL, noiseSuppression: true, autoGainControl: true, channelCount: 1, ...(isPhone ? { voiceIsolation: { ideal: true } } : {}) } } as unknown as MediaStreamConstraints;
    let micP: Promise<MediaStream> | null = null;
    const openMic = () => (micP ||= navigator.mediaDevices.getUserMedia(micOpts));
    if (tokenMode) {
      setVoiceState('connecting');
      try { void openMic().catch(() => undefined); } catch { /* opened again below */ }
      const tok = await fastRef.current.getToken!();
      if (!tok) {
        if (micP) void (micP as Promise<MediaStream>).then((st) => st.getTracks().forEach((t) => t.stop())).catch(() => undefined);
        setVoiceState('idle');
        fastRef.current.onFastFail?.();
        return;
      }
      apiKey = `tok:${tok}`;
    }

    const hasGroq = Boolean((currentSettings.providerConnections?.groq?.apiKey || '').trim());
    if (!apiKey && !hasGroq) {
      setErrorLabel('No API key');
      setErrorDetail('Add your Gemini or Groq API key in Settings > Connections.');
      setVoiceState('error');
      return;
    }

    if (checkReplyUsageRef.current && !tokenMode) {
      const decision = await checkReplyUsageRef.current();
      if (!decision.allowed) {
        const msg = decision.messageBn || 'আজকের লিমিট শেষ';
        setErrorLabel(msg);
        setErrorDetail('');
        setVoiceState('error');
        callbacksRef.current.onAppendVoiceMessage('assistant', msg);
        return;
      }
    }

    cleanupResources();
    setErrorLabel('');
    setErrorDetail('');
    setVoiceState('connecting');

    let stream: MediaStream;
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Microphone not supported in this browser');
      }
      // same settings as before (echoAll.ts: the device's own waz / song is removed too); maybe already opening
      stream = await openMic();
      mediaStreamRef.current = stream;
      noteEcho(stream);
    } catch (err: unknown) {
      const msg = err instanceof Error ? `${err.name}: ${err.message}` : String(err);
      const classified = classifyGeminiError(msg);
      appendErrorLog('voice', 'Mic did not open', msg); // Dec 5 2026 18:20: the PC orb said only TAP TO TRY AGAIN
      // Dec 5 2026 18:25 (owner): say clearly WHERE to turn the mic on, in the chat
      if (/NotAllowed|Permission denied/i.test(msg)) {
        const pc = /Windows/i.test(navigator.userAgent) && !(window as unknown as { TiyaNative?: unknown }).TiyaNative;
        callbacksRef.current.onAppendVoiceMessage('assistant', pc
          ? 'আমি আপনার কথা শুনতে পাচ্ছি না, কারণ Windows মাইক বন্ধ করে রেখেছে। Windows + I চাপুন → Privacy & security → Microphone → "Microphone access", "Let apps access your microphone", তালিকায় ROSE, আর "Let desktop apps access your microphone" সব On করুন। তারপর ROSE বন্ধ করে আবার খুলুন।'
          : 'আমি আপনার কথা শুনতে পাচ্ছি না, মাইকের অনুমতি বন্ধ। ফোনের Settings → Apps → ROSE → Permissions → Microphone → Allow করুন, তারপর ROSE আবার খুলুন।');
      }
      setErrorLabel(classified.label);
      setErrorDetail(classified.detail);
      setVoiceState('error');
      cleanupResources();
      return;
    }

    // LOCKED (owner, Nov 30 2026): the free-key voice gets the same AI NOISE FILTER (RNNoise, denoise.ts) as Premium:
    // the mic is opened at 48 kHz, cleaned, then made 16 kHz for Gemini Live. Any problem → plain 16 kHz as before.
    let inputCtx: AudioContext;
    try {
      inputCtx = new AudioContext({ sampleRate: 48000 });
      if (inputCtx.sampleRate !== 48000) {
        void inputCtx.close();
        inputCtx = new AudioContext({ sampleRate: 16000 });
      }
    } catch {
      inputCtx = new AudioContext({ sampleRate: 16000 });
    }
    let denoiser: Denoiser | null = null;
    const to16k = makeTo16k();
    if (inputCtx.sampleRate === 48000) void makeDenoiser(48000).then((d) => { denoiser = d; });
    const outputCtx = new AudioContext({ sampleRate: 24000 });
    const gainNode = outputCtx.createGain();
    gainNode.gain.value = soundOnPc() ? 0 : currentSettings.volume;
    try { echoLoop?.close(); } catch { /* ignore */ }
    echoLoop = null;
    void playThroughEchoLoop(outputCtx, gainNode).then((l) => {
      if (outputCtxRef.current === outputCtx) echoLoop = l; else l.close();
      (window as unknown as { __roseEchoLoop?: boolean }).__roseEchoLoop = l.ok;
    });

    inputCtxRef.current = inputCtx;
    outputCtxRef.current = outputCtx;
    gainNodeRef.current = gainNode;

    if (inputCtx.state === 'suspended') await inputCtx.resume();
    if (outputCtx.state === 'suspended') await outputCtx.resume();

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    // Runs on the device (Vercel has no voice server) — see src/lib/clientApi.ts
    void protocol;
    const ws = createLiveSocket();
    wsRef.current = ws;

    connectWatchdogRef.current = setTimeout(() => {
      if (voiceStateRef.current === 'connecting' && tokenMode) {
        cleanupResources();
        setVoiceState('idle');
        fastRef.current.onFastFail?.();
        return;
      }
      if (voiceStateRef.current === 'connecting') {
        cleanupResources();
        setErrorLabel('Model not available');
        setErrorDetail('Timed out connecting to Gemini Live. Check your key or model.');
        setVoiceState('error');
      }
    }, 40000);

    ws.onopen = () => {
      const systemInstruction = buildTiyaSystemPrompt(
        settingsRef.current,
        messagesRef.current,
        'voice',
        userAgeRef.current,
        memoriesRef.current,
        isOwnerRef.current,
      );
      // LOCKED (owner, Dec 3 2026 11:43 PM: "সব মডেল ফালাইয়া দাও … যেটা ফাস্ট মডেল … ফ্রি হোক পেইড হোক সমান"):
      // ONE fast voice model for everyone (free key, own key, Premium), whatever was picked in Settings before.
      // gemini-3.8-live = Google's GA low-latency voice model (free tier too); 2.5 native audio only as a spare.
      // 🔒 Dec 20 2026 11:57 (owner: "যেটা ভালো মনে হয় করো"): TRIAL of Google's newest voice model gemini-live-1 (Dec 16 2026)
      // for the OWNER only; if it does not open, 3.8 Live and the spare follow at once. Everyone else unchanged.
      const primaryModel = isOwnerRef.current ? OWNER_TRIAL_MODEL : FAST_LIVE_MODEL;
      const fallbackModels = isOwnerRef.current ? [FAST_LIVE_MODEL, SPARE_LIVE_MODEL] : [SPARE_LIVE_MODEL];

      ws.send(
        JSON.stringify({
          type: 'start',
          apiKey,
          model: primaryModel,
          fallbackModels,
          autoFallback: true,
          voiceName: voiceNow(settingsRef.current.voiceName), // 🔒 Dec 10 2026: a called agent's own voice (agentTalk.ts)
          baseVoice: settingsRef.current.voiceName, // ROSE's own voice, for a swap back inside the same talk
          yourName: settingsRef.current.yourName || '',
          language: settingsRef.current.language,
          systemInstruction,
        }),
      );
    };

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data as string) as {
          type: string;
          model?: string;
          data?: string;
          text?: string;
          label?: string;
          detail?: string;
          action?: PhoneAction;
          command?: NavigationCommand;
          callId?: string;
          name?: string;
        };

        if (msg.type === 'ready') {
          if (connectWatchdogRef.current) {
            clearTimeout(connectWatchdogRef.current);
            connectWatchdogRef.current = null;
          }
          setActiveModel(msg.model || settingsRef.current.selectedLiveModel);
          setVoiceState('listening');
          // fast voice: one voice credit each minute; no credit left → stop with a line
          if (tokenMode && fastRef.current.payMinute && !minuteTimerRef.current) {
            minuteTimerRef.current = setInterval(() => {
              void fastRef.current.payMinute!().then((okPay) => {
                if (okPay) return;
                stopMinutes();
                cleanupResources();
                setVoiceState('idle');
                // 🔒 Dec 27 2026 (owner): 0 tokens → told once, then the talk goes on by itself on his own free key
                const ownKey = Boolean(settingsRef.current.apiKey.trim());
                const ended = /credits|not_premium/.test(liveStopWhy()) ? 'আপনার ROSE টোকেন শেষ, তাই প্রিমিয়াম বন্ধ।' : 'প্রিমিয়াম এখন বন্ধ আছে।';
                callbacksRef.current.onAppendVoiceMessage('assistant', ended + (ownKey
                  ? ' এখন আপনার নিজের ফ্রি কী-তে চলছি।'
                  : ' Settings › CONNECTIONS-এ নিজের ফ্রি Gemini কী বসালে আমি ফ্রিতেই চলব, অথবা Settings › MY PLAN থেকে টোকেন নিন।'));
                if (ownKey) fastRef.current.onFastFail?.();
                window.dispatchEvent(new Event('rose-premium-switch')); // his tokens are read again
              });
            }, 60000);
          }

          // 🔒 Dec 22 2026 (owner: "মিরাকে ডাকলে মিরা আসে, কোনো কথা শোনা যায় না"; voice_diag: after the MIRA swap the mic gave
          // zeros and her voice stayed silent): a speaker swap / self-heal sends 'ready' again on the SAME talk. Before, every
          // 'ready' opened one more mic tap on the same stream (his voice went twice, the phone's mic broke). Now a running
          // mic is kept as it is, and the speaker is woken if the phone paused it.
          try { if (outputCtxRef.current?.state === 'suspended') void outputCtxRef.current.resume(); } catch { /* ignore */ }
          if (processorRef.current) return;
          // Begin continuous 16kHz mic streaming
          const source = inputCtx.createMediaStreamSource(stream);
          // 🔒 Dec 11 2026: the mic is read on the audio thread (micTap.ts), so no piece of his voice is lost on a busy phone
          // 🔒 Dec 11 2026 21:25 (owner PC: "রোজ আমার কথা রিসিভ করতে পারছে না"; check-up: the mic stream itself gave pure
          // zeros, worklet AND ScriptProcessor): the system-wide echo cancel ("all") on the new Edge WebView2 can mute the
          // whole mic. If the first ~3 s are all exact zeros, the mic is opened again with plain echo cancel (as before
          // Dec 3) and the talk goes on. Once per talk; a working mic is never touched.
          let zeroBlocks = 0; let gotSound = false; let reopened = false;
          const reopenPlain = async () => {
            try {
              const st2 = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } });
              if (!wsRef.current) { st2.getTracks().forEach((t) => t.stop()); return; }
              try { processorRef.current?.disconnect(); } catch { /* gone */ }
              try { mediaStreamRef.current?.getTracks().forEach((t: MediaStreamTrack) => t.stop()); } catch { /* gone */ }
              mediaStreamRef.current = st2;
              noteEcho(st2);
              const src2 = inputCtx.createMediaStreamSource(st2);
              const tap2 = await startMicTap(inputCtx, src2, onBlock);
              if (wsRef.current) processorRef.current = tap2; else tap2.disconnect();
              diag.setup('plainEcho', inputCtx.sampleRate);
            } catch { /* keep the old mic */ }
          };
          // 🔒 Dec 20 2026 11:43 (owner: "দ্বিতীয়বার কথার উত্তর দিচ্ছে না"): voice_diag showed the phone mic giving pure
          // zeros IN THE MIDDLE of a talk (not muted), so his 2nd question was never heard. A mid-talk run of ~3 s of exact
          // zeros (mic not muted) now opens the mic again, up to 3 times per talk, and notes it in the check-up.
          let midZero = 0; let midReopens = 0; const micBack = new MicBack();
          let micBlocks = 0; let guardTook = false; // 🔒 Dec 25 2026: micGuard.ts (no block at all from the mic)
          const onBlock = (raw: Float32Array) => {
            micBlocks++;
            if (!gotSound) {
              for (let i = 0; i < raw.length; i++) if (raw[i] !== 0) { gotSound = true; break; }
              if (!gotSound && ++zeroBlocks >= 40 && !reopened) { reopened = true; void reopenPlain(); }
            } else if (!isVoiceMuted()) {
              let allZero = true;
              for (let i = 0; i < raw.length; i += 8) if (raw[i] !== 0) { allZero = false; break; }
              micBack.block(allZero ? 0 : computeRmsEnergy(raw), allZero, activeSourcesRef.current.size > 0);
              if (!allZero) midZero = 0;
              else if (++midZero >= 40 && midReopens < 3) {
                midZero = 0; midReopens++;
                try { diag.error(`mic gave zeros mid-talk → reopened (${midReopens})`); } catch { /* ignore */ }
                void reopenPlain();
                // 🔒 Dec 27 2026 (owner's reference video): she notices that his voice was cut and asks for it again (careRule.ts)
                if (micBack.mayAsk()) window.setTimeout(() => { try { if (wsRef.current === ws) ws.send(JSON.stringify({ type: 'text', text: MIC_BACK_NOTE })); } catch { /* the talk ended */ } }, 1800);
              }
            }
            if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return;
            // 48 kHz: clean it (AI noise filter), then every 3 samples → 1 (16 kHz for Gemini Live)
            const channelData = inputCtx.sampleRate === 48000 ? to16k(denoiser ? denoiser.process(new Float32Array(raw)) : raw) : raw;
            const sensitivity = settingsRef.current.micListening?.sensitivity ?? 1.0;
            const rms = computeRmsEnergy(channelData) * sensitivity;
            // Dec 10 2026 (owner: "বলটা এখনো হয় না"): the level also flows while ROSE is thinking/connecting (only her own
            // talking is left out, so her voice never shakes the ball), and quiet voices count more (rms × 10)
            // 🔒 Dec 12 2026 20:49 (owner: mic muted on top, yet the ball still jumped to voices around him): muted = the ball
            // stays still and nothing he or anyone near says goes anywhere
            // 🔒 Dec 12 2026 22:48 (owner: "কথা বলেই মাইক বন্ধ করলে ৩৫ সেকেন্ডেও লেখা ওঠে না"): sending NOTHING while muted left
            // Google waiting for the end of his sentence, so the answer hung. Muted now sends SILENCE instead: his last
            // sentence ends at once and is answered, and nothing new (no voice around him) is heard.
            if (isVoiceMuted() || pcDeaf()) { // pcDeaf: her voice is on the PC's speaker right now, the phone must not hear it as his
              setAudioLevel(0);
              wsRef.current.send(JSON.stringify({ type: 'audio', data: float32ToPcm16Base64(new Float32Array(channelData.length)) }));
              return;
            }
            if (voiceStateRef.current !== 'speaking') {
              setAudioLevel(Math.min(1, rms * 10));
            }
            const base64 = float32ToPcm16Base64(channelData);
            // MUTE: ROSE stays on but does not hear him
            if (!isVoiceMuted()) wsRef.current.send(JSON.stringify({ type: 'audio', data: base64 }));
          };
          void startMicTap(inputCtx, source, onBlock).then((tap) => {
            if (wsRef.current && !guardTook) processorRef.current = tap; else tap.disconnect();
          });
          guardMic({
            alive: () => wsRef.current === ws, blocks: () => micBlocks, ctx: inputCtx, out: outputCtxRef.current, stream, onBlock,
            take: (ctx2, st2, tap2) => {
              guardTook = true;
              try { processorRef.current?.disconnect(); } catch { /* gone */ }
              const old = inputCtx; inputCtx = ctx2; inputCtxRef.current = ctx2; void old.close().catch(() => undefined);
              mediaStreamRef.current = st2; processorRef.current = tap2;
              diag.setup('guard-script', ctx2.sampleRate);
            },
            tell: (bn) => callbacksRef.current.onAppendVoiceMessage('assistant', bn),
          });
        } else if (msg.type === 'input_transcript' && msg.text) {
          heardAtRef.current = Date.now(); // 🔒 Dec 12 2026: his last word (voiceTrace.ts)
          pacerRef.current?.flush();
          hasStartedAssistantBubbleRef.current = false;
          currentAssistantTurnRef.current = '';
          currentUserTurnRef.current += msg.text;
          if (!hasStartedUserBubbleRef.current) {
            hasStartedUserBubbleRef.current = true;
            callbacksRef.current.onAppendVoiceMessage('user', currentUserTurnRef.current);
            if (checkReplyUsageRef.current && !tokenMode) {
              void checkReplyUsageRef.current().then((decision) => {
                if (!decision.allowed && wsRef.current) {
                  const limitMsg = decision.messageBn || 'আজকের লিমিট শেষ';
                  cleanupResources();
                  setErrorLabel(limitMsg);
                  setErrorDetail('');
                  setVoiceState('error');
                  callbacksRef.current.onAppendVoiceMessage('assistant', limitMsg);
                }
              });
            }
          } else {
            callbacksRef.current.onUpdateLastVoiceMessage('user', currentUserTurnRef.current);
          }
          // LOCKED (owner, Nov 30): "শুধু টাইপ করে বলো" / "শুধু মুখে বলো" / "দুটোই দাও" → REPLY STYLE (replyMode.ts)
          const rm = catchReplyMode(currentUserTurnRef.current);
          // 🔒 Dec 10 2026: in voice talk "words only" needs a clear "শুধু / কেবল / only" (noise once turned her voice off)
          if (rm && rm !== getReplyMode() && (rm !== 'text' || /শুধু|শুধুমাত্র|কেবল|only/i.test(currentUserTurnRef.current))) setReplyMode(rm);
          const navCmd = parseNavigationCommand(currentUserTurnRef.current);
          if (navCmd && lastNavHandledRef.current !== currentUserTurnRef.current.trim()) {
            lastNavHandledRef.current = currentUserTurnRef.current.trim();
            callbacksRef.current.onNavigate?.(navCmd);
          }
          if (voiceStateRef.current === 'listening') {
            setVoiceState('thinking');
          }
        } else if (msg.type === 'input_fix' && msg.text) {
          // the live transcript wrote Bangla in other letters: show the corrected Bangla words
          callbacksRef.current.onUpdateLastVoiceMessage('user', msg.text);
        } else if (msg.type === 'output_transcript' && msg.text) {
          hasStartedUserBubbleRef.current = false;
          currentUserTurnRef.current = '';
          currentAssistantTurnRef.current += msg.text;
          sameStart().words(msg.text);
          if (!pacerRef.current) {
            pacerRef.current = new CaptionPacer(
              () => outputCtxRef.current?.currentTime ?? null,
              () => settingsRef.current.speechSpeed || 1,
              () => activeSourcesRef.current.size > 0,
              () => getReplyMode() === 'text',
              (text, first) => {
                if (first && !sameStartRef.current?.joined) callbacksRef.current.onAppendVoiceMessage('assistant', text);
                else callbacksRef.current.onUpdateLastVoiceMessage('assistant', text);
              },
              () => (nextStartTimeRef.current > 0 ? nextStartTimeRef.current : null), // 🔒 Dec 21 2026: real voice pace
            );
          }
          pacerRef.current.add(msg.text);
        } else if (msg.type === 'audio' && msg.data) {
          if (heardAtRef.current) { vtrace('turn', undefined, Date.now() - heardAtRef.current); heardAtRef.current = 0; }
          // LOCKED (owner, Nov 30): REPLY STYLE "শুধু লেখা" — her words still come in the chat, her voice is not played
          if (getReplyMode() !== 'text') {
            setVoiceState('speaking');
            playPcmChunk(msg.data);
            pcHear(msg.data); // 🔒 Jan 1 2027: also on the PC's speaker when he turned it on (pcMode.ts)
          }
        } else if (msg.type === 'hold_on') {
          if (!holdRef.current && outputCtxRef.current) { holdRef.current = { at: Date.now(), t: setTimeout(() => goOn(true), 6000) }; void outputCtxRef.current.suspend().catch(() => undefined); }
        } else if (msg.type === 'go_on') {
          goOn(true);
        } else if (msg.type === 'interrupted') {
          pcHush();
          herStop();
          sameStart().cut(); // before the queue is emptied: how much he has heard
          pacerRef.current?.flush();
          stopPlaybackQueue();
          goOn(false);
          try { (window as unknown as { __roseSpeakUntil?: number }).__roseSpeakUntil = 0; } catch { /* ignore */ } // 🔒 Dec 10 2026: she is quiet now
          setVoiceState('listening');
        } else if (msg.type === 'turn_complete') {
          sameStart().end();
          pacerRef.current?.finish();
          hasStartedUserBubbleRef.current = false;
          hasStartedAssistantBubbleRef.current = false;
          currentUserTurnRef.current = '';
          currentAssistantTurnRef.current = '';
          lastNavHandledRef.current = '';
          if (activeSourcesRef.current.size === 0) {
            setVoiceState('listening');
          }
        } else if (msg.type === 'notice' && msg.text) {
          callbacksRef.current.onAppendVoiceMessage('assistant', msg.text);
        } else if (msg.type === 'phone_action' && msg.action) {
          callbacksRef.current.onPhoneAction(msg.action);
        } else if (msg.type === 'navigate' && msg.command) {
          callbacksRef.current.onNavigate?.(msg.command);
        } else if (msg.type === 'request_latest_motivation' && msg.callId) {
          const callId = msg.callId;
          const fnName = msg.name || 'get_latest_motivation';
          void (async () => {
            let post: { title?: string | null; body: string } | null = null;
            try {
              if (callbacksRef.current.onRequestLatestMotivation) {
                post = await callbacksRef.current.onRequestLatestMotivation();
              }
            } catch {
              post = null;
            }
            if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
              wsRef.current.send(
                JSON.stringify({
                  type: 'motivation_response',
                  callId,
                  name: fnName,
                  post,
                }),
              );
            }
          })();
        } else if (msg.type === 'error' && msg.label === 'FAST_VOICE_FAIL') {
          stopMinutes();
          cleanupResources();
          appendErrorLog('voice', 'FAST_VOICE_FAIL', String(msg.detail || ''));
          setVoiceState('idle');
          fastRef.current.onFastFail?.();
        } else if (msg.type === 'error') {
          stopMinutes();
          cleanupResources();
          const lbl = msg.label || 'Connection failed';
          const dtl = msg.detail || 'Unable to keep Gemini Live session open.';
          appendErrorLog('voice', lbl, dtl);
          setErrorLabel(lbl);
          setErrorDetail(dtl);
          setVoiceState('error');
        } else if (msg.type === 'closed') {
          cleanupResources();
          setVoiceState('idle');
        }
      } catch {
        // ignore malformed message
      }
    };

    ws.onerror = () => {
      cleanupResources();
      appendErrorLog('voice', 'Connection failed', 'WebSocket connection to TIYA voice server failed.');
      setErrorLabel('Connection failed');
      setErrorDetail('WebSocket connection to TIYA voice server failed.');
      setVoiceState('error');
    };

    ws.onclose = () => {
      if (voiceStateRef.current === 'connecting') {
        cleanupResources();
        appendErrorLog('voice', 'Connection failed', 'Voice connection closed before ready.');
        setErrorLabel('Connection failed');
        setErrorDetail('Voice connection closed before ready.');
        setVoiceState('error');
      }
    };
  }, [cleanupResources, playPcmChunk, stopPlaybackQueue]);

  const toggleVoice = useCallback(() => {
    if (
      voiceStateRef.current === 'idle' ||
      voiceStateRef.current === 'error'
    ) {
      startVoice();
    } else {
      stopVoice();
    }
  }, [startVoice, stopVoice]);

  const sendActionFeedbackToLive = useCallback((feedbackText: string) => {
    jobResult(feedbackText); // 🔒 Dec 27 2026 (sameJob.ts)
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'text', text: feedbackText }));
    } else void import('../lib/jobDone').then((m) => m.sayDone(feedbackText, 'phone job, talk closed')); // 🔒 Dec 27 2026: the talk closed while she worked → she still says it
  }, []);

  /** Camera frame (JPEG base64, no prefix). Sent only while the live session is ready. */
  const sendVideoFrame = useCallback((jpegBase64: string) => {
    if (!jpegBase64) return;
    const st = voiceStateRef.current;
    if (st === 'idle' || st === 'error' || st === 'connecting') return;
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'video', data: jpegBase64 }));
    }
  }, []);

  useEffect(() => {
    return () => {
      cleanupResources();
    };
  }, [cleanupResources]);

  return {
    voiceState,
    errorLabel,
    errorDetail,
    activeModel,
    audioLevel,
    toggleVoice,
    startVoice,
    stopVoice,
    sendActionFeedbackToLive,
    sendVideoFrame,
  };
}
