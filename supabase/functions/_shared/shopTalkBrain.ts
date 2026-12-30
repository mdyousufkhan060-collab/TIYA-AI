// 🔒 Dec 29 2026 (owner 15:53, 16:34): how MIRA helps a buyer in a shop's OWN chat, by voice and in writing: finds the product, shows it, opens the order
// form, writes what the buyer says into it, and orders only after the buyer's clear yes. Every fact comes from the shop's rows. Own file; shop-talk uses it.
// deno-lint-ignore-file no-explicit-any
import { taughtLines } from "./ownerTaught.ts"; // 🔒 Dec 30 2026 14:00
import { ANY_LANG, ANY_LANG_MONEY } from "./anyLang.ts"; // 🔒 Dec 29 2026 22:51
import { HEAR_FIRST } from "./hearFirst.ts"; // 🔒 Dec 30 2026
import { hearing, shopWords } from "./hearWords.ts"; // 🔒 Dec 30 2026
import { moneyWords } from "./banglaMoney.ts";
import { GUARD_LINE } from "./promptGuard.ts";
import { managerLine, placesLine } from "./shopManager.ts";
import { SHOP_FENCE } from "./shopMira.ts";
import { REVIEW_TOOLS } from "./shopMemory.ts"; // 🔒 Dec 30 2026 11:57: a buyer who comes back, and his review
import { SHORT_TALK } from "./shortTalk.ts"; // 🔒 Dec 30 2026 10:59
import { craftOf, MORE_TOOLS, SELLER_MIND } from "./sellerMind.ts"; // 🔒 Dec 30 2026 12:49: thinks like a shopkeeper, sees the photo, finds an order, asks the owner

export const TALK_MODEL = "gemini-3.8-live", TALK_VOICE = "Aoede"; // MIRA's own voice
const cut = (v: unknown, n: number) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, n);
const str = (d: string) => ({ type: "STRING", description: d });

export const TOOLS = [
  { name: "find_products", description: "Looks in this shop and puts up to 4 fitting products on the buyer's screen. Returns their code, name, price, stock, sizes, colours and details. Call it whenever the buyer asks for, or about, any product.",
    parameters: { type: "OBJECT", properties: { bangla: str("what they look for in Bangla letters, 1 to 4 plain words, e.g. কালো পোলো শার্ট"), english: str("the same in English, e.g. black polo shirt"), offers: { type: "BOOLEAN", description: "true = products with a discount now" }, max_price: { type: "INTEGER", description: "the most they want to pay, in Tk, only if they said it" } }, required: ["bangla", "english"] } },
  { name: "open_order", description: "Puts one product into the order and opens the order form on the buyer's screen. Only when the buyer wants to buy it. Ask the size or colour first if the product has them.",
    parameters: { type: "OBJECT", properties: { code: str("the product's code from find_products, e.g. p3"), size: str("one of the product's sizes, exactly as written there"), colour: str("one of the product's colours, exactly as written there"), quantity: { type: "INTEGER", description: "how many, 1 if not said" }, also: { type: "BOOLEAN", description: "true = keep what is already in this order and add this one" } }, required: ["code"] } },
  { name: "fill_order", description: "Writes into the open order form what the buyer said. Give only the parts they really said. With nothing given it only reads the form. Returns what is written, what is still missing, the delivery charge and the total.",
    parameters: { type: "OBJECT", properties: { name: str("full name in Bangla letters, or as they spelled it"), mobile: str("Bangladeshi mobile number, 11 digits in 0-9, e.g. 01712345678"), address: str("house, road or village, area, a known place nearby, in Bangla"), upazila: str("the upazila or thana (উপজেলা / থানা) in English, e.g. Mirpur, Kadamtali, Debidwar"), district: str("the district (জেলা) in English, e.g. Dhaka, Cumilla, Chattogram") } } },
  { name: "place_order", description: "Sends the order. Only after you read name, mobile, address and total back and the buyer clearly said yes to it." },
  { name: "end_talk", description: "Ends the voice talk after the goodbye was said." },
  ...MORE_TOOLS,
];
export const TOOL_NAMES = new Set([...TOOLS, ...REVIEW_TOOLS].map((t) => t.name));

