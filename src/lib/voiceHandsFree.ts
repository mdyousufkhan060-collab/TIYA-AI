/**
 * Hands-free voice words (owner, Dec 4 2026 18:19) — LOCKED. Own file so the voice engines are not touched.
 * - asksMicMute: "মাইক বন্ধ করো / মিউট করো / আমার কথা শুনো না" → ROSE stays on, the mic is muted (voiceMute.ts);
 *   he taps the orb's mic button to un-mute (a muted mic cannot hear "চালু করো").
 * - asksHangupHome: "কেটে দাও" kind of words → after ROSE's goodbye the voice ends AND the phone goes to its home
 *   screen (ROSE Android app only; nothing happens on web/PC). Not for "কল কাটো" (WhatsApp call end).
 */
import { setVoiceMuted } from './voiceMute';
import { aboutAThing } from './quietMode'; // 🔒 Dec 30 2026 18:19
import { executePhoneAction } from '../utils/phoneActions';
import type { PhoneAction } from '../types/tiya';

export function asksMicMute(t: string): boolean {
  return /(মাইক(টা)? (বন্ধ|অফ|মিউট)|মিউট|mute|আমার কথা (শুনো|শুনবা|শুনিও) না|শোনা বন্ধ|माइक बंद|म्यूट)/i.test(t);
}

export function asksHangupHome(t: string): boolean {
  if (/কল কাট|কল কেটে|ভিডিও কল/.test(t)) return false;
  return /(কেটে দাও|কেটে দেও|কেটে দে|কাইটা দাও|kete dao|kete dau)/i.test(t);
}

/**
 * Dec 4 2026 20:41 (owner): "stop" in any words / language ends the voice fully — "বন্ধ করে দাও", "স্টপ করো",
 * "তুমি শাটডাউনে চলে যাও", "আর কথা বলবো না", "সরে যাও", "stop", "shut down", "रुक जाओ"… Only a short sentence that
 * names nothing else (so "গান বন্ধ করো", "ক্যামেরা বন্ধ", "পিসি শাটডাউন দাও", "অ্যালার্ম বন্ধ" stay their own jobs).
 */
const OTHER_THING = /পিসি|পি সি|কম্পিউটার|ল্যাপটপ|ক্যামেরা|গান|ভিডিও|ইউটিউব|youtube|অ্যালার্ম|এলার্ম|লাইট|ওয়াইফাই|wifi|ব্লুটুথ|মাইক|mic|কল|call|নোটিফিকেশন|ট্যাব|অ্যাপ|ফেসবুক|মেসেঞ্জার|হোয়াটসঅ্যাপ|ডাটা|ফ্যান|টিভি|pc|computer|laptop|camera|song|video|alarm|tab|app/i;
export function asksVoiceStop(t: string): boolean {
  const x = t.trim().toLowerCase().replace(/[।!?.,]+/g, ' ').replace(/\s+/g, ' ');
  if (!x || x.split(' ').length > 9 || OTHER_THING.test(x) || aboutAThing(x)) return false; // 🔒 Dec 30 2026: "এই উইন্ডোটা বন্ধ করো", "অন্য উইন্ডোতে চলে যাও" ended the whole talk
  return /(বন্ধ (করে )?(দাও|দেও|দে|করো|কর|হও|হয়ে যাও)|ভয়েস বন্ধ|স্টপ|stop|শাট ?ডাউনে|সাট ?ডাউনে|আর কথা (বলব|বলবো|কমু|বলমু) না|কথা বন্ধ|সরে (যাও|চলে যাও)|চলে যাও|বিদায়|exit|quit|close|turn off|band karo|ruk jao|रुक जाओ|बंद करो|बंद कर दो|बस करो|चुप हो जाओ)/i.test(x);
}

/** after these, the phone also goes to its home screen (like "কেটে দাও") */
export function stopGoesHome(t: string): boolean {
  return /সরে (যাও|চলে যাও)|চলে যাও|শাট ?ডাউনে|সাট ?ডাউনে/i.test(t);
}

export function muteMicByVoice(): void {
  // a moment later, so ROSE's short "ঠিক আছে" reply is still produced
  setTimeout(() => setVoiceMuted(true), 300);
}

export function goPhoneHome(): void {
  const nat = typeof window !== 'undefined' ? (window as unknown as { TiyaNative?: Parameters<typeof executePhoneAction>[1] }).TiyaNative : undefined;
  if (!nat) {
    // 🔒 Dec 13 2026 17:45 (owner PC): web / PC — the big stage closes and ROSE's own home page (office) opens
    if (typeof window !== 'undefined') setTimeout(() => { window.dispatchEvent(new Event('rose-stage-hide')); window.dispatchEvent(new Event('rose-go-home')); }, 300);
    return;
  }
  setTimeout(() => {
    void executePhoneAction({ action: 'go_home' } as PhoneAction, nat).catch(() => undefined);
  }, 700);
}
