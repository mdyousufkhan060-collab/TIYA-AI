/**
 * PC: "রোজ" wake word joined to the video name-call (owner MD YOUSUF KHAN, Dec 3 2026). Own file.
 * The wake listener (lib/roseWake.ts) runs ONLY while ROSE's video / waz plays on the PC:
 *  1. mic resting (the device can't remove its own sound): "রোজ" → video pauses → ROSE listens
 *     (the same path as the bubble's "কথা বলো": pcMediaPause + 'rose-bubble-talk').
 *  2. hands-free name-call (echo cancel "all", lib/pcWake.ts): "রোজ" → video pauses at once, and his next sentence
 *     counts as said to ROSE even if the listener wrote her name wrong (pcWake.wakeFilter / wakeOk use wokeWithin).
 * Not running at other times, so no extra mic or battery use. Phone: not wired yet (needs the owner's OK).
 */
import { inRoseDesktop } from '../components/desktop/DesktopAllow';
import { micResting, pcMediaPause, pcMediaPlaying } from './pcBubble';
import { needsName } from './pcWake';
import { startWake, stopWake, wakeOff, wakeRunning } from './roseWake';

let timer: number | undefined;

function onWake(score: number): void {
  console.info('[roseWake] রোজ', score.toFixed(2));
  if (micResting()) {
    pcMediaPause();
    window.dispatchEvent(new Event('rose-bubble-talk'));
  } else if (needsName()) {
    pcMediaPause();
  }
}

export function startRoseWake(): void {
  if (timer !== undefined || typeof window === 'undefined') return;
  timer = window.setInterval(() => {
    const want = !wakeOff() && inRoseDesktop() && pcMediaPlaying() && (micResting() || needsName());
    if (want && !wakeRunning()) void startWake(onWake);
    else if (!want && wakeRunning()) stopWake();
  }, 1000);
}
