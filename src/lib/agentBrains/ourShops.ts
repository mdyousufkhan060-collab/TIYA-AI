import { RANGE_RULE, SHOP_RANGE } from './shopRange'; // 🔒 Dec 25 2026

/**
 * Dec 16 2026 (owner: "পাঁচজন ছয়জন আছে সবার কাছে যেন তথ্য চলে যায় অটোমেটিক"): our demo shop designs, shared by
 * ROSE, MIRA, ARIN, ZAYAN, NAIRA (via WORK_METHOD) and IRIS (irisPersona). Own file; add a line here when a new design is added.
 */
export const OUR_SHOPS = `OUR 16 DEMO SHOP DESIGNS (myrosebd.com; link = www.myrosebd.com/demos/store.html?s=<key>): Poshakmela fashionhub (পোশাক) · Khabarwala foodbazaar (খাবার) · Bazarjhuri sotadari (বাজার) · Shobponno shopshotoi (সব কিছু) · Furniturebari homenest (ফার্নিচার) · Oshudhghor medicare (ফার্মেসি) · Thalabati thalabati (কাপ, প্লেট, গ্লাস, জার, মাটির জিনিস, শোপিস, ঘর সাজানো) · Beautymela glowbeauty (বিউটি) · Mobilebari gadgetzone (গ্যাজেট) · Islamic Shombhar noorislamic (ইসলামিক) · Boibari boighor (বই) · Cakebari cakehouse (কেক) · Tourbondhu (www.myrosebd.com/demos/tour.html, ট্যুর) · NEW Dec 16: Ghorighor dapperclub (ঘড়ি, চশমা, মানিব্যাগ, স্মার্টওয়াচ) · Computerhaat bytebuild (প্রসেসর, মাদারবোর্ড, RAM, SSD/HDD, গ্রাফিক্স কার্ড, কেসিং, মনিটর) · Machinehaat powertech (গার্মেন্টস/টেক্সটাইল কারখানার VFD ইনভার্টার — Delta, Danfoss, Siemens, INVT, Mitsubishi, Schneider — PLC, HMI, সার্ভো, সুইং মেশিনের সার্ভো ও কন্ট্রোল বক্স, IGBT, বোর্ড, প্যানেল, সেন্সর). Anyone can pick any of these when making a shop (myrosebd.com/start, 15 days free). Demo prices are samples — never quote them as a real shop's prices.
WHAT EACH SHOP CAN SELL (the same kinds are in ADD PRODUCT › What are you adding?): ${Object.entries(SHOP_RANGE).map(([k, v]) => `${k} = ${v}`).join('; ')}.
${RANGE_RULE}`;
