// 🔒 Dec 17 2026 (owner MD YOUSUF KHAN: "সাধারণ মেসেজগুলো যেন অটোমেটিক যায় … টোকেন খরচ না হয়"):
// FREE FIRST ANSWERS for the shop chat — the questions customers ask most (research: delivery charge, cash on delivery,
// price, how to order, address, contact, returns, order status, greetings, thanks) are answered straight from the
// shop's OWN data, with no AI call and no token cost. Anything longer, mixed or unclear → null → MIRA (AI) or the shop.
// Rules: only short messages (≤ 14 words), only when exactly ONE topic matches; never invents a number — a topic whose
// data is missing is skipped (→ AI). Bangla replies use Bangla digits. Own file; rose-chat calls freeAnswer().

export type FreeShop = {
  name: string;
  address?: string;
  contact?: string;
  inside?: number | null;
  outside?: number | null;
  deliveryText?: string; // business chats: free text
  cod?: boolean;
  pay?: string[]; // e.g. ["bKash 01…", "Nagad 01…"]
  payText?: string; // business chats: free text
  returnText?: string;
  prods?: Array<{ name: string; price: number; stock?: number | null }>;
};

const BN = "০১২৩৪৫৬৭৮৯";
const bnd = (s: string | number) => String(s).replace(/\d/g, (d) => BN[+d]);
const tk = (n: number, bn: boolean) => (bn ? "৳" + bnd(Math.round(n).toLocaleString("en-IN")) : "Tk " + Math.round(n).toLocaleString("en-IN"));

const BANGLISH = /\b(ami|apni|apnar|ache|achhe|koto|dam|kivabe|kibhabe|chai|lagbe|deliveri|taka|kemon|ki|kothay|korbo|dibo|vai|bhai|apu|jabe|kora|hobe|nibo|nebo|den|din|pabo|ta|er|kono|naki|ase|asen|acen|kobe|keno|vaiya|bhaiya|apni|tumi)\b/i;

const T: Record<string, RegExp> = {
  greet: /^(hi+|hello+|hey|helo|হাই|হ্যালো|হেলো|আসসালামু ?আলাইকুম|আসসালামুয়ালাইকুম|সালাম|স্লামালাইকুম|assalamu ?alaikum|assalamualaikum|salam|slm|aslamualaikum)[\s!.,।]*$/i,
  thanks: /^(ধন্যবাদ|থ্যাংক(স|ইউ)?|থ্যাঙ্কস|thanks|thank you|thank u|tnx|thx|ok+|okay|ওকে|আচ্ছা|ঠিক আছে|thik ache|accha)[\s!.,।😊🙂👍]*$/i,
  status: /(আমার অর্ডার|অর্ডার(টা)? (কবে|কোথায়|কই)|অর্ডার করেছি|অর্ডার দিয়েছি|order (status|korechi|dichi|diyechi|kobe)|my order|track|ট্র্যাক|পার্সেল (কবে|কোথায়|কই)|parcel (kobe|kothay))/i,
  how: /(কি?ভাবে|কীভাবে|কেমনে) (অর্ডার|কিনব|কিনবো|নিব|নেব)|অর্ডার (করব|করবো|দিব|দিবো|দেব|করতে চাই|দিতে চাই)|how (to|can i|do i) (order|buy)|order (kivabe|kibhabe|korbo|dibo|korte chai)|kivabe (order|kinbo)/i,
  delivery: /ডেলিভারি|ডেলিভারী|ডেলিভারী|delivery|deliveri|শিপিং|shipping|কুরিয়ার চার্জ|courier charge|কত দিনে|কয় ?দিনে|kotodin|koto din|koy din|কবে পাব|কবে পাবো|kobe pabo/i,
  pay: /ক্যাশ অন|cash on|\bcod\b|বিকাশ|bkash|নগদ|nagad|রকেট|rocket|পেমেন্ট|payment|অ্যাডভান্স|এডভান্স|advance|অগ্রিম|টাকা (কিভাবে|কীভাবে) দিব/i,
  where: /ঠিকানা|কোথায় (দোকান|শোরুম|অফিস|আপনারা)|দোকান কোথায়|শোরুম|showroom|address|location|thikana|dokan kothay|office kothay/i,
  contact: /(ফোন|মোবাইল|হোয়াটসঅ্যাপ|হোয়াটসঅ্যাপ|whatsapp|imo|ইমো) ?(নাম্বার|নম্বর|number|no)?|যোগাযোগ|contact|call (dibo|korbo)|কল (দিব|করব)/i,
  ret: /ফেরত|রিটার্ন|return|exchange|এক্সচেঞ্জ|বদল|চেঞ্জ করা|change kora|ferot|replace/i,
  price: /দাম|প্রাইস|price|কত টাকা|koto taka|\bdam\b|rate|রেট/i,
};

