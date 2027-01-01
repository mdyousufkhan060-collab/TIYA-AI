/**
 * MUTE while ROSE's voice is on: ROSE stays on (she can still speak, finish a job, and come back), but she does
 * not hear the microphone until he un-mutes. One shared switch for both voice engines (Live and ROSE PREMIUM).
 */
let muted = false;
/** 🔒 Jan 1 2027 22:59 (owner): he talks from his phone (pcMode.ts) → this computer's microphone is OFF for ROSE, whatever anyone presses here; a talk cannot start either */
let held = false;
const subs = new Set<(m: boolean) => void>();

export function isVoiceMuted(): boolean {
  return muted || held;
}

export function setVoiceMuted(v: boolean): void {
  if (muted === v) return;
  muted = v;
  if (!held) subs.forEach((f) => f(v));
}
export const micHeld = (): boolean => held;
export function holdMic(v: boolean): void {
  if (held === v) return;
  held = v;
  subs.forEach((f) => f(isVoiceMuted()));
}

export function onVoiceMuted(f: (m: boolean) => void): () => void {
  subs.add(f);
  return () => {
    subs.delete(f);
  };
}
