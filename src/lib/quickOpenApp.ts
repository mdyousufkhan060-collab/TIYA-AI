/**
 * QUICK OPEN APP (owner, Dec 1 2026 1:13 PM: "ইউটিউব খোলো" sat ~20 s on THINKING) — own file. LOCKED.
 * A plain "<app> খোলো / open <app>" is a phone job ROSE knows without asking the AI: it opens at once.
 * Only short commands with an open word and a known app; songs ("গান চালাও"), searches ("খোঁজো"), Google / Chrome
 * and anything longer still go to the AI as before.
 */
const APPS: Array<[RegExp, string]> = [
  [/ইউটিউব|ইউটুব|এউটিউব|ইউ টিউব|youtube|you tube/i, 'YouTube'],
  [/ফেসবুক|ফেইসবুক|facebook/i, 'Facebook'],
  [/মেসেঞ্জার|ম্যাসেঞ্জার|messenger/i, 'Messenger'],
  [/হোয়াটসঅ্যাপ|হোয়াটস অ্যাপ|হোয়াটসআপ|whatsapp|whats app/i, 'WhatsApp'],
  [/টিকটক|টিক টক|tiktok|tik tok/i, 'TikTok'],
  [/ইনস্টাগ্রাম|ইনস্টা|instagram/i, 'Instagram'],
  [/ইমো|imo\b/i, 'imo'],
  [/টেলিগ্রাম|telegram/i, 'Telegram'],
  [/ক্যামেরা|camera/i, 'Camera'],
  [/গ্যালারি|গ্যালারী|gallery|ছবির অ্যাপ/i, 'Gallery'],
  [/ক্যালকুলেটর|calculator/i, 'Calculator'],
  [/ঘড়ি|অ্যালার্ম|clock|alarm/i, 'Clock'],
  [/প্লে স্টোর|play store|playstore/i, 'Play Store'],
  [/জিমেইল|gmail/i, 'Gmail'],
  [/বিকাশ|bkash/i, 'bKash'],
  [/নগদ|nagad/i, 'Nagad'],
];

export function quickOpenApp(input: string): string | null {
  const s = input.replace(/[।!?,.]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!s || s.split(' ').length > 5) return null;
  if (!/খোলো|খুলো|খোল|খুলে দাও|খুলে দেও|ওপেন|open|চালু করো|চালু কর/i.test(s)) return null;
  if (/গান|সং|song|ভিডিও|video|চালাও|বাজাও|খোঁজ|খুঁজ|খুজ|সার্চ|search|কল|মেসেজ পাঠাও|গুগল|google|ক্রোম|chrome|ব্রাউজার/i.test(s)) return null;
  // bKash / Nagad: money apps — ROSE never controls them; let the AI answer as before
  for (const [re, app] of APPS) if (re.test(s)) return /bKash|Nagad/.test(app) ? null : app;
  return null;
}
