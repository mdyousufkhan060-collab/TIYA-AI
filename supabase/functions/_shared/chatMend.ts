// 🔒 Jan 1 2027 17:10 (lesson 4 of the team's teacher; real chats Dec 29 - Jan 1). Own file, our own inbox. Last small repairs, no AI.
//  · a sentence was taken out above and the reply began with "আর …"            → mendStart
//  · "ফ্রি শেষ হলে চার্জ কত?" got only the yearly offer, she left: "others are cheaper" → monthFirst (the month's price out of our own plans, never written here)
//  · number given + "এখন কাজ আছে, রাতে কথা বলব", or the goods already told → not "leave a voice: what do you sell", but: what time suits you → afterNumber
import { pickDesigns } from "./shopPicker.ts";
import { gaveNumber } from "./leaveVoice.ts";
type Past = Array<{ me: boolean; body: string }>;
const nf = (s: string) => String(s || "").normalize("NFC");
const rx = (s: string) => new RegExp(nf(s), "iu");

export const mendStart = (r: string): string => nf(r).replace(/^\s*(?:আর|তবে|এবং)\s+(?=\p{L})/u, "").trim();

const AFTER = rx("(ফ্রি|ফ্রী|১৫|15 ?(দিন|din)|[৭7] ?(দিন|din))[^।\\n]{0,60}(চার্জ|খরচ|কত|টাকা|দাম|বিল)|(চার্জ|খরচ|মাসে|মাসিক)[^।\\n]{0,30}(কত|কেমন|টাকা)");
export function monthFirst(r: string, text: string, plans: string, bn: boolean): string {
  if (!bn || !AFTER.test(nf(text))) return r;
  const m = nf(plans).match(rx("১ মাস(?:ের প্ল্যান)?\\s*[:=(]\\s*৳?\\s*([০-৯][০-৯,]{2,6})\\s*(?:টাকা)?"))?.[1];
  if (!m) return r;
  const n = nf(r); if (n.includes(nf("আগে দেখুন আপনি কী পাচ্ছেন"))) return r; // 🔒 Jan 2 2027: the first price answer has its own end
  const list = n.search(/🔹 [০-৯]+ মাস: /u);
  if (list >= 0) return `৭ দিন ফ্রি শেষ হলে মাসে ${m} টাকা। বেশি মাস একসাথে নিলে কম পড়ে:\n\n${n.slice(list)}`; // the whole list came: the asked number stands above it
  if (n.includes(m)) return r;
  return `৭ দিন ফ্রি শেষ হলে মাসে ${m} টাকা। ভালো না লাগলে নেবেন না, কিছু দিতে হবে না।\n\n${r}`;
}

const LATER = rx("রাতে|সন্ধ্যা|বিকাল|বিকেল|দুপুরে|সকালে|কাল(কে)?(?![\\p{L}\\p{M}])|পরে কথা|এখন (কাজ|ব্যস্ত|সময় নাই|সময় নেই|পারব না)|কাজ আছে|ব্যস্ত|busy|kalke|rate kotha");
const TIME = rx("[০-৯0-9]{1,2}\\s*(টা|টায়|টার)(?![\\p{L}\\p{M}])");
export function afterNumber(r: string, text: string, past: Past, bn: boolean): string {
  const at = r.indexOf("📌 এখন একটা ছোট কাজ করে রাখুন");
  if (!bn || at < 0 || !gaveNumber(text)) return r;
  const theirs = [...past.filter((p) => !p.me).slice(-5).map((p) => p.body), text], all = nf(theirs.join("\n")), later = LATER.test(all);
  const told = pickDesigns(past.filter((p) => !p.me).map((p) => p.body).join("\n")).length > 0 || past.some((p) => !p.me && /^🎤/.test(p.body));
  if (!later && !told) return r; // we know nothing yet: the voice request stays as he ordered it
  const ask = TIME.test(all) ? "ওই সময়েই আমাদের টিম আপনাকে ফোন দেবে।" : later ? "আপনার সুবিধামতো সময়েই ফোন দেব। কয়টায় দিলে ভালো হয়, শুধু সময়টা লিখে দিন।" : "আমাদের টিম আপনাকে ফোন করবে। কয়টায় দিলে আপনার সুবিধা হয়, শুধু সময়টা লিখে দিন।";
  const head = r.slice(0, at).split("\n").map((l) => l.split(/(?<=[।!?])\s+/).filter((s) => !/\?\s*$/.test(s)).join(" ")).join("\n").trim();
  return `${head || "নম্বরটা পেয়েছি, অনেক ধন্যবাদ।"}\n\n${ask}\n\n(চাইলে নিচের মাইক 🎤 চেপে এখানেই ভয়েসেও বলে রাখতে পারেন।)`;
}

/** oneHelp.ts can leave only the request for the number: a cold answer to "আমি পারি না" */
export const kindFirst = (r: string): string => /^\s*আপনার মোবাইল নম্বরটা/u.test(nf(r)) ? `জি, অবশ্যই দেখিয়ে দেব। নিজে না পারলেও চিন্তার কিছু নেই।\n\n${r.trim()}` : r;
