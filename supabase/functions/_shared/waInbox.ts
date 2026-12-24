// 🔒 WHATSAPP INBOX (owner MD YOUSUF KHAN, Dec 18 2026: "হোয়াটসঅ্যাপ টা কি আমরা চেক করতে পারব … মেসেঞ্জারটা যেভাবে").
// Meta sends WhatsApp Cloud API messages to fb-webhook (object "whatsapp_business_account"); they come here. Own file.
// The number is the one in the owner-set secrets WA_PHONE_ID + WA_TOKEN (now Meta's free TEST number, max 5 verified
// recipients). It belongs to MY ROSE BD, so the same free answers as its Messenger: the matching demo designs as picture
// cards, and price / want a website / start a business from its own PRODUCTS (no AI). Anything else waits for the owner
// in INBOX (needs_human) — nothing invented. Messages are only replies inside WhatsApp's 24 h window.
import { greetReady, personFromName } from "./whoIsIt.ts";
import { emergencyStop } from "./emergencyStop.ts"; // 🔒 Dec 22 2026
import { ourAnswer } from "./ourAnswers.ts";
import { designList, OUR_ALL } from "./shopPicker.ts";

// the matching demo designs as a WhatsApp swipe-card carousel (same cards as waCards.waDesignCards; kept here so this
// function does not pull the shop product code)
function waDesignCards(to: string, text: string) {
  const d = designList(text);
  if (!d) return null;
  const cards = d.map((x) => ({ img: x.img, text: `*${x.name}*\n${x.what} · দোকানে ঢুকে নিজে কিনে দেখুন`, label: "ডিজাইন দেখুন", url: x.url }));
  cards.push({ img: OUR_ALL.img, text: `*সব ${OUR_ALL.count}টা ডিজাইন*\nএক জায়গায় সব দোকান`, label: "সব ডিজাইন", url: OUR_ALL.url });
  return {
    messaging_product: "whatsapp", recipient_type: "individual", to, type: "interactive",
    interactive: {
      type: "carousel",
      body: { text: "আপনার ব্যবসার সাথে মিলিয়ে এই ডিজাইনগুলো দেখুন 😊 ১৫ দিন একদম ফ্রি — পছন্দ হলে এখানেই জানান, আমরা সাজিয়ে দেব।" },
      action: { cards: cards.slice(0, 10).map((c, i) => ({ card_index: i, type: "cta_url", header: { type: "image", image: { link: c.img } }, body: { text: c.text.slice(0, 160) }, action: { name: "cta_url", parameters: { display_text: c.label.slice(0, 20), url: c.url } } })) },
    },
  };
}

const G = "https://graph.facebook.com/v25.0";

async function waSend(phoneId: string, token: string, body: unknown) {
  if (await emergencyStop()) return { ok: false }; // 🔒 Dec 22 2026: owner's STOP-ALL switch (_shared/emergencyStop.ts)
  try {
    const r = await fetch(`${G}/${phoneId}/messages`, { method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) console.error("wa send", String(d?.error?.message || r.status).slice(0, 200));
    return { ok: r.ok };
  } catch (e) { console.error("wa send", (e as Error)?.message); return { ok: false }; }
}

/** one WhatsApp webhook payload */
export async function handleWa(db: any, payload: any) {
  const token = Deno.env.get("WA_TOKEN") || "", myPhone = Deno.env.get("WA_PHONE_ID") || "";
  for (const entry of payload?.entry || []) {
    for (const ch of entry.changes || []) {
      if (ch.field !== "messages") continue;
      const v = ch.value || {};
      const phoneId = String(v.metadata?.phone_number_id || "");
      if (!phoneId || phoneId !== myPhone || !token) { console.error("wa: number not set up", phoneId); continue; }
      const { data: biz } = await db.from("businesses").select("id,name,owner_id").ilike("name", "%my rose bd%").order("created_at").limit(1).maybeSingle();
      if (!biz) continue;
      const names: Record<string, string> = {};
      for (const c of v.contacts || []) names[String(c.wa_id)] = String(c.profile?.name || "");
      for (const m of v.messages || []) {
        try { await onWa(db, biz, phoneId, token, m, names[String(m.from)] || ""); } catch (e) { console.error("wa msg", (e as Error)?.message); }
      }
    }
  }
}

async function onWa(db: any, biz: any, phoneId: string, token: string, m: any, name: string) {
  const from = String(m.from || "");
  const text = String(m.text?.body || m.button?.text || m.interactive?.button_reply?.title || m.interactive?.list_reply?.title || "").trim();
  const mid = String(m.id || "");
  const { count: dup } = await db.from("business_messages").select("id", { count: "exact", head: true }).eq("channel", "whatsapp").eq("ext_id", mid);
  if (dup) return; // Meta sends again when slow
  const who = name ? `${name} · +${from}` : `+${from}`;
  const { data: msg } = await db.from("business_messages").insert({
    business_id: biz.id, channel: "whatsapp", direction: "in", body: (text || "[ছবি / ফাইল / ভয়েস]").slice(0, 4000), customer_name: who,
    ext_id: mid, sender_id: from, status: "new", handled: false,
  }).select().single();
  if (!msg) return;
  void waSend(phoneId, token, { messaging_product: "whatsapp", status: "read", message_id: mid });
  const wait = () => db.from("business_messages").update({ needs_human: true, status: "waiting" }).eq("id", msg.id);
  if (!text) { await wait(); return; }
  const log = (body: string, ok: boolean) => db.from("business_messages").insert({ business_id: biz.id, channel: "whatsapp", direction: "out", body, ai_generated: false, customer_name: who, sender_id: from, status: ok ? "sent" : "failed" });
  const done = () => db.from("business_messages").update({ status: "auto_replied", handled: true }).eq("id", msg.id);

  // they named their business → matching demo designs as picture cards
  const cards = waDesignCards(from, text);
  if (cards) {
    const r = await waSend(phoneId, token, cards);
    await log("ডিজাইনের ছবির কার্ড [WhatsApp]", r.ok);
    if (r.ok) { await done(); return; }
  }
  // price / want a website / start a business / greetings — from MY ROSE BD's own PRODUCTS
  const since = new Date(Date.now() - 30 * 60000).toISOString();
  const [{ count: recent }, { data: plans }] = await Promise.all([
    db.from("business_messages").select("id", { count: "exact", head: true }).eq("business_id", biz.id).eq("channel", "whatsapp").eq("sender_id", from).eq("direction", "out").gt("created_at", since),
    db.from("business_products").select("name,price,description,category").eq("business_id", biz.id).eq("is_active", true).limit(40),
  ]);
  const oa0 = ourAnswer(text, (plans || []) as any[], !recent);
  const oa = oa0 ? greetReady(oa0, { ...personFromName(name), useName: !recent && Boolean(personFromName(name).call) }) : null; // 🔒 Dec 24 2026
  if (oa) {
    const r = await waSend(phoneId, token, { messaging_product: "whatsapp", recipient_type: "individual", to: from, type: "text", text: { preview_url: true, body: oa.slice(0, 4000) } });
    await log(oa, r.ok);
    if (r.ok) { await done(); return; }
  }
  await wait(); // anything else: the owner answers (nothing invented)
}
