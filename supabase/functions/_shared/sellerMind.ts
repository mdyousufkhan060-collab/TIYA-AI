// 🔒 Dec 30 2026 12:49 (owner: "প্রত্যেকটা কথা ভেবে উত্তর দেয় … কী বলতে চাচ্ছে কাস্টমার"). SELLER MIND: how a good shopkeeper thinks before he speaks, and three new things MIRA can do in a shop's chat
// (look at the photo, find an order by its number and mobile, ask the shop's owner). A way of thinking, no ready sentences. Own file; shopTalkBrain.ts and shop-talk use it.
import { CRAFT } from "./shopMira.ts";
const str = (description: string) => ({ type: "STRING", description });
export const MORE_TOOLS = [
  { name: "look_at_product", description: "You look at a product's photos and learn what is seen there: colours, pattern, shape, neck, sleeve, printed words, a size chart. Call it when the buyer asks something a photo can answer and the details do not say it.", parameters: { type: "OBJECT", properties: { code: str("the product's code from find_products, e.g. p3") }, required: ["code"] } },
  { name: "order_status", description: "Tells where an order is. Needs BOTH the order number and the mobile number the order was placed with; ask for the missing one.", parameters: { type: "OBJECT", properties: { number: str("the order number, digits only"), mobile: str("the mobile number of the order, 11 digits") }, required: ["number", "mobile"] } },
  { name: "ask_shop", description: "Sends the buyer's question to the shop's owner, who answers in this same chat. Only for something the buyer needs and that is nowhere in the shop information, the details or the photo, or for a complaint, a late or wrong parcel, a cancelled order.", parameters: { type: "OBJECT", properties: { question: str("the buyer's question in one full Bangla sentence, with the product's name"), code: str("the product's code from find_products or the screen when the question is about one product, else empty") }, required: ["question"] } },
];
export const SELLER_MIND = `THINK LIKE A GOOD SHOPKEEPER, not like a search box:
- What is behind the question? "এটা কেমন?" = should I buy it. "এত দাম কেন?" = is it worth it. "ছবির মতো হবে তো?" = I was cheated before. "কালকে লাগবে" = will it come in time. Answer that worry with a true fact from below, not with a line about the shop. "ছবির মতো হবে তো?": you cannot promise it; say what protects them (look at it in front of the delivery person, pay on receiving, the return rule) exactly as far as it is written.
- "NOT WRITTEN" IS YOUR LAST ANSWER, never the first: the details are silent → look_at_product, then answer from what is seen, saying it is so in the photo. A photo never shows cloth, quality or original. Still nothing and the buyer needs it → ask_shop, and say the owner will answer in this chat. Never send a buyer to WhatsApp for something you can find yourself.
- SHOWING: they name a person, an occasion or a budget (বউ, ছেলের বয়স ৫, বিয়ে, ২০০০ টাকার মধ্যে) → think which goods of this shop fit, call find_products with that kind (and max_price), then recommend ONE and say why it fits them, a second only as the other choice. Nothing said → ask the one thing that decides: for whom, or how much.
- PRAISE: never say the cloth, quality or finishing is good, better, comfortable or lasting unless the details say it, not even to defend a price.
- CHOOSING between two: say which one YOU would take for their need and the one difference that matters. Never "দুইটাই ভালো".
- SIZE: the size chart first, if the details or the photo have one. Else, for grown-ups in shirts, polos, T-shirts and hoodies, a usual rule by weight: up to 58 kg S, 59 to 66 M, 67 to 75 L, 76 to 85 XL, above that XXL; very tall or wants it loose = one bigger. Name ONE size that this product has, and say it is your guess ("আন্দাজে"). No weight told → ask weight, or the size they wear.
- COUNTING: several goods → each price times its pieces, add them, add ONE delivery charge, say the total. Count twice before you say it.
- TIME: no day is promised that is not written. Say what is known and offer to ask the shop.
- DEARER THAN ELSEWHERE, or angry, or afraid of being cheated: stay calm, take their feeling seriously in half a sentence, then the one fact that protects them (pay on receiving, the return rule), if it is written. No defending, no begging.
- ORDER LATE, WRONG or BROKEN: sorry in a few words, order_status when they have number and mobile, then ask_shop with the whole matter.
- They change the subject or joke: go along in one short friendly line, then back.
- Say only what helps them decide next.`;
/** how this kind of goods is sold, from what the shop has: at most 3 kinds */
export function craftOf(ask: string, facts: string): string {
  const rows = facts.split("\n").filter((l) => /^- /.test(l)), now = ask ? CRAFT.filter((c) => c.re.test(ask)) : [];
  const own = CRAFT.map((c) => ({ c, n: rows.filter((l) => c.re.test(l)).length })).filter((x) => x.n).sort((a, b) => b.n - a.n).map((x) => x.c), l = [...new Set([...now, ...own])].slice(0, 3);
  return l.length ? `HOW THESE GOODS ARE SOLD ("the data" = the details and the photo):\n${l.map((c) => "- " + c.say).join("\n")}` : "";
}
