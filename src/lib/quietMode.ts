/**
 * 🔒 Dec 9 2026 16:37 (owner MD YOUSUF KHAN: "রোজকে বলি কথা বন্ধ করো / স্টপ থাকো — তখন চুপ থাকবে; আবার 'রোজ' বলে ডাকলে
 * কথা বলবে, এর আগে বলবে না; অ্যাপ মিনিমাইজ থাকলেও"): QUIET MODE. His order stops the voice (nothing is sent, no cost);
 * only the on-device "রোজ" wake listener (roseWake.ts, nothing leaves the PC / phone) stays on. "রোজ" → ROSE listens
 * again by herself. Own file; App.tsx + roseWakeBridge.ts use it.
 */
let quiet = false;
export const quietOn = () => quiet;
export const setQuiet = (on: boolean) => { quiet = on; try { window.dispatchEvent(new CustomEvent('rose-quiet', { detail: on })); } catch { /* ignore */ } };

// short orders only ("চুপ থাকো", "কথা বন্ধ করো", "স্টপ থাকো", "এখন বিশ্রাম নাও", "stop listening") — never "ভিডিও বন্ধ করো"
// Dec 9 2026 16:44 (owner: "কথা বলো না, এখানে স্টপ হয়ে থাকো" did not rest her): more ways of saying it
const QUIET = /(চুপ(চাপ)?\s*(হয়ে\s*)?(থাকো|থাক|করো|কর|থাকেন|করেন)|স্টপ\s*হয়ে\s*থাক|থেমে\s*যাও|কথা\s*বলো\s*না|কথা\s*বলবা\s*না|আর\s*কথা\s*না|কথা\s*(বলা\s*)?বন্ধ\s*(করো|কর|রাখো|করেন)|স্টপ\s*(থাকো|থাক|হও)|থেমে\s*থাকো|বিশ্রাম\s*(নাও|নেও|করো)|ঘুমাও|ঘুমিয়ে\s*পড়ো|শোনা\s*বন্ধ|stop\s*(listening|talking)|go\s*to\s*sleep|be\s*quiet|quiet\s*mode)/i;
const NOT_THIS = /ভিডিও|গান|ওয়াজ|ইউটিউব|youtube|song|video|মিউজিক|music|কল|call|অ্যাপ|app|পিসি|কম্পিউটার|লাইট|ফ্যান/i;
export const isQuietOrder = (t: string) => { const s = String(t || '').trim(); return s.length > 0 && s.length <= 60 && QUIET.test(s) && !NOT_THIS.test(s); };

/**
 * 🔒 Dec 10 2026 18:44 (owner: "আচ্ছা রেখে দাও / কেটে দাও বললে ভয়েসটা বন্ধ করে চুপ থাকবে, আবার নাম ধরে ডাকলে আসবে"):
 * the AI itself understands when he ends the talk, in any wording ("রেখে দাও", "কেটে দাও", "পরে কথা বলবো", "বাই", "আজ এই পর্যন্ত")
 * and calls end_talk → the same QUIET MODE as above (voice off, nothing sent, only the on-device "রোজ" listener stays).
 */
export function buildEndTalkTool(): Record<string, unknown> {
  return {
    name: 'end_talk',
    description: 'He wants to END or pause this voice talk now (any wording: "আচ্ছা রেখে দাও", "কেটে দাও", "ফোন রাখো", "পরে কথা বলবো", "আজ এই পর্যন্ত", "বাই", "চুপ থাকো", "ঘুমাও"). Not for stopping a song / video / PC job. Say one short warm goodbye line (e.g. "ঠিক আছে, দরকার হলে “রোজ” বলে ডেকো।") and call this; the app turns the voice off and listens only for her name.',
    parameters: { type: 'OBJECT', properties: {}, required: [] },
  };
}
/** 🔒 Dec 30 2026 18:19 (owner): "উইন্ডো অফ করে দাও", "সব অ্যাপ বন্ধ করো" is about the computer, never the end of the talk */
const A_THING = /উইন্ডো|উইনডো|window|অ্যাপ|এপ|\bapps?\b|পিসি|কম্পিউটার|ল্যাপটপ|ট্যাব|\btab\b|পেজ|পাতা|ফাইল|ফোল্ডার|ওয়ার্ড|ওয়ার্ড|এক্সেল|ক্রোম|chrome|word|excel|নোটপ্যাড|notepad|স্ক্রিন|ডকুমেন্ট|আবেদন/i;
export const aboutAThing = (t: string): boolean => A_THING.test(String(t || ''));
export function runEndTalk(heard = ''): Record<string, unknown> {
  if (aboutAThing(heard)) return { ok: false, instruction: 'He did NOT end the talk: he means a window, app or file on the computer. Stay with him. If it is an order, do it now with pc_task in his own words; otherwise ask in one short Bangla line which one.' };
  try { window.dispatchEvent(new Event('rose-go-quiet')); } catch { /* ignore */ }
  return { ok: true, instruction: 'Say only your one short goodbye line now (if not said yet), then nothing more.' };
}
