// 🔒 Jan 1 2027 19:21 (owner: "মেসেঞ্জারে একজনের সংক্ষেপে লেখছে … এটার উত্তর কিভাবে দিতে হবে শিখাও"). Own file.
// Seen: "Parci na" · "Na to" · "Vediio dekheci" (she had the video and still cannot). MIRA understood, but answered in three paragraphs and asked for a voice message.
// A person who writes two words does not want to write or talk more: she gets a question that one number answers, then only the step she needs.
import { SHORT_GUIDES, shortGuideUrl } from "./guideVideo.ts";
import { gaveNumber } from "./leaveVoice.ts";
type Past = Array<{ me: boolean; body: string }>;
const nf = (s: string) => String(s || "").normalize("NFC").trim();
const words = (s: string) => nf(s).split(/\s+/).filter(Boolean).length;

/** the lines they wrote since our last answer, the one being answered included */
export const theirs = (text: string, past: Past): string[] => { const l: string[] = []; for (let i = past.length - 1; i >= 0 && !past[i].me; i--) l.unshift(past[i].body); return [...l, text].flatMap((x) => nf(x).split("\n")).map(nf).filter(Boolean); };
export const writesShort = (text: string, past: Past): boolean => { const l = theirs(text, past); return l.every((x) => words(x) <= 4 && x.length <= 30 && !/^\[|https?:|^🎤/.test(x)); };

/** every shop's MIRA: how short chat words are read */
export const SHORT_WORDS = `SHORT CHAT WORDS (read them by sound): "parci na / parsi na / prcna" = পারছি না; "bujhi na / bujtechi na" = বুঝি না; "na to / nato" = না তো; "vediio / vdo dekheci" = ভিডিও দেখেছি; "ki vabe / kmne / kemne" = কীভাবে; "koto / ktk / price?" = দাম কত; "hbe? / hoibo?" = হবে কি; "dn / den" = দেন; "lgbe / lagbo" = লাগবে; "j / g / ji / hm / hmm / k / ok" = হ্যাঁ বা পড়েছি; "nai" = নেই; "?" or "..." or "hlw" alone = they still wait for our answer: answer what was open. Several two-word lines in a row are ONE sentence ("Parci na" + "Na to" + "Vediio dekheci" = ভিডিও দেখেছি, তবু পারছি না).`;
/** added only when this person writes short */
export const SHORT_RULE = `THIS PERSON WRITES VERY SHORT. Answer the same way: at most two short lines, then one question that a single word or number answers. No praise, no repeating of what they sell, no list of what we can do, no request for a voice message or a long description. Never the same video again.`;

const CANT = /(^|[^\p{L}])(par(c|ch|s|sh|t|tes|tec|tech|tas)?h?i+|prc|pr(ch)?i|buj(h|i|hi|te|tec|tech|tes)*i?|hoc+he|hoy|hoitase|hocce)\s*na(?![\p{L}])|(পার(ি|ছি|তেছি|তাছি|লাম)|বুঝ(ি|ছি|তেছি|তে ?পারছি|লাম)|হচ্ছে|হইতেছে)\s*না/iu;
const MENU = "শুধু নম্বরটা লিখুন:";
export const ASK_WHERE = `বুঝেছি, ভিডিও দেখেও হচ্ছে না। সমস্যা নেই, আমরা সাথে আছি।

কোথায় আটকে গেছেন? ${MENU}
১. Gmail দিয়ে ঢুকতে
২. দোকানের নাম দিতে
৩. পণ্যের ছবি আর দাম দিতে
৪. কিছুই পারছি না, দেখিয়ে দিন`;
const START = "https://www.myrosebd.com/start";

/** null = nothing for this file */
export function shortStep(text: string, past: Past, bn: boolean, now = Date.now()): { reply: string; person: boolean; note: string } | null {
  if (!bn) return null;
  const mine = past.filter((p) => p.me), last = nf(mine[mine.length - 1]?.body || ""), l = theirs(text, past);
  if (last.includes(MENU)) { // she picks
    const n = "0১২৩৪".indexOf(nf(text).replace(/[.।)\s]+$/, "").replace(/[1-4]/, (d) => "০১২৩৪"[Number(d)]));
    const video = (k: number) => { const g = SHORT_GUIDES.find((x) => x.n === k && now >= Date.parse(x.from)); return g && !mine.some((p) => p.body.includes(g.id)) ? `\n\nদেখে নিতে পারেন:\n${shortGuideUrl(g.id)}` : ""; };
    if (n === 1) return { reply: `এখানে চাপুন:\n${START}\n\nতারপর "Continue with Google" চাপুন, নিজের Gmail-টা বেছে নিন। এতেই দোকান খুলে যাবে।\n\nহয়েছে? "হ্যাঁ" বা "না" লিখুন।`, person: false, note: "" };
    if (n === 2) return { reply: `দোকানে ঢুকলে উপরেই নামের ঘর আছে। দোকানের নাম আর WhatsApp নম্বর লিখে SAVE চাপুন।\n\nহয়েছে? "হ্যাঁ" বা "না" লিখুন।`, person: false, note: "" };
    if (n === 3) return { reply: `Products-এ গিয়ে Add Product চাপুন। একটা ছবি, নাম আর দাম দিয়ে সেভ করুন। প্রথমে একটাই দিন।${video(2)}\n\nহয়েছে? "হ্যাঁ" বা "না" লিখুন।`, person: false, note: "" };
    if (n === 4) return { reply: gaveNumber(past.filter((p) => !p.me).map((p) => p.body).join("\n")) ? "ঠিক আছে, আমরা দেখিয়ে দেব। আপনার দেওয়া নম্বরে আমাদের টিম ফোন করবে।" : "ঠিক আছে, আমরা দেখিয়ে দেব। আপনার মোবাইল নম্বরটা লিখে দিন, আমাদের টিম ফোন করবে।", person: true, note: "নিজে পারছেন না, দেখিয়ে দিতে বলেছেন (৪ বেছেছেন)।" };
    return null;
  }
  const sawVideo = mine.some((p) => /youtu\.?be/.test(p.body)), asked = mine.some((p) => nf(p.body).includes(MENU));
  if (asked || !sawVideo || !writesShort(text, past) || gaveNumber(l.join("\n")) || !l.some((x) => CANT.test(x))) return null;
  return { reply: ASK_WHERE, person: false, note: "" };
}
