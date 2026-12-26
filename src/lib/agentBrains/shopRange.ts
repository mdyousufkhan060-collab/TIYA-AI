/**
 * 🔒 Dec 25 2026 14:29 (owner MD YOUSUF KHAN): what each of our 16 shop designs can sell, for ROSE and the whole team in the app.
 * The server's copy (MIRA in Messenger): supabase/functions/_shared/shopRange.ts. Keep both the same.
 */
export const SHOP_RANGE: Record<string, string> = {
  fashionhub: 'জামা, থ্রি পিস, শাড়ি, পাঞ্জাবি, বাচ্চাদের পোশাক, জুতা, ব্যাগ, গহনা, বিছানার চাদর',
  foodbazaar: 'রেস্টুরেন্টের খাবার, ঘরে বানানো খাবার, বিরিয়ানি, পিঠা, আচার, ফ্রোজেন ফুড',
  sotadari: 'মুদি পণ্য, সবজি, মাছ-মাংস, মধু, ঘি, খেজুর, গাছ ও বীজ, পশুপাখির খাবার, ঘর পরিষ্কারের জিনিস',
  shopshotoi: 'সব ধরনের পণ্য একসাথে (দারাজের মতো), একাধিক ধরনের জিনিস যারা বেচেন, প্রিন্টিং ও প্যাকেজিং',
  homenest: 'ফার্নিচার, হাতে তৈরি জিনিস (পাট, বাঁশ, বেত, দেয়াল সাজ, কার্পেট, ম্যাট, ঝুড়ি), বাতি, চাদর-পর্দা, টবের গাছ, হার্ডওয়্যার ও স্যানিটারি',
  medicare: 'ওষুধ, ভিটামিন, ডায়াপার, শিশুর যত্ন, মেডিকেল যন্ত্র, ব্যক্তিগত যত্ন',
  thalabati: 'কাপ, পিরিচ, মগ, প্লেট, বাটি, গ্লাস, জগ, কাচের ও প্লাস্টিকের জার, বোতল, বালতি, ঝুড়ি, ট্রে (কাঠ, মেলামাইন, ফাইবার), চামচ, মাটির জিনিস (কলস, প্লেট, হাঁড়ি, টব), শোপিস, দেয়ালের ছবি ও ফ্রেম, ফুলদানি, দেয়াল ঘড়ি, ঘর সাজানোর জিনিস', // 🔒 Dec 26 2026 (owner): in Printghor's place
  glowbeauty: 'মেকআপ, স্কিন কেয়ার, চুলের যত্ন, পারফিউম, সাবান, গহনা',
  gadgetzone: 'মোবাইল, ইয়ারবাড, চার্জার, স্পিকার, সিসি ক্যামেরা, ঘরের ইলেকট্রনিক যন্ত্র, মোবাইল সার্ভিসিং',
  noorislamic: 'আতর, জায়নামাজ, তসবিহ, টুপি, কুরআন ও ইসলামিক বই, হিজাব, আবায়া, ইসলামিক ওয়াল আর্ট',
  boighor: 'বই, খাতা-কলম, স্কুলের জিনিস, বাচ্চাদের খেলনা',
  cakehouse: 'কেক, মিষ্টি, চকলেট, ফুল, গিফট বক্স, নাম লেখা উপহার',
  tour: 'ট্যুর প্যাকেজ, টিকিট, ভিসা, হোটেল, ওমরাহ, বুকিংয়ের সেবা',
  dapperclub: 'ঘড়ি, চশমা, মানিব্যাগ, বেল্ট, ব্যাগ, জুতা, পারফিউম, ছেলেদের জিনিস',
  bytebuild: 'কম্পিউটার, ল্যাপটপ, পার্টস, প্রিন্টার, রাউটার, গেমিং জিনিস, কম্পিউটার সার্ভিসিং',
  powertech: 'কারখানার মেশিন ও পার্টস, মোটর, ইলেকট্রিক ও হার্ডওয়্যার, গাড়ি ও বাইকের পার্টস, টুলস',
};
export const RANGE_RULE = 'WHICH SHOP FITS: match what they sell (from their words or from the photo they sent) with the lists above. Say plainly that this kind of product can be sold in that shop and name the shop. If they sell two or more different kinds, or nothing fits, give Shobponno (it takes everything). Never say we have no website for a product that can be sold in a shop. Goods that are against the law or against our policy (weapons, drugs, fake or stolen goods): do not offer a design, ask_owner.';
