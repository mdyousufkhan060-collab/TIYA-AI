// 🔒 Dec 28 2026 09:50 (owner MD YOUSUF KHAN 09:26: "ওদেরকে কিভাবে আরো ইন্টেলিজেন্ট তৈরি করা যায় … রিসার্চ করো"). Own file. MY ROSE BD's own inbox.
// Read in 5 days of real chats (130 people, 317 answers): the rules were there, the model forgot them among 90 others.
//  · of 64 people who got two answers or more, 29 heard "first 15 days free" twice and 12 three times or more → code takes it out (free15Once);
//  · 7 asked "আমাকে দেখিয়ে দিন", 3 of them were promised a call and never asked for a number → code asks for it (numberForCall);
//  · somebody who said "কোনো কাস্টমার পাইনি, কি করা যায়" got only the website offered → HIS problem first (problemNow), said only when it is there.
type Past = Array<{ me: boolean; body: string }>;
const D15 = /(?<![\d০-৯\-–])(১৫|15|৭|7)\s*(দিন|days?)/i;
const ABOUT_MONEY = /টাকা|দাম|খরচ|ফ্রি|ফ্রী|চার্জ|charge|শর্ত|প্ল্যান|প্যাকেজ|মেয়াদ|(১৫|15)|[৭7] ?দিন|দিন পর|price|cost|free|plan|\btk\b/i;
const NUM = /(?:\+?88|৮৮)?[0০][1১][3-9৩-৯][0-9০-৯]{8}/;
const flat = (s: string) => String(s || "").replace(/[\s-]/g, "");
const sentences = (l: string) => l.split(/(?<=[।?!])\s+/);

/** the free days are told once; again only when the person asks about money, the free days or the plans */
// Dec 29 2026: "ফ্রী … চার্জ কত" lost the monthly price (a sentence with a price in it is never taken out)
export function free15Once(reply: string, text: string, past: Past): string {
  if (!D15.test(reply) || ABOUT_MONEY.test(text) || !past.some((p) => p.me && D15.test(p.body))) return reply;
  const out = reply.split("\n").map((l) => sentences(l).filter((s) => !(D15.test(s) && !/https?:\/\/|myrosebd\.com|\?|৳|[0-9০-৯]{3}\s*টাকা/.test(s))).join(" ")).join("\n").replace(/\n{3,}/g, "\n\n").trim();
  return out.length > 25 ? out : reply;
}

/** a call was promised (or they asked to be shown) and nobody has their number: it is asked for in the same reply, once in a chat */
const SHOW_ME = /দেখি?য়ে\s*(দ|দে|দি)|দেখায়\s*দ|শিখি?য়ে\s*দ|করে\s*(দেন|দিন|দিবেন|দেবেন)|সাজি?য়ে\s*দ/;
const PROMISE = /(টিম|আমরা)[^।?!\n]{0,60}(ফোন|কল|যোগাযোগ)[^।?!\n]{0,40}(করবে|করব|দেবে|দেব|দিবে)/;
const ASKED = /(নম্বর|নাম্বার)[^।?!\n]{0,60}(দিন|দেন|লিখ|জানান|দিতে|পাঠান|দিলে|দেবেন|দিবেন)/;
export function numberForCall(reply: string, text: string, past: Past, bn: boolean): string {
  if (!bn || !reply || ASKED.test(reply) || /(নম্বর|নাম্বার)[^।\n]{0,20}(দিব|দিমু|দেব|দিতে)[^।\n]{0,12}না/.test(text)) return reply;
  if (NUM.test(flat(text)) || past.some((p) => (!p.me && NUM.test(flat(p.body))) || (p.me && ASKED.test(p.body)))) return reply;
  if (!PROMISE.test(reply) && !(SHOW_ME.test(text) && /আমরা|টিম/.test(reply))) return reply;
  const ask = "আপনার মোবাইল নম্বরটা এখানে লিখে দিন, তাহলে আমাদের টিম কল করে দেখিয়ে দিতে পারবে।";
  const v = reply.search(/\n+[^\n]*(ভিডিও)[^\n]*\n+https?:/); // the number comes before the video lines
  return v > 0 ? `${reply.slice(0, v).trim()}\n\n${ask}${reply.slice(v)}` : `${reply.trim()}\n\n${ask}`;
}

/** only when this message tells of a trouble in their business */
const TROUBLE = /(কাস্টমার|ক্রেতা|অর্ডার|বিক্রি|সেল|লাইক|রিচ|মেসেজ)(?:(?!ওয়েবসাইট|ওয়েবসাইট|পেজ)[^।,\n]){0,40}(পাই ?না|পাইনি|পাচ্ছি না|আসে না|আসেনা|আসছে না|হয় না|হয়না|হচ্ছে না|নাই|নেই|কম|বন্ধ)|(কাস্টমার|ক্রেতা|অর্ডার|বিক্রি|সেল)\s*(তো\s*)?(আসে|হয়|হয়|পাই)\s*(কই|কৈ)|খালি দাম (শুন|জিজ্ঞ)|কি করা যায়|কী করা যায়|কি করব(ো)?\s*(এখন|বুঝ|$)|(ফেক|ভুয়া|রিটার্ন)[^।\n]{0,30}(অর্ডার|আসে|হয়|দেয়|বেশি)/;
export function problemNow(text: string): string {
  if (!TROUBLE.test(text)) return "";
  // Dec 29 2026: "অর্ডার আসে কৈ" was answered three times as "where do the orders arrive"
  const koi = /(আসে|হয়|হয়|পাই)\s*(কই|কৈ)/.test(text) ? `"${text.trim().slice(0, 80)}" MEANS "NO ORDERS COME TO ME", a sad complaint. It does NOT ask where or how orders arrive: never explain the app, the admin panel or the link. Begin with: "অর্ডার না আসলে সত্যিই মন খারাপ হয়।"\n` : "";
  return `${koi}THIS PERSON TELLS YOU A PROBLEM IN HIS BUSINESS. Be the adviser he needs, not a seller:
- First line: his problem in your own few words. Then TWO small things he can do today, chosen for HIS goods, each half a line. True, free ones: a clear daylight photo with the price written in the post; one post or short video of the goods every day at the same hour; tell people he already knows and post in local buy-sell groups; ask an old buyer for a photo with the goods; answer messages within minutes; for returns: phone every buyer before sending and take the delivery charge first for far or costly parcels.
- Paid boost only as "পরে, ছবি আর দাম গোছানো হলে". Never promise customers or sales. Say honestly that a website does not bring buyers by itself; it helps those who come to see everything and order.
- Then at most one line about our shop, only if it helps this problem. No number asked, no "৭ দিন" unless he asks.`;
}

/** the small model's slips of the pen seen in real answers ("আমারা", "ডিম শীঘ্রই যোগাযোগ করবে" for টিম) */
export const cleanSlips = (r: string): string => r.replace(/([A-Za-z]{4,})\s*\(\1\)/g, "$1").replace(/আমারা(?=\s|,|।)/g, "আমরা").replace(/আমদের/g, "আমাদের").replace(/ডিম(?=\s+(খুব\s+)?(শিগগির|শীঘ্র|শিগ্গির|দ্রুত|আপনার সাথে|আপনাকে|থেকে (কল|ফোন|যোগাযোগ)))/g, "টিম");
