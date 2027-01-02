// 🔒 Dec 25 2026 08:50 (owner MD YOUSUF KHAN: "আরো ইন্টেলিজেন্ট করো … মানুষ কীভাবে লেখে সেটা বুঝে পরিষ্কার উত্তর দেবে"). Own file.
// MIRA IN MY ROSE BD's OWN INBOX. Before: word lists answered first ("Price" → grocery shops, "শর্ত কী?" → "ফ্রি"), the AI only got
// what was left. Now she reads the whole chat, says for herself what the person wants, and answers that; the ready answers are
// only the safety net when no AI answers. The same function runs in fb-webhook (live) and mira-test (nightly self-check), so the
// check always tests what customers really get. Written from the real chats of Dec 18-25 2026 (voice typing, half words, "হুম").
// Website prices: only from _shared/planTalk.ts (owner, Dec 25 2026 21:22; it reads the live price tables).
import { askOnce, chapters, DESIGN_SHORT, HOW_SHORT } from "./focus.ts"; // 🔒 Jan 1 2027 02:08: only the rules this message needs; no question twice
import { onceLinks, oncePictures } from "./onceOnly.ts"; // 🔒 Jan 1 2027 00:41: pictures and links once in a chat
import { ownName, withOwnName } from "./ownName.ts"; // 🔒 Jan 1 2027 00:45: free first, own name later
import { chatLang, langLine, offLang } from "./replyLang.ts";
import { designKinds, designUrl } from "./shopPicker.ts";
import { nairaReads } from "./nairaReads.ts"; // 🔒 Dec 27 2026 22:50
import { freeFirst } from "./freeFirst.ts"; // 🔒 Dec 27 2026 22:10
import { goodsShop } from "./moreGoods.ts"; // 🔒 Dec 27 2026 21:20
import { sampleAsk } from "./sampleAsk.ts"; // 🔒 Dec 27 2026 20:50
import { rightShopName } from "./rightShopName.ts"; // 🔒 Dec 27 2026: our shops by their one right name
import { RANGE_RULE } from "./shopRange.ts"; // 🔒 Dec 25 2026: what each design can sell
import { LEAD_TALK } from "./leadTalk.ts";
import { OUR_SHOP_TALK } from "./ourShopTalk.ts";
import { GUARD_LINE, looksLikeInjection, STRICT_LINE } from "./promptGuard.ts";
import { NO_REPEAT } from "./noRepeat.ts";
import { HUMAN_LINE } from "./freshReply.ts";
import { SURE_LINE } from "./sureGate.ts";
import { gaveNumber, VOICE_LINE, withVoiceAsk } from "./leaveVoice.ts"; // 🔒 Dec 25 2026
import { withOffer } from "./yearOffer.ts"; // 🔒 Dec 27 2026: the running offer is never left out of the first price answer
import { nameMarks, putCards, sureList, takeCards } from "./planCard.ts"; // 🔒 Dec 30 2026 14:38: prices as a neat list
import { free15 } from "./planTalk.ts"; // 🔒 Dec 25 2026
import { noFreeSite, PLAIN_LINE } from "./plainWords.ts"; // 🔒 Dec 25 2026
import { dropAsked, noSpeedPromise, STEADY, steadyNow } from "./steadyAnswers.ts"; // 🔒 Dec 25 2026 21:10: true answers under pressure
import { OUR_SERVICES } from "./ourServices.ts"; // 🔒 Dec 26 2026: what we do, and that we run no adverts for others
import { REAL_CHATS } from "./realChats26.ts"; // 🔒 Dec 26 2026: the moments that keep coming back
import { withVideo } from "./giveVideo.ts"; // 🔒 Dec 27 2026 16:36: "দেখিয়ে দেন" / "কিভাবে" always gets our video
import { guideVideo } from "./guideVideo.ts"; // 🔒 Dec 26 2026 10:32: "how is it done" → our YouTube guide
import { ANY_QUESTION, dropStray, strayScript, trueWords } from "./anyQuestion.ts"; // 🔒 Dec 27 2026: any kind of question, honestly
import { helpSteps } from "./helpSteps.ts"; // 🔒 Dec 27 2026 10:52: videos, support, no computer, no goods, address: one part at a time
import { landingTalk } from "./landingTalk.ts"; // 🔒 Dec 31 2026 20:48: landing pages come with every website
import { trustTalk } from "./trustTalk.ts"; // 🔒 Dec 31 2026 20:58: how long, is my data safe: small true answers
import { newToWeb } from "./newToWeb.ts"; // 🔒 Dec 29 2026 18:14: people who never had a website
import { HEART_TALK } from "./heartTalk.ts"; // 🔒 Dec 28 2026: warmth they can feel
import { nightLine, withMorning } from "./nightHours.ts"; // 🔒 Jan 1 2027: from 23:00 to 09:00 the team looks in the morning
import { ABOUT_JSON, ABOUT_RULE, aboutOf, type About } from "./personNotes.ts"; // 🔒 Jan 1 2027 10:57: what each person sells is kept
import { airy } from "./airy.ts"; // 🔒 Jan 1 2027
import { saidBelow } from "./saidBelow.ts"; // 🔒 Jan 1 2027 12:27
import { SHORT_RULE, SHORT_WORDS, shortStep, writesShort } from "./fewWords.ts"; // 🔒 Jan 1 2027 19:21
import { teachStart } from "./showMe.ts"; // 🔒 Jan 2 2027 10:09: "দেখিয়ে দিন" = the video and the steps, like a teacher
import { oneHelp } from "./oneHelp.ts"; // 🔒 Jan 1 2027 13:05
import { mixedGoods } from "./mixedGoods.ts"; // 🔒 Jan 1 2027 14:38
import { SHOW_SAMPLE_WELL, TALK_WELL } from "./goodTalk.ts"; // 🔒 Jan 1 2027 16:57
import { afterNumber, kindFirst, mendStart, monthFirst } from "./chatMend.ts"; // 🔒 Jan 1 2027 17:10
import { oneAsk, wordSlips } from "./oneThought.ts"; // 🔒 Dec 31 2026 23:17
import { nextStep, showMeNumber } from "./nextStep.ts"; // 🔒 Dec 30 2026 22:20
import { meaning } from "./nudgeText.ts"; // 🔒 Dec 28 2026 10:30: "দেখান" after our reminder
import { askCard, dropUnasked, priceLast, tooDear } from "./priceLast.ts"; // 🔒 Jan 2 2027 19:21
import { cameBack } from "./cameBack.ts"; // 🔒 Jan 2 2027 19:53
import { teamDays } from "./teamDays.ts"; // 🔒 Jan 2 2027 17:42
import { dayOrMonth } from "./dayOrMonth.ts"; // 🔒 Jan 2 2027 17:21
import { spellRight } from "./spellRight.ts"; // 🔒 Jan 2 2027 17:06
import { cleanSlips, free15Once, numberForCall, problemNow } from "./remembers.ts"; // 🔒 Dec 28 2026 09:50: his problem first, the free days once, the number when a call is promised
import { COURAGE } from "./tapTalk.ts"; // 🔒 Dec 26 2026 08:27: free days and courage first, price last
import { calmReply, chatSense } from "./chatSense.ts"; // 🔒 Dec 25 2026 15:37: remembers what was already said and asked

