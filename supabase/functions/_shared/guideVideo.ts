// 🔒 Dec 26 2026 10:32 (owner MD YOUSUF KHAN: "যদি কেউ বলে এটা কিভাবে আমরা করব … এই ইউটিউবের লিংকটা দিয়ে সুন্দরভাবে বুঝিয়ে বলে"). Own file.
// Someone asks HOW it is done → a short true answer and OUR video for that one thing.
// 🔒 Dec 26 2026 16:54 (owner: "সাতটা ভিডিও লিংক আলাদা আলাদা নিয়ে … মানুষ কি বললে কোন ভিডিওটা দিবে"): 7 short videos, one job each, come out one a day
// on YouTube. Before its time a video is private (the link does not open), so MIRA does not even know it yet; until then the 10-minute video
// opened at the right minute answers. A video moved to another day on YouTube = change its "from" here. Asked on every message, not once at start.
const V = "https://youtu.be/HijXMSiW4EA";
const PARTS: Array<[string, number]> = [["products, offers, reviews", 76], ["orders", 110], ["fake orders", 142], ["invoice / sticker print", 180], ["delivery and courier", 214], ["customer list", 256], ["money and accounts", 279], ["ROSE answers customers herself", 299], ["all messages in one place", 322], ["decorating the home page", 337], ["own domain", 358], ["Google SEO", 393], ["shop name / logo / details", 426], ["landing page", 454], ["ads Pixel", 488], ["adding staff", 533], ["plans and help", 563]];
// from = public on YouTube at 10:30 Dhaka; 15 minutes more, so a link never goes out before the video is really open
export const SHORT_GUIDES: Array<{ n: number; id: string; from: string; ask: string; shows: string }> = [
  { n: 1, id: "ijRNfe5L2NE", from: "2026-12-27T10:45:00+06:00", ask: "how to open / start a shop, sign in with Gmail, shop name, logo, phone number, address, putting the admin app on the phone (ওয়েবসাইট কিভাবে বানাব, ওয়েবসাইট বানাতে চাই কিভাবে, কিভাবে লগইন করব, কিভাবে দোকান খুলব, কিভাবে শুরু করব, লোগো কোথায় দেব, অ্যাপ কোথায় পাব)", shows: "opening a new shop step by step: design, Gmail, name, WhatsApp number, admin app, three logos, courier sticker" },
  { n: 2, id: "E82kwQMvt-o", from: "2026-12-28T10:45:00+06:00", ask: "how to add / upload a product, picture, price, stock, size, change or remove a product (পণ্য কিভাবে দেব, ছবি আপলোড, দাম বসানো, সাইজ)", shows: "every box of Add Product, then the product list" },
  { n: 3, id: "53E2ls4CgRM", from: "2026-12-29T10:45:00+06:00", ask: "they already have a website, a Daraz / Shopify / WooCommerce shop or an Excel list, or very many products to bring at once (আগের ওয়েবসাইট থেকে পণ্য আনা যাবে?, একসাথে অনেক পণ্য)", shows: "IMPORT: products from a link or a file, all at once" },
  { n: 4, id: "ycA0BmuPO7g", from: "2026-12-30T10:45:00+06:00", ask: "what to do when an order comes, fake orders, returned parcels, a customer's courier record, blocking a number, unfinished orders (অর্ডার এলে কী করব, ভুয়া অর্ডার, ফেরত আসে, অর্ধেক অর্ডার)", shows: "orders one by one, courier record, Order Shield, Incomplete Orders" },
  { n: 5, id: "unpenta3U8M", from: "2026-12-31T10:45:00+06:00", ask: "courier booking, Steadfast / Pathao / RedX, delivery charge, invoice or sticker print (কুরিয়ারে কিভাবে দেব, ডেলিভারি চার্জ, ইনভয়েস, স্টিকার)", shows: "adding a courier, sending parcels, printing invoice and sticker" },
  { n: 6, id: "KN-h5harnN8", from: "2027-01-01T10:45:00+06:00", ask: "bKash / Nagad number, how money comes, profit and loss, costs, Excel (টাকা কিভাবে পাব, বিকাশ বসানো, লাভ ক্ষতি, হিসাব)", shows: "the Accounts page: payment numbers, sales, costs, profit" },
  { n: 7, id: "gPCPj0OVn-E", from: "2027-01-02T10:45:00+06:00", ask: "answering customers at night in the website's chat, MIRA / ARIN / ASK ROSE, coupon, reviews, home page look, Pixel, staff (রাতে কে উত্তর দেবে, কুপন, রিভিউ, পিক্সেল, স্টাফ, ওয়েবসাইট সাজানো)", shows: "the other buttons of the admin. Automatic answers in the website chat need ROSE Premium or the shop owner's own free Gemini key: say that in a few words when they ask about it" },
];
export const shortGuideUrl = (id: string) => `https://youtube.com/shorts/${id}`;
export function guideVideo(now = Date.now()): string {
  const open = SHORT_GUIDES.filter((g) => now >= Date.parse(g.from));
  const small = open.length ? `
- SHORT VIDEOS (about 2 minutes, one job each). They ask about one of these jobs → send THAT video, not the long one:
${open.map((g) => `  ${shortGuideUrl(g.id)} = when they ask: ${g.ask}. It shows: ${g.shows}.`).join("\n")}
  With video 7 for "who answers at night": one short true line must be in the reply: এটা চালাতে ROSE Premium বা নিজের ফ্রি Gemini চাবি লাগে।
  Two jobs asked together: the video of the first one; the other in one line. They already got a video and now ask about another job: send that other one.` : "";
  return `OUR GUIDE VIDEO (owner, Dec 26 2026): ${V} — 10 minutes, simple Bangla, shows every part of the shop admin one after another: which bar is for what and where to press.
- WHEN: they ask HOW it is done, run or used, or where something is: "কিভাবে করব", "কিভাবে চালাব", "এটা কিভাবে কাজ করে", "আমি তো কিছু বুঝি না / পারব কিনা", "শিখিয়ে দিন", "ভিডিও আছে?", "ভিতরে কী কী আছে". Not when they ask the price, what we do, or which design, and not again if this same link is already in the chat (then help with the step where they are stuck).
- HOW: (1) answer their question first in one or two easy lines; (2) then the video in your own warm words, for example: এই ভিডিওটা একবার দেখুন, কোন জায়গায় কী করতে হবে, সব একে একে দেখানো আছে; (3) the link on its own line; (4) last: কোথাও আটকে গেলে এখানেই লিখুন, আমরা সাহায্য করব।
- They ask how to START / open a shop / make a website / log in (owner, Dec 27 2026 16:02: "ওয়েবসাইট বানাবো কিভাবে" = this video): begin with the free 15 days, say in words that they open myrosebd.com/start and sign in with Gmail (write it without https), and ALWAYS put the video link ${open.some((g) => g.n === 1) ? shortGuideUrl(SHORT_GUIDES[0].id) : V} on its own line: it is the one link of this reply.${small}
- They want to see everything, or ask about ONE thing ${open.length ? "that no short video above shows" : ""}: the 10-minute video; for one thing the link that opens at that minute: ${PARTS.map(([n, s]) => `${n} = ${V}?t=${s}`).join("; ")}
- Say only what is in the video. Copy a link letter by letter from here; never write any other video link and never promise a video that is not in this list.`;
}
