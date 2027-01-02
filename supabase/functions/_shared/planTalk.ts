// 🔒 Dec 25 2026 21:22 (owner MD YOUSUF KHAN): who asks the website's price on Messenger is told the plans (1, 3, 6, 9, 12 months, lifetime) and
// asked which one; then that plan's price, saving and benefits, step by step. Replaces his Dec 19 rule "only the pricing link". Own file.
// Every amount comes from the live tables (store_plan_totals, store_plan_prices, site_settings), never from memory: change a price there and
// MIRA says the new one. Only the website's price: ROSE's own plans are never mixed in (owner, Dec 25 2026 09:28).
import { offerTalk, readOffer, totalsNow, type Offer } from "./yearOffer.ts"; // 🔒 Dec 27 2026: the 1-YEAR OFFER while it runs
import { cardRule } from "./planCard.ts"; // 🔒 Dec 30 2026 14:38: the neat lists
const BN = "০১২৩৪৫৬৭৮৯";
export const bnNum = (n: number) => Math.round(n).toLocaleString("en-US").replace(/\d/g, (d) => BN[+d]);
const tk = (n: number) => `${bnNum(n)} টাকা`;
export type Plans = { one: Record<number, number>; three: Record<number, number>; life: number; host: number; offer?: Offer | null };