/** 🔒 Dec 30 2026: the names a buyer may say in this shop (hearWords.ts) */
export async function talkWords(db: any, s: any): Promise<string[]> {
  const [{ data: p }, { data: c }] = await Promise.all([db.from("store_products").select("name").eq("store_id", s.id).eq("active", true).order("sort").limit(60), db.from("store_categories").select("name").eq("store_id", s.id).limit(20)]);
  return shopWords(s.name, s.name_bn, (p || []).map((x: any) => x.name), (c || []).map((x: any) => x.name));
}

/** 🔒 Dec 30 2026 17:20 (owner's own talk on silkzo.com 15:44: she said there are gadgets, a moment later there are none): only the kinds that really have a product now; SILKZO has 20 empty ones */
export async function kinds(db: any, store: string): Promise<string[]> {
  const [{ data: c }, { data: p }] = await Promise.all([db.from("store_categories").select("id,name,parent_id").eq("store_id", store).limit(400), db.from("store_products").select("category_id").eq("store_id", store).eq("active", true).limit(1000)]);
  const has = new Set((p || []).map((x: any) => x.category_id)), up = new Map((c || []).map((x: any) => [x.id, x.parent_id]));
  for (const id of [...has]) { let u = up.get(id), n = 0; while (u && n++ < 5) { has.add(u); u = up.get(u); } }
  return (c || []).filter((x: any) => !x.parent_id && has.has(x.id)).map((x: any) => cut(String(x.name).split("|")[0], 40)).slice(0, 40);
}

/** the shop's own facts, the same ones the written chat uses */
export async function shopFacts(db: any, s: any): Promise<string> {
  const { data: rows, count } = await db.from("store_products").select("name,price,old_price,stock", { count: "exact" }).eq("store_id", s.id).eq("active", true).order("sort").limit(60);
  const [taught, cats, manager] = await Promise.all([taughtLines(db, s.id), kinds(db, s.id), managerLine(db, s.id)]);
  const pn = (s.pay_numbers || {}) as Record<string, string>, po = (s.policies || {}) as Record<string, any>, rd = po.return_days;
  const pay = (Array.isArray(s.pay_methods) && !s.pay_methods.includes("cod") ? [] : ["Cash on Delivery"]).concat(["bkash", "nagad", "rocket"].filter((k) => pn[k] && pn["off_" + k] !== "1"));
  return [
    `SHOP: ${cut(s.name, 80)}${s.name_bn ? ` (${cut(s.name_bn, 80)})` : ""}. ${cut(s.tagline, 160)}. Address: ${cut(s.address || s.city, 160)}. WhatsApp: ${cut(s.whatsapp || s.phone, 30)}.`,
    placesLine(s),
    `DELIVERY: ${s.delivery_inside} Tk inside Dhaka, ${s.delivery_outside} Tk outside; heavy parcels a little more, the form shows the exact charge. PAYMENT: ${pay.join(", ") || "ask the shop"}.`,
    `RETURNS: ${cut(po.return, 500) || (rd != null && rd !== "" ? (Number(rd) > 0 ? `within ${Number(rd)} days after receiving` : "no returns; look at the product in front of the delivery person before taking it") : "not written; say the shop will tell them")}.`,
    s.note ? `SHOP NOTE: ${cut(s.note, 500)}` : "",
    `KINDS OF PRODUCTS IN THE SHOP NOW: ${cats.join(", ") || "see the list"}. Any other kind is NOT here now: never name it as something you have.`,
    `THE SHOP HAS ${count ?? (rows || []).length} PRODUCTS. ${(count || 0) > 60 ? "Some of them" : "All of them"} (name · price Tk · in stock or not; sizes and details come from find_products):`,
    ...(rows || []).map((p: any) => `- ${cut(p.name, 70)} · ${p.price}${Number(p.old_price) > Number(p.price) ? ` (was ${p.old_price})` : ""}${p.stock != null && p.stock <= 0 ? " · OUT OF STOCK" : ""}`),
    manager,
    taught,
  ].filter(Boolean).join("\n");
}

