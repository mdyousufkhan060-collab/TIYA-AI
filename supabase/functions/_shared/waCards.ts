// 🔒 WHATSAPP CARDS (owner MD YOUSUF KHAN, Dec 17 2026: "হোয়াটসঅ্যাপে … মেসেঞ্জারে যেরকম দেখতে পারে ওরকম যেন দেখা যায়").
// WhatsApp "interactive media carousel" (a normal reply inside the 24 h window, no template): 2–10 swipe cards, each
// with a picture, a short text (≤160) and ONE link button (≤20 letters). Replaces the old "+ / View items" catalog list.
// Same product choice as Messenger (msgrProducts.ts). Own file; used by wa-shop and (when the number is live) the
// WhatsApp webhook. Real products and prices only.
import { pickInStore, priceLine, introLine } from "./msgrProducts.ts";
import { designList, OUR_ALL } from "./shopPicker.ts";

type Card = { img: string; text: string; label: string; url: string };

/** the WhatsApp message body (type interactive / carousel) from 2–10 cards */
export function waCarousel(to: string, body: string, cards: Card[]) {
  const cs = cards.slice(0, 10);
  return {
    messaging_product: "whatsapp", recipient_type: "individual", to, type: "interactive",
    interactive: {
      type: "carousel",
      body: { text: body.slice(0, 1024) },
      action: {
        cards: cs.map((c, i) => ({
          card_index: i, type: "cta_url",
          header: { type: "image", image: { link: c.img } },
          body: { text: c.text.slice(0, 160) },
          action: { name: "cta_url", parameters: { display_text: c.label.slice(0, 20), url: c.url } },
        })),
      },
    },
  };
}

/** a shop's products as WhatsApp cards (null = no shop / nothing; a single product gets the "দোকান দেখুন" card as 2nd) */
export async function waProductCards(db: any, store: any, to: string, text: string) {
  const r = await pickInStore(db, store, text);
  if (!r) return null;
  const cards: Card[] = r.list.map((p: any) => ({
    img: p.images[0], text: `*${String(p.name).slice(0, 80)}*\n${priceLine(p)}`,
    label: p.stock === 0 ? "বিস্তারিত দেখুন" : "অর্ডার করুন", url: `${r.base}/#p/${p.id}`,
  }));
  if (cards.length < 2) cards.push({ img: r.list[0].images[0], text: `*${r.name}*\nসব পণ্য দেখুন`, label: "দোকান দেখুন", url: r.base });
  return waCarousel(to, introLine(r), cards);
}

/** MY ROSE BD: the demo designs that fit their business, as WhatsApp cards (null = business not recognised) */
export function waDesignCards(to: string, text: string) {
  const d = designList(text);
  if (!d) return null;
  const cards: Card[] = d.map((x) => ({ img: x.img, text: `*${x.name}*\n${x.what} · দোকানে ঢুকে নিজে কিনে দেখুন`, label: "ডিজাইন দেখুন", url: x.url }));
  cards.push({ img: OUR_ALL.img, text: `*সব ${OUR_ALL.count}টা ডিজাইন*\nএক জায়গায় সব দোকান`, label: "সব ডিজাইন", url: OUR_ALL.url });
  return waCarousel(to, "আপনার ব্যবসার সাথে মিলিয়ে এই ডিজাইনগুলো দেখুন 😊 ১৫ দিন একদম ফ্রি — পছন্দ হলে এখানেই জানান, আমরা সাজিয়ে দেব।", cards);
}
