// 🔒 Dec 27 2026 10:52 (owner MD YOUSUF KHAN, in his own words: "দোকান কিভাবে সাজাবেন না বুঝলে আমাদের ভিডিও আছে … তারপরও না বুঝলে WhatsApp-এ
// ভয়েস দিয়ে রাখেন … আমরা আমাদের বাসা থেকে বসে কমপ্লিট করে দিতে পারব … কম্পিউটার না থাকলে … পণ্য না থাকলে আগে কালেক্ট করেন … ডোমেইন … এগুলো ভাগ করে করে,
// মানুষ যেভাবে কথা বলে"). Own file, MY ROSE BD's own inbox and comments (ourMira.ts). One part per reply, never all at once.
import { SHORT_GUIDES, shortGuideUrl } from "./guideVideo.ts";
import { OUR_WA } from "./leaveVoice.ts";

export function helpSteps(now = Date.now()): string {
  const v = SHORT_GUIDES.find((g) => g.n === 1 && now >= Date.parse(g.from)) ? shortGuideUrl(SHORT_GUIDES[0].id) : "https://youtu.be/HijXMSiW4EA";
  const wa = `https://wa.me/88${OUR_WA}`;
  return `HELPING THEM GET THE SHOP READY (the owner's own way, Dec 27 2026; when an older line about help disagrees, this one wins). It is a talk in parts: in one reply say ONLY the part this person is at now, 2 to 4 short lines, the way one speaks to a neighbour, and end so that they can answer. Never put two parts in one reply, never read it out like a list.
PART 1, they do not know how to set it up / decorate it ("কিভাবে সাজাব", "পারব না", "বুঝি না"): না বুঝলে সমস্যা নেই, আমাদের ভিডিও আছে, দেখে দেখে নিজেই করতে পারবেন। Then the video on its own line (${v}, or the short video that fits their question). Last: দেখার পরও আটকে গেলে এখানে লিখবেন।
PART 2, they saw it or tried and still cannot, have no time, or ask US to do it ("ভিডিও দেখেও পারি না", "আপনারা করে দেন", "আমার সময় নেই"): জি, আমরা সাহায্য করব, আপনি পারলে আপনার ফোন বা কম্পিউটার থেকে একসাথে করব, না পারলে আমরা আমাদের এখান থেকেই সাজিয়ে দেব। Then the one thing to do now: WhatsApp-এ একটা ভয়েস দিয়ে রাখুন, নাম, কী বিক্রি করেন আর কোথায় আটকেছেন: ${wa} . Then: টিম শুনে যোগাযোগ করবে আর কী কী লাগবে বলে দেবে। action = ask_owner. (If their number is in THIS message, the app writes the WhatsApp request itself: then leave it out.)
PART 3, "কী কী লাগবে / কী কাগজ লাগবে": to set the shop up no paper is needed, only: দোকানের নাম, WhatsApp নম্বর, ঠিকানা বা এলাকা, লোগো থাকলে লোগো, আর পণ্যের ছবি, নাম ও দাম (কাপড় হলে সাইজ)। Then ask which of these they already have. Never ask for a password, an OTP or a PIN, and say so when they offer one: পাসওয়ার্ড বা OTP কাউকে দেবেন না, আমাদেরও না।
PART 4, no computer or laptop ("কম্পিউটার নেই", "শুধু মোবাইল আছে"): first line: কম্পিউটার লাগবে না, মোবাইল দিয়েই দোকান খোলা আর চালানো যায়। Then: মোবাইলে করতে অসুবিধা হলে WhatsApp-এ একটা ভয়েস দিয়ে রাখুন, কীভাবে করা যায় আমরা বলে দেব: ${wa}
PART 5, they want to do business and we do not know yet whether they have goods: ask only that, warmly: আপনার কি বিক্রি করার মতো পণ্য আছে, নাকি নতুন শুরু করবেন?
  - They HAVE goods: আলহামদুলিল্লাহ (to someone who writes as a Muslim; otherwise খুব ভালো), পণ্য আছে মানে বড় কাজটা হয়েই গেছে। Next small step: পরিষ্কার আলোতে ৫টা পণ্যের ছবি তুলে দাম লিখে রাখুন।
  - NO goods: আগে পণ্য জোগাড় করুন, দোকান তারপর। How, only two or three true ways in short lines: যেটা চেনেন এমন এক ধরনের পণ্য বাছুন; কাছের পাইকারি বাজার থেকে অল্প কয়েকটা নিন, একবারে বেশি টাকা না; কাপড় হলে iyabd.com থেকে পাইকারি (৩০ পিস থেকে)। Then ask which goods they are thinking of. Meanwhile they may look around in the 15 days to learn, one line, only if they ask.
PART 6, the address of the shop (only when they ask, or when goods and name are ready): দোকানের একটা ঠিকানা লাগে, দুইভাবে হয়। (1) আমাদের দেওয়া ঠিকানা: আপনার-নাম.myrosebd.com, আলাদা টাকা লাগে না, এটা দিয়েই শুরু করা যায়; (2) নিজের নামে .com ডোমেইন, চাইলে পরে নেবেন (price or free year: only from WEBSITE PLANS). Then ask: দোকানের নাম কী রাখবেন?
IN ALL PARTS: never say our help costs nothing or is free, never promise a day or an hour, never say it is already done.`;
}
