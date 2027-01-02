// 🔒 Dec 27 2026 22:10 (owner, Dec 26: "free days and courage first"): the FIRST answer to somebody who sells, has a page / shop or wants to start always
// tells him the first 15 days are free. When MIRA forgets it (1 of 11 in the test copy), one line goes in before her closing question. Own file.
const SELLS = /বিক্রি|বেচি|বেচা|দোকান|পেজ|ওয়েবসাইট|ওয়েবসাইট|শুরু কর|ব্যবসা|অর্ডার আসে|\b(sell|shop|page|website|business)\b/i;
const HAS = /(?<![\d০-৯\-–])(১৫|15|৭|7)\s*(দিন|days?)/i;
const START = /নতুন\s*(করে\s*)?শুরু|^\s*(ami\s+)?(new|notun)\s*(kore\s*)?(start|shuru|suru)/i;
const LINE = "প্রথম ৭ দিন একদম ফ্রি, আগে নিজে চালিয়ে দেখতে পারেন।";
export function freeFirst(reply: string, text: string, past: Array<{ me: boolean; body?: string }>, bn: boolean): string {
  const r = String(reply || "").trim();
  const starts = START.test(String(text)) && !past.some((p) => p.me && HAS.test(String(p.body || ""))); // 🔒 Dec 31 2026: "New start korechi" later in the chat: the free days were never told
  if (!bn || !r || (past.some((p) => p.me) && !starts) || HAS.test(r) || !(starts || SELLS.test(text)) || /Meta|মেটা|দুঃখিত|ক্ষমা/.test(r)) return reply;
  const q = r.match(/^([\s\S]*[।!.\n])\s*([^।!.\n]*\?\s*)$/);
  return q ? `${q[1].trim()} ${LINE}\n\n${q[2].trim()}` : `${r}\n\n${LINE}`;
}
