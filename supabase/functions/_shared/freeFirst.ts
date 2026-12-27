// 🔒 Dec 27 2026 22:10 (owner, Dec 26: "free days and courage first"): the FIRST answer to somebody who sells, has a page / shop or wants to start always
// tells him the first 15 days are free. When MIRA forgets it (1 of 11 in the test copy), one line goes in before her closing question. Own file.
const SELLS = /বিক্রি|বেচি|বেচা|দোকান|পেজ|ওয়েবসাইট|ওয়েবসাইট|শুরু কর|ব্যবসা|অর্ডার আসে|\b(sell|shop|page|website|business)\b/i;
const HAS = /(১৫|15)\s*(দিন|days?)/i;
const LINE = "প্রথম ১৫ দিন একদম ফ্রি, আগে নিজে চালিয়ে দেখতে পারেন।";
export function freeFirst(reply: string, text: string, past: Array<{ me: boolean }>, bn: boolean): string {
  const r = String(reply || "").trim();
  if (!bn || !r || past.some((p) => p.me) || HAS.test(r) || !SELLS.test(text) || /Meta|মেটা|দুঃখিত|ক্ষমা/.test(r)) return reply;
  const q = r.match(/^([\s\S]*[।!.\n])\s*([^।!.\n]*\?\s*)$/);
  return q ? `${q[1].trim()} ${LINE}\n\n${q[2].trim()}` : `${r}\n\n${LINE}`;
}
