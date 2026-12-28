// 🔒 Dec 28 2026 10:20 (owner 09:26: "ওদেরকে আরো ইন্টেলিজেন্ট … রিসার্চ করো"). Own file. WHO THINKS ABOUT WHICH MESSAGE.
// Google's own answer today: the good free model (Gemini 3.5 Flash; also 3.6, 3.7, 3.8) gives only 20 answers a DAY on a free key; the small one
// (Flash-Lite) many more. Every message took the good one first, so "কাপড়" and "দাম?" used the 20 up, and from the evening to 14:00 the next day
// (the count starts again then) even a hard question got the small one. Now: an easy line → the small one thinks (medium), it answers those well;
// a worry, a problem, a complaint, a long or many-part message, or a talk that is getting serious → the good one first.
import { type Way, WAYS } from "./thinkWays.ts";
const HARD = /ভয়|ভয়|ঠক|প্রতারণ|বিশ্বাস|মিথ্যা|ফালতু|বিরক্ত|সমস্যা|ঝামেলা|বুঝি না|বুঝতে পার|বুঝলাম না|পারব কি|পারবো কি|সম্ভব|কেন|তুলনা|পার্থক্য|অন্য (কোম্পানি|জায়গা|জায়গা)|বেশি (চান|নেন|দাম)|কমান|কম করা|ডিসকাউন্ট|লাভ|লস|ক্ষতি|অফিস|গ্যারান্টি|রিফান্ড|ফেরত|পাই ?না|পাইনি|পাচ্ছি না|আসে না|হয় না|হচ্ছে না|কি করা যায়|কী করা যায়|কি করব|ফেক|ভুয়া|ভুয়া|রিটার্ন|মারা|অসুস্থ|হাসপাতাল|why|problem|scam|fake|refund|discount|trust|compare/i;
export function isHard(user: string): boolean {
  const m = String(user || "").match(/WROTE NOW:\s*([\s\S]*)$/);
  if (!m) return false; // a small wording job
  const t = m[1].trim(), said = (user.match(/^CUSTOMER: /gm) || []).length;
  return HARD.test(t) || t.length > 110 || (t.match(/[?？]/g) || []).length > 1 || (said >= 3 && t.length > 25);
}
const lite = WAYS.filter((w) => /lite/.test(w.model)), good = WAYS.filter((w) => !/lite/.test(w.model));
export const pickWays = (user: string): Way[] => (isHard(user) ? WAYS : [...lite, ...good]);
