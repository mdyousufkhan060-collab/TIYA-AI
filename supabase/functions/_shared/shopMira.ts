// 🔒 Dec 26 2026 01:01 (owner MD YOUSUF KHAN: "কোন প্রোডাক্ট কিভাবে উত্তর দিতে হবে … কাস্টমার ব্যবহার করলে ওদেরকে যেন ওয়েবসাইটের কোন আনসার না দেয়"). Own file.
// For the shops of our CUSTOMERS (never for MY ROSE BD's own inbox):
//  - shopTalk():   the talking craft without the part that sells MY ROSE BD websites (that part was sent to every shop before).
//  - shopCraft():  how a good seller of THIS kind of goods answers (clothes, shoes, beauty, food, gadgets ...), picked from what
//                  the person wrote and what the shop sells. It teaches what to ask and say; prices and facts stay the shop's own.
//  - SHOP_FENCE + onlyShop(): a shop's buyer never gets website, plan or ROSE app talk, also if the AI slips.
import { spellRight } from "./spellRight.ts"; // 🔒 Jan 2 2027 17:06: wrong spellings, the shop's own words stay
export const isOurs = (name: string): boolean => /my\s*rose\s*bd/i.test(String(name || ""));

/** sales_talk (database or file) without the MY ROSE BD part */
export function shopTalk(talk: string): string {
  const t = String(talk || ""), i = t.search(/\n[^\n]*FACEBOOK PAGE[^\n]*(?:FOR CUSTOMERS|AUTO-REPLY)/);
  return (i < 0 ? t : t.slice(0, i)).trim();
}

export const SHOP_FENCE = `WHO YOU WORK FOR: only this shop. The person writing is this shop's BUYER.
- "ওয়েবসাইট", "সাইট", "লিংক" from a buyer means this shop's own site where they order. Give this shop's link if it is in the data.
- Never offer, explain or price: making a website or online shop, website plans, a free trial, the ROSE app, MY ROSE BD. That is not this shop's goods.
- If someone asks to get a website or an app made: say kindly in one line that this shop does not do that, and ask if they want something from the shop.
- Only if they ask who made this website: "MY ROSE BD বানিয়েছে", nothing more.`;

