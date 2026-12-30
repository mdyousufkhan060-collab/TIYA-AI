// 🔒 Dec 30 2026 11:57-11:58 (owner): MIRA remembers a buyer who comes back (same browser or signed in with Gmail), however long ago, and asks a real buyer for a review.
// Everything comes from _shop_memory (migration 20261230_shop_memory.sql): only the one person in front of her, never an address, a phone, or what somebody said. Own file; used by shop-talk.
// deno-lint-ignore-file no-explicit-any
const MON = ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"], EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const bn = (n: unknown) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[+d]), clean = (v: unknown, n: number) => String(v ?? "").replace(/[\u0000-\u001f<>[\]{}]/g, " ").replace(/\s+/g, " ").trim().slice(0, n);
const dhaka = (t: number) => new Date(t + 6 * 3600000), num = (t: number) => Math.floor((t + 6 * 3600000) / 86400000);
/** "গতকাল", "২৯ ডিসেম্বর", "২৯ ডিসেম্বর ২০২৫" */
export function dayBn(at: string, now = Date.now()): string { const t = Date.parse(at), d = dhaka(t), k = num(now) - num(t); return k <= 0 ? "আজ" : k === 1 ? "গতকাল" : `${bn(d.getUTCDate())} ${MON[d.getUTCMonth()]}${d.getUTCFullYear() !== dhaka(now).getUTCFullYear() ? " " + bn(d.getUTCFullYear()) : ""}`; }
const dayEn = (at: string, now = Date.now()) => { const t = Date.parse(at), d = dhaka(t), k = num(now) - num(t); return `${d.getUTCDate()} ${EN[d.getUTCMonth()]} ${d.getUTCFullYear()} (${k <= 0 ? "today" : k === 1 ? "yesterday" : k < 60 ? k + " days ago" : k < 700 ? Math.round(k / 30.44) + " months ago" : Math.round(k / 365) + " years ago"})`; };
const SAY: Record<string, string> = { new: "received, not confirmed yet", confirmed: "confirmed", packed: "packed", shipped: "on the way", delivered: "delivered", cancelled: "cancelled", returned: "returned" };
export type Review = { code: string; no: number; id: string; name: string; img: string; at: string };
export type Memo = { text: string; reviews: Review[]; hello: string; helloEn: string; items: string[]; signed: boolean; known: boolean };
// 🔒 Dec 30 2026 12:44 (owner: "কেউ যদি জিমেইল লগইন করা থাকে … যেন জিমেইলের কথা না বলে"): she knows he is signed in and never asks for it
export const SIGNED = "SIGNED IN: this buyer is already signed in with their own Gmail. Never ask them to sign in, never mention Gmail or login; for a review go straight to the stars and their words.";
const NONE: Memo = { text: "", reviews: [], hello: "", helloEn: "", items: [], signed: false, known: false };