function langOf(text: string): "bn" | "banglish" | "en" {
  if (/[ঀ-৿]/.test(text)) return "bn";
  return BANGLISH.test(text) ? "banglish" : "en";
}

/** the product named in the message, when exactly one product clearly matches */
function oneProduct(text: string, prods: FreeShop["prods"]): { name: string; price: number; stock?: number | null } | null {
  const t = text.toLowerCase();
  const hits = (prods || []).filter((p) => {
    const n = String(p.name || "").toLowerCase().trim();
    if (n.length >= 3 && t.includes(n)) return true;
    const words = n.split(/[\s\-–,()/]+/).filter((w) => w.length >= 3 && !/^(for|the|and|men|women|with|new|pcs|size)$/.test(w));
    const got = words.filter((w) => t.includes(w)).length;
    return words.length >= 2 && got >= Math.min(2, words.length);
  });
  return hits.length === 1 ? hits[0] : null;
}

/** fresh = no earlier message from this customer in the last 30 min (a bare "দাম কত?" mid-talk needs context → AI) */
export function freeAnswer(text: string, s: FreeShop, fresh = true): string | null {
  const msg = String(text || "").trim();
  if (!msg || msg.split(/\s+/).length > 14 || msg.length > 140) return null;
  const lang = langOf(msg);
  const bn = lang !== "en"; // Banglish customers get Bangla script answers (clear for everyone)
  let hit = Object.keys(T).filter((k) => T[k].test(msg));
  if (hit.includes("status")) hit = hit.filter((k) => k !== "delivery");
  if (hit.includes("pay") && /(ক্যাশ|cash) ?(অন|on) ?(ডেলিভারি|ডেলিভারী|delivery|deliveri)/i.test(msg)) hit = hit.filter((k) => k !== "delivery");
  // a price question naming one product is its own topic
  const prod = hit.includes("price") ? oneProduct(msg, s.prods) : null;
  let topics = hit.filter((k) => k !== "price" || !prod);
  if (prod) topics = ["product", ...topics.filter((k) => k !== "price")];
  if (topics.length !== 1) return null;
  const k = topics[0];
  if (!fresh && (k === "price" || k === "greet")) return null;
  const wa = String(s.contact || "").trim();

  if (k === "greet") {
    const salam = /সালাম|আলাইকুম|alaikum|salam|slm/i.test(msg);
    return bn
      ? `${salam ? "ওয়ালাইকুম আসসালাম" : "হ্যালো"}! ${s.name}-এ স্বাগতম 😊 কোন পণ্যটা খুঁজছেন, বলুন।`
      : `${salam ? "Wa alaikum assalam" : "Hello"}! Welcome to ${s.name} 😊 What are you looking for?`;
  }
  if (k === "thanks") return bn ? "আপনাকেও ধন্যবাদ 😊 আর কিছু জানতে চাইলে লিখবেন।" : "Thank you too 😊 Write any time if you need anything.";
  if (k === "status") {
    if (!wa) return null;
    return bn
      ? `আপনার অর্ডারের খোঁজ দিতে এই নম্বরে WhatsApp করুন: ${bnd(wa)} — অর্ডারের সময়ের মোবাইল নম্বরটা লিখে দিলে দ্রুত জানাতে পারব।`
      : `For your order status please WhatsApp ${wa} with the mobile number you ordered with.`;
  }
  if (k === "how") {
    return bn
      ? "খুব সহজ 😊 পছন্দের পণ্যে চাপ দিন → Order Now (বা Add to Cart) → নাম, মোবাইল আর ঠিকানা লিখে অর্ডার কনফার্ম করুন। পণ্য হাতে পেয়ে টাকা দিতে পারবেন।"
      : "Easy 😊 Tap the product → Order Now (or Add to Cart) → fill your name, mobile and address and confirm. You can pay on delivery.";
  }
  if (k === "delivery") {
    const has = s.inside != null && s.outside != null && Number(s.inside) >= 0 && Number(s.outside) >= 0;
    if (has) {
      return bn
        ? `ডেলিভারি চার্জ: ঢাকার ভেতরে ${tk(Number(s.inside), true)} (সাধারণত ১–২ দিন), ঢাকার বাইরে ${tk(Number(s.outside), true)} (২–৪ দিন)। সারা দেশে ডেলিভারি হয় 🚚`
        : `Delivery: ${tk(Number(s.inside), false)} inside Dhaka (usually 1–2 days), ${tk(Number(s.outside), false)} outside Dhaka (2–4 days). We deliver all over Bangladesh 🚚`;
    }
    if (s.deliveryText) return (bn ? "ডেলিভারি: " : "Delivery: ") + s.deliveryText.slice(0, 300);
    return null;
  }
  if (k === "pay") {
    const pay = (s.pay || []).filter(Boolean);
    if (s.cod === false && !pay.length && !s.payText) return null;
    if (s.payText && s.cod == null) return (bn ? "পেমেন্ট: " : "Payment: ") + s.payText.slice(0, 300);
    const cod = s.cod !== false;
    return bn
      ? `${cod ? "ক্যাশ অন ডেলিভারি আছে — পণ্য হাতে পেয়ে টাকা দেবেন ✅" : "অগ্রিম পেমেন্টে অর্ডার নেওয়া হয়।"}${pay.length ? " অনলাইনে দিতে চাইলে: " + bnd(pay.join(", ")) : ""}`
      : `${cod ? "Cash on delivery is available — pay when you get the product ✅" : "Orders are taken with advance payment."}${pay.length ? " Online: " + pay.join(", ") : ""}`;
  }
  if (k === "where") {
    const a = String(s.address || "").trim();
    return bn
      ? (a ? `আমাদের ঠিকানা: ${bnd(a)}। ` : "") + "আমরা অনলাইনে অর্ডার নিয়ে সারা দেশে ডেলিভারি দিই 🚚"
      : (a ? `Our address: ${a}. ` : "") + "We take orders online and deliver all over Bangladesh 🚚";
  }
  if (k === "contact") {
    if (!wa) return null;
    return bn ? `আমাদের ফোন / WhatsApp: ${bnd(wa)} 📞` : `Our phone / WhatsApp: ${wa} 📞`;
  }
  if (k === "ret") {
    const r = String(s.returnText || "").trim();
    if (!r) return null;
    return (bn ? "ফেরত ও বদল: " : "Returns: ") + r.slice(0, 300);
  }
  if (k === "product" && prod) {
    const out = prod.stock != null && Number(prod.stock) <= 0;
    // THINK AHEAD (same rule as MIRA): with the price, the one next fact — the delivery charge
    const dl = !out && s.inside != null && s.outside != null
      ? (bn ? ` ডেলিভারি চার্জ ঢাকায় ${tk(Number(s.inside), true)}, ঢাকার বাইরে ${tk(Number(s.outside), true)}।` : ` Delivery ${tk(Number(s.inside), false)} in Dhaka, ${tk(Number(s.outside), false)} outside.`)
      : "";
    return bn
      ? `${prod.name} — দাম ${tk(prod.price, true)}${out ? "। এখন স্টকে নেই, এলে জানাতে পারি 🙏" : "। স্টকে আছে ✅" + dl + " পণ্যে চাপ দিয়ে Order Now করলেই হবে।"}`
      : `${prod.name} — ${tk(prod.price, false)}${out ? ". Out of stock right now 🙏" : ". In stock ✅" + dl + " Tap the product and Order Now."}`;
  }
  if (k === "price") {
    return bn
      ? "কোন পণ্যটার দাম জানতে চান? পণ্যের নামটা লিখুন, অথবা পণ্যে চাপ দিলেই দাম দেখতে পাবেন 😊"
      : "Which product's price would you like? Write its name, or tap the product to see the price 😊";
  }
  return null;
}

/** demo shops send their info as text: "Delivery 60 Tk inside Dhaka, 120 Tk outside. Products: A 500 Tk; B 650 Tk (was …)" */
export function demoShop(name: string, info: string): FreeShop {
  const d = info.match(/Delivery\s+(\d+)\s*Tk inside Dhaka,\s*(\d+)\s*Tk outside/i);
  const list = (info.split(/Products:\s*/i)[1] || "").split(/;\s*/).map((x) => {
    const m = x.match(/^(.*?)\s+(\d+)\s*Tk/);
    return m ? { name: m[1].trim(), price: Number(m[2]) } : null;
  }).filter(Boolean) as Array<{ name: string; price: number }>;
  return { name, inside: d ? Number(d[1]) : null, outside: d ? Number(d[2]) : null, cod: true, prods: list };
}
