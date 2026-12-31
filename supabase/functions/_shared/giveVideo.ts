// 🔒 Dec 27 2026 16:36 (owner: "একজনে মেসেজ দিছে দেখিয়ে দেওয়ার জন্য, ওই ভিডিওটা ওরা দিচ্ছে না"). MIRA knew the rule and still left the video out
// (she asked "নাকি আমরা দেখিয়ে দেব?", they wrote "দেখিয়ে দেন", she sent only the WhatsApp number). So the code looks after her: they asked how it is
// done or to be shown, no video is in the answer and this one was not given before → our video goes in, before the closing question. Own file.
import { SHORT_GUIDES, shortGuideUrl } from "./guideVideo.ts";
const LONG = "https://youtu.be/HijXMSiW4EA";
const SHOW = /দেখিয়ে\s*(দেন|দিন|দাও|দেবেন|দিবেন|দেওয়া)|দেখায়া\s*(দেন|দিন)|দেখাইয়া\s*(দেন|দিন)|শিখিয়ে\s*(দেন|দিন|দাও|দেবেন|দিবেন)|শিখতে চাই|dekhiye?\s*(den|din|dao)|shikhiye?\s*(den|din|dao)|show me how|teach me/i;
const HOW = /(কিভাবে|কীভাবে|কি ভাবে|কী ভাবে|কেমনে|কেমন করে|ki\s?vabe|ki\s?bhabe|kemne|how (do|to|can|does))/i;
const START = /বানা|তৈরি|খুল|শুরু|চালা|লগ\s?ইন|ব্যবহার|করব|করবো|করতে|করা|হয়|নিব|নেব|সাজা|bana|toiri|khul|shuru|chala|login|log in|korbo|korte|make|create|open|start|use|build|work/i;
const VIDEO = /ভিডিও\s*(দেন|দিন|দাও|আছে|দেখ|লিংক)|video\s*(den|din|dao|ache|link|please|pls)/i;
const NOT = /(কিভাবে|কীভাবে|how).{0,25}(দাম|টাকা দেব|টাকা দিব|পেমেন্ট|৫০|অফার|ছাড়|যোগাযোগ|দেখা করব|অফিস|pay|contact|discount)/i;
const fix = (t: string) => String(t || "").normalize("NFC").replace(/য়/g, "য়").replace(/ড়/g, "ড়").replace(/ঢ়/g, "ঢ়");

// 🔒 Dec 28 2026 08:55 (owner 08:40: "কিভাবে খুলবে প্রশ্নটা করলে … আমাদের প্রথম ভিডিওটা দিচ্ছে না"): real chats of Dec 28 where it was missing: "কিভাবে দেখবো", "নিজে শুরু করব",
// "১৫ দিনের ফ্রি ট্রাই করতে চাই", and every answer in which MIRA herself sent them to myrosebd.com/start without showing how.
const LOOK = /(কিভাবে|কীভাবে|কি ভাবে|কী ভাবে|কেমনে|ki\s?vabe|ki\s?bhabe|kemne|how).{0,20}(দেখ|dekh|see)/i;
const SELF = /(নিজে|নিজেই|নিজে নিজে)\s*[^।?!\n]{0,14}(শুরু|খুল|বানা|চালা|সাজা|চেষ্টা|করব|করবো|করতে চাই)|^\s*নতুন শুরু কর|^\s*(ami\s+)?(new|notun)\s*(kore\s*)?(start|shuru|suru)/i;
const WANT = /(ওয়েবসাইট|দোকান|শপ|ফ্রি|ট্রায়াল|১৫\s*দিন|15\s*(din|day)|website|shop|trial)[^।?!\n]{0,40}(খুলতে|বানাতে|নিতে|চালাতে|শুরু করতে|চালু করতে|ট্রাই করতে|ট্রাই করে|দেখতে)\s*(চাই|চাচ্ছি|চায়|চাইতেছি|দেখতে চাই)|(khulte|banate|nite|try korte|start korte)\s*(chai|cai|chacchi)/i;
const STUCK = /(খুল|বানা|চালা|সাজা|লগ\s?ইন|ওয়েবসাইট|দোকান|মোবাইল|অনলাইন|এসব|এগুলা)[^।?!\n]{0,24}(পারি না|পারছি না|পারতেছি না|পারব না|বুঝি না|বুঝতেছি না|বুঝতে পারছি না|জানি না|হচ্ছে না|হইতেছে না)|কোথা(য়|য়)?\s*(থেকে|থেইকা)\s*[^।?!\n]{0,12}শুরু|(kutay|kothay|kotha|kothai)\s*(teke|theke)\s*(ami\s*)?(suru|shuru|start)/i;
/** trouble at home (illness, a death, an accident): nothing of ours is added under a kind word, unless they asked how (test copy, Dec 28 2026) */
const TROUBLE = /হাসপাতাল|হসপিটাল|অসুস্থ|অসুখ|মারা (গেছে|গেছেন|গেলো|গেল)|ইন্তেকাল|দাফন|জানাজা|এক্সিডেন্ট|দুর্ঘটনা|অপারেশন|আইসিইউ|বিপদে (আছি|পড়)|hospital|osustho|mara gese|accident/i;
/** they are about to open a shop, or are stuck with it: the first video helps, given one time */
export const aboutToOpen = (text: string): boolean => { const t = fix(text); return LOOK.test(t) || SELF.test(t) || WANT.test(t) || STUCK.test(t); };

/** they want to be shown, or ask how it is done */
export function asksHow(text: string): boolean {
  const t = fix(text);
  return SHOW.test(t) || VIDEO.test(t) || (HOW.test(t) && START.test(t) && !NOT.test(t));
}
export function withVideo(said: string, text: string, past: Array<{ me: boolean; body: string }>, lang: "bn" | "en", now = Date.now()): string {
  const reply = String(said || "").trim();
  const asks = asksHow(text), start = !TROUBLE.test(fix(text)) && (/myrosebd\.com\/start/i.test(reply) || aboutToOpen(text)); // 🔒 Dec 28 2026
  if (!reply || /youtu\.?be/i.test(reply) || (!asks && !start)) return reply;
  const first = SHORT_GUIDES.find((g) => g.n === 1 && now >= Date.parse(g.from));
  const v = first ? shortGuideUrl(first.id) : LONG;
  const seen = past.filter((p) => p.me).map((p) => p.body).join("\n");
  const link = !seen.includes(v) ? v : asks && !seen.includes(LONG) ? LONG : ""; // not asked for = the first video once, never the long one
  if (!link) return reply;
  // 🔒 Dec 27 2026 20:40: he asked how to open a FACEBOOK PAGE → our video is about the website, so it says so
  const fbPage = /পেজ|\bpage\b/i.test(text) && !/ওয়েবসাইট|ওয়েবসাইট|দোকান|website|shop|site/i.test(text);
  const line = lang === "bn" ? fbPage ? `আর পেজের সাথে নিজের ওয়েবসাইট কীভাবে খুলবেন, সেটা এই ভিডিওতে দেখানো আছে:\n${link}` : !asks && link === v ? `দোকান কীভাবে খুলবেন, এই ভিডিওতে একদম শুরু থেকে দেখানো আছে:\n${link}` : `এই ভিডিওটা একবার দেখুন, কোথায় কী চাপতে হবে সব দেখানো আছে:\n${link}` : `Please watch this short video, it shows every step:\n${link}`;
  const q = reply.match(/^([\s\S]*[।!.\n])\s*([^।!.\n]*\?\s*)$/);
  return q ? `${q[1].trim()}\n\n${line}\n\n${q[2].trim()}` : `${reply}\n\n${line}`;
}