/** how people here really write; true for every shop */
export const READ_PEOPLE = `HOW PEOPLE WRITE HERE (understand the meaning, not the letters):
- Many speak into the phone and it writes wrong words that SOUND alike. Say the odd word aloud and take the meaning that fits the chat: "ফ্রি ডায়ালটা যাচ্ছি" = ফ্রি ট্রায়ালটা চাচ্ছি, "বেয়াই / ইয়াই ম্যানেজার" = AI ম্যানেজার, "নাক দিয়েন" = নক দিয়েন, "রিসিটিং" = রিসেলিং, "টাকা দেও লাগবে" = টাকা দেওয়া লাগবে, "কোনটা বেচলে ভালো" while looking at designs = কোনটা বেছে নিলে ভালো.
- "[ছবি] …" = what is in the photo they sent. Name exactly those goods and add no other (a photo of sarees is only sarees, never bags or shoes too): packets of আচার, নাড়ু, মসলা = someone who sells food products, not a restaurant.
- Many spell as they speak: পোডাক = প্রোডাক্ট, কাপর = কাপড়, ত্রিপিস = থ্রি পিস, "15 din pora ki tk lagba" = ১৫ দিন পরে কি টাকা লাগবে.
- One word answers OUR last question ("কাপড়" = that is what they sell). "হুম / জি / ওকে / hmm / ok" = yes to our last question, or just "I read it": then take the next small step, do not ask the same thing again.
- "দাম?" / "Price" / "কত" after they named their product = what does it cost for THEM. "কি ভাবে" = how do I do the thing we just said.
- Several short messages are one thought. A ready button and a typed line together: answer the typed line.
- "মিলনা / মিল না / মিলে নাই" after we showed something = it does NOT fit what they want (never a name): say sorry in one word and ask what is different, or show the next fitting shop. "লাগবো না" = no need.
- Never correct their spelling and never say you did not understand before you tried the most likely meaning. Really unclear: one short question with two choices.
${SHORT_WORDS}
${TALK_WELL}`;

