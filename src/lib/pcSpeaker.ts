/**
 * 🔒 THE PC'S SPEAKER FOR THE PHONE'S TALK (owner MD YOUSUF KHAN, Jan 2 2027 15:01: "এখন পিসিতে শোনা যায় না … মোবাইল থেকে পিসিতে যাব তখন পিসির থেকে শুনব"). Own file. LOCKED. Used by pcMode.ts only.
 * After an update ROSE's window on the PC opens itself anew. A browser may keep such a page silent until somebody has clicked or pressed a key in it; then the PC answered "I cannot
 * make sound", for the whole talk, and nobody was told. Now one sound door is opened at the first click or key of the day and STAYS open for every later talk; if it is still shut when
 * the phone talks, the PC's strip and the phone's card say in words what to press, and the sound comes the moment it is pressed.
 */
import { pcmStreamPlayer, type PcmStreamPlayer } from './pcmStream';
import { vtrace } from './voiceTrace';

let ctx: AudioContext | null = null;
const open = () => ctx?.state === 'running';
const wait = new Set<() => void>();
function door(): AudioContext | null {
  try { if (!ctx || ctx.state === 'closed') { ctx = new AudioContext(); ctx.onstatechange = () => { if (open()) wait.forEach((f) => f()); }; } } catch { ctx = null; }
  return ctx;
}
/** can the PC be heard now? (a sleeping sound card gets a second to wake) */
export async function speakerOpen(): Promise<boolean> {
  const c = door(); if (!c) return false;
  if (!open()) await Promise.race([c.resume().catch(() => undefined), new Promise((r) => setTimeout(r, 1500))]);
  return open();
}
/** the PC app calls it once: every click or key opens the door; told = the door has just opened. Gives back how to stop */
export function keepSpeaker(told: () => void): () => void {
  let was = open();
  const on = () => { if (!was && open()) { was = true; vtrace('pc_sound', 'open'); told(); } };
  const touch = () => { if (!open()) void door()?.resume().then(on, () => undefined); };
  wait.add(on);
  window.addEventListener('pointerdown', touch, true); window.addEventListener('keydown', touch, true);
  void speakerOpen(); // some computers allow it at once
  return () => { wait.delete(on); window.removeEventListener('pointerdown', touch, true); window.removeEventListener('keydown', touch, true); };
}
/** her voice on this PC, through the open door */
export const speakerPlayer = (): PcmStreamPlayer => pcmStreamPlayer(1, 1, 24000, open() ? ctx! : undefined);