export function memo(m: any, now = Date.now()): Memo {
  if (!m) return NONE;
  if (m.hidden) return { ...NONE, text: "" };
  const orders = (m.orders || []).filter((o: any) => o.items?.length), items = (m.items || []).slice(0, 4), reviews: Review[] = [];
  for (const o of orders) if (o.status === "delivered") for (const i of o.items) if (!i.reviewed && reviews.length < 3) reviews.push({ code: `r${reviews.length + 1}`, no: Number(o.no), id: i.id, name: clean(i.name, 80), img: String(i.img || "").slice(0, 400), at: o.at });
  if (!orders.length && !items.length && !m.last_talk) return { ...NONE, signed: m.signed === true, text: m.signed === true ? `${SIGNED} No order of theirs was found in this shop.\n` : "" };
  const name = m.signed ? clean(m.name, 40) : "", list = items.map((i: any) => clean(i.name, 70)), asked = !!m.asked_at && now - Date.parse(m.asked_at) > 30 * 60000 && now - Date.parse(m.asked_at) < 3 * 86400000, old = !asked && items.length > 0 && now - Date.parse(m.items_at) > 20 * 60000, last = orders[0];
  const way = m.signed ? "they are signed in with their own Gmail" : "it is the same browser as before";
  const text = `--- THE BUYER IN FRONT OF YOU HAS BEEN HERE BEFORE (${way}) ---
${m.signed === true ? SIGNED + "\n" : ""}True, from the shop's own records, about this one person only:
${[name ? `- Name: ${name}.` : "", m.last_talk ? `- Last talked with the shop: ${dayEn(m.last_talk, now)}.` : "",
    items.length ? `- UNFINISHED: on ${dayEn(m.items_at, now)} they had this in the order form and left without ordering: ${items.map((i: any) => `${clean(i.name, 70)} (now ${i.price} Tk${i.out ? ", OUT OF STOCK" : ""})`).join("; ")}.${asked ? " They were asked about it lately: do not bring it up yourself again." : ""}` : "",
    ...orders.map((o: any) => `- ORDER ${o.no}, ${dayEn(o.at, now)}: ${o.items.map((i: any) => clean(i.name, 70)).join("; ")}. Status: ${SAY[o.status] || clean(o.status, 20)}.`),
    reviews.length ? `- NO REVIEW YET (they have the product): ${reviews.map((r) => `${r.code} = ${r.name}`).join("; ")}.` : ""].filter(Boolean).join("\n")}
HOW TO USE IT: in a new talk welcome them back in one sentence with the date and ONE thing, the most useful first: the unfinished order ("${old ? `আবার স্বাগতম! ${dayBn(m.items_at, now)} আপনি ${list[0]} নিতে চেয়েছিলেন, অর্ডারটা করে দেব?` : "আবার স্বাগতম!"}"), otherwise how the product they received is. Say it once. Yes → find_products, then open_order; today's price and stock count. No → fine, never again in this talk.
They ask about their orders → tell product, date and status from above. Their address, phone or e-mail you do not know and never say; "My orders" shows them. They say it was not them ("আমি না") → "দুঃখিত, ভুল হয়েছে।" and nothing of this any more. Never say that you keep records or watch them.
${reviews.length ? `REVIEW: at a quiet moment, once, not in the middle of an order: ask how the product is. If they tell you: ${m.signed ? "" : 'say "স্যার, আপনি যদি Gmail দিয়ে লগইন করে আমাদের একটা রিভিউ দিতেন, তাহলে আমাদের জন্য ভালো হতো।" and '}call write_review with the code, the stars THEY gave (ask "পাঁচের মধ্যে কত তারা দেবেন?") and THEIR OWN words, never yours, never made nicer. ${m.signed ? "" : "It opens with a Gmail button; only after signing in can it be sent. "}Then read it back, ask "রিভিউটা দিয়ে দেব?", and only after a clear yes send_review. A bad opinion is as welcome as a good one: never ask for five stars or a good review, never promise anything for it. No → thank them, leave it.` : ""}\n`;
  const hello = old ? `আবার স্বাগতম${name ? `, ${name}` : ""}! ${dayBn(m.items_at, now)} আপনি “${list[0]}”${list.length > 1 ? " আরও কিছু" : ""} নিতে চেয়েছিলেন। অর্ডারটা করে দেব?`
    : reviews.length ? `আবার স্বাগতম${name ? `, ${name}` : ""}! ${dayBn(reviews[0].at, now)} আপনি “${reviews[0].name}” অর্ডার করেছিলেন। কেমন লেগেছে?`
    : last ? `আবার স্বাগতম${name ? `, ${name}` : ""}! ${dayBn(last.at, now)} আপনি আমাদের কাছে অর্ডার করেছিলেন। আজ কী খুঁজছেন?` : `আবার স্বাগতম! ${dayBn(m.last_talk, now)} আমাদের কথা হয়েছিল। আজ কী খুঁজছেন?`;
  const helloEn = `Welcome back${name ? `, ${name}` : ""}! ` + (old ? `You wanted “${list[0]}” last time. Shall I place the order?` : reviews.length ? `How is the “${reviews[0].name}” you ordered?` : "What are you looking for today?");
  return { text, reviews, hello, helloEn, items: old ? items.filter((i: any) => !i.out).map((i: any) => i.id) : [], signed: m.signed === true, known: true };
}

/** who is signed in, from his own pass (never from what the page says) */
export async function whoAmI(db: any, pass: unknown): Promise<string | null> { const t = String(pass || ""); if (!/^[\w-]+\.[\w-]+\.[\w-]+$/.test(t) || t.length > 6000) return null; const { data } = await db.auth.getUser(t).catch(() => ({ data: null })); return data?.user?.id || null; }
/** never throws: without the memory she works as before */
export async function remembered(db: any, store: string, visitor: string, pass: unknown, told = false): Promise<Memo> {
  try { const u = await whoAmI(db, pass), { data, error } = await db.rpc("_shop_memory", { p_store: store, p_visitor: visitor, p_user: u, p_told: told }); return error ? NONE : memo(data); } catch { return NONE; }
}
const str = (description: string) => ({ type: "STRING", description });
export const REVIEW_TOOLS = [
  { name: "write_review", description: "Opens the review card on the buyer's screen and writes into it what the buyer said. Only for a product with a review code (r1, r2 …).", parameters: { type: "OBJECT", properties: { code: str("the review code, e.g. r1"), stars: { type: "INTEGER", description: "1 to 5, the number the buyer gave" }, words: str("the buyer's own words, as they said them") }, required: ["code"] } },
  { name: "send_review", description: "Sends the review on the card. Only after it was read back and the buyer clearly said yes." },
];