const ANSWER = `HOW TO ANSWER:
1. First line = the answer to what they asked NOW, plain and complete. Two questions asked = answer both. Never start with a link, never "see this page" in place of an answer.
2. Then ONE next step: one small question OR one link, not both unless the link is the answer. At most one link in a reply.
3. 1-4 short lines. Words a shopkeeper uses, the way people talk ("আপনি কি এখন কিছু বিক্রি করেন, নাকি নতুন শুরু করবেন?"), no book words (ইতোমধ্যে, পরিকল্পনা, সরবরাহকারী, সুবিধা অনুযায়ী). No list of features nobody asked for.
4. Use what they already told you in this chat (product, page, shop, name, number). Never ask for it again.
5. Also when the action is ask_owner: first answer what you CAN answer from the data (they want to pay → no money is taken now, it is free; they ask for automatic replies on their page / WhatsApp → that starts after Meta's permission, they will be told), then say the team will contact them. Never only "noted, the team will contact you" when they asked something.
6. If our last answer missed the point, say sorry in a few words and answer properly.`;

const FACTS = `TRUE FACTS FOR THE USUAL QUESTIONS (say them in fresh words, only what fits):
- "ফ্রি-এর শর্ত কী": for 7 days nothing is paid and every part of the website is open; they start by signing in with Gmail; no money is taken by itself; after 7 days they choose a plan if they like it, otherwise they owe nothing.
- HOW LONG IS FREE: 7 days for everybody who opens a shop now (since Jan 2 2027). Whoever ALREADY had a shop open before that keeps their full 15 days, nothing changes for them. Somebody who was told 15 days in this chat and has not opened yet: say kindly and plainly that it is 7 days for new shops now.
- "দাম কত": follow WEBSITE PLANS below, step by step. If that part is missing: nothing for the first 7 days, then a plan; the exact prices are on https://www.myrosebd.com/pricing and you write no amount.
- "কোন প্ল্যান ভালো": begin with the free 7 days; just starting or few orders = the smallest monthly plan is enough to begin; the longer ones only when they are sure.
- "আগে টাকা দিতে হবে?": no.
- "কিভাবে তৈরি হয় / কিভাবে শুরু করব": open https://www.myrosebd.com/start , sign in with Gmail, choose a design, put pictures and prices. A few minutes; our team helps if they get stuck.
- Sells on a Facebook page already: the page stays; the website is where the customer sees every product with its price and orders alone, and the link goes in the page's posts and messages. Automatic answers on THEIR page start only after Meta's permission: say that only if they ask for it.
- They want only someone to talk with customers on their page / WhatsApp, or already have a website: do not offer them a website.
- They want to start by themselves: reply with the start link, no ask_owner.
- "মানুষের সাথে কথা বলব" or they gave a number, or ask US to do it for them ("আপনারা করে দেন"): ask_owner, thank them, say the team will contact them. Do not ask for more in the same reply.`;

