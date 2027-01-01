// 🔒 Jan 1 2027 14:38: a woman sells pickles, rice flour, quail meat, hammocks, saris and diapers; she was told "our Poshakmela shop" (clothes) as if it were THE shop for it.
// Goods of three or more kinds in one message → it is said plainly that ONE shop takes them all, each with its own category, and the demo shop is only a sample. Own file, our own inbox.
import { pickDesigns } from "./shopPicker.ts";
const parts = (t: string) => String(t || "").split(/[\n,،;।/+]|(?:^|\s)(?:আর|এবং|ও|and)(?=\s)/u).map((x) => x.trim()).filter((x) => /\p{L}{2}/u.test(x)).length;
export const isMixed = (text: string) => parts(text) >= 3 && pickDesigns(text).length >= 3;
export function mixedGoods(reply: string, text: string, name: string | undefined, bn: boolean): string {
  const r = String(reply || "");
  if (!bn || !name || !r.includes(name) || !isMixed(text)) return reply;
  const ps = r.split(/\n{2,}/), at = ps.findIndex((p) => p.includes(name));
  if (/নমুনা/.test(ps[at]) && /আলাদা/.test(ps[at])) return reply;
  const ask = ps[at].match(/[^।!?\n]*\?\s*$/)?.[0]?.trim() || ""; // a question in the same paragraph stays
  ps[at] = `সব পণ্য আপনার একটা দোকানেই রাখতে পারবেন, প্রতিটার আলাদা ক্যাটাগরি থাকবে।\n\n${name} শুধু নমুনা, দোকান দেখতে কেমন হয় সেটা দেখার জন্য। আপনার দোকানে থাকবে আপনার নিজের পণ্য।${ask ? `\n\n${ask}` : ""}`;
  return ps.filter((p, i) => i === at || /\?/.test(p) || !/ক্যাটাগরি|দোকান(?:টা|টি)?\s*(?:একবার )?(?:দেখ|মানাবে)/u.test(p)).join("\n\n"); // the same thing in her own words goes out
}
