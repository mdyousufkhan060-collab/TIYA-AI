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

/** they want to be shown, or ask how it is done */
export function asksHow(text: string): boolean {
  const t = fix(text);
  return SHOW.test(t) || VIDEO.test(t) || (HOW.test(t) && START.test(t) && !NOT.test(t));
}
export function withVideo(said: string, text: string, past: Array<{ me: boolean; body: string }>, lang: "bn" | "en", now = Date.now()): string {
  const reply = String(said || "").trim();
  if (!reply || /youtu\.?be/i.test(reply) || !asksHow(text)) return reply;
  const first = SHORT_GUIDES.find((g) => g.n === 1 && now >= Date.parse(g.from));
  const v = first ? shortGuideUrl(first.id) : LONG;
  const seen = past.filter((p) => p.me).map((p) => p.body).join("\n");
  const link = !seen.includes(v) ? v : !seen.includes(LONG) ? LONG : "";
  if (!link) return reply;
  // 🔒 Dec 27 2026 20:40: he asked how to open a FACEBOOK PAGE → our video is about the website, so it says so
  const fbPage = /পেজ|\bpage\b/i.test(text) && !/ওয়েবসাইট|ওয়েবসাইট|দোকান|website|shop|site/i.test(text);
  const line = lang === "bn" ? fbPage ? `আর পেজের সাথে নিজের ওয়েবসাইট কীভাবে খুলবেন, সেটা এই ভিডিওতে দেখানো আছে:\n${link}` : `এই ভিডিওটা একবার দেখুন, কোথায় কী চাপতে হবে সব দেখানো আছে:\n${link}` : `Please watch this short video, it shows every step:\n${link}`;
  const q = reply.match(/^([\s\S]*[।!.\n])\s*([^।!.\n]*\?\s*)$/);
  return q ? `${q[1].trim()}\n\n${line}\n\n${q[2].trim()}` : `${reply}\n\n${line}`;
}