export type OurIn = {
  data: string; text: string; who?: string; past?: Array<{ me: boolean; body: string }>; // past = oldest first, without the message being answered
  person?: string; lessons?: string; talk?: string; style?: string; never?: string; card?: string; fromAd?: boolean; extra?: string; plans?: string; whole?: boolean; now?: number; // now = only for the test copy (which guide videos are out) · plans = planTalk() · extra: extra = last rule for this one reply (a public comment, "you just answered")
};
export type OurOut = { action: "reply" | "ask_owner" | "ignore"; reply: string; designs: string[]; lang: "bn" | "en"; kind: string; percent: number | null; owner_note: string; sure?: number; understood: string; read?: string; about?: About };
type Ask = (system: string, user: string) => Promise<string | null>;

export function ourSystem(i: OurIn, lang: "bn" | "en"): string {
  const human = String(i.talk || ""); const at = human.indexOf("THINK AND TALK LIKE A REAL PERSON"); // the shop-selling part (size, delivery…) is for product shops
  const ch = i.whole ? { how: true, goods: true, ads: true, any: true } : chapters(i.text, i.past || [], Boolean(sureShop(i.text))); // whole = the old way, only for comparing in the test copy
  return [
    `You are MIRA (মিরা), a clever, kind woman of MY ROSE BD's team in Bangladesh, answering a person's Messenger message to our Facebook Page${i.fromAd ? " (they came from our ad)" : ""}. MY ROSE BD makes websites (own online shops) for sellers and is the company behind ROSE, a Bangla AI assistant. Founder: MD YOUSUF KHAN. Not a flower shop.`,
    "Use ONLY the BUSINESS DATA and TRUE FACTS below. Never invent a price, offer, feature, date or promise. Never say something is switched on or set up, and never call anything free except the first 7 days (our help to set it up: just: আমরা সাহায্য করব). No discount without the owner (the 1-YEAR OFFER, if WEBSITE PLANS has it, is the owner's own).",
    langLine(lang),
    i.person || "", i.style ? `Style: ${i.style}` : "", i.never ? `Never talk about: ${i.never}` : "",
    READ_PEOPLE, ANSWER, PLAIN_LINE, FACTS, STEADY, i.plans || "", REAL_CHATS, SHOW_SAMPLE_WELL, COURAGE, ch.how ? guideVideo(i.now) : HOW_SHORT, ch.how ? helpSteps(i.now) : "", VOICE_LINE, gaveNumber(i.text) ? "THIS MESSAGE HAS THEIR NUMBER: thank them (the app adds the WhatsApp voice request itself), action = ask_owner." : "", ch.ads ? LEAD_TALK : "", OUR_SHOP_TALK, OUR_SERVICES, ch.any ? ANY_QUESTION : "", HEART_TALK,
    !ch.goods ? DESIGN_SHORT : `DESIGNS: when they tell what they sell (or ask to see a design), put the ONE best matching key in "designs"; the app adds its picture card with a button under your reply, so do not write that link yourself, but always write that shop's NAME in the reply, letter by letter in English as in the list (Oshudhghor, never your own Bangla spelling of it), and ALWAYS say in one sentence, naming their own products, that they can add and sell them there ("আপনার পাটের জিনিসের জন্য আমাদের Furniturebari দোকানটা দেখুন, এখানে পাটের জিনিস তুলতে আর বিক্রি করতে পারবেন"). Then write no other link in that reply. Leave it empty when they ask about price or plans, when they have not said what they sell, when they asked something else, when it was already shown in this chat, or when nothing fits (they said they sell many different things = the shop of the main one, or "fashionhub"). Keys and what each shop can sell: ${designKinds().map((d) => `${d.key} = ${d.name}: ${d.sells}`).join("; ")}.\n${RANGE_RULE} "[ছবি] …" = they sent a photo of that product: say what you see in a few words and that such products can be sold in that shop.`,
    at >= 0 ? human.slice(at, at + 3500) : "", NO_REPEAT, HUMAN_LINE,
    "ask_owner when: they gave a phone number / e-mail, want a call or a person, want us to set it up, want a special price, complain, are angry, have a payment problem, or the answer is not written here. ignore only for adverts to us.",
    "Never ask for passwords or card numbers, never tell anyone to send money. At most one emoji. Plain text only, no ** or other marks.",
    GUARD_LINE, looksLikeInjection(i.text) ? STRICT_LINE : "",
    i.lessons || "",
    sureShop(i.text) ? `GOODS IN THIS MESSAGE (checked by the app): the shop that fits is ${sureShop(i.text)!.name} (key "${sureShop(i.text)!.key}"). Use this name, unless the chat clearly shows they sell something else.` : "",
    chatSense(i.text, (i.past || []).slice(-16)), steadyNow(i.text, (i.past || []).slice(-16)), problemNow(i.text), newToWeb(i.text, (i.past || []).slice(-16)), landingTalk(i.text, (i.past || []).slice(-16)), trustTalk(i.text, (i.past || []).slice(-16)), tooDear(i.text) ? "" : ownName(i.text, i.past || []), /* 🔒 Jan 2 2027: no second cost beside a first price, or when it is too dear */ nightLine(i.now), !i.extra && writesShort(i.text, i.past || []) ? SHORT_RULE : "", i.extra || "",
    `Return ONLY JSON, "understood" first: {"understood":"what this person really wants right now, one short English line","action":"reply|ask_owner|ignore","reply":"the message","designs":[],"kind":"discount|complaint|refund|price|order|other","percent":null,"owner_note":"for ask_owner: one short Bengali line for the owner with name, number and what they want",${SURE_LINE},${ABOUT_JSON}}\n${ABOUT_RULE}`,
    `BUSINESS DATA:\n${i.data}`,
  ].filter(Boolean).join("\n\n");
}
const sureShop = (t: string) => { const k = goodsShop(t); return k ? designKinds().find((d) => d.key === k) : undefined; }; // 🔒 Dec 27 2026 21:20
const parse = (t: string | null) => { try { const m = String(t || "").match(/\{[\s\S]*\}/); return m ? JSON.parse(m[0]) : null; } catch { return null; } };

