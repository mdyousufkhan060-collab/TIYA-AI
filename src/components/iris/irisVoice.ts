/**
 * 🔒 Dec 15 2026 (owner: "আসার পরে ওর কোন হাসি নেই, কোন কথা নাই"): IRIS's sounds in the app.
 * laugh  = the deep monster laugh (iris-voice "laugh"), played a little slower with an echo during the entrance.
 * speak  = IRIS's soft sweet voice reading the report's summary (iris-voice "speak").
 * Own file. Clips are kept in memory for this session; the server keeps them too, so each is made only once.
 */
import { supabase } from '../../lib/supabase';

let ctx: AudioContext | null = null;
const clips = new Map<string, Promise<AudioBuffer | null>>();
let current: AudioBufferSourceNode | null = null;
/** resolves when the laugh has finished (so IRIS speaks only after it) */
let laughDone: Promise<void> = Promise.resolve();

export function irisAudio(): AudioContext | null {
  try {
    if (!ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch { return null; }
}

function load(action: 'laugh' | 'speak', id = ''): Promise<AudioBuffer | null> {
  const key = action + id;
  if (!clips.has(key)) {
    clips.set(key, (async () => {
      const { data, error } = await supabase.functions.invoke('iris-voice', { body: { action, id } });
      const b64 = (data as { b64?: string } | null)?.b64;
      if (error || !b64) { clips.delete(key); return null; }
      const bin = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
      const ac = irisAudio();
      if (!ac) return null;
      return await ac.decodeAudioData(bin.buffer.slice(0));
    })().catch(() => { clips.delete(key); return null; }));
  }
  return clips.get(key)!;
}

export const preloadLaugh = () => void load('laugh');

/** is IRIS speaking right now (for the stage's voice dots) */
export const irisSpeaking = () => current !== null;

export function stopIris() { try { current?.stop(); } catch { /* */ } current = null; }

/** the monster laugh: slower, louder, with a dark echo */
export function playLaugh(): Promise<void> {
  laughDone = playLaughNow();
  return laughDone;
}
async function playLaughNow(): Promise<void> {
  const buf = await load('laugh');
  const ac = irisAudio();
  if (!buf || !ac) return;
  const src = ac.createBufferSource(); src.buffer = buf; src.playbackRate.value = 0.86;
  const lp = ac.createBiquadFilter(); lp.type = 'lowshelf'; lp.frequency.value = 220; lp.gain.value = 9;
  const g = ac.createGain(); g.gain.value = 1.25;
  const d = ac.createDelay(1); d.delayTime.value = 0.23;
  const fb = ac.createGain(); fb.gain.value = 0.38;
  src.connect(lp).connect(g).connect(ac.destination);
  g.connect(d); d.connect(fb).connect(d); d.connect(ac.destination);
  const t = ac.currentTime; // at most ~7 s, then fade out
  g.gain.setValueAtTime(1.25, t + 5.8); g.gain.linearRampToValueAtTime(0.0001, t + 7);
  src.start(); src.stop(t + 7.2);
  await new Promise<void>((r) => { src.onended = () => r(); window.setTimeout(r, 7600); });
}

/** IRIS speaks the report's summary; returns false if there is no voice now */
export async function speakReport(id: string, onEnd?: () => void): Promise<boolean> {
  const [buf] = await Promise.all([load('speak', id), Promise.race([laughDone, new Promise((r) => window.setTimeout(r, 9000))])]); // never over the laugh
  const ac = irisAudio();
  if (!buf || !ac) return false;
  stopIris();
  const src = ac.createBufferSource(); src.buffer = buf;
  src.connect(ac.destination);
  src.onended = () => { if (current === src) current = null; onEnd?.(); };
  current = src; src.start();
  return true;
}
