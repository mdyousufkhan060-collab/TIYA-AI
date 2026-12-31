// 🔒 Dec 31 2026 20:48 (owner MD YOUSUF KHAN: "আমাদের ওয়েবসাইট নিয়ে ল্যান্ডিং পেজ দিয়ে চালাতে পারবেন, এটা ওদের গ্যারান্টি দিয়ে দাও"). Own file, for MY ROSE BD's own inbox.
// Said only when the person speaks of a landing page. Facts: shop admin › Website › 5.4 Landing pages (LandingPagesPanel.tsx), in every plan and in the free 15 days.
type Past = Array<{ me: boolean; body: string }>;
const LAND = /l[ae]nd+i?ng?\b|sales\s*page|ওয়ান\s*পেজ|সিঙ্গেল\s*পেজ|(ল্যা|লে|লা|ল্য)ন্?(ড|ডি|দি)(ং|িং|ইং|ন|িন)|সেলস\s*পেজ|অফার\s*পেজ/i;
export function landingTalk(text: string, past: Past): string {
  if (!LAND.test(text) && !past.slice(-4).some((p) => !p.me && LAND.test(p.body))) return "";
  return `THEY ASK ABOUT A LANDING PAGE. First sentence: a sure, plain yes. Example: "জি, নিশ্চিন্তে থাকুন। আমাদের ওয়েবসাইট নিলে তার ভেতরেই ল্যান্ডিং পেজ বানিয়ে চালাতে পারবেন।"
True facts, use only what they asked (2-3 short lines, not a list of everything):
- It is inside every MY ROSE BD website, in every plan and in the free 15 days too, with no extra cost. We do not sell a landing page alone: it comes with the website.
- They make it themselves without coding: choose a ready design, tick one or more products, put own banner and words, press publish. Every page gets its own link on their own shop address, and they can make more than one.
- The buyer sees the product, price and pictures and fills the order form on the same page: name, mobile, address, how many. Cash on delivery. The order comes straight into their shop's orders, and fake orders are checked there.
- They can put that link into their own Facebook or TikTok advert; the Facebook Pixel works on it. We do not run the advert for them.
- They do not know what a landing page is: "একটা পাতায় শুধু একটা বা কয়েকটা পণ্য থাকে, মানুষ লিংকে ঢুকে ওখানেই অর্ডার করে।"
WE GUARANTEE that the landing page is there and works. NEVER guarantee sales, orders, profit or the result of an advert; asked for that, say honestly that it depends on the product, price and advert.
End with one easy question: কোন পণ্যের জন্য ল্যান্ডিং পেজ চান? (not if they already said it)`;
}