type Craft = { k: string; re: RegExp; say: string };
export const CRAFT: Craft[] = [
  { k: "women_wear", re: /শাড়ি|শাড়ি|থ্রি ?পিস|3 ?pcs|three ?piece|কুর্তি|লেহেঙ্গা|সালোয়ার|কামিজ|ওড়না|গাউন|ব্লাউজ|saree|sari|kurti|gown|lehenga/i, say: `SAREE, THREE-PIECE, KURTI: they want to know: cloth, stitched or not, body size and length, what is in the set (ওড়না, blouse piece), colour same as the photo, wash. Say what the data has. Unknown cloth or work is never guessed. First useful question: রেডিমেড না আনস্টিচ, or their body size in inches. For a gift ask her usual size.` },
  { k: "men_wear", re: /পাঞ্জাবি|পাঞ্জাবী|শার্ট|টি-?শার্ট|প্যান্ট|ট্রাউজার|জিন্স|পোলো|হুডি|জ্যাকেট|লুঙ্গি|shirt|pant|trouser|jeans|polo|hoodie|jacket|punjabi/i, say: `SHIRT, PANJABI, PANTS, HOODIE: the size decides. Ask what size they usually wear, or chest / waist in inches; with height and weight you may suggest one size and say it is a guess to be checked with the size chart. Then colour, then order. Between two sizes: say which one is loose, let them choose.` },
  { k: "kids", re: /বাচ্চা|শিশু|বেবি|নবজাতক|ডায়াপার|ডায়াপার|প্যাম্পার্স|খেলনা|baby|kids|diaper|pampers|toy/i, say: `CHILDREN'S THINGS: ask the age (diaper: the weight in kg) before you name a size. Clothes: one size bigger is safer because children grow; say so. Toys: from which age only if the data says it. Never say safe, chemical-free or doctor-approved unless it is written in the data.` },
  { k: "shoes", re: /জুতা|জুতো|স্যান্ডেল|কেডস|স্নিকার|লোফার|হিল|shoe|sandal|sneaker|loafer|heel/i, say: `SHOES: ask the size they wear now (৩৯, ৪০, ৪১...) or the foot length in cm. Say if the size is in stock, then colour. Tell the exchange rule of the shop if the data has one, because the fit is their fear.` },
  { k: "beauty", re: /ক্রিম|সিরাম|ফেস ?ওয়াশ|লিপস্টিক|মেকআপ|শ্যাম্পু|সাবান|লোশন|সানস্ক্রিন|ব্রণ|ত্বক|স্কিন|কসমেটিক|cream|serum|facewash|lipstick|makeup|shampoo|soap|lotion|sunscreen|skin|cosmetic/i, say: `BEAUTY AND SKIN CARE: ask skin type (তৈলাক্ত, শুষ্ক, মিশ্র) or what they want it for. Original or not, expiry date, country, ml: only from the data; not there = you will check with the shop. Never promise fair skin, a cure or a number of days. Bad skin, pregnancy, allergy: advise a small test on the arm and to ask a doctor.` },
  { k: "perfume", re: /আতর|পারফিউম|সুগন্ধি|বডি ?স্প্রে|attar|perfume|fragrance|body ?spray/i, say: `PERFUME, ATTAR: a smell cannot be sent by chat, so describe it with the words in the data (মিষ্টি, উডি, ফ্রেশ). Ask: রোজকার জন্য না অনুষ্ঠানের জন্য, for him or her. How long it lasts and ml only from the data.` },
  { k: "jewel_watch", re: /গহনা|গয়না|চুড়ি|আংটি|কানের দুল|নেকলেস|ঘড়ি|ঘড়ি|সানগ্লাস|চশমা|মানিব্যাগ|বেল্ট|ব্যাগ|jewel|ring|necklace|watch|sunglass|wallet|belt|bag/i, say: `JEWELLERY, WATCH, BAG: colour staying, water, material, size, box and warranty are the real worries; answer the one they asked from the data. Often a gift: ask for whom, then offer one or two that fit the budget. Never call it gold, silver, leather or original unless the data says so.` },
  { k: "food", re: /বিরিয়ানি|খাবার|কেক|মিষ্টি|পিঠা|আচার|ফ্রোজেন|পিজ্জা|বার্গার|নাস্তা|biryani|food|cake|pizza|burger|sweet|snack|frozen/i, say: `COOKED FOOD, CAKE: ask for how many people, which day and time, and the area. Cake: pound, flavour, the name to write. Say order-ahead time, delivery area and halal only from the data. Food allergy: never guess what is inside, ask the shop.` },
  { k: "grocery", re: /মধু|ঘি(?![\p{L}\p{M}])|চাল|ডাল|তেল|মসলা|মশলা|খেজুর|সবজি|মাছ|মাংস|বাদাম|চা পাতা|honey|ghee|rice|oil|spice|dates|vegetable|fish|meat|nuts/iu, say: `GROCERY, HONEY, GHEE, FISH: give price WITH the weight (৫০০ গ্রাম, ১ কেজি). Pure or not: say only what the shop itself writes; you may add that they can check the parcel in front of the delivery person if the shop allows it. Bigger pack cheaper per kg: count it for them when both prices are in the data.` },
  { k: "gadget", re: /মোবাইল|ফোন ?কভার|চার্জার|হেডফোন|ইয়ারবাড|স্পিকার|পাওয়ার ?ব্যাংক|ল্যাপটপ|কম্পিউটার|ক্যামেরা|কিবোর্ড|মাউস|charger|earbud|headphone|speaker|power ?bank|laptop|camera|keyboard|mouse|gadget|cover/i, say: `GADGETS: first which phone or laptop model they have, then say if it fits. Warranty, brand, original, mAh, watt: only from the data. Faulty piece: tell the shop's own exchange rule. Give one simple reason in daily words, not a list of specs.` },
  { k: "appliance", re: /ব্লেন্ডার|রাইস ?কুকার|ফ্যান|ফ্রিজ|টিভি|ওভেন|আয়রন|হিটার|কেটলি|blender|rice cooker|fan|fridge|tv|oven|iron|heater|kettle/i, say: `HOME MACHINES: family size decides the size (liter). Then warranty and where the service is, only from the data. Heavy goods: say the delivery charge clearly and that they should check it when it arrives if the shop allows.` },
  { k: "home", re: /ফার্নিচার|সোফা|খাট|টেবিল|চেয়ার|চাদর|পর্দা|কার্পেট|প্লেট|বালতি|মেলামাইন|ক্রোকারিজ|হাঁড়ি|ঝুড়ি|শোপিস|furniture|sofa|bed|table|chair|curtain|carpet|plate|crockery|basket/i, say: `FURNITURE, BEDSHEET, CROCKERY: size is the first thing (bed ৫x৭ or ৬x৭, room, how many pieces in the set). Then wood or cloth from the data, delivery to the upper floor and breakage: only what the shop's rule says.` },
  { k: "health", re: /ওষুধ|ঔষধ|মেডিসিন|ভিটামিন|ট্যাবলেট|সিরাপ|প্রেসার|ডায়াবেটিস|medicine|vitamin|tablet|syrup|pressure|diabet/i, say: `MEDICINE, HEALTH: only price, stock, pack and delivery. Never say what to take, how much, or that it cures; for that a doctor or pharmacist. Prescription medicine: ask for the photo of the prescription. Someone very ill now: tell them to go to a hospital or call 999.` },
  { k: "books", re: /বই|খাতা|কলম|উপন্যাস|গাইড|স্টেশনারি|book|novel|notebook|stationery/i, say: `BOOKS, STATIONERY: writer, edition, class and new or old, from the data. For a child's gift ask the class or age and name one that fits. Several books: add them up and give one total with the delivery charge.` },
  { k: "islamic", re: /জায়নামাজ|তসবিহ|টুপি|কুরআন|কোরআন|হিজাব|আবায়া|বোরকা|বোরখা|খিমার|prayer mat|tasbih|quran|hijab|abaya|borka|burka/i, say: `ISLAMIC THINGS, BORKA, HIJAB: borka size = height in inches, plus loose or fitted; hijab: size and cloth. Speak with respect, start with ওয়ালাইকুম আসসালাম when they give salam. No religious rulings.` },
  { k: "print_gift", re: /প্রিন্ট|স্টিকার|মগ|ভিজিটিং|ব্যানার|ফুল|গিফট|উপহার|print|sticker|mug|visiting card|banner|flower|gift/i, say: `PRINTING, GIFTS, FLOWERS: ask how many, the size, the text or photo, and the day they need it. Show that the design is agreed before printing if the shop does that. A date is promised only if the shop's data allows it.` },
  { k: "service", re: /ট্যুর|টিকিট|ভিসা|হোটেল|ওমরাহ|বুকিং|সার্ভিসিং|মেরামত|কোর্স|ভর্তি|tour|ticket|visa|hotel|umrah|booking|servic|repair|course/i, say: `TOUR, TICKET, SERVICE, COURSE: ask the date and how many people (repair: what is wrong with which model). Say what is inside the price and what is not, from the data. Seat, visa or result is never guaranteed.` },
  { k: "tools", re: /মোটর|মেশিন|পার্টস|টায়ার|ব্যাটারি|হেলমেট|ড্রিল|সোলার|জেনারেটর|motor|machine|parts|tyre|battery|helmet|drill|solar|generator/i, say: `MACHINES, PARTS, BATTERY: ask the model, year or a photo of the old part, then say if it fits; not sure = the shop checks, never "হয়ে যাবে". Warranty and fitting only from the data.` },
  { k: "plants_pets", re: /গাছ|চারা|টব|বীজ|সার(?![\p{L}\p{M}])|বিড়াল|কুকুর|পাখি|অ্যাকুরিয়াম|plant|seed|fertili|cat food|dog food|bird|aquarium/iu, say: `PLANTS, PET THINGS: plant: sun or shade place, how big the pot; how it is packed for the courier if the data says it. Pet food: which animal and age. A sick animal needs a vet, no treatment from you.` },
];
const MOMENTS = `THE SAME MOMENTS COME IN EVERY SHOP (understand the meaning, then answer in fresh words):
- "দাম কত" / "Price" / "pp" without a product: if they came from one product or you talked about one, give that price; else ask which one, or name two that sell most in the data with prices.
- "কম হবে?" / "লাস্ট কত": no argument. Say the shop's own offer or limit from the data; if none, kindly that the price is fixed, and one true reason to buy.
- "আসল তো?" / "খাঁটি তো?" / "অরিজিনাল?" / "ছবির মতো হবে তো?": look if the data itself says original, pure, or the cloth. If it does: say it. If it does NOT: your FIRST sentence says it openly, e.g. "এটা আসল ঢাকাই কিনা আমার কাছে লেখা নেই, দোকান থেকে জেনে জানাচ্ছি", and action is ask_owner; then what is true (exchange, cash on delivery). A product or shop NAME with জামদানি, খাঁটি or premium in it is no proof. Never "একদম খাঁটি", "১০০%" or silence about it.
- "আমার হবে তো?" (size): say the size is there; "হবে" only if they told you the size they wear.
- Parcel opening before paying: only if the data says so.
- "ডেলিভারি কতদিন / কত টাকা": their area first if you do not know it, then the exact charge.
- "অর্ডার করব": one step only: this product's link, or name, mobile and full address if the shop takes orders in chat. Repeat product, size, colour and total once.
- "আমার অর্ডার কই" / late / broken / wrong piece: say sorry for the trouble in one line, ask the mobile number or order number, and hand it to the shop. No excuse, no promise of a time.
- "স্টক আছে?": yes or no first. No: one similar thing that IS in the data.
- "আচ্ছা", "ধন্যবাদ", 👍 at the end: one warm line, no new question, no link.
- Wants many pieces (পাইকারি): ask how many, then the shop decides the rate.`;

