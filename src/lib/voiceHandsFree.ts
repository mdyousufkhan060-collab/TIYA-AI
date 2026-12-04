/**
 * Hands-free voice words (owner, Dec 4 2026 18:19) — LOCKED. Own file so the voice engines are not touched.
 * - asksMicMute: "মাইক বন্ধ করো / মিউট করো / আমার কথা শুনো না" → ROSE stays on, the mic is muted (voiceMute.ts);
 *   he taps the orb's mic button to un-mute (a muted mic cannot hear "চালু করো").
 * - asksHangupHome: "কেটে দাও" kind of words → after ROSE's goodbye the voice ends AND the phone goes to its home
 *   screen (ROSE Android app only; nothing happens on web/PC). Not for "কল কাটো" (WhatsApp call end).
 */
import { setVoiceMuted } from './voiceMute';
import { executePhoneAction } from '../utils/phoneActions';
import type { PhoneAction } from '../types/tiya';

export function asksMicMute(t: string): boolean {
  return /(মাইক(টা)? (বন্ধ|অফ|মিউট)|মিউট (করো|কর|দাও|করে দাও)|mute (koro|kore dao|the mic)|আমার কথা (শুনো|শুনবা|শুনিও) না|শোনা বন্ধ)/i.test(t);
}

export function asksHangupHome(t: string): boolean {
  if (/কল কাট|কল কেটে|ভিডিও কল/.test(t)) return false;
  return /(কেটে দাও|কেটে দেও|কেটে দে|কাইটা দাও|kete dao|kete dau)/i.test(t);
}

export function muteMicByVoice(): void {
  // a moment later, so ROSE's short "ঠিক আছে" reply is still produced
  setTimeout(() => setVoiceMuted(true), 300);
}

export function goPhoneHome(): void {
  const nat = typeof window !== 'undefined' ? (window as unknown as { TiyaNative?: Parameters<typeof executePhoneAction>[1] }).TiyaNative : undefined;
  if (!nat) return; // web / PC: stay where we are
  setTimeout(() => {
    void executePhoneAction({ action: 'go_home' } as PhoneAction, nat).catch(() => undefined);
  }, 700);
}
