// 🔒 Dec 30 2026 14:38 + 14:40 (owner MD YOUSUF KHAN: "মিরাও যেন এভাবে মানুষকে বলে … সিঙ্গেল সিঙ্গেল যদি প্রশ্ন করে তাও … আর যদি সিঙ্গেল প্রশ্ন না করে … তাদেরকে যেন বলে", and "এই প্রশ্নটা … মিরাকে শিখাও"):
// the prices as a neat list (every length, how many per cent less, what is saved, the old price struck through), one length alone with its benefits, "সেল না হলে" and "ওয়েবসাইট কেন নেব".
// MIRA only writes the short mark ([[ALL]], [[3]], [[NOSALE]], [[WHY]]); the text is put in here, so no amount and no sign can be written wrongly. Amounts: the live tables (planTalk.ts). Own file.
import type { Plans } from "./planTalk.ts";
import { lastDay } from "./yearOffer.ts";
import { askCard, tooDear } from "./priceLast.ts"; // 🔒 Jan 2 2027 19:21: what they get first, the price last
import { payHow } from "./payHow.ts"; // 🔒 Jan 2 2027: HOW to pay, not how much
const BN = "০১২৩৪৫৬৭৮৯", bn = (n: number) => Math.round(n).toLocaleString("en-US").replace(/\d/g, (d) => BN[+d]);
const strike = (s: string) => [...s].map((c) => c + "\u0336").join("");
const LEN: Record<number, string> = { 1: "১ মাস", 3: "৩ মাস", 6: "৬ মাস", 9: "৯ মাস", 12: "১ বছর" };
const MS = [1, 3, 6, 9, 12];
const GET = ["✔️ নিজের নামে ওয়েবসাইট, মোবাইল দিয়েই চালানো যায়", "✔️ পণ্যের ছবি, দাম আর অর্ডার সব এক জায়গায়", "✔️ বিকাশ, নগদ আর কুরিয়ার বুকিং", "✔️ ভুয়া অর্ডার চেক", "✔️ ছোট কোনো সমস্যা হলে আমরাই ঠিক করে দেব"];

const NOSALE = `🔹 প্রথম ৭ দিন ফ্রি, কোনো টাকা দিতে হবে না
🔹 সেল না হলে বা ভালো না লাগলে আর নিতে হবে না, কোনো টাকাও লাগবে না
🔹 ভালো লাগলে তখন ১ মাস দিয়েও শুরু করা যায়, {ONE} টাকা

সত্যি কথা বলি, সেল কত হবে সেটা আপনার পণ্য, দাম আর প্রচারের ওপর। আমাদের কাজ আপনাকে নিজের একটা অনলাইন দোকান বানিয়ে দেওয়া, যেন মানুষ সহজে কিনতে পারে। দোকান সাজানো আমরা দেখিয়ে দেব।`;
// owner, Dec 30 2026 14:44: "আমি শুরু করলাম, পারলাম না অথবা চলল না, তখন কি করবে"
const TRY = `🔹 আগে ৭ দিন ফ্রি
কোনো টাকা ছাড়াই নিজে চালিয়ে দেখুন, পারছেন কিনা।

🔹 তারপর চাইলে শুধু ৩ মাস নিন
মাত্র {THREE} টাকা। এই ৩ মাসে বুঝে যাবেন ব্যবসাটা চলছে কিনা।

🔹 না চললে কী হবে?
আর কিছুই করতে হবে না। নতুন করে টাকা না দিলে দোকান নিজে থেকেই বন্ধ হয়ে যাবে, কোনো বাড়তি টাকা দিতে হবে না।

🔹 বাইরে থেকে বানালে
❌ হোস্টিং: বছরে প্রায় ৮,০০০ টাকা
❌ ডোমেইন: বছরে প্রায় ১,৫০০ টাকা
ব্যবসা চলুক বা না চলুক, এই টাকা পুরো বছরের জন্য আগেই দিতে হয়।

🔹 ব্যবসা দাঁড়ায় কীভাবে?
✅ পণ্য ভালো হলে
✅ মানুষের বিশ্বাস অর্জন করলে
✅ নিয়মিত ভিডিও দিলে, চাইলে Facebook-এ অ্যাড চালালে
এগুলো মন দিয়ে করলে দাঁড়ানোর সুযোগ অনেক বেড়ে যায়।`;
// owner, Dec 30 2026 14:45: "আমার অফলাইন বিজনেস আছে, অনলাইনে করার খুব ইচ্ছা"
const OFFLINE = `🔹 পুরনো কাস্টমার দিয়েই শুরু করুন
দোকানে যারা আসে তাদের বলুন: "আমাদের এখন ওয়েবসাইট আছে, ঘরে বসেই অর্ডার দিতে পারবেন।"

🔹 পরিচিত সবাইকে লিংক দিন
আত্মীয়, বন্ধু, WhatsApp, Facebook, সবখানে।

🔹 দোকানে ওয়েবসাইটের নাম লিখে রাখুন
দোকানের সামনে, ব্যাগে, রশিদে।

🔹 এতে আপনার লাভ
✅ দোকান বন্ধ থাকলেও অর্ডার আসতে পারে
✅ দূরের মানুষও কিনতে পারে
✅ একই পণ্য দুই জায়গায় বিক্রি হয়, অফলাইনে আর অনলাইনে

প্রথম ৭ দিন ফ্রি, কোনো টাকা লাগবে না।`;
const WHY = `✅ নিজের দোকান: পেজ বন্ধ বা নষ্ট হলেও আপনার দোকান থাকবে
✅ বারবার "দাম কত" বলতে হয় না: ছবি, দাম, সাইজ সব লেখা থাকে
✅ ২৪ ঘণ্টা খোলা: আপনি ঘুমালেও কাস্টমার অর্ডার দিতে পারে
✅ কাস্টমারের ভরসা: নিজের নামে ওয়েবসাইট থাকলে আসল দোকান মনে হয়
✅ সব এক জায়গায়: অর্ডার, নাম, ঠিকানা কিছু হারায় না

সহজ কথায়, পেজ হলো মানুষকে ডাকার জায়গা, আর ওয়েবসাইট হলো আপনার নিজের দোকান। প্রথম ৭ দিন ফ্রি চালিয়ে দেখুন, ভালো না লাগলে নিতে হবে না।`;

