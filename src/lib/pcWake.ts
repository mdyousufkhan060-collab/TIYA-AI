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
import { wokeWithin } from './roseWake';
import { pcJobBusy } from './pcAgent';

// Dec 3 11:37 (owner test): the listener wrote "Aroze" / "ও রোজ" / "আরোজ" for "ও রোজ" — all count as her name
const NAME = /(^|[\s,।!?]|[aoআও])(রোজ|রোজা|রোজি|রোস|রৌজ|রুজ|রোজে|rose|roze|roz|roza|rosy|roj)(?=$|[\s,।!?.]|কে|কি)/i;
// Dec 6 2026 00:20 (owner): "ব্যাকে আসো" was heard as "ব্যাগে আসো" / "ব্যাক এ আসো" and dropped silently — those count too
// a clear order about the playing video counts even without her name (the waz itself never says these)
const MEDIA_ORDER = /(পরিবর্তন|বদলাও|বদলে|চেঞ্জ|পাল্টাও|পাল্টে|অন্য একটা|অন্যটা|পরেরটা|পরের গান|থামাও|বন্ধ করো|ফিরে আসো|ফিরে এসো|চলে আসো|চলে এসো|(?:ব্যাক|ব্যাগ|বেক|বেগ|ব্যাকে|ব্যাগে|বেকে|বেগে|বেকা|ব্যাকা|বাকে)\s*(?:এ\s*)?(?:আসো|এসো|আসেন|আয়|আসতে|আসো তো)|(?:হোম\s*পেজ|হোমপেজ|হোম\s*পেইজ|হোম)(?:ে|এ|তে)?\s*(?:আসো|এসো|আসেন|আসতে|ফিরে)|come\s*back|go\s*back|change|next|stop|bodlao|poriborton|onno ekta|porer)/i;

/** true while a video plays and ROSE waits for her name */
export const needsName = () => inRoseDesktop() && pcMediaPlaying() && echoAllActive();

/** null = not for ROSE (ignore it quietly); otherwise his words without the call ("রোজ,") */
export function wakeFilter(heard: string): string | null {
  if (!needsName()) return heard;
  // Dec 3 2026: the "রোজ" wake model (roseWake.ts) heard her name in the last 6 s → the sentence is for ROSE
  if (!NAME.test(heard) && !(heard.length <= 50 && MEDIA_ORDER.test(heard)) && !wokeWithin(6000)) return null;
  pcMediaPause();
  const rest = heard.replace(NAME, ' ').replace(/^[\s,।!?]+/, '').trim();
  return rest || heard;
}

/** Dec 3 2026 12:48 (owner): LIVE voice too — is this sentence for ROSE while her video plays? (name or a clear order) */
export function wakeOk(heard: string): boolean {
  const h = String(heard || '').trim();
  return NAME.test(h) || (h.length <= 50 && MEDIA_ORDER.test(h)) || wokeWithin(6000);
}

/** Dec 6 2026 01:00 (owner): while ROSE is doing a PC job, one or two unclear words (room noise, the PC's sound) are not
 *  for her — no reply, so she does not say the same line again and again. Her name, a video order, yes/no still count. */
// Dec 6 2026 10:10 (owner test: a song played loud, the mic heard "আনোর্যে তোাায়ে" and ROSE opened YouTube again):
// broken Bengali (two vowel signs side by side, never in a real word) means the words were not heard clearly —
// no PC job / phone action runs on them. ে+া / ে+ৗ (the split ো / ৌ) are real and allowed.
export function garbled(heard: string): boolean {
  const h = String(heard || '');
  // Dec 9 2026 20:05 (test: a playing song was heard as "কোকোওওো" and ROSE started another song): a vowel letter after
  // a vowel sign or itself ("ওো", "ওও"), or the same letter 3 times, never happens in real words — it is noise
  return /[\u09BE\u09BF\u09C0\u09C1\u09C2\u09C3\u09C8\u09CB\u09CC][\u09BE-\u09CC]/.test(h) || /[\u0985-\u0994][\u09BE-\u09CC]/.test(h)
    || /([\u0985-\u0994])\1/.test(h) || /(\S)\1\1/.test(h)
    // Dec 9 2026 20:10 (typed test: a song playing in the room was heard as Hindi "कोई लिंगी सॉस" and ROSE opened YouTube
    // "another song"): he speaks Bangla / English — Hindi, Urdu or other letters are the song or the TV, not him
    // Dec 9 2026 21:34 (owner log: every clean sentence ending in "।" was called noise and nothing ran): the danda ।/॥
    // (U+0964/0965) is Bangla's own full stop, so it is left out of the Hindi range
    || /[\u0900-\u0963\u0966-\u097F\u0600-\u06FF\u0A00-\u0AFF\u0B80-\u0BFF\u0C00-\u0D7F]/.test(h);
}
export function strayWhileBusy(heard: string): boolean {
  const h = String(heard || '').trim();
  if (!h || !pcJobBusy()) return false;
  if (NAME.test(h) || MEDIA_ORDER.test(h) || /^(হ্যাঁ|হা|জি|না|ok|ওকে|yes|no|থামো|থামাও|stop)/i.test(h)) return false;
  return h.split(/\s+/).filter(Boolean).length <= 2;
}
