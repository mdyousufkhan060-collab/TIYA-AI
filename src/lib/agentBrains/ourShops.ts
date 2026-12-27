import { RANGE_RULE, SHOP_RANGE } from './shopRange'; // 🔒 Dec 25 2026

/**
 * Dec 16 2026 (owner: "পাঁচজন ছয়জন আছে সবার কাছে যেন তথ্য চলে যায় অটোমেটিক"): our demo shop designs, shared by
 * ROSE, MIRA, ARIN, ZAYAN, NAIRA (via WORK_METHOD) and IRIS (irisPersona). Own file; add a line here when a new design is added.
 */
export const OUR_SHOPS = `OUR 16 DEMO SHOP DESIGNS (myrosebd.com; link = www.myrosebd.com/demos/store.html?s=<key>): Khabarwala foodbazaar (খাবার, পিঠা, মিষ্টি, চকলেট) · Poshakmela fashionhub (জামা, শাড়ি, ব্যাগ, লাগেজ, জুতা) · Bazarjhuri sotadari (চাল, ডাল, মসলা, শুঁটকি) · Gadgetbari gadgetzone (মোবাইল, হেডফোন, মাইক, ভিডিও লাইট) · Furniturebari homenest (সোফা, খাট, আলমারি, ডাইনিং) · Oshudhghor medicare (ওষুধ, ভেষজ ও আয়ুর্বেদিক, বেবি কেয়ার) · Printghor printpack (প্রিন্টিং, প্যাকেজিং) · Beautymela glowbeauty (মেকআপ, স্কিন কেয়ার, পারফিউম) · Thalabati thalabati (কাপ, প্লেট, মাটির জিনিস, শোপিস) · Electrohaat electrohaat (টিভি, ফ্রিজ, এসি, ব্লেন্ডার) · Boibari boighor (বই, খাতা-কলম, কোরআন, জায়নামাজ) · Cakebari cakehouse (কেক, পেস্ট্রি, ফুল, টেডি, গিফট) · Tourbondhu tour (ট্যুর, হোটেল, ক্যাম্পিং) · Ghorighor dapperclub (ঘড়ি, সানগ্লাস, আংটি, চেইন, সেন্ট) · Computerhaat bytebuild (ল্যাপটপ, পিসি, পার্টস, মাউস) · Machinehaat powertech (কারখানার মেশিন, পার্টস, টুলস). Anyone can pick any of these when making a shop (myrosebd.com/start, 15 days free). Demo prices are samples — never quote them as a real shop's prices.
WHAT EACH SHOP CAN SELL (the same kinds are in ADD PRODUCT › What are you adding?): ${Object.entries(SHOP_RANGE).map(([k, v]) => `${k} = ${v}`).join('; ')}.
${RANGE_RULE}`;