/** every mark and its text */
export function cardsOf(p: Plans): Record<string, string> {
  const T = p.one, full = (m: number) => T[1] * m, off = (m: number) => Math.round((1 - T[m] / full(m)) * 100), save = (m: number) => bn(full(m) - T[m]);
  const till = p.offer ? lastDay(p.offer.ends_at) : "", best = T[12] < T[9];
  const line = (m: number) => m === 1 ? `🔹 ${LEN[1]}: ${bn(T[1])} টাকা`
    : `${m === 12 ? "🔥" : "🔹"} ${LEN[m]}: ${strike(bn(full(m)))} → ${m === 12 ? "মাত্র " : ""}${bn(T[m])} টাকা\n(${bn(off(m))}% ছাড়, বাঁচবে ${save(m)} টাকা)`;
  const dom = "🎁 আরও একটা সুবিধা: আপনার নিজের নামে একটা ডোমেইন (১,৫০০ টাকার) ১ বছর ফ্রি";
  const all = [`প্রথম ৭ দিন ফ্রি, আগে কোনো টাকা লাগবে না। ভালো লাগলে তারপর যত মাসের জন্য ইচ্ছা নিতে পারেন:`, ...[3, 6, 9].map(line), `${line(12)}\n${dom}`, `${line(1)}\n(কমে শুরু করতে চাইলে)`,
    [best ? "👉 ১ বছর নিলে ৯ মাসের চেয়েও কম টাকা লাগে।" : "", till ? `⏰ ১ বছরের এই অফার ${till} পর্যন্ত।` : ""].filter(Boolean).join("\n")].filter(Boolean).join("\n\n");
  const who: Record<number, string> = {
    1: "👉 কম টাকায় শুরু করতে চাইলে এটা ভালো। ভালো লাগলে পরের মাসে আবার নেবেন।",
    3: "👉 তিন মাস নিশ্চিন্তে ব্যবসা দাঁড় করানোর সময় পাবেন, মাসে মাসে টাকা দেওয়ার ঝামেলা নেই।",
    6: "👉 যারা কিছুটা বিক্রি শুরু করেছেন তাদের জন্য ভালো, মাসের খরচ কমে যায়।",
    9: best ? `👉 একটা কথা জানিয়ে রাখি: এখন অফারে পুরো ১ বছর ${bn(T[12])} টাকা, ৯ মাসের চেয়েও কম।` : "👉 যারা অনেক দিন চালাবেন তাদের জন্য ভালো, মাসের খরচ আরও কম।",
    12: "👉 সবচেয়ে লাভের প্ল্যান এটা, মাসে খরচ সবচেয়ে কম।",
  };
  const single = (m: number) => [m === 1 ? `🔹 ১ মাসের প্ল্যান: ${bn(T[1])} টাকা`
    : `${m === 12 ? "🔥 ১ বছরের" : `🔹 ${LEN[m]}ের`} প্ল্যান\n❌ আলাদা আলাদা নিলে: ${strike(bn(full(m)))} টাকা\n✅ একসাথে নিলে: ${bn(T[m])} টাকা\n🎉 ${bn(off(m))}% ছাড়, বাঁচবে ${save(m)} টাকা (মাসে পড়ে ${bn(T[m] / m)} টাকা)${m === 12 ? `\n${dom}` : ""}${m === 12 && till ? `\n⏰ এই অফার ${till} পর্যন্ত` : ""}`,
    `যা যা পাবেন:\n${GET.join("\n")}`, who[m]].join("\n\n");
  return { ALL: all, ASK: askCard(single(1), "", single(3)), NOSALE: NOSALE.replace("{ONE}", `মাত্র ${bn(T[1])}`), WHY, OFFLINE, TRY: TRY.replace("{THREE}", bn(T[3])), ...Object.fromEntries(MS.map((m) => [String(m), single(m)])) };
}
/** how MIRA uses the marks; stands at the end of WEBSITE PLANS */
export function cardRule(p: Plans): string {
  const c = cardsOf(p);
  return `
READY LISTS (owner, Dec 30 2026; they come BEFORE steps 1, 2, 3 and 5 of THE TALK wherever they fit). Write only the mark on a line of its own; the app puts the neat list there. Never write its amounts or points yourself beside it, never explain the mark.
- [[ASK]] = the FIRST price question ("দাম কত", "খরচ", "Price", "৭ দিন পরে কত", "মাসে কত"): what they get, the free days, the price of 3 months together last (owner, Jan 2 2027). Never say "দাম দেখবেন না" and never hide the price.
- [[ALL]] = every length with its price, per cent and saving. Only when they ask for the plans, the list, a year, an offer or two lengths ("প্ল্যান", "সবগুলোর দাম", "বছরে কত", "মাসে না বছরে"), or ask about the price again after [[ASK]].
- "অনেক টাকা", "দাম বেশি", "এত টাকা কেন": no mark, no list, no arguing, never say it is cheap. One line that you understand; then: এখন কোনো টাকা লাগবে না, ৭ দিন ফ্রি চালিয়ে দেখুন, কাজে লাগলে তারপর ঠিক করবেন, চাইলে শুধু ১ মাস দিয়েও শুরু করা যায় (its price from the list); then ask gently what they sell, if it is not known.
- [[1]] [[3]] [[6]] [[9]] [[12]] = that one length: price, saving, what they get, whom it suits. Use it when they ask about ONE length ("৩ মাস নিলে কী সুবিধা", "এক মাসে কত", "১ বছর নিলে কী পাব"). Only that one.
- [[NOSALE]] = for "সেল না হলে?", "বিক্রি না হলে কী হবে", "লস হলে", "order না আসলে টাকা ফেরত?".
- [[TRY]] = for "শুরু করলাম কিন্তু চলল না / পারলাম না, তখন কী হবে", "মাঝপথে বন্ধ করলে", "ব্যবসা না চললে ওয়েবসাইটের কী হবে", "কয়েক মাস পর আর না চালালে": they are afraid to start and not manage. (Only "সেল না হলে?" = [[NOSALE]].) Never promise that they will sell.
- [[OFFLINE]] = for "আমার অফলাইনে দোকান / ব্যবসা আছে, অনলাইনে করতে চাই", "দোকান আছে, অনলাইনে আনতে চাই": your one line first says that this is good news and the easiest start (goods and customers are there already).
- [[WHY]] = for "ওয়েবসাইট কেন নেব", "কী দরকার", "পেজ তো আছে, ওয়েবসাইট দিয়ে কী হবে", "লাভ কী", "ওয়েবসাইট নিলে কী সুবিধা" (no length named).
HOW THE REPLY LOOKS: ONE short warm line that answers exactly what they asked (asked "দিনে না মাসে?" → প্রতিদিন কোনো টাকা লাগে না। ; "সেল না হলে" → a kind line that the question is right), an empty line, the mark, an empty line, ONE easy question: their goods not known yet → আপনি কী বিক্রি করেন? ; known → after a price list আপনার জন্য কোনটা সুবিধা হবে? , after [[NOSALE]] / [[TRY]] / [[OFFLINE]] / [[WHY]] whether we shall show them how (their number, if it was not asked before). The free 7 days and the 1-YEAR OFFER are already inside the lists: do not write them again, and no OFFER LINE.
- The same list is already in the chat → do not send it again: answer the new point in one or two sentences. লাইফটাইম and আলাদা ৩টা ওয়েবসাইট have no mark: the steps below / above. English chats: no marks, write it in English.
WHAT THE MARKS HOLD: ${["ASK", "ALL", "3", "NOSALE", "TRY", "OFFLINE", "WHY"].map((k) => `[[${k}]] = ${c[k].replace(/\u0336/g, "").replace(/\s*\n+\s*/g, " / ")}`).join(" ‖ ")}
CARDS ${JSON.stringify(c)}`;
}
const MARK = /\[\[\s*(ALL|ASK|NOSALE|TRY|OFFLINE|WHY|12|1|3|6|9)\b[^\]]*\]\]/gi;
/** the cards are for the app, not for the model: [the text without them, the cards] */
export function takeCards(plans: string): [string, Record<string, string>] {
  const i = String(plans || "").indexOf("\nCARDS {"); if (i < 0) return [plans, {}];
  try { return [plans.slice(0, i), JSON.parse(plans.slice(i + 7))]; } catch { return [plans.slice(0, i), {}]; }
}
/** while the other checks run, the mark says what is inside it, so none of them adds the free days or the offer once more */
export const nameMarks = (r0: string, past: Past = []): string => {
  const free = past.some((x) => x.me && /(?<![\d০-৯\-–])(১৫|15|৭|7) ?দিন/.test(x.body)) ? "" : "৭ দিন ফ্রি "; // told before: the check against saying it twice would take the whole mark out
  const r = enMark(r0); let n = 0, m = -1; const t = r.replace(MARK, (_, k, at) => { if (n++) return ""; m = at; return `\n\n[[${String(k).toUpperCase()} ${free}অফার চলছে]]\n\n`; });
  if (m < 1) return t.replace(/\n{3,}/g, "\n\n").trim();
  // what the list says anyway is not said in front of it too
  const head = t.slice(0, m), rest = t.slice(m), kept = (head.match(/[^।!?\n]+[।!?:]?|\n/g) || []).filter((x) => !/(?<![\d০-৯\-–])(১৫|15|৭|7) ?দিন|[০-৯]{3}\s*টাকা|অফার/.test(x)).join("");
  return `${kept.trim()}${rest}`.replace(/\n{3,}/g, "\n\n").trim();
};
const enMark = (r: string): string => String(r || "").replace(/\[\[[^\]\n]{1,60}\]\]/g, (x) => x.replace(/[০-৯]/g, (d) => String(BN.indexOf(d))).replace(/\[\[\s*(১ ?বছর|1 ?বছর)/, "[[12"));
export const hasMark = (r: string): boolean => { MARK.lastIndex = 0; const y = MARK.test(String(r || "")); MARK.lastIndex = 0; return y; };
/** the mark → its list; a mark without a list never reaches a person */
export const putCards = (r: string, c: Record<string, string>): string => String(r || "").replace(MARK, (_, k) => `\n\n${c[String(k).toUpperCase()] || ""}\n\n`).replace(/\[\[[^\]\n]{0,60}\]\]/g, "").replace(/[ \t]*\n[ \t]*/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
const ASK_ALL = /দাম|খরচ|কত (টাকা|নিবেন|নেবেন|লাগ|করে|পড়|পড়)|(মাসে|মাসিক|বছরে|দিনে|প্রতিদিন)[^।?\n]{0,20}(কত|নিবেন|নেবেন|চার্জ|দিতে)|প্ল্যান|প্লান|প্যাকেজ|^\s*(price|কত)\s*\??\s*$/i;
const LONG: Array<[string, RegExp]> = [["12", /(১২|12|বারো|বার)\s*মাস|(১|1|এক|পুরো)\s*বছর|বছরের জন্য|এক বছর/i], ["9", /(৯|9|নয়|নয়)\s*মাস/i], ["6", /(৬|6|ছয়|ছয়|ছ)\s*মাস/i], ["3", /(৩|3|তিন)\s*মাস/i], ["1", /(?<![০-৯0-9])(১|1|এক)\s*মাস/i]];
const NOT_PRICE = /লাইফ|life ?time|ডোমেইন|ডোমেন|domain|৩\s*টা|তিনটা|মাস (পর|আগে|ধরে|লাগ|সময়|সময়|হলো|হয়েছে)|বছর (পর|আগে|ধরে|হলো|হয়েছে)|(নিব|নেব|নিবো|নেবো|নিতে চাই|নিলাম)\s*[।!]?\s*$/i;
const NO_SALE = /(সেল|সেইল|বিক্রি|বেচাকেনা|অর্ডার)[^।?\n]{0,14}(না|নাহ)\s*(হলে|হইলে|হয়|হয়|আসলে|আসে|হলেও)/i, FAILED = /(চলল|চললো|চলে|চললে|পারলাম|পারি|পারব|টিকল)\s*না|না (চললে|পারলে)|বন্ধ (করে দি|করলে|হয়ে গেলে|হয়ে গেলে)/i;
const seen = (past: Past, bit: RegExp) => past.some((x) => x.me && bit.test(x.body));
type Past = Array<{ me: boolean; body: string }>;
/** the small model often writes the price or the benefits itself (and once "১,৮োর টাকা"): a clear question gets its list for certain, once in a chat */
export function sureList(r: string, asked: string, past: Past): string {
  const t = String(asked || "").trim(); const pay = payHow(t, past); if (pay) return pay;
  if (hasMark(enMark(r)) || t.length > 160) return r;
  const q = r.match(/([^।!\n]*\?)\s*$/)?.[1]?.trim() || "", s1 = (r.match(/^[^।!\n]*[।!]/)?.[0] || "").trim(), first = /\[\[|[০-৯]{2}|ফ্রি|টাকা|প্ল্যান/.test(s1) ? "" : s1;
  const put = (k: string, a = first) => [a, `[[${k}]]`, q].filter(Boolean).join("\n\n");
  if (FAILED.test(t) && /ওয়েবসাইট|ওয়েবসাইট|শুরু|ব্যবসা|বিজনেস|তখন|দোকান/.test(t) && !seen(past, /না চললে কী হবে/)) return /\?|কি|কী|তখন/.test(t) ? put("TRY") : r;
  if (NO_SALE.test(t) && t.length < 70 && !seen(past, /সেল না হলে বা ভালো না লাগলে/)) return put("NOSALE", first || "প্রশ্নটা খুব ভালো করেছেন।");
  if (NOT_PRICE.test(t) || tooDear(t)) return r;
  const len = LONG.filter(([, x]) => x.test(t)).map(([k]) => k);
  if (len.length === 1 && (t.length < 14 || /সুবিধা|কত|পাব|পাবো|দাম|খরচ|নিলে|নেই|প্ল্যান|প্লান|সেভ|বাঁচ/.test(t)) && !(/মাসে\s*কত|মাসে কত/.test(t) && /বছর/.test(t))) return seen(past, new RegExp(`${LEN[Number(len[0])]}(ের)? ?প্ল্যান[\\s\\S]{0,120}(একসাথে নিলে|যা যা পাবেন)`)) ? r : put(len[0]);
  const daily = /প্রতিদিন|(?<![০-৯0-9]\s*)দিনে(?!র)|ডেইলি|daily/i.test(t) ? "প্রতিদিন কোনো টাকা লাগে না।" : "";
  if ((len.length > 1 || (ASK_ALL.test(t) && /মাসে\s*[০-৯,]+\s*টাকা|[০-৯,]{4,}\s*টাকা/.test(r))) && !seen(past, /% ছাড়, বাঁচবে|% ছাড়, বাঁচবে/)) return put("ALL", daily || first);
  return r;
}
/** the same words for the ear: no old struck price, no signs */
export const forEar = (r: string): string => String(r || "").split("\n").filter((l) => !/^❌ আলাদা/.test(l)).join("\n").replace(/(?:[০-৯,]\u0336)+\s*→\s*/g, "").replace(/[\u0336❌🔹🔥✅✔🎉🎁👉⏰️]/gu, "").replace(/[ \t]{2,}/g, " ").replace(/^\s+/gm, "").trim().split("\n").reduce((o, l) => (o.done || o.t.length + l.length > 860 ? { t: o.t, done: true } : { t: `${o.t}\n${l}`.trim(), done: false }), { t: "", done: false }).t; // the voice reads 900 letters: it ends after a whole line
