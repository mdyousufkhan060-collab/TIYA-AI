// Made by scripts/share-cards/make.py. 🔒 Dec 28 2026 (owner OK 09:07): what Facebook, Messenger and WhatsApp show under a
// demo shop's link: its own picture (public/share/card-<key>.jpg), title and one line. Before, such a link had no picture.
// No meta refresh here: Facebook's robot follows it and reads the shop page instead. bn_IN: Facebook refuses bn_BD.
// People never see this page: middleware.js sends only link-preview robots here; anybody else goes on to the shop.
export const DEMO_CARDS = {
  foodbazaar: ["Khabarwala · খাবার, পিঠা আর মিষ্টির দোকান (নমুনা)", "গরম খাবার, টাটকা স্বাদ। এমন একটা দোকান আপনারও হতে পারে, নিজেই খুলুন। প্রথম ১৫ দিন ফ্রি।"],
  fashionhub: ["Poshakmela · জামা, শাড়ি আর ব্যাগের দোকান (নমুনা)", "নতুন কালেকশন। এমন একটা দোকান আপনারও হতে পারে, নিজেই খুলুন। প্রথম ১৫ দিন ফ্রি।"],
  sotadari: ["Bazarjhuri · চাল, ডাল আর মসলার দোকান (নমুনা)", "ঘরের বাজার এক জায়গায়। এমন একটা দোকান আপনারও হতে পারে, নিজেই খুলুন। প্রথম ১৫ দিন ফ্রি।"],
  gadgetzone: ["Gadgetbari · মোবাইল আর গ্যাজেটের দোকান (নমুনা)", "নতুন গ্যাজেট। এমন একটা দোকান আপনারও হতে পারে, নিজেই খুলুন। প্রথম ১৫ দিন ফ্রি।"],
  homenest: ["Furniturebari · সোফা, খাট আর আলমারির দোকান (নমুনা)", "ঘর সাজান মনের মতো। এমন একটা দোকান আপনারও হতে পারে, নিজেই খুলুন। প্রথম ১৫ দিন ফ্রি।"],
  medicare: ["Oshudhghor · ওষুধ আর স্বাস্থ্যের দোকান (নমুনা)", "স্বাস্থ্যের সব এক জায়গায়। এমন একটা দোকান আপনারও হতে পারে, নিজেই খুলুন। প্রথম ১৫ দিন ফ্রি।"],
  printpack: ["Printghor · প্রিন্ট আর প্যাকেটের দোকান (নমুনা)", "আপনার নামে প্রিন্ট। এমন একটা দোকান আপনারও হতে পারে, নিজেই খুলুন। প্রথম ১৫ দিন ফ্রি।"],
  glowbeauty: ["Beautymela · কসমেটিকস আর পারফিউমের দোকান (নমুনা)", "সাজের সব এক জায়গায়। এমন একটা দোকান আপনারও হতে পারে, নিজেই খুলুন। প্রথম ১৫ দিন ফ্রি।"],
  thalabati: ["Thalabati · কাপ, প্লেট আর শোপিসের দোকান (নমুনা)", "রান্নাঘর আর ঘরের সাজ। এমন একটা দোকান আপনারও হতে পারে, নিজেই খুলুন। প্রথম ১৫ দিন ফ্রি।"],
  electrohaat: ["Electrohaat · টিভি, ফ্রিজ আর এসির দোকান (নমুনা)", "ঘরের সব মেশিন। এমন একটা দোকান আপনারও হতে পারে, নিজেই খুলুন। প্রথম ১৫ দিন ফ্রি।"],
  boighor: ["Boibari · বই আর ইসলামিক জিনিসের দোকান (নমুনা)", "বই পড়ুন, ঘরে আনুন। এমন একটা দোকান আপনারও হতে পারে, নিজেই খুলুন। প্রথম ১৫ দিন ফ্রি।"],
  cakehouse: ["Cakebari · কেক, ফুল আর গিফটের দোকান (নমুনা)", "মিষ্টি মুহূর্তের জন্য। এমন একটা দোকান আপনারও হতে পারে, নিজেই খুলুন। প্রথম ১৫ দিন ফ্রি।"],
  tour: ["Tourbondhu · দেশ-বিদেশে ভ্রমণের ওয়েবসাইট (নমুনা)", "চলুন ঘুরে আসি। এমন একটা ওয়েবসাইট আপনারও হতে পারে, নিজেই খুলুন। প্রথম ১৫ দিন ফ্রি।"],
  dapperclub: ["Ghorighor · ঘড়ি, সানগ্লাস আর মানিব্যাগের দোকান (নমুনা)", "স্টাইল হাতের কাছে। এমন একটা দোকান আপনারও হতে পারে, নিজেই খুলুন। প্রথম ১৫ দিন ফ্রি।"],
  bytebuild: ["Computerhaat · কম্পিউটার আর পার্টসের দোকান (নমুনা)", "নিজের পিসি বানান। এমন একটা দোকান আপনারও হতে পারে, নিজেই খুলুন। প্রথম ১৫ দিন ফ্রি।"],
  powertech: ["Machinehaat · কারখানার মেশিন আর পার্টসের দোকান (নমুনা)", "কারখানার সব পার্টস। এমন একটা দোকান আপনারও হতে পারে, নিজেই খুলুন। প্রথম ১৫ দিন ফ্রি।"]
};
export const CARD_BOTS = /facebookexternalhit|facebot|whatsapp|twitterbot|telegrambot|slackbot|linkedinbot|discordbot|skypeuripreview|pinterest/i;
const V = '1'; // raise when the pictures are drawn again
export function demoCard(key) {
  if (!Object.prototype.hasOwnProperty.call(DEMO_CARDS, key)) return '';
  const [title, desc] = DEMO_CARDS[key];
  const url = `https://www.myrosebd.com/demos/store.html?s=${key}`, img = `https://www.myrosebd.com/share/card-${key}.jpg?v=${V}`;
  return `<!DOCTYPE html><html lang="bn"><head><meta charset="utf-8"><title>${title}</title><meta name="robots" content="noindex"><meta name="description" content="${desc}">` +
    `<meta property="og:type" content="website"><meta property="og:site_name" content="MY ROSE BD"><meta property="og:locale" content="bn_IN"><meta property="og:url" content="${url}">` +
    `<meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:image" content="${img}"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${title}">` +
    `<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${title}"><meta name="twitter:image" content="${img}">` +
    `<script>location.replace("${url}&go=1")</script></head><body><a href="${url}&amp;go=1">${title}</a></body></html>`;
}
