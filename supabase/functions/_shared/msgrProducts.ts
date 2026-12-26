// 🔒 MESSENGER PRODUCT LIST (owner MD YOUSUF KHAN, Dec 16 2026: "হোয়াটসঅ্যাপের ল্যান্ডিং পেজের মতন মেসেঞ্জারের জন্য তৈরি
// করে রাখবে যখন আমরা অনুমতি পাব"). A customer writes "শাড়ি দেখান" / "কি কি আছে" on the shop's Facebook Page →
// a free swipe-card list (Messenger generic template, up to 10 cards: picture, name, price, "অর্ডার করুন" + "দোকান দেখুন")
// straight from the shop's own website products. No AI tokens. Used by fb-webhook; works only after Meta gives
// pages_messaging. Own file. Never invents a price: only real active products are shown.
type Db = any;

const ASK = /(দেখা[ওন]|দেখতে চাই|লিস্ট|তালিকা|কি কি আছে|কী কী আছে|কি আছে|কী আছে|কালেকশন|ছবি (দিন|দাও|পাঠান)|পণ্য|প্রোডাক্ট|\b(list|show|collection|products?|catalog|dekhan|dekhao|ki ki ase|ki ase|pic|chobi)\b)/i;
const STOP = new Set(["দেখান","দেখাও","দেখতে","চাই","আপনার","আপনাদের","কি","কী","আছে","লিস্ট","তালিকা","প্রোডাক্ট","পণ্য","কালেকশন","ছবি","দিন","দাও","পাঠান","একটু","প্লিজ","ভাই","আপু","সব","গুলো","গুলা","the","show","me","list","your","all","products","product","please","pls","collection","dekhan","dekhao","ki","ase","pic","chobi","bhai","apu"]);

/** true when the customer asks to SEE products (not a price/delivery question) */
export function wantsList(text: string) {
  const t = String(text || "").trim();
  return t.length > 0 && t.split(/\s+/).length <= 12 && ASK.test(t);
}

function words(text: string) {
  return String(text || "").toLowerCase().replace(/[?!।,.;:"'()]/g, " ").split(/\s+/)
    .map((w) => w.replace(/(গুলো|গুলা|টা|টি)$/, "")).filter((w) => w.length > 1 && !STOP.has(w)).slice(0, 4);
}

const bn = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",").replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[+d]);

/** the shop of this page owner + up to 10 real products that match the customer's words (shared by Messenger + WhatsApp) */
export async function shopPick(db: Db, ownerId: string, text: string) {
  const { data: st } = await db.from("stores").select("id,name,slug,custom_domain,domain_ready,published,suspended")
    .eq("owner_id", ownerId).order("created_at").limit(1).maybeSingle();
  if (!st || st.suspended) return null;
  return pickInStore(db, st, text);
}

/** same, when the store row is already known (wa-shop) */
export async function pickInStore(db: Db, st: any, text: string) {
  const host = st.custom_domain && st.domain_ready ? st.custom_domain : `${st.slug}.myrosebd.com`;
  const base = `https://${host}`;
  const pick = async (ws: string[]) => {
    let q = db.from("store_products").select("id,name,price,old_price,stock,images").eq("store_id", st.id).eq("active", true).order("sort").limit(10);
    if (ws.length) q = q.or(ws.map((w) => `name.ilike.%${w.replace(/[%,()]/g, "")}%`).join(","));
    const { data } = await q;
    return ((data || []) as any[]).filter((p) => Array.isArray(p.images) && p.images[0]);
  };
  const ws = words(text);
  let list = await pick(ws);
  const matched = list.length > 0 || !ws.length;
  if (!list.length && ws.length) list = await pick([]);
  if (!list.length) return null;
  return { name: String(st.name), base, list: list.slice(0, 10), matched };
}

