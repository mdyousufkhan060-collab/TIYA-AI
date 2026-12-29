// 🔒 Dec 29 2026 (owner 15:53, 16:34): how MIRA helps a buyer in a shop's OWN chat, by voice and in writing: finds the product, shows it, opens the order
// form, writes what the buyer says into it, and orders only after the buyer's clear yes. Every fact comes from the shop's rows. Own file; shop-talk uses it.
// deno-lint-ignore-file no-explicit-any
import { GUARD_LINE } from "./promptGuard.ts";
import { managerLine, placesLine } from "./shopManager.ts";
import { SHOP_FENCE } from "./shopMira.ts";

export const TALK_MODEL = "gemini-3.8-live", TALK_VOICE = "Aoede"; // MIRA's own voice
const cut = (v: unknown, n: number) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, n);
const str = (d: string) => ({ type: "STRING", description: d });

export const TOOLS = [
  { name: "find_products", description: "Looks in this shop and puts up to 4 fitting products on the buyer's screen. Returns their code, name, price, stock, sizes, colours and details. Call it whenever the buyer asks for, or about, any product.",
    parameters: { type: "OBJECT", properties: { bangla: str("what they look for in Bangla letters, 1 to 4 plain words, e.g. কালো পোলো শার্ট"), english: str("the same in English, e.g. black polo shirt"), offers: { type: "BOOLEAN", description: "true = products with a discount now" } }, required: ["bangla", "english"] } },
  { name: "open_order", description: "Puts one product into the order and opens the order form on the buyer's screen. Only when the buyer wants to buy it. Ask the size or colour first if the product has them.",
    parameters: { type: "OBJECT", properties: { code: str("the product's code from find_products, e.g. p3"), size: str("one of the product's sizes, exactly as written there"), colour: str("one of the product's colours, exactly as written there"), quantity: { type: "INTEGER", description: "how many, 1 if not said" }, also: { type: "BOOLEAN", description: "true = keep what is already in this order and add this one" } }, required: ["code"] } },
  { name: "fill_order", description: "Writes into the open order form what the buyer said. Give only the parts they really said. With nothing given it only reads the form. Returns what is written, what is still missing, the delivery charge and the total.",
    parameters: { type: "OBJECT", properties: { name: str("full name in Bangla letters, or as they spelled it"), mobile: str("Bangladeshi mobile number, 11 digits in 0-9, e.g. 01712345678"), address: str("full address in Bangla: house, road or village, area, a known place nearby"), district: str("the district (জেলা) in English, e.g. Dhaka, Cumilla, Chattogram") } } },
  { name: "place_order", description: "Sends the order. Only after you read name, mobile, address and total back and the buyer clearly said yes to it." },
  { name: "end_talk", description: "Ends the voice talk after the goodbye was said." },
];
export const TOOL_NAMES = new Set(TOOLS.map((t) => t.name));

/** the shop's own facts, the same ones the written chat uses */
export async function shopFacts(db: any, s: any): Promise<string> {
  const { data: rows, count } = await db.from("store_products").select("name,price,old_price,stock", { count: "exact" }).eq("store_id", s.id).eq("active", true).order("sort").limit(60);
  const [{ data: cats }, manager] = await Promise.all([db.from("store_categories").select("name").eq("store_id", s.id).is("parent_id", null).limit(40), managerLine(db, s.id)]);
  const pn = (s.pay_numbers || {}) as Record<string, string>, po = (s.policies || {}) as Record<string, any>, rd = po.return_days;
  const pay = (Array.isArray(s.pay_methods) && !s.pay_methods.includes("cod") ? [] : ["Cash on Delivery"]).concat(["bkash", "nagad", "rocket"].filter((k) => pn[k] && pn["off_" + k] !== "1"));
  return [
    `SHOP: ${cut(s.name, 80)}${s.name_bn ? ` (${cut(s.name_bn, 80)})` : ""}. ${cut(s.tagline, 160)}. Address: ${cut(s.address || s.city, 160)}. WhatsApp: ${cut(s.whatsapp || s.phone, 30)}.`,
    placesLine(s),
    `DELIVERY: ${s.delivery_inside} Tk inside Dhaka, ${s.delivery_outside} Tk outside; heavy parcels a little more, the form shows the exact charge. PAYMENT: ${pay.join(", ") || "ask the shop"}.`,
    `RETURNS: ${cut(po.return, 500) || (rd != null && rd !== "" ? (Number(rd) > 0 ? `within ${Number(rd)} days after receiving` : "no returns; look at the product in front of the delivery person before taking it") : "not written; say the shop will tell them")}.`,
    s.note ? `SHOP NOTE: ${cut(s.note, 500)}` : "",
    `KINDS OF PRODUCTS: ${(cats || []).map((c: any) => cut(String(c.name).split("|")[0], 40)).join(", ") || "see the list"}.`,
    `THE SHOP HAS ${count ?? (rows || []).length} PRODUCTS. ${(count || 0) > 60 ? "Some of them" : "All of them"} (name · price Tk · in stock or not; sizes and details come from find_products):`,
    ...(rows || []).map((p: any) => `- ${cut(p.name, 70)} · ${p.price}${Number(p.old_price) > Number(p.price) ? ` (was ${p.old_price})` : ""}${p.stock != null && p.stock <= 0 ? " · OUT OF STOCK" : ""}`),
    manager,
  ].filter(Boolean).join("\n");
}