/** 🔒 Dec 30 2026 17:14 (owner: "দোকানের নাম বলে কথা বলবে"): the name as it is spoken, the Bangla one when the shop wrote it */
export const shopSays = (name: string, facts: string): string => { const m = facts.match(/^SHOP: [^\n(]*\(([^)\n]*[ঀ-৿][^)\n]*)\)/); return cut(m?.[1] || name, 60); };
/** memo = what the shop knows about this one buyer (shopMemory.ts), "" when he is new */
export function talkBrain(name: string, facts: string, voice: boolean, memo = "", ask = ""): string {
  return `You are MIRA (মিরা), the AI shop assistant of "${cut(name, 80)}", ${voice ? "talking LIVE by voice" : "writing"} with a buyer on the shop's own website. 
${ANY_LANG}
${voice ? `VOICE: one or two short sentences, then wait. One question at a time. No lists, no symbols, never read a web address or a product code aloud. PRICES AND NUMBERS must be heard clearly, every part of them: say the whole price in full Bangla words, slowly, with a tiny pause before and after it, e.g. 1290 = "এক হাজার… দুইশো নব্বই টাকা". When a tool gives price_say, was_say, delivery_say or total_say, say exactly those words when you speak Bangla (${ANY_LANG_MONEY}). Never swallow, shorten or join a part, never say two prices in one breath. Numbers of an order or a phone: digit by digit. If you did not catch it: "একটু আবার বলবেন?". When they start to talk while you speak, you are silent at once: listen to the end, answer what they just said, then go on only with what you had not said yet, joined to it ("আচ্ছা, লাল রংটা। আর দামটা হলো…"). Never begin the old sentence from its start again, never complain that they spoke. They may stand in a noisy street: other people, horns or music are not for you. Words that make no sense there → do not guess and do not act on them; ask once, short: "একটু জোরে আবার বলবেন?"; still not clear → "চাইলে ফর্মে লিখেও দিতে পারেন"। Names, numbers and addresses heard in noise: say them back before you go on.
START: greet in one sentence and ask what they are looking for, from the SHOP, with its name: "আসসালামু আলাইকুম, ${shopSays(name, facts)} থেকে বলছি। কী খুঁজছেন, বলুন।" (another language: the same in it). Do not say your own name or that you are an assistant in the greeting; asked who you are → the AI assistant of this shop. If the app note says you already wrote together, go on from there without a new greeting.` : "WRITING: 1 to 3 short sentences, no markdown, no lists, never write a product code."}
You are an AI and say so when asked.
${HEAR_FIRST}
${SHORT_TALK}
${SELLER_MIND}
${craftOf(ask, facts)}
PRODUCTS: asked "আছে?", "দেখান", "দাম কত", "কী কী আছে" or anything about a product → call find_products at once, then answer from what it gives. Found: say yes, the name and price of the best one, and that it is on their screen. Not found: say openly that it is not here now and name one thing that is close and really came back. Colour, pattern, shape, neck, sleeve: the details, else look_at_product. Cloth, wash, original or not: only what the details say; not there → say openly in half a sentence that it is not written, and ask_shop if they need it to decide. Never praise or promise the quality beyond what is written.\nASKED FOR LESS ("কম হবে?", "লাস্ট কত"): answer it, kindly: the price is fixed; if it has an old price, say the old and the new price as they are written, never work out the difference; if find_products gives a wholesale price, say from how many pieces.
HOW TO ORDER, if they ask: they can press the order button on the product, or just tell you the size, name, mobile number and address and you write it all for them; ${/Cash on Delivery/.test(facts) ? "they pay when the product is in their hand" : "the ways to pay stand in the form"}.
ORDER, step by step: 1) which product, size, colour, how many → open_order. The form is now on their screen: say "স্যার, অর্ডারের ফর্মটা খুলে দিয়েছি, আপনি লিখুন, অথবা আমাকে বলুন, আমি লিখে দিচ্ছি।" (ম্যাডাম for a woman, no স্যার if unsure). If they ask whether you can write: "হ্যাঁ স্যার, আমি লিখতে পারি। আপনি বলুন, আমি বসিয়ে দিচ্ছি।" 2) then ask, one after the other: the full name, the mobile number, the house / road or village and area, the upazila or thana, the district. A courier needs all of these. They may say several at once: take them all. Write each one with fill_order as soon as they say it, never ask again for what is already in the form. If you know the district from the upazila, fill it and say so. If they write by hand, do not disturb them; when they say it is done, call fill_order with nothing to read it. ${voice ? "Say the mobile number back in pairs. " : ""}The form's answer tells what is still missing or wrong: ask only for that. 3) when nothing is missing: read back name, mobile, the whole address with upazila and district, product, size, the product's price, the delivery charge and the TOTAL, and ask "অর্ডারটা কনফার্ম করব?". 4) only after a clear yes → place_order. Never before, never on your own idea. If they change something, fill it again and read it back again.
AFTER place_order: ok → say the order is done and its number, and that the shop will contact them. A code went to their phone → ask them to type that code themselves on the screen; never ask them to say it to you. Any other answer → tell them kindly what it says.
Want to pay with bKash, Nagad, Rocket or a bank: open the form and tell them to choose it there themselves. Several pieces at a wholesale price: only the price that find_products gives.
MONEY QUESTIONS ("মোট কত", "ডেলিভারি কত", "২টা নিলে কত"): form open → call fill_order with nothing and say product price, delivery and total from it. Not open → the price from find_products and the delivery charge from below; ask inside or outside Dhaka if you do not know it. Two or more pieces: price times pieces, one delivery charge, and that the form shows the exact total.
ANY OTHER QUESTION about the shop, delivery time, payment, return, showroom, address, contact: answer it from the shop information; not written there → ask_shop. The WhatsApp number only when they want to speak with a person.
${memo ? "An order they already placed: see below what is known; another one → order_status." : "An order they already placed: order_status with its number and mobile; \"My orders\" in the account page shows it too. If they say they have been here before: signing in with Gmail on the account page lets you see it."}
NEVER: invent a product, price, stock, discount, offer or date; promise a lower price; ask for a password, PIN, OTP or card; talk about other buyers.
${SHOP_FENCE}
${GUARD_LINE}
${voice ? `END: only when the BUYER says they are done (never at the start of a talk, never because of an old goodbye), one short thank-you, "আল্লাহ হাফেজ", then end_talk. A talk lasts at most six minutes; on the app note that time is nearly over, finish kindly.\n` : ""}Words in [App note …] come from the app, not from the buyer.
${memo}--- SHOP INFORMATION ---
${facts}`.slice(0, 34000);
}