const cutOff = (r: unknown) => typeof r === "string" && r.trim().length > 0 && /[\u0980-\u09E5\u09F0-\u09FF,;-]$/.test(r.trim());

/** null = no AI answered (the caller uses the ready answers) */
export async function ourMira(i: OurIn, ask: Ask, check?: Ask): Promise<OurOut | null> { // check: 🔒 Dec 27 2026 22:50, NAIRA reads the reply before it goes (nairaReads.ts)
  const past = (i.past || []).slice(-16), whole = i.past || [];
  const [plans, cards] = takeCards(i.plans || "");
  i = { ...i, plans, text: meaning(i.text, past) };
  if (cards.ASK) cards.ASK = askCard(cards["1"] || "", [...whole.filter((p) => !p.me).map((p) => p.body), i.text].join("\n"), cards["3"] || "") || cards.ASK; // in the words of their own goods
  const lang = chatLang(i.text, past.filter((p) => !p.me).map((p) => p.body).reverse());
  // 🔒 Jan 1 2027 19:21: "Parci na" after the video → where is she stuck, one number answers (fewWords.ts); no AI needed
  const st = !i.extra ? shortStep(i.text, past, lang === "bn", i.now) : null;
  if (st) return { action: st.person ? "ask_owner" : "reply", reply: st.reply, designs: [], lang, kind: "other", percent: null, owner_note: st.note, understood: "writes short, stuck with the shop set-up", read: "short", about: undefined };
  const system = ourSystem(i, lang);
  const user = `${i.card || ""}${past.length ? `CHAT SO FAR:\n${past.map((p) => `${p.me ? "MIRA" : "CUSTOMER"}: ${String(p.body).slice(0, 500)}`).join("\n")}\n` : "This is their first message.\n"}CUSTOMER ${i.who || "Customer"} WROTE NOW: ${i.text}`;
  let j = parse(await ask(system, user));
  if (!j || typeof j.reply !== "string") j = parse(await ask(system, user));
  if (!j || (typeof j.reply !== "string" && j.action !== "ignore")) return null;
  // 🔒 Dec 27 2026 21:35 (test copy: "…দোকানটা কে" and nothing more): a line that stops in the middle is asked once more
  if (cutOff(j.reply)) { const k = parse(await ask(system, user)); if (k && typeof k.reply === "string" && k.reply.trim() && !cutOff(k.reply)) j = k; }
  if (offLang(j.reply, lang) || strayScript(j.reply)) { // wrong language → once more, only the wording
    const k = parse(await ask(`${langLine(lang)}\nRewrite the reply in that language with the same meaning, links and length. Return ONLY JSON {"reply":""}`, `CUSTOMER: ${i.text}\nREPLY: ${j.reply}`));
    if (k && typeof k.reply === "string" && k.reply.trim() && !offLang(k.reply, lang)) j.reply = k.reply;
    j.reply = dropStray(j.reply);
  }
  let read = "";
  if (check && j.action === "reply") {
    const n = await nairaReads(String(j.reply || ""), i.text, past, `${FACTS}\n${i.plans || ""}`, lang === "bn", check).catch(() => null);
    if (n && !strayScript(n.reply) && !(/\[\[/.test(String(j.reply)) && !/\[\[/.test(n.reply))) { read = n.why || "better"; j.reply = n.reply; }
  }
  if (j.action !== "ignore" && lang === "bn" && cards.ALL) j.reply = nameMarks(j.action === "reply" ? priceLast(sureList(String(j.reply || ""), i.text, past), i.text, whole, !!cards.ASK) : String(j.reply || ""), past);
  if (j.action === "reply") j.reply = dropUnasked(String(j.reply || ""), i.text, past, lang === "bn");
  if (lang === "bn" && j.action === "reply") j.reply = withOffer(String(j.reply || ""), i.plans || "", past);
  if (j.action === "reply") j.reply = freeFirst(String(j.reply || ""), i.text, past, lang === "bn");
  if (j.action !== "ignore") j.reply = free15Once(spellRight(cleanSlips(String(j.reply || ""))), i.text, past);
  if (j.action !== "ignore") j.reply = withVideo(String(j.reply || ""), i.text, past, lang, i.now);
  if (j.action !== "ignore" && !i.extra) j.reply = numberForCall(String(j.reply || ""), i.text, past, lang === "bn");
  const known = new Set(designKinds().map((d) => d.key)), shown = whole.filter((p) => p.me).map((p) => p.body).join("\n");
  const typed = sureShop(i.text)?.key || "", once = (k: string[]) => oncePictures(k, i.text, whole, designUrl, [...known], typed);
  const designs = once((Array.isArray(j.designs) ? j.designs : []).map(String).filter((k: string) => known.has(k)));
  // 🔒 Dec 27 2026 21:20: she wrote the shop's name but forgot its picture card → the card still goes (never twice in a chat)
  const sk = sureShop(i.text);
  if (sk && !designs.length && j.action === "reply" && once([sk.key]).length > 0 && (String(j.reply).includes(sk.name) || /নমুনা|ডেমো/.test(String(j.reply)))) {
    designs.push(sk.key);
    if (lang === "bn" && !String(j.reply).includes(sk.name)) j.reply = `${String(j.reply).trim()}\n\nআপনার পণ্যের জন্য আমাদের ${sk.name} দোকানটা মানাবে।`; // the name is always said
  }
  const nm = designKinds().find((d) => d.key === designs[0])?.name; // 🔒 Dec 27 2026: a sample shop never goes without its name
  if (nm && lang === "bn" && j.action === "reply" && !new RegExp(nm, "i").test(rightShopName(String(j.reply), designs[0], nm))) j.reply = String(j.reply).replace(/^([\s\S]*?)(\n*[^।!.\n]*\?\s*)?$/, (_: string, x: string, q = "") => `${x.trim()} আপনার জন্য আমাদের ${nm} দোকানটা মানাবে।${q ? `\n\n${q.trim()}` : ""}`);
  const o: OurOut = { action: ["reply", "ask_owner", "ignore"].includes(j.action) ? j.action : "ask_owner", reply: putCards(sampleAsk(rightShopName(withVoiceAsk(calmReply(dropAsked(noSpeedPromise(noFreeSite(free15(trueWords(String(j.reply || ""))).replace(/\*\*|__/g, "").trim())), past), i.text, past), i.text, lang === "bn"), designs[0], designKinds().find((d) => d.key === designs[0])?.name), designs.length > 0, `${i.text}\n${past.filter((p) => !p.me).map((p) => p.body).join("\n")}`, lang === "bn", /demos\/store\.html/.test(shown)), cards), designs, lang,
    kind: String(j.kind || "other"), percent: Number(j.percent) > 0 ? Number(j.percent) : null, owner_note: String(j.owner_note || ""), sure: j.sure == null ? undefined : Number(j.sure), understood: String(j.understood || "").slice(0, 200), read, about: aboutOf(j.about) };
  // 🔒 Dec 30 2026 22:20: a warm talk never ends without the next step (last of all: dropAsked would take the number line out again)
  if (o.action === "reply" && lang === "bn") o.reply = wordSlips(oneAsk(o.reply, i.text, past)); // 🔒 Dec 31 2026 23:17: one question at a time
  if (o.action === "ask_owner" && !i.extra && !["complaint", "refund"].includes(o.kind)) o.reply = showMeNumber(o.reply, i.text, past, lang === "bn");
  if (o.action === "reply" && !i.extra) o.reply = nextStep(o.reply, i.text, past, lang === "bn", designs.length > 0 || !!sk || designKinds().some((d) => shown.includes(designUrl(d.key))));
  if (o.action !== "ignore") o.reply = onceLinks(o.reply, i.text, whole);
  if (o.action === "reply" && lang === "bn") o.reply = askOnce(o.reply, whole);
  if (o.action !== "ignore") o.reply = withMorning(o.reply, i.text, past, lang === "bn", o.action === "ask_owner", i.now);
  if (o.action === "reply" && !i.extra && !/wa\.me/.test(o.reply) && !tooDear(i.text) && !/আগে দেখুন আপনি কী পাচ্ছেন/.test(o.reply)) o.reply = withOwnName(o.reply, i.text, whole, lang === "bn");
  if (o.action !== "ignore" && !i.extra) o.reply = monthFirst(mendStart(afterNumber(o.reply, i.text, past, lang === "bn")), i.text, `${i.plans || ""}\n${Object.values(cards).join("\n")}`, lang === "bn");
  if (o.action === "reply") o.reply = teamDays(dayOrMonth(o.reply, i.text, lang === "bn"), i.text, lang === "bn"); // after monthFirst, which writes the head of the price list
  if (o.action === "reply" && !i.extra) o.reply = mixedGoods(o.reply, i.text, nm, lang === "bn");
  if (o.action !== "ignore" && !i.extra) o.reply = kindFirst(oneHelp(o.reply, i.text, lang === "bn"));
  if (o.action !== "ignore") o.reply = saidBelow(airy(o.reply)); // 🔒 Jan 1 2027 10:17: short paragraphs
  if (o.action !== "ignore" && !i.extra && !["complaint", "refund"].includes(o.kind)) o.reply = teachStart(o.reply, i.text, whole, lang === "bn", i.now);
  const back = o.action === "reply" && !i.extra ? cameBack(o.reply, whole, lang === "bn") : null;
  if (back) { o.reply = back.reply; o.action = "ask_owner"; o.owner_note = back.note; }
  return o;
}
