// 🔒 Jan 2 2027 10:09 (owner MD YOUSUF KHAN: "দেখায় দেওয়ার কথা বলছে … এক নাম্বার ভিডিও লিংকটা দিতে, এটাই তো ওরা জানেনা. ওদেরকে একজন শিক্ষকের মত গাইড দাও"). Own file, our own inbox only.
// "আমাকে দেখিয়ে দিন" got only "give me your number" (oneHelp.ts, Jan 1, took the video out). A teacher shows first: our video no. 1, the three things to do in order, what to do when
// stuck; the number is the last way out, for who cannot do it alone. Once in a chat: afterwards "I cannot" goes to fewWords.ts (where are you stuck?) and the number.
import { SHORT_GUIDES, shortGuideUrl } from "./guideVideo.ts";
const nf = (s: string) => String(s || "").normalize("NFC");
const SHOW = new RegExp(nf("(দেখি?য়ে|দেখায়া?|দেখাইয়া|শিখি?য়ে|বু[ঝজ]ি?য়ে)\\s*(দেন|দিন|দাও|দেবেন|দিবেন|দেও|দিলে|বলেন|বলুন)|^\\s*(দেখান|শিখান|দেখাও)\\s*[।!]?\\s*$|(কিভাবে|কীভাবে|কি ভাবে|কেমনে)[^।?\\n]{0,24}(খুল|বানা|শুরু|তৈরি|চালু)|(dekhiye?|shikhiye?|bujhiye?)\\s*(den|din|dao)|(kivabe|kibabe|kibhabe|kemne)[^.?\\n]{0,24}(khul|bana|suru|shuru|start|create)"), "i");
// another subject than opening the shop: its own answer and its own video stay
const OTHER = new RegExp(nf("দাম|খরচ|টাকা|পেমেন্ট|কুরিয়ার|অর্ডার|ডেলিভারি|পিক্সেল|অ্যাড|এড\\s|বুস্ট|ডোমেইন|কুপন|পণ্য (দেব|দিব|তুল|যোগ|আপলোড)|নমুনা|ডেমো|ডিজাইন|price|courier|order|domain|pixel|product"), "i");
const NUM = /(?:\+?88|৮৮)?[0০][1১][3-9৩-৯][0-9০-৯]{8}/;
export const wantsShown = (t: string): boolean => { const x = nf(t).trim(); return x.length < 120 && SHOW.test(x) && !OTHER.test(x); };
export function lesson(url: string, hasNumber: boolean): string {
  return `জি, দেখিয়ে দিচ্ছি। একদম সহজ।

আগে এই ছোট ভিডিওটা দেখুন, কোথায় কী চাপতে হবে সব দেখানো আছে:
${url}

তারপর এই ৩টা কাজ করুন:
১. এখানে চাপুন: https://www.myrosebd.com/start
২. নিজের Gmail দিয়ে ঢুকুন
৩. দোকানের নাম আর WhatsApp নম্বর লিখুন, দোকান খুলে যাবে

প্রথম ১৫ দিন ফ্রি, কোনো টাকা লাগবে না।

কোথাও আটকে গেলে এখানেই লিখুন, আমি বলে দেব। ${hasNumber ? "দরকার হলে আমাদের টিম আপনার দেওয়া নম্বরে ফোন করবে।" : "নিজে না পারলে আপনার মোবাইল নম্বরটা দিন, আমরা ফোন করে সাথে থেকে করে দেব।"}`;
}
export function teachStart(reply: string, text: string, whole: Array<{ me: boolean; body: string }>, bn: boolean, now = Date.now()): string {
  if (!bn || !wantsShown(text)) return reply;
  const g = SHORT_GUIDES.find((x) => x.n === 1 && now >= Date.parse(x.from)); if (!g) return reply;
  if (whole.some((p) => p.me && nf(p.body).includes(nf("তারপর এই ৩টা কাজ করুন")))) return reply; // taught already. 13:15: only the steps count: the video alone stood in the first greeting, and who then asked to be shown got just "give me your number"
  const others = (reply.match(/youtu[^\s]+/g) || []).filter((u) => !u.includes(g.id)); if (others.length) return reply; // she chose the video of another job
  return lesson(shortGuideUrl(g.id), [...whole.filter((p) => !p.me).map((p) => p.body), text].some((x) => NUM.test(nf(x).replace(/[\s-]/g, ""))));
}