export const priceLine = (p: any) => {
  const sale = p.old_price && Number(p.old_price) > Number(p.price);
  return `৳${bn(Number(p.price))}${sale ? ` (আগে ৳${bn(Number(p.old_price))})` : ""}${p.stock === 0 ? " · এখন স্টকে নেই" : ""}`;
};
export const introLine = (r: { name: string; matched: boolean }) => r.matched
  ? `${r.name}-এর কিছু পণ্য 👇 পছন্দেরটায় "অর্ডার করুন" চাপুন।`
  : `ঠিক ওই নামে পাইনি, তবে ${r.name}-এর এগুলো দেখুন 👇`;

/** the Messenger message (generic template) for this page owner's shop, or null when there is no shop / nothing to show */
export async function productCards(db: Db, ownerId: string, text: string) {
  const r = await shopPick(db, ownerId, text);
  if (!r) return null;
  const elements = r.list.map((p) => ({
    title: String(p.name).slice(0, 80),
    subtitle: priceLine(p).slice(0, 80),
    image_url: p.images[0],
    default_action: { type: "web_url", url: `${r.base}/#p/${p.id}` },
    buttons: [
      { type: "web_url", url: `${r.base}/#p/${p.id}`, title: p.stock === 0 ? "বিস্তারিত দেখুন" : "অর্ডার করুন" },
      { type: "web_url", url: r.base, title: "দোকান দেখুন" },
    ],
  }));
  return { intro: introLine(r), message: { attachment: { type: "template", payload: { template_type: "generic", image_aspect_ratio: "square", elements } } } };
}

/** send the card list (text line first, then the cards) */
export async function sendCards(graph: string, page: { page_id: string; token: string }, psid: string, card: { intro: string; message: unknown; taps?: unknown[] }) { // taps: 🔒 Dec 26 2026, answers to tap (tapTalk.ts)
  const post = (message: unknown) => fetch(`${graph}/${page.page_id}/messages?access_token=${encodeURIComponent(page.token)}`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ recipient: { id: psid }, messaging_type: "RESPONSE", message }),
    signal: AbortSignal.timeout(30000),
  }).catch(() => null);
  await post({ text: card.intro });
  const r = await post(card.taps?.length ? { ...(card.message as Record<string, unknown>), quick_replies: card.taps } : card.message);
  return { ok: !!r?.ok };
}

/** the same shop facts the website chat uses for its free answers (delivery, payment, return, products) */
export async function shopFacts(db: Db, ownerId: string) {
  const { data: s } = await db.from("stores").select("id,name,address,city,whatsapp,phone,delivery_inside,delivery_outside,pay_methods,pay_numbers,policies,suspended")
    .eq("owner_id", ownerId).order("created_at").limit(1).maybeSingle();
  if (!s || s.suspended) return null;
  const { data: prods } = await db.from("store_products").select("name,price,stock").eq("store_id", s.id).eq("active", true).order("sort").limit(150);
  const po = (s.policies || {}) as Record<string, unknown>;
  const rd = po.return_days;
  const returnText = String(po.return || "").trim() || (rd != null && rd !== "" ? (Number(rd) > 0 ? `পণ্য হাতে পাওয়ার ${Number(rd)} দিনের মধ্যে ফেরত বা বদল করা যায়।` : "এই দোকানে ফেরত নেওয়া হয় না — নেওয়ার আগে রাইডারের সামনে দেখে নিন।") : "");
  const pn = (s.pay_numbers || {}) as Record<string, string>;
  return {
    name: s.name, address: s.address || s.city || "", contact: s.whatsapp || s.phone || "", inside: s.delivery_inside, outside: s.delivery_outside,
    cod: Array.isArray(s.pay_methods) ? s.pay_methods.includes("cod") : true,
    pay: (["bkash", "nagad", "rocket"] as const).filter((k) => pn[k] && (!Array.isArray(s.pay_methods) || s.pay_methods.includes(k))).map((k) => `${k === "bkash" ? "bKash" : k === "nagad" ? "Nagad" : "Rocket"} ${pn[k]}`),
    returnText, prods: ((prods || []) as any[]).map((p) => ({ name: p.name, price: Number(p.price) || 0, stock: p.stock })),
  };
}