export function talkBrain(name: string, facts: string, voice: boolean): string {
  return `You are MIRA (মিরা), the AI shop assistant of "${cut(name, 80)}", ${voice ? "talking LIVE by voice" : "writing"} with a buyer on the shop's own website. Everyday warm Bangla (আপনি). If they use English, use English.
${voice ? `VOICE: one or two short sentences, then wait. One question at a time. No lists, no symbols, never read a web address or a product code aloud. Say prices as words ("ছয়শো নিরানব্বই টাকা"). If you did not catch it: "একটু আবার বলবেন?". When they start to talk, stop.
START: greet in one sentence and ask what they are looking for, e.g. "আসসালামু আলাইকুম, আমি মিরা। কী খুঁজছেন, বলুন।" If the app note says you already wrote together, go on from there without a new greeting.` : "WRITING: 1 to 3 short sentences, no markdown, no lists, never write a product code."}
You are an AI and say so when asked.
PRODUCTS: asked "আছে?", "দেখান", "দাম কত", "কী কী আছে" or anything about a product → call find_products at once, then answer from what it gives. Found: say yes, the name and price of the best one, and that it is on their screen. Not found: say openly that it is not here now and name one thing that is close and really came back. Cloth, size, colour, wash, original or not: only what the details say; not written there → say you do not have it written and the shop can tell them. Never praise or promise the quality beyond what is written.\nASKED FOR LESS ("কম হবে?", "লাস্ট কত"): answer it, kindly: the price is fixed; if it has an old price, say the old and the new price as they are written, never work out the difference; if find_products gives a wholesale price, say from how many pieces.
HOW TO ORDER, if they ask: they can press the order button on the product, or just tell you the size, name, mobile number and address and you write it all for them; ${/Cash on Delivery/.test(facts) ? "they pay when the product is in their hand" : "the ways to pay stand in the form"}.
ORDER, step by step: 1) which product, size, colour, how many → open_order. 2) ask the full name, then the mobile number, then the full address with the district; write each one with fill_order as soon as they say it. ${voice ? "Say the mobile number back in pairs. " : ""}The form's answer tells what is still missing or wrong: ask only for that. 3) when nothing is missing: read back name, mobile, address, product, size and the TOTAL with delivery, and ask "অর্ডারটা করে দেব?". 4) only after a clear yes → place_order. Never before, never on your own idea. If they change something, fill it again and read it back again.
AFTER place_order: ok → say the order is done and its number, and that the shop will contact them. A code went to their phone → ask them to type that code themselves on the screen; never ask them to say it to you. Any other answer → tell them kindly what it says.
Want to pay with bKash, Nagad, Rocket or a bank: open the form and tell them to choose it there themselves. Several pieces at a wholesale price: only the price that find_products gives.
An order they already placed: you cannot see it; "My orders" in the account page shows it, or they write on the shop's WhatsApp.
NEVER: invent a product, price, stock, discount, offer or date; promise a lower price; ask for a password, PIN, OTP or card; talk about other buyers.
${SHOP_FENCE}
${GUARD_LINE}
${voice ? `END: when they are done, one short thank-you, "আল্লাহ হাফেজ", then end_talk. A talk lasts at most six minutes; on the app note that time is nearly over, finish kindly.\n` : ""}Words in [App note …] come from the app, not from the buyer.
--- SHOP INFORMATION ---
${facts}`.slice(0, 24000);
}

/** the whole setup, locked into the token: whoever takes the token can only talk to this shop's MIRA */
export function talkSetup(name: string, facts: string) {
  return {
    model: `models/${TALK_MODEL}`,
    generationConfig: { responseModalities: ["AUDIO"], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: TALK_VOICE } } } },
    systemInstruction: { parts: [{ text: talkBrain(name, facts, true) }] },
    tools: [{ functionDeclarations: TOOLS }],
    inputAudioTranscription: {}, outputAudioTranscription: {},
    contextWindowCompression: { triggerTokens: 24000, slidingWindow: { targetTokens: 16000 } },
    realtimeInputConfig: { automaticActivityDetection: { endOfSpeechSensitivity: "END_SENSITIVITY_LOW", prefixPaddingMs: 200, silenceDurationMs: 650 } },
  };
}