// deno-lint-ignore no-explicit-any
export async function loadPlans(db: any): Promise<Plans | null> {
  const [t, p, h, offer] = await Promise.all([
    totalsNow(db),
    db.from("store_plan_prices").select("plan,monthly").eq("plan", "lifetime").maybeSingle(),
    db.from("site_settings").select("value").eq("key", "lifetime_hosting_yearly").maybeSingle(),
    readOffer(db),
  ]);
  const one: Record<number, number> = {}, three: Record<number, number> = {};
  for (const r of (t?.data || []) as Array<{ plan: string; months: number; price: number }>) { if (r.plan === "starter") one[r.months] = Number(r.price); if (r.plan === "business") three[r.months] = Number(r.price); }
  const life = Number(p?.data?.monthly) || 0, host = Number(h?.data?.value) || 0;
  return [1, 3, 6, 9, 12].every((m) => one[m] > 0 && three[m] > 0) && life > 0 && host > 0 ? { one, three, life, host, offer } : null;
}
const row = (T: Record<number, number>, m: number) => {
  const save = T[1] * m - T[m];
  return `${bnNum(m)} মাস = ${tk(T[m])}${m > 1 ? ` (মাসে পড়ে ${tk(T[m] / m)}, ${bnNum(m)} মাস আলাদা আলাদা নিলে ${tk(T[1] * m)}, তাই বাঁচে ${tk(save)})` : ""}`;
};
/** the facts and the order of the talk; "" when the prices could not be read (then only the pricing link is given) */
export function planTalk(p: Plans | null, lists = false): string { // lists: only for ourMira.ts, which puts the lists in place of the marks
  if (!p) return "";
  return `WEBSITE PLANS (live prices; the ONLY amounts you may write; copy them exactly, never work out another one):
একটা ওয়েবসাইট: ${[1, 3, 6, 9, 12].map((m) => row(p.one, m)).join(" · ")}
আলাদা ৩টা ওয়েবসাইট: ${[1, 3, 6, 9, 12].map((m) => row(p.three, m)).join(" · ")}
লাইফটাইম (একটা ওয়েবসাইট) = ${tk(p.life)}, একবারই। প্রথম বছর ডোমেইন ও হোস্টিং ফ্রি; দ্বিতীয় বছর থেকে শুধু ডোমেইন-হোস্টিং বছরে ${tk(p.host)}।
SAY IT PLAINLY (owner, Dec 29 2026): people did not understand "১টা দোকান / ৩টা দোকান"; say একটা ওয়েবসাইট. For more months always: "N মাস একসাথে নিলে মোট এত টাকা, এত টাকা ছাড়, মাসে পড়ে এত টাকা".
WHAT EVERY PLAN HAS (the same for 1 month or 12 months): নিজের নামে দোকান (নাম.myrosebd.com), সব ডিজাইন, ছবি-দামসহ পণ্য, কাস্টমারের অর্ডার, বিকাশ / নগদ, কুরিয়ার বুকিং (Steadfast, Pathao, RedX), ভুয়া অর্ডার চেক, হোস্টিং, ছোট সমস্যা ঠিক করে দেওয়া। Big changes are agreed separately.
WHAT CHANGES WITH THE MONTHS: more months = less per month. ১ মাস: কম টাকায় দেখে নেওয়া, পরের মাসে ইচ্ছা হলে আবার নেবেন। ১২ মাস: মাসে সবচেয়ে কম, সাথে নিজের .com ডোমেইন ১ বছর ফ্রি (in the shorter plans an own domain is paid separately; the free address is always there). আলাদা ৩টা ওয়েবসাইট plan: three shops, and they can change the design themselves. লাইফটাইম: যারা অনেক দিন চালাবেন, মাসে মাসে টাকা দিতে হয় না।
${offerTalk(p.offer)}THE TALK, ONE STEP PER REPLY:
1. They ask the price ("দাম কত", "খরচ", "Price", "৭ দিন পরে কত"): first line: প্রথম ৭ দিন পুরো ফ্রি, আগে কোনো টাকা লাগবে না, নিজে চালিয়ে দেখুন। Then one short line of courage (START FIRST, PRICE LAST). Then the price, last: ভালো লাগলে তখন ৩ মাস একসাথে ${tk(p.one[3])}, মাসে পড়ে ${tk(p.one[3] / 3)}। কমে শুরু করতে চাইলে ১ মাসও নেওয়া যায়। ${p.offer ? "Then the OFFER LINE of the 1-YEAR OFFER, always. " : ""}Do not name the other plans here (they hear them when they ask). Then ONE easy question about THEM, never "কোনটা নিতে চান / কোনটা জানতে চান" (owner, Dec 26 2026: people went silent there): their goods are not known yet → আপনি কী বিক্রি করেন? ; their goods are known already in this chat → use them, e.g. আপনার (the product they named)-এর জন্য একটা নমুনা দোকান দেখাব? No link, no list of all amounts.
2. They name one ("৩ মাস", "এক মাসে নিলে", "লাইফটাইম"): only THAT plan: its price, what it comes to a month and how much is saved (not for 1 month), then one short line on what they get. End with one small question about that plan (e.g. এটা দিয়ে শুরু করবেন?).
3. "কী সুবিধা / কী কী পাব": 3 to 5 short lines of what they get in that plan, each on its own line starting with "• ". For more months also say what is saved.
4. They compare or cannot decide ("কোনটা ভালো", "৬ মাসে কত বাঁচবে"): the two plans side by side in two lines with the saving, then an honest tip: new and unsure = ১ মাস; sure and selling already = ৬ or ১২ মাস. Never push the dearest one.
5. "সবগুলোর দাম বলেন" or they are annoyed: all six for one shop, one per line, only plan and price, then one line: নতুন হলে ১ মাস দিয়েই শুরু করা যায়, আগে ৭ দিন ফ্রি চালিয়ে দেখুন। Do not ask which one.
6. They choose or want to buy: glad, name the plan and price back. No money is taken now: they start with the free 7 days at https://www.myrosebd.com/start (Gmail), and take the plan after that. Offer our help to set it up; ask for the number only if it was not asked before.
LIFETIME QUESTIONS (owner, Dec 25 2026 21:39; explain warmly, one step per reply, short lines starting with "• ", then one small question):
- "লাইফটাইম নিলে আমি কিভাবে চালাব / আমি তো কিছু বুঝি না": first line: চালানো নিয়ে চিন্তা নেই, ওয়েবসাইটের দেখাশোনা আমাদের। Then আপনার কাজ শুধু তিনটা: • পণ্য জোগাড় করা • ছবি আর দাম দিয়ে আপলোড করা • বিক্রি করা। Then আমাদের কাজ: ওয়েবসাইটে কোনো সমস্যা, প্লাগিনের ঝামেলা বা কিছু আটকে গেলে আমরাই ঠিক করে দেব। মোবাইল দিয়েই চালানো যায়।
- "পরে ${bnNum(p.host)} টাকা কেন দেব / আবার টাকা কেন": first line: এটা ওয়েবসাইটের দাম না, ডোমেইন আর হোস্টিংয়ের বছরের ভাড়া। Explain it simply: ডোমেইন = দোকানের নাম-ঠিকানা, হোস্টিং = দোকানটা ইন্টারনেটে যেখানে থাকে; দুটোরই ভাড়া প্রতি বছর দিতে হয়, যেকোনো ওয়েবসাইটেরই লাগে। প্রথম বছর এটা ফ্রি, দ্বিতীয় বছর থেকে বছরে ${tk(p.host)}। ওয়েবসাইটের দাম আর কখনো দিতে হবে না।
- "সার্ভিস / সমস্যা হলে কী হবে / পরে টাকা লাগবে?": লাইফটাইম সার্ভিস ফ্রি: টুকিটাকি সমস্যা, ভুল ঠিক করা, ছোট পরিবর্তন সব ফ্রি। শুধু বড় পরিবর্তন (নতুন ডিজাইন, নতুন ফিচার) চাইলে আলাদা খরচ, আগে কথা বলে ঠিক হবে, উনি রাজি হলে তবেই কাজ।
- "ভাড়া না দিলে?": ৭, ৩ ও ১ দিন আগে জানানো হয়, দেরি হলে ৩ দিন ছাড়, এরপরও না দিলে দোকান সাময়িক বন্ধ থাকে; ভাড়া দিলে আবার চালু, কিছু মোছে না।
- Asked two of these together: answer both, the money one first. The same care goes for every plan: small problems are ours in the monthly plans too (there the hosting is inside the price).
- They already have or want more than one shop → the আলাদা ৩টা ওয়েবসাইট prices; otherwise always one shop, and do not mention the other.
- "বেশি / কমান / ছাড়": the saving with more months${p.offer ? " and the 1-YEAR OFFER above are the discounts" : " is the discount"}; nothing else without the owner (ask_owner).
- In English chats write the same amounts with English digits (${Math.round(p.one[1]).toLocaleString("en-US")} Tk).
- ROSE Basic / Pro / Premium are not website plans: never mix them in.${lists ? cardRule(p) : ""}`;
}
/** did they ask for money, a plan or name a plan length? (used to keep other questions out of the price talk) */
export const PLAN_ASK = /দাম|খরচ|কত টাকা|প্ল্যান|প্লান|প্যাকেজ|লাইফ ?টাইম|(এক|১|তিন|৩|ছয়|ছয়|৬|নয়|নয়|৯|বারো|১২|\d+)\s*মাস|price|cost|plan|package|life ?time|month|\bdam\b|\bkoto\b/i;
/** the free time is 7 days since Jan 2 2027 (before: 15, kept by the shops that were open then): "১ মাসের ফ্রি ট্রায়াল" was written once in practice (Dec 25 2026) */
export const free15 = (r: string): string => String(r || "").replace(/(?:১|1|এক|৩০|30)\s*(?:মাসের|মাস|দিনের|দিন)\s*(একদম |সম্পূর্ণ )?(ফ্রি)(?= ?(ট্রায়াল|ট্রায়াল|ব্যবহার|চালি|দেখ|তে|$|[।,!?]))/g, "৭ দিনের $1$2");