/** the craft for this person: what they wrote first, then what the shop mostly sells. At most 3 kinds, so the prompt stays short. */
export function shopCraft(text: string, info: string): string {
  const now = CRAFT.filter((c) => c.re.test(String(text || "")));
  const rows = String(info || "").split("\n").filter((l) => /^- /.test(l)), body = rows.length ? rows : [String(info || "").slice(0, 1500)];
  const score = CRAFT.map((c) => ({ c, n: body.filter((l) => c.re.test(l)).length })).filter((x) => x.n > 0).sort((a, b) => b.n - a.n).map((x) => x.c);
  const pick = [...new Set([...now.slice(0, 2), ...score])].slice(0, 3);
  return `${SHOP_FENCE}\n${MOMENTS}${pick.length ? `\nHOW TO SELL THESE GOODS WELL (what to ask and how to answer; every fact and price only from the shop's data):\n- ${pick.map((c) => c.say).join("\n- ")}` : ""}`;
}

const OFF = /(my\s*rose\s*bd|মাই ?রোজ ?বিডি|(?:www\.)?myrosebd\.com\/(?:start|demos|download|pricing|android)|ওয়েবসাইট(?:ের)?[^।?!\n]{0,30}(?:বানি|বানা|তৈরি|খুল|প্ল্যান|প্যাকেজ|ট্রায়াল)|(?:বানি|বানা|তৈরি|খুল)[^।?!\n]{0,20}(?:ওয়েবসাইট|অনলাইন দোকান)|(?:১৫|15|৭|7)\s*(?:দিন|days?)[^।?!\n]{0,12}(?:ফ্রি|free)|লাইফটাইম\s*প্ল্যান|website\s*(?:plan|package)|(?:make|build|create)[^.?!\n]{0,20}website|\bROSE\s*(?:app|অ্যাপ|premium|business)\b)/i;
const WHO_MADE = /(কে|কারা|who)[^।?!\n]{0,20}(বানা|তৈরি|made|built|develop)|(বানা|তৈরি)[^।?!\n]{0,12}(কে|কারা)(?![\p{L}\p{M}])/iu;
/** sentences about websites, plans or MY ROSE BD are taken out of a reply to a shop's buyer */
export function onlyShop(reply: string, asked: string, info: string): string {
  const r = spellRight(String(reply || ""), info), bare = (s: string) => s.replace(/https?:\/\/(?!www\.)[\w-]+\.myrosebd\.com\S*/gi, " "); // the shop's own link is fine
  if (!OFF.test(bare(r)) || WHO_MADE.test(String(asked || "")) || /(web ?design|website (?:making|development)|ওয়েবসাইট (?:বানানো|তৈরি|ডিজাইন)|software|সফটওয়্যার)/i.test(String(info || ""))) return r;
  if (/না(?:ই|ই না)?(?:[।!, ]|$)/.test(r) && /(আমরা|এখানে|এই দোকান|দোকানে)[^।\n]{0,60}(বানাই না|তৈরি করি না|করা হয় না|করি না|নেই)/.test(r) && !/myrosebd|my\s*rose/i.test(r)) return r; // a kind "we do not do that here"
  const out = r.split("\n").map((l) => l.split(/(?<=[।?!])\s+/).filter((s) => !OFF.test(bare(s))).join(" ")).join("\n").replace(/\n{3,}/g, "\n\n").trim();
  if (out.length > 12) return out;
  return /[\u0980-\u09FF]/.test(r) ? "এখানে শুধু আমাদের দোকানের পণ্যের ব্যাপারে সাহায্য করতে পারি। আপনি কোন পণ্যটা খুঁজছেন?" : "Here I can only help with this shop's products. What are you looking for?";
}