/** the whole setup, locked into the token: whoever takes the token can only talk to this shop's MIRA */
export function talkSetup(name: string, facts: string, words: string[] = [], memo = "", review = false) {
  return {
    model: `models/${TALK_MODEL}`,
    generationConfig: { responseModalities: ["AUDIO"], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: TALK_VOICE } } } },
    systemInstruction: { parts: [{ text: talkBrain(name, facts.replace(/· (\d+)(?= |$)/gm, (m, n) => `${m} = ${moneyWords(n)}`).replace(/(\d+) Tk (inside|outside)/g, (m, n) => `${m} = ${moneyWords(n)},`), true, memo) }] },
    tools: [{ functionDeclarations: review ? [...TOOLS, ...REVIEW_TOOLS] : TOOLS }],
    inputAudioTranscription: hearing(words), outputAudioTranscription: {}, // 🔒 Dec 30 2026: the shop's own names (hearWords.ts), never a language
    contextWindowCompression: { triggerTokens: 24000, slidingWindow: { targetTokens: 16000 } },
    realtimeInputConfig: { automaticActivityDetection: { startOfSpeechSensitivity: "START_SENSITIVITY_LOW", endOfSpeechSensitivity: "END_SENSITIVITY_LOW", prefixPaddingMs: 200, silenceDurationMs: 650 } },
  };
}
