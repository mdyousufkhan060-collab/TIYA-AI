// 🔒 Dec 24 2026 (owner MD YOUSUF KHAN: a customer phoned — "পণ্য কোথায় পাব, আমার কাছে পণ্য নাই, কী করব?"). Own file.
// For MY ROSE BD's OWN inbox only. People often think we sell products. MIRA explains, like a person, that MY ROSE BD gives
// them their own online shop (the shop room and shelves) and they bring the goods; how to get goods first; and why a
// website sells (trust, one-click order, ROSE confirms / courier / fake-order check). Used by fb-webhook (MIRA's prompt)
// and by ourAnswers.ts (the free first answer).

export const NO_PRODUCT_BN = (iyabd: string, wa: string) =>
  `খুব ভালো প্রশ্ন 😊 একটু সহজ করে বলি —\n` +
  `MY ROSE BD পণ্য বিক্রি করে না, আমরা বানিয়ে দিই আপনার নিজের অনলাইন দোকান (ওয়েবসাইট)। ভাবুন বাজারে একটা দোকান ঘর আর তাক — ঘর আর তাক আমরা দিই, তাকে মাল সাজাবেন আপনি।\n` +
  `১. আগে পণ্য জোগাড় করুন — পাইকারি বাজার, পরিচিত সাপ্লায়ার, নিজের বানানো জিনিস, বা আমাদের পাইকারি পণ্য: ${iyabd} (কমপক্ষে ৩০ পিস, রেট জানতে WhatsApp: ${wa})\n` +
  `২. পণ্যের ছবি আর দাম ওয়েবসাইটে দিন — কয়েক মিনিটের কাজ\n` +
  `৩. কাস্টমার এক ক্লিকে অর্ডার করে; অর্ডার কনফার্ম, কুরিয়ার আর ভুয়া অর্ডার চেক ROSE সহজ করে দেয়\n` +
  `নিজের নামে ওয়েবসাইট থাকলে মানুষ সহজে বিশ্বাস করে। প্রথম ১৫ দিন ফ্রি।\nআপনি কোন ধরনের পণ্য বিক্রি করতে চান?`;

export const OUR_SHOP_TALK =
  "WHAT MY ROSE BD IS (explain like a friendly person when someone asks where to get products, says they have no products, or thinks we sell goods): " +
  "MY ROSE BD does NOT sell products to shop owners. We make THEIR OWN online shop (website) — like giving them a shop room and shelves in a market; they put their own goods on the shelves. " +
  "Steps: 1) first collect products (wholesale market, a known supplier, things they make, or our own wholesale goods at iyabd.com, minimum 30 pieces, wholesale rate on WhatsApp); " +
  "2) put photos and prices on their website in a few minutes; 3) customers order in one click, and ROSE helps confirm orders, book courier and check fake orders. " +
  "A website with their own name makes people trust them easily. First 15 days free. Then ask one small question (what do they want to sell?). " +
  "Answer the exact worry they raised in simple Bangla, short, warm — never a copy of an earlier message.";
