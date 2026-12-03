/**
 * Quiet listening for ROSE PREMIUM voice: the microphone stays open for the whole talk and ROSE finds the
 * start and end of his words herself (by loudness). The phone's speech recognizer is not restarted after
 * every reply, so its "টুং / ঠাস" start sound never plays. Each finished sentence comes out as a 16 kHz WAV
 * (base64) that the ROSE server turns into text.
 */
import { boost, MIN_START_LEVEL, NOISE_TIMES, VOICE_TOP_HZ } from './voiceBoost';
import { isVoiceMuted } from './voiceMute';
import { makeDenoiser, type Denoiser } from './denoise';
import { ECHO_ALL, noteEcho } from './echoAll';
import { makePcVad, PC_NOISE_TIMES, PC_START_LEVEL, type PcVad } from './pcVad';

export type QuietMic = {
  /** true = waiting for him to talk; false = ignore the mic (ROSE is thinking or speaking) */
  setListening: (on: boolean) => void;
  /** send what he is saying right now (when he taps stop in the middle of a sentence) */
  flush: () => void;
  close: () => void;
};

/** opts.endMs: the pause that ends his sentence; opts.onPartial: what he said so far, every ~2 s while he talks */
export async function openQuietMic(
  onSpeech: (wavB64: string) => void,
  onLevel?: (level: number) => void,
  muteAware = false,
  opts: { endMs?: number; onPartial?: (wavB64: string) => void } = {},
): Promise<QuietMic> {
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: { echoCancellation: ECHO_ALL, noiseSuppression: true, autoGainControl: true, channelCount: 1 },
  });
  noteEcho(stream); // Dec 3 2026: the PC's / phone's own waz or song is removed from the mic (echoAll.ts)
  const Ctx = (window as any).AudioContext || (window as any).webkitAudioContext;
  // Nov 30 2026 (owner): 48 kHz so the AI noise filter (denoise.ts) can work; any problem → the phone's own rate
  let ctx: AudioContext;
  try {
    ctx = new Ctx({ sampleRate: 48000 });
  } catch {
    ctx = new Ctx();
  }
  if (ctx.state === 'suspended') await ctx.resume().catch(() => undefined);
  const src = ctx.createMediaStreamSource(stream);
  const proc = ctx.createScriptProcessor(4096, 1, 1);
  const rate = ctx.sampleRate;
  // LOCKED (owner, Nov 30 2026): AI NOISE FILTER (RNNoise) — street, fan, TV and crowd noise cut before ROSE listens
  let dn: Denoiser | null = null;
  void makeDenoiser(rate).then((d) => {
    dn = d;
  });
  // Dec 3 2026 (owner OK): in the ROSE Windows app a human-voice check decides when he talks (pcVad.ts)
  let pv: PcVad | null = null;
  void makePcVad(rate).then((v) => {
    pv = v;
  });

  let listening = false;
  let talking = false;
  let chunks: Float32Array[] = [];
  let pre: Float32Array[] = [];
  let quietFor = 0;
  let spokeFor = 0;
  let floor = 0.008; // background noise, learned while he is quiet
  let partialAt = 0;
  const endMs = opts.endMs ?? 800;

  proc.onaudioprocess = (e) => {
    const raw = new Float32Array(e.inputBuffer.getChannelData(0));
    const data = dn ? dn.process(raw) : raw;
    pv?.feed(raw);
    let sum = 0;
    for (let i = 0; i < data.length; i++) sum += data[i] * data[i];
    const rms = Math.sqrt(sum / data.length);
    onLevel?.(Math.min(1, rms * 8));
    const ms = (data.length / rate) * 1000;
    // dictation mics (onLevel not used) ignore the voice MUTE; the voice mic obeys it
    if (!listening || (muteAware && isVoiceMuted())) {
      talking = false;
      chunks = [];
      pre = [];
      return;
    }
    // PC app: softer voice allowed, but only when it is a human voice (fan / music / room noise do not start a sentence)
    const loud = pv
      ? rms > Math.max(PC_START_LEVEL, floor * PC_NOISE_TIMES) && pv.speech()
      : rms > Math.max(MIN_START_LEVEL, floor * NOISE_TIMES); // Dec 1: far voice too (voiceBoost.ts)
    if (!talking) {
      floor = floor * 0.95 + rms * 0.05;
      pre.push(data);
      if (pre.length > 3) pre.shift(); // keep the first sound of the word
      if (loud) {
        talking = true;
        chunks = [...pre];
        pre = [];
        quietFor = 0;
        spokeFor = 0;
        partialAt = 0;
      }
      return;
    }
    chunks.push(data);
    spokeFor += ms;
    quietFor = loud ? 0 : quietFor + ms;
    // live caption: his words so far, while he is still talking
    // Nov 29 10:10 AM (owner): sooner and more often, so his words keep coming while he talks
    if (opts.onPartial && spokeFor > 900 && spokeFor - partialAt >= 1400 && quietFor < 300) {
      partialAt = spokeFor;
      opts.onPartial(toWav16k(chunks, rate));
    }
    // he stopped for a moment (or talked very long): that is one sentence
    if (quietFor > endMs || spokeFor > 45000) {
      const parts = chunks;
      talking = false;
      chunks = [];
      if (spokeFor - quietFor < 350) return; // a cough or a click, not words
      onSpeech(toWav16k(parts, rate));
    }
  };
  // only the voice band reaches ROSE: the low rumble of cars, fans and TV bass (under 120 Hz) and the hiss above
  // 7.6 kHz are cut before ROSE listens, so loudness means a person talking, not the room
  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.value = 120;
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  // Nov 30 2026: 7.6 kHz (was 4 kHz) — স, শ, ছ, চ live above 4 kHz; cutting them made ROSE mishear Bengali words.
  // The AI noise filter now removes the hiss, so the whole voice band can pass.
  // Nov 30 7:00 PM: back to 4 kHz (the setting his words were heard well with) while the AI filter is off
  lp.frequency.value = VOICE_TOP_HZ; // Dec 1: 7 kHz — Google's transcribe model now listens and handles noise itself
  src.connect(hp);
  hp.connect(lp);
  lp.connect(proc);
  proc.connect(ctx.destination);

  return {
    setListening: (on) => {
      listening = on;
    },
    flush: () => {
      if (talking && spokeFor - quietFor >= 350) onSpeech(toWav16k(chunks, rate));
      talking = false;
      chunks = [];
    },
    close: () => {
      listening = false;
      try {
        proc.disconnect();
        src.disconnect();
      } catch {
        /* ignore */
      }
      stream.getTracks().forEach((t) => t.stop());
      dn?.destroy();
      pv?.destroy();
      void ctx.close().catch(() => undefined);
    },
  };
}

function toWav16k(parts: Float32Array[], rate: number): string {
  const total = parts.reduce((a, p) => a + p.length, 0);
  const all = new Float32Array(total);
  let o = 0;
  for (const p of parts) {
    all.set(p, o);
    o += p.length;
  }
  // Dec 1: the whole sentence made loud and even (far voice as clear as near) — voiceBoost.ts
  const loudAll = boost(all);
  const step = rate / 16000;
  const n = Math.floor(total / step);
  const buf = new ArrayBuffer(44 + n * 2);
  const v = new DataView(buf);
  const w = (at: number, s: string) => {
    for (let i = 0; i < s.length; i++) v.setUint8(at + i, s.charCodeAt(i));
  };
  w(0, 'RIFF');
  v.setUint32(4, 36 + n * 2, true);
  w(8, 'WAVE');
  w(12, 'fmt ');
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, 16000, true);
  v.setUint32(28, 32000, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  w(36, 'data');
  v.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) {
    const s = Math.max(-1, Math.min(1, loudAll[Math.floor(i * step)]));
    v.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }
  let bin = '';
  const bytes = new Uint8Array(buf);
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}
