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

import { pcModeOn, staysOnPhone } from './pcMode'; // Jan 1 2027
export function quickOpenApp(input: string): string | null {
  const s = input.replace(/[।!?,.]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!s || s.split(' ').length > 7) return null;
  // Dec 3 2026 3:19 PM (owner: "ফেসবুক থেকে বাইরে ইনস্টাগ্রামে ঢুক" opened Facebook again): "ঢুকো / যাও" count as open
  // words, and the app the user goes TO wins — an app said with "থেকে" (from) is the one being left
  if (!/খোলো|খুলো|খোল|খুলে দাও|খুলে দেও|ওপেন|open|চালু করো|চালু কর|ঢুক|ঢোক|যাও|চলে যাও|go to/i.test(s)) return null;
  if (/গান|সং|song|ভিডিও|video|চালাও|বাজাও|খোঁজ|খুঁজ|খুজ|সার্চ|search|কল|মেসেজ পাঠাও|গুগল|google|ক্রোম|chrome|ব্রাউজার/i.test(s)) return null;
  const hits: Array<{ at: number; app: string }> = [];
  for (const [re, app] of APPS) {
    const g = new RegExp(re.source, 'gi');
    let m: RegExpExecArray | null;
    while ((m = g.exec(s))) {
      const after = s.slice(m.index + m[0].length, m.index + m[0].length + 12);
      if (!/^\S*\s*(থেকে|হতে|থাইকা|from)/i.test(after)) hits.push({ at: m.index, app });
    }
  }
  if (!hits.length) return null;
  const app = hits.sort((x, y) => x.at - y.at)[hits.length - 1].app;
  // bKash / Nagad: money apps — ROSE never controls them; let the AI answer as before
  return /bKash|Nagad/.test(app) ? null : app;
}

/**
 * QUICK PHONE COMMANDS (owner, Dec 1 2026 3:29 PM: on PERSONAL inside YouTube "ব্যাকে আসো" only got words — ROSE
 * stayed in YouTube — and "গানটা পরিবর্তন করো" did not change the song; ADMIN did both). Admin, Personal and Student
 * must work the same, whatever AI model answers, so these short commands are done by ROSE herself. LOCKED.
 */
export type QuickAction = { action: 'close_opened' } | { action: 'web_search'; site: 'youtube_next'; query: string } | { action: 'open_app'; app: string };

export function quickPhoneCommand(input: string): QuickAction | null {
  if (pcModeOn() && !staysOnPhone(input)) return null; // Jan 1 2027: PC pressed on the phone → the PC does it (pcMode.ts)
  const s = input.replace(/[।!?,.]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!s || s.split(' ').length > 7) return null;
  // the phone's own home screen is another job (go_home), left to the AI
  const phoneHome = /মোবাইল|ফোনের|ফোন এর|phone/i.test(s);
  // come back to ROSE (Dec 2 2026 21:35: phone STT writes "ব্যাক" as "ভেগে"; also "ম্যাপ বন্ধ করো"): "ব্যাকে আসো", "ফিরে আসো", "রোজে আসো", "বের হয়ে আসো", "ইউটিউব বন্ধ করো", "come back"
  if (
    !phoneHome &&
    /(ব্যাকে|ব্যাগে|ব্যাক|বাকে|ভেগে|ভেগা|ভাগে|বেগে|বেকে|ভেকে|ব্যাগ|পিছনে|ফিরে|ফেরত|বের হয়ে|বের হও|রোজে|রোজের কাছে|এখানে|হোম ?পেজে|হোমপেইজে|হোমে|হোম স্ক্রিনে)\s*(চলে\s*)?(আসো|এসো|আসেন|আয়|আস|আসো তো|আসো না|যাও)|come back|go back to rose|back to rose|^(ঢাকা|ডাকে|বাগে)\s*(আসো|এসো)$/i.test(s) ||
    /(ইউটিউব|youtube|গান|ভিডিও|ফেসবুক|facebook|ম্যাপ|ম্যাপস|map|maps|গুগল ম্যাপ)\s*(টা)?\s*(বন্ধ|কেটে)\s*(করো|কর|দাও|দেও)/i.test(s) ||
    // 🔒 Dec 12 2026 (owner phone: "ঠিক আছে বেরো" inside the Clock → she said goodbye and stopped hearing): "বেরো" = come back to ROSE
    /^(ঠিক আছে|আচ্ছা|ওকে|ok)?\s*(রোজ\s*)?(এখান থেকে|এটা থেকে|ওখান থেকে|ঘড়ি থেকে|ক্লক থেকে)?\s*(বেরো|বের হও|বেরিয়ে আসো|বেরিয়ে এসো|বের হয়ে যাও|বেরিয়ে যাও|বাইর হও|বাইর হ)$/i.test(s) ||
    /(ঘড়ি|ক্লক|clock)\s*(অ্যাপ)?\s*(টা)?\s*(বন্ধ|কেটে)\s*(করো|কর|দাও|দেও)/i.test(s)
  )
    return { action: 'close_opened' };
  // another song: "গানটা পরিবর্তন করো", "গান বদলাও", "পরের গান", "আরেকটা গান", "অন্য গান দাও", "next song"
  if (
    /(গান|গানটা|ভিডিও|ভিডিওটা|song|video)\s*(টা)?\s*(পরিবর্তন|পাল্টা|পালটা|বদলা|বদল|চেঞ্জ|চেন্জ|change)/i.test(s) ||
    /(পরের|আরেকটা|অন্য|অন্যটা|নতুন)\s*(একটা\s*)?(গান|ভিডিও)|next (song|video)|another (song|video)|(গান|ভিডিও)(টা)? ?ভালো লাগে ?না/i.test(s)
  )
    return { action: 'web_search', site: 'youtube_next', query: 'another' };
  const app = quickOpenApp(s);
  return app ? { action: 'open_app', app } : null;
}
