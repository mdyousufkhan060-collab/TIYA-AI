// 🔒 Dec 30 2026 22:20 (owner: "ওদেরকে আরো ইন্টালিজেন্ট করো"). Own file, MY ROSE BD's own inbox only.
// Read in two days of real chats: when a person is warm, she sometimes ends without telling what comes next, and the talk stops there:
//  · "বুজিয়ে দিলে ভালো হবে" (the number was asked one line before) → only "জি, আমরা অবশ্যই সাহায্য করব।"
//  · a village shopkeeper told her whole story and wanted advice → three kind answers, no next step, her number was never asked again;
//  · "ফ্যাশনেবল আইটেম" → the right sample shop, no question, she wrote no more.
// The rule was in her orders and the small model skips it, so code adds ONE line, only when her reply asks nothing and leads nowhere.
type Past = Array<{ me: boolean; body: string }>;
const n = (s: string) => String(s || "").normalize("NFC");
const NUM = /(?:\+?88|৮৮)?[0০][1১][3-9৩-৯][0-9০-৯]{8}/;
const hasNum = (s: string) => NUM.test(n(s).replace(/[\s-]/g, ""));
const ASKED = /(নম্বর|নাম্বার)[^।?!\n]{0,60}(দিন|দেন|দেবেন|দিবেন|লিখ|জানান|পাঠান)/;
const HELP = new RegExp(n("দেখি?য়ে|দেখায়|বু[ঝজ]ি?য়ে|বোঝায়|শিখি?য়ে|সাহায্য|সহযোগিতা|পরামর্শ|হেল্প|help|সাজি?য়ে|করে (দেন|দিন|দিবেন|দেবেন)|পারতে?(ছি|সি|তাছি) না|পারি না|পারব না|প্রথম.{0,12}নতুন|গ্রাম"), "i");
const SHOWME = new RegExp(n("দেখি?য়ে\\s*(দেন|দিন|দাও|দেবেন|দিবেন)|দেখায়া\\s*(দেন|দিন)|বু[ঝজ]ি?য়ে\\s*(দেন|দিন|বলেন|দিলে)|শিখি?য়ে\\s*(দেন|দিন)|করে\\s*(দেন|দিন|দিবেন|দেবেন)|(আমি|আমরা)?\\s*(তো\\s*)?(পারি না|পারব না|পারবো না|পারছি না)|dekhiye?\\s*(den|din|dao)|(pari|parbo|parchi)\\s*na|help koren"), "i");
const REFUSED = /(নম্বর|নাম্বার)[^।\n]{0,20}(দিব|দিমু|দেব|দিতে)[^।\n]{0,12}না/;
const OVER = new RegExp(n("^(ধন্যবাদ|থ্যাংক|thanks?|thank you|ok|okay|ওকে|আচ্ছা|ঠিক আছে|পরে|bye|বাই|লাগবে না|লাগবো না|দরকার না)|পরে (জানাব|বলব|কথা)|নিতে পারছি না|আগ্রহ নেই|লাগবে না|দরকার নেই|দরকার নাই|ভালো থাক"), "i");
const LEADS = /\?|？|myrosebd\.com\/start|📌|youtu\.?be|wa\.me|\[\[/;

/** they ask to be shown, or say they cannot: our team needs a number to phone */
export function showMeNumber(reply: string, text: string, past: Past, bn: boolean): string {
  const r = n(reply).trim(), t = n(text).trim();
  // 🔒 Dec 31 2026 23:17: "আমাকে দেখিয়ে দিন" / "Ami to pari na" got only the video or kind words, the number was not asked again and she waited
  if (bn && r && !ASKED.test(r) && !/\?\s*$/.test(r) && !/📌/.test(r) && SHOWME.test(t) && !OVER.test(t)) {
    const me = past.filter((p) => p.me).map((p) => n(p.body)), she = past.filter((p) => !p.me).map((p) => n(p.body)).concat(t);
    if (!she.some(hasNum) && !she.some((x) => REFUSED.test(x)) && me.filter((x) => ASKED.test(x)).length < 3) return `${r}\n\nআপনার মোবাইল নম্বরটা এখানে লিখে দিন, আমাদের টিম ফোন করে সাথে থেকে ধাপে ধাপে দেখিয়ে দেবে।`;
  }
  return reply;
}

/** goods = she knows what they sell (a sample shop goes along, or one was shown before) */
export function nextStep(reply: string, text: string, past: Past, bn: boolean, goods: boolean): string {
  const r = n(reply).trim(), t = n(text).trim();
  const shown = showMeNumber(reply, text, past, bn);
  if (shown !== reply) return shown;
  if (!bn || !r || OVER.test(t) || OVER.test(r) || LEADS.test(r) || ASKED.test(r)) return reply;
  const mine = past.filter((p) => p.me).map((p) => n(p.body)), his = past.filter((p) => !p.me).map((p) => n(p.body)).concat(t);
  const add = (q: string) => `${r}\n\n${q}`;
  const last = mine[mine.length - 1] || "";
  if (his.some(hasNum)) return reply; // we can phone; nothing more to ask for
  const refused = his.some((x) => REFUSED.test(x));
  if (!refused && his.slice(-4).some((x) => HELP.test(x))) {
    if (ASKED.test(last)) return add("তাহলে আপনার মোবাইল নম্বরটা এখানে লিখে দিন, আমাদের টিম ফোন করে ধাপে ধাপে বুঝিয়ে দেবে।");
    const ago = [...mine].reverse().findIndex((x) => ASKED.test(x)); // -1 = never; asked 3 or more answers ago and still warm = once more
    if ((ago < 0 || ago >= 2) && mine.filter((x) => ASKED.test(x)).length < 2) return add("চাইলে আপনার মোবাইল নম্বরটা এখানে লিখে দিন, আমাদের টিম ফোন করে আপনার সাথে কথা বলে সব বুঝিয়ে দেবে।");
    return reply;
  }
  if (goods && !mine.some((x) => /নিজে(ই)?[^?\n]{0,60}নাকি/.test(x))) return add("আপনি কি নিজে শুরু করবেন, নাকি আমরা দেখিয়ে দেব?");
  if (!goods && !mine.some((x) => /(কী|কি|কোন)[^?\n]{0,30}(পণ্য|বিক্রি|জিনিস)/.test(x))) return add("আপনি কী ধরনের পণ্য নিয়ে ভাবছেন?");
  return reply;
}
