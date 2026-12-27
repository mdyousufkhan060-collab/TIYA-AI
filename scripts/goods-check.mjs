// 🔒 Dec 27 2026 21:20 (owner: "এরকম ভুল যেন আর না করে"): before every upload, ~200 everyday goods are asked: which demo shop does MIRA's code
// choose first? One wrong or missing = the build stops. New goods: add them here and in supabase/functions/_shared/moreGoods.ts.
// Never take a line out to make a build pass.
import { pathToFileURL } from 'node:url'; import { resolve } from 'node:path'; import { existsSync } from 'node:fs';
const f = resolve('supabase/functions/_shared/shopPicker.ts');
if (!existsSync(f)) { console.log('Goods: skipped (no functions here)'); process.exit(0); }
const { build } = await import('esbuild');
const out = resolve('node_modules/.cache/goods-check.mjs');
await build({ entryPoints: [f], bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'error' });
const { pickDesigns } = await import(pathToFileURL(out).href);
const G = {
 foodbazaar:"কটন ক্যান্ডি|শনপাপড়ি|মুড়ি|চিড়া|ঝালমুড়ি|ফুচকা|চটপটি|আচার|নাড়ু|সেমাই|পাউরুটি|বার্গার|কফি|চা পাতা|জুস|দই|ঘরের রান্না|টিফিন|হালিম|সমুচা সিঙ্গারা|ice cream|fuchka|momo|noodles|লাচ্ছি|বোরহানি|পান মসলা|বাদাম ভাজা",
 sotadari:"মধু|সরিষার তেল|ঘি|খেজুর|গরুর মাংস|মুরগি|ডিম|ইলিশ মাছ|শুঁটকি|আম|লিচু|সবজি|চাল|পাখি|কবুতর|বিড়াল|গাছের চারা|বীজ|কাজু বাদাম|আখের গুড়|খেজুরের গুড়|গরু ছাগল|দুধ|মসলা|মাশরুম|honey|mango|মাছের খাবার",
 fashionhub:"থ্রি পিছ|শাড়ি|বোরকা|লুঙ্গি|গেঞ্জি|আন্ডারওয়্যার|শীতের কাপড়|জ্যাকেট|সোয়েটার|কম্বল|বিছানার চাদর|মোজা|জুতা|স্যান্ডেল|বাচ্চাদের জামা|গার্মেন্টস|গামছা|ওড়না|ব্যাগ|স্কুল ব্যাগ|কুর্তি|নাইটি|Tree pis|panjabi|shoes|লেদার জুতা|তাতের শাড়ি|ছাতা",
 glowbeauty:"কসমেটিকস|মেহেদী|চুড়ি|গহনা|ইমিটেশন জুয়েলারি|ফেসওয়াশ|শ্যাম্পু|আতর|নেইল পলিশ|চুলের তেল|ক্রিম|লিপস্টিক|পরচুলা|jewellery",
 thalabati:"প্লেট|বালতি|মাটির হাঁড়ি|মগ|প্লাস্টিক পণ্য|বোতল|হাঁড়ি পাতিল|প্রেসার কুকার|চামচ|শোপিস|৯৯ টাকার দোকান|ফুলদানি|টিফিন বক্স|crockery",
 homenest:"ফার্নিচার|সোফা|খাট|পর্দা|কার্পেট|বাঁশের জিনিস|পাটের ব্যাগ|নকশি কাঁথা|দরজা|রড সিমেন্ট|টাইলস|হার্ডওয়্যার|স্যানিটারি|মশারি|তোশক|বেতের চেয়ার|ঝাড়বাতি",
 gadgetzone:"মোবাইল|মোবাইল কভার|চার্জার|হেডফোন|সিসি ক্যামেরা|স্মার্ট ওয়াচ|মোবাইল সার্ভিসিং|ড্রোন|gadget",
 electrohaat:"টিভি|ফ্রিজ|রাইস কুকার|ফ্যান|লাইট|ব্লেন্ডার|এসি সার্ভিসিং|আইপিএস|গ্যাসের চুলা",
 medicare:"ওষুধ|ভেষজ ওষুধ|হোমিও|প্যাম্পার্স|বেবি আইটেম|কালোজিরা|সজনে পাতা গুঁড়া|প্রেশার মেশিন",
 boighor:"বই|খাতা কলম|খেলনা|জায়নামাজ|কোরআন শরীফ|টুপি|স্টেশনারি|toy",
 cakehouse:"কেক|ফুল|গিফট আইটেম|বেলুন|টেডি|জন্মদিনের সাজ|chocolate bouquet",
 dapperclub:"চশমার দোকান|ঘড়ি|সানগ্লাস|মানিব্যাগ|বেল্ট|আংটি|সেন্ট",
 bytebuild:"ল্যাপটপ|কম্পিউটার|প্রিন্টার|মাউস কিবোর্ড|সফটওয়্যার",
 powertech:"মোটর|সেলাই মেশিন|বাইকের পার্টস|গাড়ির পার্টস|ব্যাটারি|সোলার প্যানেল|টায়ার|হেলমেট|সাইকেল|রিকশার পার্টস|ড্রিল মেশিন",
 printpack:"প্রিন্টিং প্রেস|ভিজিটিং কার্ড|ব্যানার|টি শার্ট প্রিন্ট|প্যাকেট|পলিথিন",
 tour:"ট্যুর|হোটেল|ভিসা|ওমরাহ|রেন্ট এ কার|এয়ার টিকিট"};
const NOT = ["দাম কত?", "আমি ওয়েবসাইট নিতে চাই", "আমার ফেসবুক পেজে বিক্রি আছে", "আমার দোকান আছে, অনলাইনে আনতে চাই", "নতুন শুরু করব", "কিভাবে করব", "আপনি কি করেন", "তারপর কি করব", "তার নাম্বার দিন", "টাকা পান নাই", "রং পছন্দ না", "চা খান", "পাশে আছি", "Price", "হজম", "আমার আমাদের", "আমরা"];
const bad = []; let n = 0;
for (const [k, v] of Object.entries(G)) for (const w of v.split('|')) { n++; const r = pickDesigns(`${w} বিক্রি করি`).map((d) => d.key); if (r[0] !== k) bad.push(`${w}: wanted ${k}, got ${r.join(',') || 'nothing'}`); }
for (const t of NOT) { const r = pickDesigns(t); if (r.length) bad.push(`"${t}" is no goods, got ${r[0].key}`); }
if (bad.length) { console.error('Goods → wrong shop:\n' + bad.join('\n')); process.exit(1); }
console.log(`Goods: right shop for all ${n}`);
