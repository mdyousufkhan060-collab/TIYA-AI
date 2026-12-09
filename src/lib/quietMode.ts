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
