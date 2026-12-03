/**
 * LOCKED (owner MD YOUSUF KHAN OK, Dec 3 2026 11:14 AM): "ROSE, এটা বদলে অমুকের গান দাও" — hands-free while a waz /
 * song plays. When the device removes its own sound from the mic (echoAll.ts) ROSE keeps listening during the video
 * (no click needed, from far away). So that the waz itself or people talking in the room never start a reply, while
 * the video plays she only answers a sentence that has her NAME in it (রোজ / রোজা / রোস / Rose). With the name, she
 * pauses the video first so she hears and speaks clearly, then does the job. Own file; used by usePremiumVoice.ts.
 */
import { inRoseDesktop } from '../components/desktop/DesktopAllow';
import { echoAllActive } from './echoAll';
import { pcMediaPause, pcMediaPlaying } from './pcBubble';

const NAME = /(^|[\s,।!?])(রোজ|রোজা|রোজি|রোস|রৌজ|রুজ|রোজে|rose|roz|roza|rosy)(?=$|[\s,।!?]|কে|কি)/i;

/** true while a video plays and ROSE waits for her name */
export const needsName = () => inRoseDesktop() && pcMediaPlaying() && echoAllActive();

/** null = not for ROSE (ignore it quietly); otherwise his words without the call ("রোজ,") */
export function wakeFilter(heard: string): string | null {
  if (!needsName()) return heard;
  if (!NAME.test(heard)) return null;
  pcMediaPause();
  const rest = heard.replace(NAME, ' ').replace(/^[\s,।!?]+/, '').trim();
  return rest || heard;
}
