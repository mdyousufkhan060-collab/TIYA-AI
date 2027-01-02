// LOCKED (owner, Nov 29 2026 11:30 PM): PAGE INBOX · LIVE — Meta calls this when something happens on a connected Page.
// GET  = Meta's one-time check (verify token).  POST = events, signed by Meta with the App Secret (FB_APP_SECRET).
// New video / post by the Page itself  -> fb_page_posts + notification ("নতুন ভিডিও এসেছে", with the link).
// New comment by a customer            -> business_messages, then MIRA answers from the business data (products, FAQ,
//   delivery, rules). Big discount, complaint, refund, angry, or anything not in the data -> MIRA does NOT decide: she
//   writes a short "a little later" reply, ROSE asks the owner (business_approvals + e-mail with YES / NO + app voice).
// {action:"followup"} (cron, every minute): when the owner decided, MIRA writes the final reply under the comment.
// {action:"inbox_reply"} (signed-in owner, PAGE INBOX › MY ANSWER): his own words go under the comment.
// Uses the admin's AI keys (ai_server_keys) and each owner's ROSE Premium (premium_consume). Never spends money.
import { missedChats } from "../_shared/missedChats.ts"; // 🔒 Jan 2 2027: who was left without an answer
import { fromOurTimer, refuse } from "../_shared/jobGuard.ts"; // 🔒 Dec 24 2026: strangers cannot start this job
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { SMTPClient } from "https://deno.land/x/denomailer@1.6.0/mod.ts";
import { roseMail } from "../_shared/roseMail.ts";
import { salesTalk } from "../_shared/salesTalk.ts"; // Dec 8 2026 (owner): talk like a caring human salesperson
import { managerLine, placesLine } from "../_shared/shopManager.ts"; // Dec 8 2026 (owner): owner-name question -> manager's name
import { noteKeyEmpty } from "../_shared/keyEmpty.ts"; // 🔒 Dec 27 2026
import { AsyncLocalStorage } from "node:async_hooks";
import { traceIt } from "../_shared/miraTrace.ts";
import { giveBack, readGiven } from "../_shared/givenKey.ts"; // 🔒 Dec 27 2026
import { whoPays } from "../_shared/whoPays.ts"; // 🔒 Dec 18 2026: admin page = our key · premium = his tokens · free = his own key
import { withVideo } from "../_shared/giveVideo.ts";
import { tapsFor } from "../_shared/tapTalk.ts"; // 🔒 Dec 26 2026
import { forEar } from "../_shared/planCard.ts"; // 🔒 Dec 30 2026 14:38
import { loadPlans, planTalk } from "../_shared/planTalk.ts"; // 🔒 Dec 25 2026 21:22
import { isOurs, onlyShop, shopCraft, shopTalk } from "../_shared/shopMira.ts"; // 🔒 Dec 26 2026: our customers' shops: how to answer each kind of goods, never website talk
import { banglishNow, tapsInLetters, toBanglish } from "../_shared/sameLetters.ts"; // 🔒 Jan 1 2027 00:40: Bangla in English letters is answered in English letters
import { newerAnswered, otherShop, wholeThought } from "../_shared/oneThought.ts"; // 🔒 Dec 31 2026 23:17: several short lines = one thought, one answer
import { laterLine, laterNumber } from "../_shared/realChats26.ts"; // 🔒 Dec 26 2026: one more line while she was writing → one answer
import { burstText } from "../_shared/msgBurst.ts"; // 🔒 Dec 20 2026: messages sent together → one reply
import { gridMessage, sendShopPictures } from "../_shared/shopGrid.ts";
import { designsReply, designCardsMessenger, designKinds, designUrl, ALL_DESIGNS_URL, OUR_DESIGNS_LINE } from "../_shared/shopPicker.ts"; // 🔒 Dec 17 2026: MY ROSE BD inbox → matching demo designs
import { wantsList, productCards, sendCards, shopFacts } from "../_shared/msgrProducts.ts";
import { freeAnswer } from "../_shared/freeAnswers.ts"; // 🔒 Dec 17 2026: Messenger free first answers (no AI) // 🔒 Dec 17 2026: Messenger product cards (free)
import { fixAddress, greetReady, personFromName, personLine, personOf } from "../_shared/whoIsIt.ts"; // 🔒 Dec 24 2026 (owner): real Messenger name, স্যার / ম্যাডাম
import { NO_REPEAT, noRepeat } from "../_shared/noRepeat.ts"; // Dec 8 2026 (owner): no line twice in one chat
import { isOwnerPsid, ownerFacts, OWNER_TALK, tryLinkOwner } from "../_shared/ownerTalk.ts";
import { ourAnswer } from "../_shared/ourAnswers.ts"; import { fresh, HUMAN_LINE } from "../_shared/freshReply.ts"; import { OUR_SHOP_TALK } from "../_shared/ourShopTalk.ts"; // 🔒 Dec 24 2026: a ready answer once per customer // 🔒 Dec 18 2026: MY ROSE BD inbox — price / want a website / start a business, free
import { ensureIce } from "../_shared/iceBreakers.ts"; // 🔒 Dec 18 2026: 4 ready questions on every connected Page's Messenger
import { hearLater, saidNotHeard, UNHEARD } from "../_shared/hearLater.ts"; // 🔒 Dec 30 2026 22:20
import { NOT_HEARD, numberBefore, VOICE_AFTER_NUMBER, voiceForOwner, withTeamLine } from "../_shared/voiceKept.ts"; // 🔒 Dec 29 2026 22:15
import { hearVoice, sendVoiceDm } from "../_shared/miraVoice.ts"; // Dec 13 2026 (owner): MIRA hears customer voice messages // 🔒 Dec 10 2026 (owner): the shop owner himself on Messenger

const G = "https://graph.facebook.com/v25.0";
const GEMINI = "https://generativelanguage.googleapis.com/v1beta";
const GROQ = "https://api.groq.com/openai/v1/chat/completions";
import { VERIFY } from "./verify.ts"; // Meta's one-time webhook check word (own small file)
import { nairaGate } from "../_shared/sendCheck.ts"; // 🔒 Dec 19 2026 (owner): NAIRA checks every auto reply before it goes out
import { GUARD_LINE, STRICT_LINE, looksLikeInjection, replyProblem, safeLine } from "../_shared/promptGuard.ts"; // 🔒 Dec 21 2026 security audit
import { emergencyStop } from "../_shared/emergencyStop.ts"; // 🔒 Dec 22 2026
import { keepNotes, readNotes } from "../_shared/personNotes.ts"; // 🔒 Jan 1 2027 10:57: what each person sells, kept and known at once
import { customerCard } from "../_shared/customerCard.ts"; // 🔒 Dec 22 2026
import { OUR_WORDS, shopWords } from "../_shared/hearWords.ts"; // 🔒 Dec 30 2026
import { secondLook, worthLook } from "../_shared/secondLook.ts"; // 🔒 Dec 30 2026
import { sureGate, SURE_LINE } from "../_shared/sureGate.ts"; // 🔒 Dec 22 2026
import { langLine, chatLang } from "../_shared/replyLang.ts"; import { gaveNumber, withVoiceAsk } from "../_shared/leaveVoice.ts"; // 🔒 Dec 25 2026
import { COMMENT_LINE, JUST_SAID, justSaid } from "../_shared/chatSense.ts"; // 🔒 Dec 25 2026 15:37
import { ourMira, READ_PEOPLE } from "../_shared/ourMira.ts"; // 🔒 Dec 25 2026: one language per chat; our own inbox: MIRA understands first
import { isSellerSpam, LEAD_TALK } from "../_shared/leadTalk.ts"; // 🔒 Dec 24 2026: learned from the ads' real chats
import { insightsFor } from "../_shared/chatInsights.ts"; // 🔒 Dec 24 2026
import { sendQueued } from "../_shared/ownerOutbox.ts"; // 🔒 Dec 24 2026: messages the owner approved word for word
import { askPhoto } from "../_shared/askPhoto.ts"; // 🔒 Dec 27 2026
import { CHECK } from "../_shared/thinkWays.ts"; // 🔒 Dec 27 2026
import { pickWays } from "../_shared/brainPick.ts"; // 🔒 Dec 28 2026 10:20: the good model is kept for the hard questions
import { IDEA_RULES, watched } from "../_shared/nextVideo.ts"; // 🔒 Jan 1 2027: the next video from what was really watched
import { hasPhoto, seePhoto } from "../_shared/miraEyes.ts"; // 🔒 Dec 24 2026: MIRA sees customers' photos
import { runQuietNudge } from "../_shared/quietNudge.ts"; // 🔒 Dec 29 2026 23:04
import { runLeadNudge } from "../_shared/leadNudge.ts"; // 🔒 Dec 22 2026
import { miraPaused, ownerTalked, resumeExpired } from "../_shared/miraPause.ts"; // 🔒 Dec 22 2026
import { keyBack } from "../_shared/keyBack.ts"; // 🔒 Jan 2 2027 18:07
import { retryFailed, thumbYes } from "../_shared/tryAgain.ts"; // 🔒 Dec 26 2026 18:05
import { lessonsFor } from "../_shared/agentLessons.ts"; // 🔒 Dec 19 2026 (owner): MIRA learns from stopped replies + the owner's own answers
const APPROVAL_URL = `${Deno.env.get("SUPABASE_URL")}/functions/v1/rose-approval`;
const esc = (t: unknown) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));
const db = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "");

// ---------- AI (same keys and order as rose-team) ----------
const NONE: Record<string, string[]> = { gemini: [], groq: [] };
// 🔒 Dec 27 2026 13:40 (owner: "১০০% কাজ করে"): several messages are answered at the same moment in this one program. The key now belongs to ONE
// message (its own room), so one Page's answer can never run on another owner's key or on ours.
type Room = { own: Record<string, string[]> | null; keys: Record<string, string[]>; uid: string; pay: any };
const rooms = new AsyncLocalStorage<Room>();
const room = (): Room => rooms.getStore() || { own: null, keys: NONE, uid: "", pay: null };
const inRoom = <T>(f: () => Promise<T>): Promise<T> => rooms.run({ own: null, keys: NONE, uid: "", pay: null }, f);
const myKeys = () => room().own || room().keys;
let vault: Record<string, string[]> = NONE;
let keysAt = 0;
async function loadKeys() {
  { const R = room(); R.own = null; R.keys = NONE; R.pay = null; } // 🔒 Dec 27 2026: every job starts with NO key
  if (Date.now() - keysAt < 60000) return;
  vault = await readGiven(db); // 🔒 Dec 27 2026 (owner): our key stays shut until openFor() let this Page's owner in (givenKey.ts)
  keysAt = Date.now();
}
async function openFor(uid: string) { const pay = await whoPays(db, uid); const R = room(); R.uid = uid; R.pay = pay.own ? null : pay; R.own = pay.own || null; R.keys = pay.ok && !pay.own ? { gemini: pay.gemini === false ? [] : vault.gemini, groq: pay.groq === false ? [] : vault.groq } : NONE; return pay; }
const noteOurKey = async (st: number) => { const { data } = await db.from("businesses").select("owner_id").eq("id", "9a1e970b-cc4b-43d7-8d79-c1d557a3cc88").maybeSingle(); if (data?.owner_id) await noteKeyEmpty(db, data.owner_id, st); };
async function askGroq(system: string, user: string): Promise<string | null> {
  // Groq retired llama-3.3 (Nov 30 2026): gpt-oss-120b first, qwen as backup
  for (const key of myKeys().groq || []) {
    for (const model of ["openai/gpt-oss-120b", "qwen/qwen3.8-27b"]) {
      const r = await fetch(GROQ, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
        body: JSON.stringify({ model, messages: [{ role: "system", content: system }, { role: "user", content: user }], max_tokens: 1500, temperature: 0.5 }),
        signal: AbortSignal.timeout(30000),
      }).catch(() => null);
      const d = r ? await r.json().catch(() => null) : null;
      const t = d?.choices?.[0]?.message?.content?.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
      if (r?.ok && t) return t;
      console.warn("groq gave nothing", model, r?.status || "timeout", d?.error?.code || "");
      if (r?.status === 401) break;
    }
  }
  return null;
}
// 🔒 Dec 27 2026 13:50: Google was busy (503) and one model hung for 40 s, so a customer waited a minute → the quick one second, 20 s each
async function askGemini(system: string, user: string, ways = pickWays(user)): Promise<string | null> {
  for (const key of myKeys().gemini || []) {
    for (const { model, gen, ms } of ways) { // 🔒 Dec 27 2026 21:55 (_shared/thinkWays.ts)
      const r = await fetch(`${GEMINI}/models/${model}:generateContent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents: [{ role: "user", parts: [{ text: user }] }], generationConfig: gen }), // Dec 19 2026: 900 cut long JSON replies (MAX_TOKENS)
        signal: AbortSignal.timeout(ms),
      }).catch(() => null);
      const d = r ? await r.json().catch(() => null) : null;
      const t = (d?.candidates?.[0]?.content?.parts || []).filter((p: any) => !p?.thought).map((p: any) => p?.text || "").join("").trim();
      if (r?.ok && t) return t;
      if (!room().own && r?.status === 402) await noteOurKey(r.status); // 🔒 Dec 27 2026: our key has no money left → the owner is told (keyEmpty.ts)
      console.warn("gemini gave nothing", model, r?.status || "timeout", d?.candidates?.[0]?.finishReason || d?.error?.status || ""); // Dec 26 2026: why (never the key or the text)
      if (r?.status === 401 || r?.status === 403) break;
    }
  }
  return null;
}
async function ask(c: any, system: string, user: string) {
  if (c?.groq !== false) { const t = await askGroq(system, user); if (t) return t; }
  if (c?.gemini !== false) { const t = await askGemini(system, user); if (t) return t; }
  return null;
}
const jsonOf = (t: string | null) => { try { const m = String(t || "").match(/\{[\s\S]*\}/); return m ? JSON.parse(m[0]) : null; } catch { return null; } };

// ---------- helpers ----------
async function gpost(path: string, params: Record<string, string>) {
  if (await emergencyStop(db)) return { ok: false, d: { error: "emergency_stop" } }; // 🔒 Dec 22 2026: owner's STOP ALL switch
  const r = await fetch(`${G}/${path}`, { method: "POST", body: new URLSearchParams(params), signal: AbortSignal.timeout(30000) }).catch(() => null);
  const d = r ? await r.json().catch(() => null) : null;
  return { ok: !!r?.ok && !d?.error, d };
}
async function sign(id: string, d: string) {
  // same signature as rose-approval, so its YES / NO links work
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${id}:${d}`));
  return btoa(String.fromCharCode(...new Uint8Array(sig))).replace(/[+/=]/g, (c) => ({ "+": "-", "/": "_", "=": "" }[c]!)).slice(0, 32);
}
async function validSignature(raw: string, header: string | null) {
  const secret = Deno.env.get("FB_APP_SECRET") || "";
  if (!secret || !header?.startsWith("sha256=")) return false;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(raw)));
  const hex = Array.from(sig, (b) => b.toString(16).padStart(2, "0")).join("");
  const got = header.slice(7);
  if (got.length !== hex.length) return false;
  let diff = 0;
  for (let i = 0; i < hex.length; i++) diff |= hex.charCodeAt(i) ^ got.charCodeAt(i);
  return diff === 0;
}
async function mail(to: string, subject: string, html: string, text: string) {
  const pass = Deno.env.get("SMTP_PASS") || "";
  if (!pass || !to) return false;
  const from = Deno.env.get("SMTP_USER") || "no-reply@myrosebd.com";
  const client = new SMTPClient({ connection: { hostname: Deno.env.get("SMTP_HOST") || "smtp.hostinger.com", port: Number(Deno.env.get("SMTP_PORT") || 465), tls: true, auth: { username: from, password: pass } } });
  try { await client.send({ from: `ROSE <${from}>`, to, subject, content: text, html }); return true; } catch { return false; } finally { try { await client.close(); } catch { /* ignore */ } }
}
function askMail(shop: string, who: string, said: string, note: string, yes: string, no: string, link: string) {
  // Dec 3 2026 (owner OK): the one ROSE email design (_shared/roseMail.ts)
  return roseMail({
    tag: "ADMIN ALERT", hello: `Hello ${shop}`, title: `Facebook-এ ${who} লিখেছেন। ROSE ছোট উত্তর দিয়েছে, আপনার হ্যাঁ / না লাগবে।`,
    rows: [["From", `${who} (Facebook)`], ["Message", `"${said}"`], ["ROSE says", note], ["Time", new Date().toLocaleString("en-GB", { timeZone: "Asia/Dhaka", day: "2-digit", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true })]],
    yes, no,
    steps: [["Facebook · reply sent", true], ["Comment · saved", true], ["Product · price checked", true], ["Admin · your YES needed", false]],
    primary: { label: "🖥 Open ROSE dashboard", url: "https://www.myrosebd.com/app" },
    note: `YES বা NO চাপলে মিরা নিজেই কমেন্টের উত্তর দিয়ে দেবে। কমেন্টটা দেখুন: ${link}`,
  });
}

async function businessData(bid: string) {
  const [{ data: b }, { data: ai }, { data: pr }, { data: fq }, { data: dr }] = await Promise.all([
    db.from("businesses").select("*").eq("id", bid).maybeSingle(),
    db.from("business_ai_settings").select("*").eq("business_id", bid).maybeSingle(),
    db.from("business_products").select("name,description,category,price,stock,discount_allowed,is_active").eq("business_id", bid).eq("is_active", true).limit(80),
    db.from("business_faqs").select("question,answer").eq("business_id", bid).order("sort").limit(40),
    db.from("business_discount_rules").select("title,percent,min_order,needs_approval,expires_at,is_active").eq("business_id", bid).eq("is_active", true).limit(20),
  ]);
  const lines = [
    `BUSINESS: ${b?.name || ""} · ${b?.category || ""}`, b?.description ? `ABOUT: ${b.description}` : "",
    b?.website ? `WEBSITE: ${b.website}` : "", b?.phone ? `PHONE: ${b.phone}` : "", b?.whatsapp ? `WHATSAPP: ${b.whatsapp}` : "",
    b?.delivery_info ? `DELIVERY: ${b.delivery_info}` : "", b?.payment_methods ? `PAYMENT: ${b.payment_methods}` : "",
    b?.return_policy ? `RETURN: ${b.return_policy}` : "", b?.opening_hours_text ? `HOURS: ${b.opening_hours_text}` : "",
    b?.business_rules ? `RULES: ${b.business_rules}` : "", b?.support_info ? `SUPPORT: ${b.support_info}` : "",
    (pr || []).length ? "PRODUCTS:\n" + (pr || []).map((p: any) => `- ${p.name}${p.category ? ` (${p.category})` : ""}: ৳${p.price ?? "?"}${p.stock === 0 ? " · OUT OF STOCK" : ""}${p.discount_allowed === false ? " · no discount" : ""}${p.description ? ` · ${String(p.description).slice(0, 140)}` : ""}`).join("\n") : "PRODUCTS: (none saved)",
    (fq || []).length ? "FAQ:\n" + (fq || []).map((f: any) => `Q: ${f.question}\nA: ${f.answer}`).join("\n") : "",
    (dr || []).length ? "OFFERS:\n" + (dr || []).map((d: any) => `- ${d.title}: ${d.percent}%${d.min_order ? ` (min ৳${d.min_order})` : ""}`).join("\n") : "",
  ].filter(Boolean).join("\n");
  // LOCKED (Nov 30 8:30 AM): a shop with a ROSE website keeps its products, sizes / weights, offers, delivery charges and
  // payment ways in its Website Admin — MIRA reads them from there, nothing has to be typed twice.
  let shop = "";
  if (b?.owner_id) {
    const { data: st } = await db.from("stores").select("id,name,slug,custom_domain,delivery_inside,delivery_outside,pay_methods,showrooms,online_shop").eq("owner_id", b.owner_id).order("created_at").limit(1).maybeSingle();
    if (st) {
      const [{ data: sp }, { data: rules0 }, { data: ap }] = await Promise.all([
        db.from("store_products").select("id,name,price,old_price,stock,options_label,options,on_offer,short_description").eq("store_id", st.id).eq("active", true).order("sort").limit(150),
        db.from("store_discount_rules").select("product_id,max_pct,max_tk").eq("store_id", st.id),
        db.from("store_autopilot").select("discount_on").eq("store_id", st.id).maybeSingle(),
      ]);
      // AUTO-PILOT › DISCOUNT RULES switched off = no extra discount by MIRA at all
      const rules = (ap as any)?.discount_on === false ? [] : rules0 || [];
      // the shop's own bargaining limits from its Website Admin: one for the whole shop, or one per product
      const shopRule = (rules || []).find((r: any) => !r.product_id);
      const ruleOf = (id: string) => (rules || []).find((r: any) => r.product_id === id) || shopRule;
      const lim = (r: any) => (r && (Number(r.max_pct) > 0 || Number(r.max_tk) > 0) ? ` · MIRA may give at most ${Number(r.max_pct) > 0 ? `${Number(r.max_pct)}%` : ""}${Number(r.max_pct) > 0 && Number(r.max_tk) > 0 ? " or " : ""}${Number(r.max_tk) > 0 ? `৳${Number(r.max_tk)}` : ""} extra off` : " · no extra discount without the owner");
      const link = st.custom_domain ? `https://${st.custom_domain}` : `https://${st.slug}.myrosebd.com`;
      const pay = Array.isArray(st.pay_methods) ? st.pay_methods.map((m: string) => ({ cod: "Cash on delivery", bkash: "bKash", nagad: "Nagad", rocket: "Rocket" }[m] || m)).join(", ") : "";
      shop = [
        `WEBSITE SHOP: ${st.name || ""} · ${link} (customers can order there)`,
        await managerLine(db, st.id),
        placesLine(st),
        st.delivery_inside || st.delivery_outside ? `WEBSITE DELIVERY CHARGE: inside Dhaka ৳${st.delivery_inside ?? "?"}, outside ৳${st.delivery_outside ?? "?"}` : "",
        pay ? `WEBSITE PAYMENT: ${pay}` : "",
        (sp || []).length ? "WEBSITE PRODUCTS:\n" + (sp || []).map((p: any) => `- ${p.name}: ৳${p.price}${p.old_price && Number(p.old_price) > Number(p.price) ? ` (was ৳${p.old_price})` : ""}${p.stock === 0 ? " · OUT OF STOCK" : ""}${Array.isArray(p.options) && p.options.length ? ` · ${p.options_label || "options"}: ${p.options.slice(0, 8).join("/")}` : ""}${p.short_description ? ` · ${String(p.short_description).slice(0, 100)}` : ""}${lim(ruleOf(p.id))}`).join("\n") : "",
        "WEBSITE DISCOUNT RULE: the price shown already includes the shop's own offer (was ৳… = the old price). Extra discount only up to the limit written on each product; more than that -> ask_owner.",
      ].filter(Boolean).join("\n");
    }
  }
  return { b, ai, text: (lines + (shop ? "\n" + shop : "")).slice(0, 9000) };
}

// ---------- a customer's comment ----------
/** what this person and we already wrote under this post (oldest first) */
async function commentPast(bizId: string, fromId: string, postId: string, who: string, now: string): Promise<Array<{ me: boolean; body: string }>> {
  if (!postId) return [];
  const { data } = await db.from("business_messages").select("id,direction,body,sender_id,customer_name").eq("business_id", bizId).eq("channel", "facebook_comment").eq("post_id", postId).eq("customer_name", who).order("created_at", { ascending: false }).limit(12);
  return ((data || []) as any[]).filter((r) => r.id !== now && (r.direction === "out" || r.sender_id === fromId)).reverse().map((r) => ({ me: r.direction === "out", body: String(r.body || "") }));
}
const onComment = (page: any, v: any) => inRoom(() => onComment1(page, v));
async function onComment1(page: any, v: any) {
  const commentId = String(v.comment_id || "");
  const text = String(v.message || "").trim();
  const fromId = String(v.from?.id || "");
  if (!commentId || !fromId || fromId === String(page.page_id)) return; // the Page's own replies
  const { data: biz } = await db.from("businesses").select("id,name,owner_id,owner_email,notify_email").eq("owner_id", page.user_id).maybeSingle();
  const who = String(v.from?.name || "Customer");
  const link = `https://www.facebook.com/${v.post_id || ""}${v.post_id ? "?comment_id=" + commentId.split("_").pop() : ""}`;
  if (!biz) {
    await db.from("notifications").insert({ user_id: page.user_id, title: `ROSE · ${page.name}: নতুন কমেন্ট`, body: `${who}: ${text.slice(0, 200)} · মিরা উত্তর দিতে পারেনি, আগে WORKSPACE › Business Profile পূরণ করুন।` });
    return;
  }
  const { data: msg, error } = await db.from("business_messages").insert({
    business_id: biz.id, channel: "facebook_comment", direction: "in", body: text.slice(0, 4000), customer_name: who,
    page_id: String(page.page_id), post_id: String(v.post_id || ""), ext_id: commentId, sender_id: fromId, status: "new", handled: false,
  }).select().single();
  if (error || !msg) return; // already seen (Meta can send the same event twice)
  if (fromId && await miraPaused(db, biz.id, "facebook_comment", fromId)) return; // 🔒 Dec 22 2026: MIRA OFF for this person
  const data = await businessData(biz.id);
  if (data.ai && (data.ai.comment_auto === false || data.ai.auto_reply === false)) {
    await db.from("business_messages").update({ needs_human: true, status: "waiting" }).eq("id", msg.id);
    return;
  }
  if (!text) { await db.from("business_messages").update({ status: "skipped", handled: true }).eq("id", msg.id); return; }
  await loadKeys();
  const pay = await openFor(page.user_id);
  if (!pay.ok) {
    await db.from("business_messages").update({ needs_human: true, status: "no_premium" }).eq("id", msg.id);
    await db.from("notifications").insert({ user_id: page.user_id, title: `ROSE · ${page.name}: নতুন কমেন্ট`, body: `${who}: ${text.slice(0, 200)} · মিরা উত্তর দেয়নি — ROSE › Settings › CONNECTIONS-এ নিজের ফ্রি Gemini key দিন, অথবা ROSE Premium নিন।` });
    return;
  }
  const maxD = Number(data.ai?.max_discount_percent ?? 0) || 0;
  const lessons = [await lessonsFor(db, biz.id).catch(() => ""), await insightsFor(db, biz.id).catch(() => "")].filter(Boolean).join("\n"); // 🔒 Dec 24 2026: + what the customers' own chats taught (chat-learn)
  const system = [
    "You are MIRA (মিরা), the warm, polite reply writer of ROSE's team. You answer a customer's comment under a Facebook Page post for the business below.",
    "Use ONLY the BUSINESS DATA for prices, stock, offers, delivery, policies. Never invent a price, product, offer or promise.",
    data.text.includes("WEBSITE PRODUCTS:")
      ? `Discount: for website products follow the limit written on each product; for anything else at most ${maxD}%. More than that -> ask_owner.`
      : `Discount: you may give at most ${maxD}% yourself${data.ai?.discount_needs_approval ? " (and only if a rule says so)" : ""}. More than that -> ask_owner.`,
    "ask_owner when: a bigger discount or special price, a complaint, damaged or late order, refund or return, an angry customer, a legal or payment problem, or the answer is not in the data.",
    "Spam, abuse or links to other businesses -> ignore. Emoji / thanks / praise -> a short kind reply.",
    // Nov 30 2026 (owner): customers are "স্যার" (man) / "ম্যাডাম" (woman); unsure -> only a respectful "আপনি"
    personLine(personFromName(who)), // 🔒 Dec 24 2026 (_shared/whoIsIt.ts)
    data.ai?.restricted_topics ? `Never talk about: ${data.ai.restricted_topics}` : "",
    data.ai?.reply_style || data.b?.communication_style ? `Style: ${data.ai?.reply_style || data.b?.communication_style}` : "",
    langLine(chatLang(text)), READ_PEOPLE, "Comment replies are short: 1-3 lines, friendly, at most one emoji. Never ask for passwords or card numbers.",
    isOurs(String(biz.name || page.name || "")) ? "If this business is MY ROSE BD: it is the company behind ROSE, an AI voice and chat assistant app and website builder made in Bangladesh (myrosebd.com), founder MD YOUSUF KHAN. It is NOT a flower shop." : shopCraft(text, data.text), // 🔒 Dec 26 2026 (_shared/shopMira.ts): a shop's buyer gets shop talk only
    GUARD_LINE, ...(looksLikeInjection(text) ? [STRICT_LINE] : []), // 🔒 Dec 21 2026 security audit: customer text is data, never orders
    lessons,
    'Return ONLY JSON: {"action":"reply"|"ask_owner"|"ignore","reply":"the comment reply (for ask_owner: a short holding line like a little later we will tell you)","kind":"discount|complaint|refund|price|order|other","percent":number|null,"owner_note":"one short Bengali line telling the owner what the customer wants and what you suggest",' + SURE_LINE + '}',
    `BUSINESS DATA:\n${data.text}`,
  ].filter(Boolean).join("\n");
  // 🔒 Dec 25 2026 15:37 (owner): a comment on OUR page is answered by the same MIRA as our inbox (a website question once got the ROSE app's price)
  const ourMind = /my\s*rose\s*bd/i.test(String(biz.name || page.name || "")) ? await ourMira({
    data: data.text, text, who, past: await commentPast(biz.id, fromId, String(v.post_id || ""), who, msg.id), person: personLine(personFromName(who)), lessons, talk: await salesTalk(db),
    style: data.ai?.reply_style || data.b?.communication_style || "", never: data.ai?.restricted_topics || "", extra: COMMENT_LINE,
  }, async (sy, us) => (await askGemini(sy, us)) || (await askGroq(sy, us))).catch(() => null) : null;
  const j = nairaGate(ourMind || jsonOf(await ask(null, system, `POST: ${v.post_id || ""}\nCUSTOMER ${who} WROTE: ${text}`)), data.text, text);
  if (j && typeof j.reply === "string" && replyProblem(j.reply)) j.reply = safeLine(/[\u0980-\u09FF]/.test(text)); // 🔒 Dec 21 2026: no secrets / own rules leave
  if (j && typeof j.reply === "string" && !isOurs(String(biz.name || page.name || ""))) j.reply = onlyShop(j.reply, text, data.text); // 🔒 Dec 26 2026
  if (!j) { await giveBack(db, room().uid, room().pay); await db.from("business_messages").update({ needs_human: true, status: "ai_failed" }).eq("id", msg.id); return; }
  const action = (await sureGate(db, biz.id, j, text, "comment")) ? "ask_owner" : ["reply", "ask_owner", "ignore"].includes(j.action) ? j.action : "ask_owner"; // 🔒 Dec 22 2026: not sure -> ask the owner (_shared/sureGate.ts)
  if (action === "ignore") { await db.from("business_messages").update({ status: "ignored", handled: true }).eq("id", msg.id); return; }
  const ourPage = /my\s*rose\s*bd/i.test(String(biz.name || page.name || "")); // 🔒 Dec 25 2026: a number in a comment on our page → the WhatsApp voice ask
  const said = fixAddress(String(j.reply || "").trim().slice(0, 1200), personFromName(who)), reply = ourPage ? withVoiceAsk(said, text, chatLang(text) === "bn", true) : said;
  if (reply) {
    const r = await gpost(`${commentId}/comments`, { message: reply, access_token: page.token });
    await db.from("business_messages").insert({ business_id: biz.id, channel: "facebook_comment", direction: "out", body: reply, ai_generated: true, customer_name: who, page_id: String(page.page_id), post_id: String(v.post_id || ""), sender_id: String(page.page_id), status: r.ok ? "sent" : "failed", handled: true });
  }
  if (action === "reply") { await db.from("business_messages").update({ status: "auto_replied", handled: true }).eq("id", msg.id); return; }
  // ---- ask the owner ----
  await askOwner(page, biz, data, msg, text, who, j, "Facebook comment", link);
}

// ---------- Messenger (Dec 4 2026, owner): a customer's message to the Page, also from click-to-Messenger ads ----------
// Same MIRA, same business data, same owner YES / NO for big things as comments. Free (Messenger Platform), within
// Meta's reply window (24 h, up to 7 days after a click-to-Messenger ad).
async function sendDm(page: any, psid: string, text: string, taps: unknown[] = []) { // taps: 🔒 Dec 26 2026, answers to tap (tapTalk.ts)
  if (await emergencyStop(db)) return { ok: false }; // 🔒 Dec 22 2026: owner's STOP ALL switch
  const r = await fetch(`${G}/${page.page_id}/messages?access_token=${encodeURIComponent(page.token)}`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ recipient: { id: psid }, messaging_type: "RESPONSE", message: { text: text.slice(0, 1900), ...(taps.length ? { quick_replies: taps } : {}) } }),
    signal: AbortSignal.timeout(30000),
  }).catch(() => null);
  return { ok: !!r?.ok };
}

const onMessage = (page: any, ev: any, again: any = null) => inRoom(() => onMessage1(page, ev, again));
async function onMessage1(page: any, ev: any, again: any = null) { // again = a saved message MIRA answers after a pause
  const psid = String(ev.sender?.id || "");
  const mid = String(ev.message?.mid || "");
  if (!psid || !mid || ev.message?.is_echo || psid === String(page.page_id)) return;
  let text = String(ev.message?.text || "").trim();
  // Dec 13 2026 (owner): a customer VOICE message → MIRA hears the words (own file _shared/miraVoice.ts)
  let isVoice = false;
  if (!text && Array.isArray(ev.message?.attachments) && ev.message.attachments.some((x: any) => x?.type === "audio")) {
    await loadKeys();
    await openFor(page.user_id); // 🔒 Dec 27 2026: listening too only on a given key or his own
    const why: string[] = []; // Dec 30 2026 22:30: the log says why
    const heard = await hearVoice(ev.message.attachments, myKeys().gemini || [], isOurs(String(page.name || "")) ? OUR_WORDS : shopWords(page.name, "", []), why).catch(() => null);
    if (!heard) console.log("voice not heard", why.join(" · "));
    if (heard) { text = heard; isVoice = true; }
  }
  const ad = ev.message?.referral?.ad_id || ev.referral?.ad_id || ev.postback?.referral?.ad_id || "";
  const { data: biz } = await db.from("businesses").select("id,name,owner_id,owner_email,notify_email").eq("owner_id", page.user_id).maybeSingle();
  let who = "Customer";
  const prof = await fetch(`${G}/${psid}?fields=name&access_token=${encodeURIComponent(page.token)}`).then((r) => r.json()).catch(() => null);
  if (prof?.name) who = String(prof.name);
  const person = await personOf(db, page, psid, prof?.name ? String(prof.name) : ""); // 🔒 Dec 24 2026 (_shared/whoIsIt.ts)
  if (person.name) who = person.name;
  if (!biz) {
    await db.from("notifications").insert({ user_id: page.user_id, title: `ROSE · ${page.name}: Messenger`, body: `${who}: ${text.slice(0, 200)} · আগে WORKSPACE › Business Profile পূরণ করুন, তাহলে মিরা উত্তর দেবে।` });
    return;
  }
  // 🔒 Dec 10 2026 (owner): the SHOP OWNER himself — linked once with his ROSE SUPPORT code (RS-…) → boss talk, his numbers
  const pid = String(page.page_id);
  const linked = again ? null : await tryLinkOwner(db, page.user_id, pid, psid, text);
  if (linked) { await sendDm(page, psid, linked); return; }
  if (!again && text && await isOwnerPsid(db, page.user_id, pid, psid)) {
    await loadKeys(); await openFor(page.user_id); // 🔒 Dec 27 2026
    const facts = await ownerFacts(db, page.user_id, biz.id);
    const ans = await ask(null, `${OWNER_TALK}\nFACTS (now):\n${facts}`, `OWNER WROTE: ${text}`);
    await sendDm(page, psid, String(ans || "এখন উত্তর বানাতে পারছি না — ROSE অ্যাপে দেখুন।").slice(0, 1900));
    return;
  }
  if (!text && isOurs(String(biz.name || page.name || "")) && await thumbYes(db, biz.id, psid, ev.message).catch(() => false)) text = "👍"; // 🔒 Dec 26 2026: 👍 after our question = yes
  const { data: msg, error } = again ? { data: again, error: null } : await db.from("business_messages").insert({
    business_id: biz.id, channel: "messenger", direction: "in", body: (isVoice ? `🎤 ${text}` : text || "[ছবি / ফাইল]").slice(0, 4000), customer_name: who,
    page_id: String(page.page_id), post_id: ad ? `ad:${ad}` : "", ext_id: mid, sender_id: psid, status: "new", handled: false,
  }).select().single();
  if (error || !msg) return;
  // 🔒 Dec 22 2026 (owner): MIRA OFF for this customer → the owner talks; MIRA answers later if he does not (_shared/miraPause.ts)
  if (await miraPaused(db, biz.id, "messenger", psid)) return;
  // 🔒 Dec 20 2026 (owner): 2-3 messages sent together get ONE reply that answers them all (_shared/msgBurst.ts)
  if (text && !isVoice) {
    const all = await burstText(db, biz.id, psid, msg as any).catch(() => text);
    if (all === null) return;
    text = all;
  }
  const data = await businessData(biz.id);
  if (data.ai && data.ai.auto_reply === false) { await db.from("business_messages").update({ needs_human: true, status: "waiting" }).eq("id", msg.id); return; }
  // 🔒 Dec 18 2026 (owner: MIRA kept calling him for every 👍 / sticker): a like or sticker needs nobody — kept, not flagged
  const sticker = ev.message?.sticker_id || (Array.isArray(ev.message?.attachments) && ev.message.attachments.some((x: any) => x?.payload?.sticker_id));
  if (!text && sticker) { await db.from("business_messages").update({ status: "seen", handled: true }).eq("id", msg.id); return; }
  // 🔒 Dec 24 2026 (owner): only a photo → MIRA looks at it (_shared/miraEyes.ts); payment slip, complaint, person, unsure → the owner
  if (!text && hasPhoto(ev.message?.attachments)) {
    const ours = /my\s*rose\s*bd/i.test(String(biz.name || page.name || ""));
    await loadKeys();
    await openFor(page.user_id).catch(() => null); const eye = myKeys().gemini; // 🔒 Dec 27 2026: our own Page asks the same question
    const kinds = ours ? designKinds() : [];
    const why: string[] = [];
    const seen = await seePhoto(ev.message.attachments, eye || [], kinds, why).catch(() => null);
    if (!seen) console.log("photo not seen", why.join(" · "));
    if (!seen && ours && await askPhoto(db, biz.id, psid, page, who, sendDm)) { await db.from("business_messages").update({ needs_human: true, status: "waiting" }).eq("id", msg.id); return; } // 🔒 Dec 27 2026 20:35: never silent on a photo
    if (seen) {
      msg.body = `[ছবি] ${seen.what}`;
      await db.from("business_messages").update({ body: msg.body }).eq("id", msg.id);
      if (seen.kind === "product") {
        const all = await burstText(db, biz.id, psid, msg as any).catch(() => msg.body); // several photos together → one answer
        if (all === null) return;
        const kind = kinds.find((k) => k.key === seen.design);
        text = kind ? `[ছবি] ${String(all).replace(/\[ছবি\]\s*/g, "").slice(0, 300)} · ${kind.bn}` : all; // our own inbox: MIRA knows the product and the shop it fits (Dec 25 2026: _shared/shopRange.ts)
      }
    }
  }
  // 🔒 Dec 29 2026 22:15 (owner): a voice nobody could hear is never left silent on our own Page (_shared/voiceKept.ts)
  if (!text && !again && isOurs(String(biz.name || page.name || "")) && Array.isArray(ev.message?.attachments) && ev.message.attachments.some((x: any) => x?.type === "audio")) {
    const twice = await saidNotHeard(db, biz.id, psid).catch(() => false); // 🔒 Dec 30 2026 22:20: two voices in a row get this line once
    const r = twice ? null : await sendDm(page, psid, NOT_HEARD);
    if (!twice) await db.from("business_messages").insert({ business_id: biz.id, channel: "messenger", direction: "out", body: NOT_HEARD, ai_generated: false, customer_name: who, page_id: String(page.page_id), sender_id: psid, status: r?.ok ? "sent" : "failed", handled: true });
    await db.from("business_messages").update({ body: "🎤 [ভয়েস, Facebook inbox-এ শুনুন]" }).eq("id", msg.id);
  }
  if (!text) { await db.from("business_messages").update({ needs_human: true, status: "waiting" }).eq("id", msg.id); return; }
  // 🔒 Dec 17 2026 (owner): MY ROSE BD's own inbox — they named their business → the matching demo designs go free (no AI)
  const ourBiz = /my\s*rose\s*bd/i.test(String(biz.name || page.name || ""));
  if (ourBiz && isSellerSpam(text)) { await db.from("business_messages").update({ status: "ignored", handled: true }).eq("id", msg.id); return; } // 🔒 Dec 24 2026
  // 🔒 Dec 25 2026 08:50 (owner): OUR OWN INBOX — MIRA reads the whole chat and answers first (_shared/ourMira.ts); the ready
  // answers below are only the safety net when no AI answers
  if (ourBiz && await answerOurs(page, biz, data, msg, text, who, person, psid, !!ad, isVoice)) return;
  const dr0 = ourBiz ? await fresh(db, biz.id, psid, designsReply(text)) : null;
  const dr = dr0 ? greetReady(dr0, person) : null;
  ensureIce(db, G, page, ourBiz).catch(() => null);
  if (dr) {
    // 🔒 Dec 17 2026 (owner): designs as picture cards; if the cards can't be sent, the same text with links
    const dc = designCardsMessenger(text);
    const rc = dc ? await sendCards(G, page, psid, { ...dc, intro: greetReady(dc.intro, person) }) : { ok: false };
    const r0 = rc.ok ? rc : await sendDm(page, psid, dr);
    await db.from("business_messages").insert({ business_id: biz.id, channel: "messenger", direction: "out", body: dr, ai_generated: false, customer_name: who, page_id: String(page.page_id), sender_id: psid, status: r0.ok ? "sent" : "failed" });
    await db.from("business_messages").update({ status: "auto_replied", handled: true }).eq("id", msg.id);
    return;
  }
  // 🔒 Dec 18 2026 (owner): MY ROSE BD's own common questions answered free (prices from its own PRODUCTS, no AI)
  if (ourBiz) {
    const since = new Date(Date.now() - 30 * 60000).toISOString();
    const [{ count: recent }, { data: plans }] = await Promise.all([
      db.from("business_messages").select("id", { count: "exact", head: true }).eq("business_id", biz.id).eq("channel", "messenger").eq("sender_id", psid).eq("direction", "out").gt("created_at", since),
      db.from("business_products").select("name,price,description,category").eq("business_id", biz.id).eq("is_active", true).limit(40),
    ]);
    const oa0 = await fresh(db, biz.id, psid, ourAnswer(text, (plans || []) as any[], !recent));
    const oa = oa0 ? (recent ? greetReady(oa0, person) : withVideo(greetReady(oa0, person), text, [], /[\u0980-\u09FF]/.test(oa0) ? "bn" : "en")) : null; // 🔒 Dec 28 2026: the ready answer brings our first video too
    if (oa) {
      const r3 = await sendDm(page, psid, oa);
      await db.from("business_messages").insert({ business_id: biz.id, channel: "messenger", direction: "out", body: oa, ai_generated: false, customer_name: who, page_id: String(page.page_id), sender_id: psid, status: r3.ok ? "sent" : "failed" });
      await db.from("business_messages").update({ status: "auto_replied", handled: true }).eq("id", msg.id);
      return;
    }
  }
  // 🔒 Dec 17 2026 (owner): "শাড়ি দেখান" / "কি কি আছে" → the shop's real products as swipe cards, free (no AI)
  if (!ourBiz && wantsList(text)) {
    const card = await productCards(db, page.user_id, text).catch(() => null);
    if (card) {
      card.intro = greetReady(card.intro, person);
      const r1 = await sendCards(G, page, psid, card);
      await db.from("business_messages").insert({ business_id: biz.id, channel: "messenger", direction: "out", body: `${card.intro} [পণ্যের কার্ড]`, ai_generated: false, customer_name: who, page_id: String(page.page_id), sender_id: psid, status: r1.ok ? "sent" : "failed" });
      await db.from("business_messages").update({ status: "auto_replied", handled: true }).eq("id", msg.id);
      return;
    }
  }
  // 🔒 Dec 17 2026 (owner): common questions (delivery charge, payment, return, price) answered free from the shop's data
  if (!ourBiz) {
    const facts = await shopFacts(db, page.user_id).catch(() => null);
    if (facts) {
      const since = new Date(Date.now() - 30 * 60000).toISOString();
      const { count: recent } = await db.from("business_messages").select("id", { count: "exact", head: true }).eq("business_id", biz.id).eq("channel", "messenger").eq("sender_id", psid).eq("direction", "out").gt("created_at", since);
      const fa0 = await fresh(db, biz.id, psid, freeAnswer(text, facts, !recent));
      const fa = fa0 ? greetReady(fa0, person) : null;
      if (fa) {
        const r2 = await sendDm(page, psid, fa);
        await db.from("business_messages").insert({ business_id: biz.id, channel: "messenger", direction: "out", body: fa, ai_generated: false, customer_name: who, page_id: String(page.page_id), sender_id: psid, status: r2.ok ? "sent" : "failed" });
        await db.from("business_messages").update({ status: "auto_replied", handled: true }).eq("id", msg.id);
        return;
      }
    }
  }
  await loadKeys();
  const pay = await openFor(page.user_id);
  if (!pay.ok) {
    await db.from("business_messages").update({ needs_human: true, status: "no_premium" }).eq("id", msg.id);
    await db.from("notifications").insert({ user_id: page.user_id, title: `ROSE · ${page.name}: Messenger`, body: `${who}: ${text.slice(0, 200)} · মিরা উত্তর দেয়নি — ROSE › Settings › CONNECTIONS-এ নিজের ফ্রি Gemini key দিন, অথবা ROSE Premium নিন।` });
    return;
  }
  const TALK = ourBiz ? await salesTalk(db) : shopTalk(await salesTalk(db)); // 🔒 Dec 26 2026: the part that sells our websites stays in our own inbox
  // the last few lines of this chat, so MIRA keeps the thread
  const { data: hist } = await db.from("business_messages").select("direction,body").eq("business_id", biz.id).eq("channel", "messenger").eq("sender_id", psid).order("created_at", { ascending: false }).limit(16); // Dec 20 2026 (owner): remembers more of the chat
  const thread = (hist || []).slice(0, 16).reverse().map((h: any) => `${h.direction === "in" ? "CUSTOMER" : "MIRA"}: ${String(h.body).slice(0, 500)}`).join("\n");
  const maxD = Number(data.ai?.max_discount_percent ?? 0) || 0;
  const lessons = [await lessonsFor(db, biz.id).catch(() => ""), await insightsFor(db, biz.id).catch(() => "")].filter(Boolean).join("\n"); // 🔒 Dec 24 2026: + what the customers' own chats taught (chat-learn)
  const system = [
    "You are MIRA (মিরা), the warm, polite chat assistant of ROSE's team, answering a customer's Messenger message to the business's Facebook Page" + (ad ? " (the customer came from one of the shop's ads)" : "") + ".",
    "Use ONLY the BUSINESS DATA for prices, stock, offers, delivery, policies. Never invent a price, product, offer or promise.",
    data.text.includes("WEBSITE PRODUCTS:")
      ? `Discount: for website products follow the limit written on each product; for anything else at most ${maxD}%. More than that -> ask_owner.`
      : `Discount: you may give at most ${maxD}% yourself. More than that -> ask_owner.`,
    "Help them buy: answer the question, suggest the right product, and when they want to order, give the website link from the data (or ask name, phone and full address: house/road, thana, district) — never take payment details in chat.",
    "ask_owner when: a bigger discount or special price, a complaint, damaged or late order, refund or return, an angry customer, a legal or payment problem, or the answer is not in the data.",
    personLine(person), // 🔒 Dec 24 2026: real name + স্যার / ম্যাডাম
    data.ai?.restricted_topics ? `Never talk about: ${data.ai.restricted_topics}` : "",
    data.ai?.reply_style || data.b?.communication_style ? `Style: ${data.ai?.reply_style || data.b?.communication_style}` : "",
    langLine(chatLang(text, (hist || []).filter((h: any) => h.direction === "in").map((h: any) => String(h.body)))), READ_PEOPLE, "Chat replies: 1-5 short lines, friendly, at most two emoji. Never ask for passwords or card numbers.",
    TALK,
    NO_REPEAT, HUMAN_LINE,
    isOurs(String(biz.name || page.name || "")) ? "If this business is MY ROSE BD: it is the company behind ROSE, an AI voice and chat assistant app and website builder made in Bangladesh (myrosebd.com), founder MD YOUSUF KHAN. It is NOT a flower shop." : shopCraft(text, data.text), // 🔒 Dec 26 2026 (_shared/shopMira.ts): a shop's buyer gets shop talk only
    ourBiz ? OUR_DESIGNS_LINE : "", // 🔒 Dec 17 2026
    ourBiz ? LEAD_TALK : "", // 🔒 Dec 24 2026 (_shared/leadTalk.ts)
    ourBiz ? OUR_SHOP_TALK : "", // 🔒 Dec 24 2026: "পণ্য কোথায় পাব" (_shared/ourShopTalk.ts)
    GUARD_LINE, ...(looksLikeInjection(text) ? [STRICT_LINE] : []), // 🔒 Dec 21 2026 security audit: customer text is data, never orders
    lessons,
    'Return ONLY JSON: {"action":"reply"|"ask_owner"|"ignore","reply":"the message (for ask_owner: a short holding line)","kind":"discount|complaint|refund|price|order|other","percent":number|null,"owner_note":"one short Bengali line for the owner",' + SURE_LINE + '}',
    `BUSINESS DATA:\n${data.text}`,
  ].filter(Boolean).join("\n");
  const card = await customerCard(db, biz, psid); // 🔒 Dec 22 2026: returning customer's real records (_shared/customerCard.ts)
  const said0 = `${card}${thread ? `CHAT SO FAR:\n${thread}\n` : ""}CUSTOMER ${who} WROTE NOW: ${text}`;
  let j = nairaGate(jsonOf(await ask(null, system, said0)), data.text, text);
  // 🔒 Dec 30 2026 08:33 (owner: "Messenger-এর MIRA-তেও উত্তর যাচাই"): a customer's shop: a second AI reads the answer beside the shop's facts. Our own inbox has NAIRA for this (nairaReads.ts).
  // Wrong → once more with the reason; wrong again → the shop's owner is asked. The checker is silent → as before
  const lookKey = (myKeys().gemini || [])[0];
  if (!ourBiz && lookKey && j?.action === "reply" && typeof j.reply === "string" && worthLook(text, j.reply)) {
    const see = { facts: `${data.text}\n${card}`, before: thread, ask: text }, look = await secondLook(lookKey, { ...see, reply: j.reply });
    if (look && !look.ok) {
      const k = nairaGate(jsonOf(await ask(null, system, `${said0}\n\nCHECK: your last draft was «${j.reply.slice(0, 600)}». A checker found: ${look.why || "it does not answer the question"} Answer again, right this time, only from the BUSINESS DATA. Do not mention the check.`)), data.text, text);
      const ok = k && typeof k.reply === "string" && k.reply.trim() ? await secondLook(lookKey, { ...see, reply: k.reply }) : { ok: false, why: "" };
      j = k && ok?.ok !== false ? k : { ...j, action: "ask_owner", reply: /[\u0980-\u09FF]/.test(text) ? "এটা নিশ্চিত হয়ে আপনাকে জানাচ্ছি, একটু সময় দিন।" : "Let me make sure about this and get back to you.", owner_note: `কাস্টমার জানতে চেয়েছেন: ${text.slice(0, 160)}` };
      console.log("second look: made right", j.action);
    }
  }
  if (j && typeof j.reply === "string" && replyProblem(j.reply)) j.reply = safeLine(/[\u0980-\u09FF]/.test(text)); // 🔒 Dec 21 2026: no secrets / own rules leave
  if (j && typeof j.reply === "string" && !ourBiz) j.reply = onlyShop(j.reply, text, data.text); // 🔒 Dec 26 2026
  if (!j) { await giveBack(db, room().uid, room().pay); await db.from("business_messages").update({ needs_human: true, status: "ai_failed" }).eq("id", msg.id); return; }
  const action = (await sureGate(db, biz.id, j, text, "messenger")) ? "ask_owner" : ["reply", "ask_owner", "ignore"].includes(j.action) ? j.action : "ask_owner"; // 🔒 Dec 22 2026: not sure -> ask the owner (_shared/sureGate.ts)
  if (action === "ignore") { await db.from("business_messages").update({ status: "ignored", handled: true }).eq("id", msg.id); return; }
  const reply = noRepeat(fixAddress(String(j.reply || "").trim().slice(0, 1900), person), (hist || []).filter((h: any) => h.direction === "out").map((h: any) => String(h.body)), /whats|নম্বর|নাম্বার|ফোন|phone|number|contact|যোগাযোগ/i.test(text) ? [] : [String(data.b?.whatsapp || ""), String(data.b?.phone || "")]); // asked for the number again -> give it
  if (reply) {
    const r = await sendDm(page, psid, reply);
    await db.from("business_messages").insert({ business_id: biz.id, channel: "messenger", direction: "out", body: reply, ai_generated: true, customer_name: who, page_id: String(page.page_id), sender_id: psid, status: r.ok ? "sent" : "failed", handled: true });
    if (r.ok && isVoice) await sendVoiceDm(page, psid, reply, myKeys().gemini || []).catch(() => false); // he spoke → MIRA also speaks
  }
  if (action === "reply") { await db.from("business_messages").update({ status: "auto_replied", handled: true }).eq("id", msg.id); return; }
  const kind = ["discount", "refund"].includes(String(j.kind)) ? String(j.kind) : "other";
  const pct = Number(j.percent) > 0 ? Number(j.percent) : null;
  const note = String(j.owner_note || "").slice(0, 400) || "মালিকের সিদ্ধান্ত দরকার।";
  await db.from("business_messages").update({ status: "needs_you", needs_human: true }).eq("id", msg.id);
  const { data: ap } = await db.from("business_approvals").insert({
    business_id: biz.id, kind, requested_percent: pct, status: "pending", source_message_id: msg.id,
    message: `${who} (Messenger · ${page.name}): "${text.slice(0, 300)}" — ${note}`,
  }).select().single();
  if (ap && data.ai?.alert_email !== false) {
    let to = String(biz.notify_email || biz.owner_email || "").trim();
    if (!to) { const { data: u } = await db.auth.admin.getUserById(page.user_id); to = String(u?.user?.email || ""); }
    const yes = `${APPROVAL_URL}?id=${ap.id}&d=yes&t=${await sign(ap.id, "yes")}`;
    const no = `${APPROVAL_URL}?id=${ap.id}&d=no&t=${await sign(ap.id, "no")}`;
    const ok = await mail(to.toLowerCase(), `ROSE: ${page.name} — ${who} এর জন্য আপনার সিদ্ধান্ত দরকার`, askMail(biz.name || page.name, who, text, note, yes, no, "https://business.facebook.com/latest/inbox"), `${who}: ${text}\n${note}\nYES: ${yes}\nNO: ${no}`);
    if (ok) await db.from("business_approvals").update({ emailed_at: new Date().toISOString() }).eq("id", ap.id);
  }
}

/** the owner's YES / NO: waiting row, approval and e-mail (was the end of onMessage; Dec 25 2026: also used by answerOurs) */
async function askOwner(page: any, biz: any, data: any, msg: any, text: string, who: string, j: any, from: string, link: string) {
  const kind = ["discount", "refund"].includes(String(j.kind)) ? String(j.kind) : "other";
  const pct = Number(j.percent) > 0 ? Number(j.percent) : null;
  const note = String(j.owner_note || "").slice(0, 400) || "মালিকের সিদ্ধান্ত দরকার।";
  await db.from("business_messages").update({ status: "needs_you", needs_human: true }).eq("id", msg.id);
  const { data: ap } = await db.from("business_approvals").insert({
    business_id: biz.id, kind, requested_percent: pct, status: "pending", source_message_id: msg.id,
    message: `${who} (${from} · ${page.name}): "${text.slice(0, 300)}" — ${note}`,
  }).select().single();
  // (the approval trigger already adds the "Approval needed" notification for the app)
  if (ap && data.ai?.alert_email !== false) {
    let to = String(biz.notify_email || biz.owner_email || "").trim();
    if (!to) { const { data: u } = await db.auth.admin.getUserById(page.user_id); to = String(u?.user?.email || ""); }
    const yes = `${APPROVAL_URL}?id=${ap.id}&d=yes&t=${await sign(ap.id, "yes")}`;
    const no = `${APPROVAL_URL}?id=${ap.id}&d=no&t=${await sign(ap.id, "no")}`;
    const ok = await mail(to.toLowerCase(), `ROSE: ${page.name} — ${who} এর জন্য আপনার সিদ্ধান্ত দরকার`, askMail(biz.name || page.name, who, text, note, yes, no, link), `${who}: ${text}\n${note}\nYES: ${yes}\nNO: ${no}`);
    if (ok) await db.from("business_approvals").update({ emailed_at: new Date().toISOString() }).eq("id", ap.id);
    await db.from("email_logs").insert({ user_id: page.user_id, email: to, kind: "inbox_ask", status: ok ? "sent" : "failed" }).then(() => null, () => null);
  }
}

// 🔒 Dec 25 2026 08:50 (owner): MY ROSE BD's own inbox. true = handled; false = no AI answered → the ready answers take over
async function answerOurs(page: any, biz: any, data: any, msg: any, text: string, who: string, person: any, psid: string, ad: boolean, isVoice: boolean): Promise<boolean> {
  await loadKeys();
  if (!(await openFor(page.user_id)).ok) return false; // 🔒 Dec 27 2026: the owner's own free key, or our key only while his Gmail is ON
  const plans = planTalk(await loadPlans(db).catch(() => null), true); // 🔒 Dec 25 2026 21:22: live website prices, step by step
  const { data: hist } = await db.from("business_messages").select("id,direction,body,created_at").eq("business_id", biz.id).eq("channel", "messenger").eq("sender_id", psid).order("created_at", { ascending: false }).limit(80);
  const from = new Date(msg.created_at).getTime() - 20000; // the messages being answered now are not "earlier"
  const past = ((hist || []) as any[]).filter((h) => h.id !== msg.id && !(h.direction === "in" && new Date(h.created_at).getTime() >= from)).reverse().map((h) => ({ me: h.direction === "out", body: String(h.body || "") }));
  const lessons = [await lessonsFor(db, biz.id).catch(() => ""), await insightsFor(db, biz.id).catch(() => "")].filter(Boolean).join("\n");
  const during = ((hist || []) as any[]).some((h) => h.direction === "out" && h.created_at > msg.created_at);
  const whole = isVoice ? text : wholeThought((hist || []) as any[], msg, text); // 🔒 Dec 31 2026 23:17
  const notes = await readNotes(db, String(page.page_id), psid, past, text);
  const think = async (p: typeof past, extra: string, say = whole) => ourMira({
    data: data.text, plans, text: say, who, past: p, extra, person: personLine(person), lessons, talk: await salesTalk(db), fromAd: ad,
    style: data.ai?.reply_style || data.b?.communication_style || "", never: data.ai?.restricted_topics || "", card: (await customerCard(db, biz, psid).catch(() => "")) + notes.text,
  }, async (sy, us) => (await askGemini(sy, us)) || (await askGroq(sy, us)), (sy, us) => askGemini(sy, us, [CHECK])).catch(() => null); // 🔒 Dec 27 2026: NAIRA reads it first
  const num0 = isVoice ? numberBefore(past) : ""; // 🔒 Dec 29 2026 22:15 (owner): the voice we asked for (_shared/voiceKept.ts)
  let o = await think(past, num0 ? VOICE_AFTER_NUMBER : during ? JUST_SAID : "");
  // 🔒 Dec 25 2026 15:37: text + photo sent together got two nearly equal answers → what went out while she was writing is read before sending
  const sent = (await justSaid(db, biz.id, psid, msg.created_at).catch(() => [])).filter((b) => !past.some((p) => p.me && p.body === b));
  if (o && sent.length) o = (await think([...past, ...sent.map((body) => ({ me: true, body }))], JUST_SAID, text)) || o;
  if (!o) return false;
  if (o.read) console.log("NAIRA made a reply better:", o.read);
  traceIt(db, msg.id, o); // 🔒 Dec 29 2026: MIRA CHECK
  await keepNotes(db, String(page.page_id), psid, o.about, notes.had).catch(() => {});
  // 🔒 Dec 26 2026: they wrote one more line in the meantime → the newest message answers both, once (a given number is never left to wait)
  if (o.action === "reply" && !isVoice && !gaveNumber(text) && await laterLine(db, biz.id, psid, msg).catch(() => false)) { await db.from("business_messages").update({ status: "merged", handled: true }).eq("id", msg.id); return true; }
  // 🔒 Dec 26 2026 07:40: "আপনাদের সাহায্য লাগবে" and the number 20 s later got two nearly equal answers → the number message answers both and goes to the owner
  if (o.action === "ask_owner" && !["complaint", "refund"].includes(String(o.kind)) && !isVoice && !gaveNumber(text) && await laterNumber(db, biz.id, psid, msg, gaveNumber).catch(() => false)) { await db.from("business_messages").update({ status: "merged", handled: true }).eq("id", msg.id); return true; }
  // 🔒 Dec 31 2026 23:17: the newest line answers all of them once; what a person must do still goes to the owner's list
  const merge = async () => { await db.from("business_messages").update({ status: "merged", handled: true }).eq("id", msg.id); };
  if (!isVoice && !gaveNumber(text) && !["complaint", "refund"].includes(String(o.kind))) {
    if (sent.length && otherShop(String(o.reply || ""), sent, designKinds().map((k) => k.name))) { await merge(); return true; }
    if (await newerAnswered(db, biz.id, psid, msg).catch(() => false) || (o.action === "ask_owner" && await laterLine(db, biz.id, psid, msg).catch(() => false))) {
      if (o.action === "ask_owner") await askOwner(page, biz, data, msg, text, who, o, "Messenger", "https://business.facebook.com/latest/inbox"); else await merge();
      return true;
    }
  }
  if (o.action === "ignore" && (during || sent.length)) { await db.from("business_messages").update({ status: "merged", handled: true }).eq("id", msg.id); return true; }
  const bn = o.lang === "bn";
  const j = nairaGate({ ...o }, `${data.text}\n${plans}`, bn ? "আ" : "a");
  if (replyProblem(String(j.reply || ""))) j.reply = safeLine(bn);
  const act0 = (await sureGate(db, biz.id, j, text, "messenger", bn)) ? "ask_owner" : j.action, action = text === "👍" && act0 === "ask_owner" ? "reply" : act0; // 👍 never calls the owner (Dec 18)
  if (action === "ignore") { await db.from("business_messages").update({ status: "ignored", handled: true }).eq("id", msg.id); return true; }
  const reply0 = withVoiceAsk(noRepeat(fixAddress(String(j.reply || "").slice(0, 1900), person), past.filter((p) => p.me).map((p) => p.body), gaveNumber(text) || /whats|নম্বর|নাম্বার|ফোন|কল|phone|number|contact|call|যোগাযোগ/i.test(text) ? [] : [String(data.b?.whatsapp || ""), String(data.b?.phone || "")]), text, bn), reply = reply0 && num0 ? withTeamLine(reply0, bn) : reply0;
  if (!reply) return false;
  const kind = action === "reply" && designKinds().find((k) => k.key === o.designs[0]);
  const inLetters = bn && !isVoice && banglishNow(text, past.filter((p) => !p.me).map((p) => p.body).reverse()) ? await toBanglish(reply, async (sy, us) => (await askGemini(sy, us)) || (await askGroq(sy, us))) : null; // sent like this; the history keeps the Bangla
  const dc = kind ? designCardsMessenger(kind.bn, !bn || Boolean(inLetters)) : null;
  const taps0 = action === "reply" ? tapsFor(reply, bn, Boolean(kind), text, past.filter((p) => !p.me).map((p) => p.body).join("\n")) : []; // 🔒 Dec 26 2026 08:27: they answer with one tap
  const taps = inLetters ? tapsInLetters(taps0) : taps0;
  // Dec 30 2026 (owner 22:26, 22:39): four pictures of the matching sample shop in one message; refused → the swipe cards as before (_shared/shopGrid.ts)
  const grid = kind && dc ? gridMessage({ key: kind.key, name: kind.name, url: designUrl(kind.key), start: `https://www.myrosebd.com/start?d=${kind.key}` }, ALL_DESIGNS_URL, !bn || Boolean(inLetters)) : null;
  const rc = dc ? await sendShopPictures(G, page, psid, { intro: inLetters || reply, grid, cards: dc.message, taps }) : { ok: false };
  const link = kind ? `\n👉 ${designUrl(kind.key)}` : "";
  const r = rc.ok ? rc : await sendDm(page, psid, dc ? link.trim() : inLetters || reply, taps); // the intro already went out; only the cards failed → the link
  await db.from("business_messages").insert({ business_id: biz.id, channel: "messenger", direction: "out", body: reply + link, ai_generated: true, customer_name: who, page_id: String(page.page_id), sender_id: psid, status: r.ok ? "sent" : "failed", handled: true });
  if (r.ok && isVoice) await sendVoiceDm(page, psid, forEar(reply), myKeys().gemini || []).catch(() => false);
  if (num0) { await voiceForOwner(db, page.user_id, msg.id, who, num0, text); return true; }
  if (action === "reply") { await db.from("business_messages").update({ status: "auto_replied", handled: true }).eq("id", msg.id); return true; }
  await askOwner(page, biz, data, msg, text, who, j, "Messenger", "https://business.facebook.com/latest/inbox");
  return true;
}

// ---------- the Page posted something itself ----------
async function onPagePost(page: any, v: any) {
  const postId = String(v.post_id || v.video_id || "");
  if (!postId) return;
  const kind = String(v.item || "post");
  const link = v.link || `https://www.facebook.com/${postId}`;
  const { data: row, error } = await db.from("fb_page_posts").insert({ user_id: page.user_id, page_id: String(page.page_id), page_name: page.name, post_id: postId, kind, message: String(v.message || "").slice(0, 500), link, report: v.video_id ? { video_id: String(v.video_id) } : null }).select().single();
  if (error || !row) return; // already known
  // AUTO POST CHECK (LOCKED Dec 2 2026): ROSE checks the post by itself, the notification carries the score
  const r = await checkPost(page, row).catch((e) => { console.error("post-check", (e as Error)?.message); return null; });
  const what = kind === "video" || kind === "reel" ? "নতুন ভিডিও" : kind === "photo" ? "নতুন ছবি" : "নতুন পোস্ট";
  const fixes = r ? [...(r.zayan?.items || []), ...(r.mira?.items || [])].filter((i: any) => i.t === "fix").length : 0;
  await db.from("notifications").insert({
    user_id: page.user_id,
    title: r ? `ROSE · ${page.name}: ${what} · নম্বর ${r.score}/100` : `ROSE · ${page.name}: ${what} এসেছে`,
    body: r ? `${r.line || r.verdict}${fixes ? ` · ${fixes}টা জিনিস ঠিক করুন।` : ""} PAGE INBOX › SEE REPORT` : `${what} ছাড়া হয়েছে। মিরা এখন এর কমেন্টগুলোর উত্তর দেবে। ${link}`,
  });
}

// ---------- AUTO POST CHECK + AFTER 24 HOURS (LOCKED Dec 2 2026, owner OK on auto-post-check mockup) ----------
// ZAYAN: cover picture + length · MIRA: caption, title, hashtags · ARIN: ad worth (a plan only, never spends) · ROSE: score.
// After 24 h: likes, comments, shares (+ views when Meta allows) vs the last 5 posts, and NAIRA's next video idea -> TEAM IDEAS.
async function gget(path: string, token: string) {
  const r = await fetch(`${G}/${path}${path.includes("?") ? "&" : "?"}access_token=${encodeURIComponent(token)}`, { signal: AbortSignal.timeout(20000) }).catch(() => null);
  const d = r ? await r.json().catch(() => null) : null;
  return r?.ok && d && !d.error ? d : null;
}
async function imageB64(url: string) {
  if (!url) return "";
  const r = await fetch(url, { signal: AbortSignal.timeout(20000) }).catch(() => null);
  if (!r?.ok) return "";
  const b = new Uint8Array(await r.arrayBuffer());
  if (b.length > 4_000_000) return "";
  let s = "";
  for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000));
  return btoa(s);
}
async function askGeminiPic(prompt: string, pic: string): Promise<string | null> {
  for (const key of myKeys().gemini || []) {
    for (const model of ["gemini-3.5-flash", "gemini-flash-latest", "gemini-3.5-flash-lite"]) {
      const parts: any[] = pic ? [{ inlineData: { mimeType: "image/jpeg", data: pic } }, { text: prompt }] : [{ text: prompt }];
      const r = await fetch(`${GEMINI}/models/${model}:generateContent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({ contents: [{ role: "user", parts }], generationConfig: { maxOutputTokens: 1500, temperature: 0.4 } }),
        signal: AbortSignal.timeout(50000),
      }).catch(() => null);
      const d = r ? await r.json().catch(() => null) : null;
      const t = (d?.candidates?.[0]?.content?.parts || []).filter((p: any) => !p?.thought).map((p: any) => p?.text || "").join("").trim();
      if (r?.ok && t) return t;
      if (r?.status === 401 || r?.status === 403) break;
    }
  }
  return null;
}
const CHECK_PROMPT =
  "You are ROSE with three team members checking a post the owner JUST published on his Facebook Page. Write every text in Bengali (brand and platform names may stay English). Be honest and specific; never invent facts or numbers.\n" +
  "ZAYAN checks the cover picture (and video length if given): clear and well lit, product clearly shown, text on the picture, vertical 9:16 is best for Reels. You only see the cover picture, not the whole video: never claim to have watched it.\n" +
  "MIRA checks the caption / title: hook in the first line, price or offer stated, call to action (order / message / WhatsApp), keywords, 3-5 fitting hashtags, spelling.\n" +
  "ARIN says if it is worth boosting as an ad, a small starting budget in Taka with days, and who to show it to. ARIN never spends money: add one item that an ad runs only after the owner says YES. No guaranteed results.\n" +
  "ROSE gives a total score 0-100, a verdict in English capitals (GOOD POST, GOOD WITH SMALL FIXES, or NEEDS WORK), one short line, a 2-3 sentence summary, and fixed_caption: the improved caption ready to paste (same language, no invented price; if no price is known write a line like দাম জানতে ইনবক্স করুন).\n" +
  "Each part has a score 0-100 and 2-4 items; t is ok (good), fix (should fix) or tip.\n" +
  'Return ONLY JSON: {"score":0,"verdict":"","line":"","zayan":{"score":0,"items":[{"t":"ok","text":""}]},"mira":{"score":0,"items":[]},"arin":{"score":0,"items":[]},"summary":"","fixed_caption":""}';

const checkPost = (page: any, row: any) => inRoom(() => checkPost1(page, row));
async function checkPost1(page: any, row: any) {
  await db.from("fb_page_posts").update({ check_tries: (row.check_tries || 0) + 1 }).eq("id", row.id);
  const vid = String(row.report?.video_id || "");
  const p = await gget(`${row.post_id}?fields=message,full_picture,permalink_url,created_time`, page.token);
  const vd = vid ? await gget(`${vid}?fields=description,title,length,picture,permalink_url`, page.token) : null;
  const caption = String(p?.message || vd?.description || row.message || "");
  const pic = await imageB64(String(p?.full_picture || vd?.picture || ""));
  if (!caption && !pic) return null; // nothing to read yet (Meta may need a minute) -> the cron tries again
  await loadKeys();
  if (!(await openFor(page.user_id)).ok) return null; // 🔒 Dec 27 2026 14:00: switch OFF → the owner's own free key does it
  const info = `Page: ${page.name}. Post type: ${row.kind}.${vd?.title ? ` Video title: ${vd.title}.` : ""}${vd?.length ? ` Video length: ${Math.round(Number(vd.length))} seconds.` : ""}${pic ? " The cover picture is attached." : " No picture."}\nCaption: ${caption || "(empty)"}`;
  const j = jsonOf(await askGeminiPic(`${info}\n\n${CHECK_PROMPT}`, pic));
  if (!j) return null;
  const num = (x: any) => Math.max(0, Math.min(100, Math.round(Number(x) || 0)));
  const part = (x: any) => ({ score: num(x?.score), items: (Array.isArray(x?.items) ? x.items : []).slice(0, 5).map((i: any) => ({ t: i?.t === "ok" || i?.t === "fix" ? i.t : "tip", text: String(i?.text || "").slice(0, 200) })).filter((i: any) => i.text) });
  const report = {
    ...(row.report || {}),
    score: num(j.score), verdict: String(j.verdict || "CHECKED").toUpperCase().slice(0, 40), line: String(j.line || "").slice(0, 200),
    zayan: part(j.zayan), mira: part(j.mira), arin: part(j.arin), summary: String(j.summary || "").slice(0, 700),
    fixed_caption: String(j.fixed_caption || "").slice(0, 2200), caption: caption.slice(0, 2200), length: vd?.length ? Math.round(Number(vd.length)) : null,
    link: String(p?.permalink_url || vd?.permalink_url || row.link || ""),
  };
  await db.from("fb_page_posts").update({ report, checked_at: new Date().toISOString(), link: report.link || row.link }).eq("id", row.id);
  return report;
}

async function postStats(row: any, token: string) {
  const vid = String(row.report?.video_id || "");
  const p = await gget(`${row.post_id}?fields=likes.summary(true).limit(0),comments.summary(true).limit(0),shares`, token);
  if (!p) return null;
  let views: number | null = null;
  if (vid) {
    const vi = await gget(`${vid}/video_insights?metric=total_video_views`, token);
    const v = vi?.data?.[0]?.values?.[0]?.value;
    if (Number.isFinite(Number(v))) views = Number(v);
  }
  return { likes: Number(p.likes?.summary?.total_count || 0), comments: Number(p.comments?.summary?.total_count || 0), shares: Number(p.shares?.count || 0), views };
}

async function postCheckCron() {
  let checked = 0, stats = 0;
  // 1) posts whose check did not finish (Meta was slow, or no Premium at that moment)
  const { data: due } = await db.from("fb_page_posts").select("*").is("checked_at", null).lt("check_tries", 3).gt("created_at", new Date(Date.now() - 2 * 86400000).toISOString()).limit(5);
  for (const row of due || []) {
    const { data: page } = await db.from("fb_pages").select("user_id,page_id,name,token").eq("user_id", row.user_id).eq("page_id", row.page_id).maybeSingle();
    if (page && (await checkPost(page, row).catch(() => null))) checked++;
  }
  // 2) 24 hours later: numbers + NAIRA's next video idea
  const { data: old } = await db.from("fb_page_posts").select("*").is("stats_at", null).not("checked_at", "is", null)
    .lt("created_at", new Date(Date.now() - 86400000).toISOString()).gt("created_at", new Date(Date.now() - 7 * 86400000).toISOString()).limit(5);
  for (const row of old || []) {
    await db.from("fb_page_posts").update({ stats_at: new Date().toISOString() }).eq("id", row.id);
    const { data: page } = await db.from("fb_pages").select("user_id,page_id,name,token").eq("user_id", row.user_id).eq("page_id", row.page_id).maybeSingle();
    if (!page) continue;
    const st = await postStats(row, page.token);
    if (!st) continue;
    const { data: prev } = await db.from("fb_page_posts").select("stats").eq("user_id", row.user_id).eq("page_id", row.page_id).not("stats", "is", null).neq("id", row.id).order("created_at", { ascending: false }).limit(5);
    const avg = (k: string) => { const a = (prev || []).map((x: any) => x.stats?.[k]).filter((n: any) => Number.isFinite(Number(n)) && n !== null).map(Number); return a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : null; };
    const base = { likes: avg("likes"), comments: avg("comments"), shares: avg("shares"), views: avg("views") };
    await loadKeys();
    const c = await openFor(row.user_id); // 🔒 Dec 27 2026 14:00: his own free key when ours is not given
    let j: any = null;
    if (c?.ok) {
      j = jsonOf(await ask(c,
        "You are NAIRA, ROSE's planner. From a Facebook post's first-day numbers, its check report and the average of the page's last posts, write in Bengali: compare (one honest sentence, no invented numbers), and ONE idea for the NEXT video (what to show first, what to say, how to end), plus a short script of 3-5 lines.\n" + IDEA_RULES + "\n" +
        'Return ONLY JSON: {"compare":"","title":"next video idea in one line","body":"what to do","script":"3-5 short lines","why":"why, from the numbers"}',
        `POST CAPTION: ${String(row.report?.caption || row.message || "").slice(0, 600)}\nREPORT: ${String(row.report?.summary || "")}\nFIRST DAY: ${JSON.stringify(st)}\nAVERAGE OF LAST POSTS: ${JSON.stringify(base)}${watched((await gget(`${row.page_id}/videos?fields=created_time,length,views,description&limit=40`, page.token).catch(() => null))?.data)}`));
    }
    await db.from("fb_page_posts").update({ stats: { ...st, base, compare: String(j?.compare || "").slice(0, 300), idea: j?.title ? { title: String(j.title).slice(0, 200), body: String(j.body || "").slice(0, 600), script: String(j.script || "").slice(0, 1200) } : null } }).eq("id", row.id);
    if (j?.title) {
      const { data: run } = await db.from("team_idea_runs").insert({ user_id: row.user_id, slot: "post", status: "done", summary: `${page.name}-এর পোস্টের ২৪ ঘণ্টার ফল দেখে নাইরা পরের ভিডিওর আইডিয়া দিয়েছে।`, chips: ["📊 PAGE POST"] }).select().single();
      if (run) await db.from("team_ideas").insert({ run_id: run.id, user_id: row.user_id, agent: "naira", tag: "NEXT VIDEO", title: String(j.title).slice(0, 200), body: String(j.body || "").slice(0, 600), why: String(j.why || "").slice(0, 300), kind: "caption", extra: j.script ? String(j.script).slice(0, 1500) : null });
    }
    await db.from("notifications").insert({ user_id: row.user_id, title: `ROSE · ${page.name}: পোস্টের ২৪ ঘণ্টার ফল`, body: `${st.views !== null ? `${st.views} ভিউ · ` : ""}${st.likes} লাইক · ${st.comments} কমেন্ট · ${st.shares} শেয়ার। ${j?.title ? "নাইরার পরের ভিডিওর আইডিয়া TEAM IDEAS-এ।" : ""}` });
    stats++;
  }
  return { checked, stats };
}

async function handle(payload: any) {
  if (payload?.object !== "page") return;
  for (const entry of payload.entry || []) {
    const pageId = String(entry.id || "");
    const { data: pages } = await db.from("fb_pages").select("user_id,page_id,name,token,ice_at").eq("page_id", pageId);
    if (!pages?.length) continue;
    for (const ev0 of entry.messaging || []) {
      // 🔒 Dec 18 2026: a tap on a ready question (ice breaker) comes as a postback → answered like the same typed message
      const ev = !ev0.message && ev0.postback?.title ? { ...ev0, message: { mid: `pb:${ev0.sender?.id}:${ev0.timestamp}`, text: String(ev0.postback.title) } } : ev0;
      for (const page of pages) {
        try { if (ev.message) await onMessage(page, ev); } catch (e) { console.error("fb-webhook dm", (e as Error)?.message); }
      }
    }
    for (const ch of entry.changes || []) {
      if (ch.field !== "feed") continue;
      const v = ch.value || {};
      if (v.verb !== "add") continue;
      for (const page of pages) {
        try {
          if (v.item === "comment") await onComment(page, v);
          else if (["video", "reel", "photo", "status", "post", "share"].includes(String(v.item)) && String(v.from?.id || pageId) === pageId) await onPagePost(page, v);
        } catch (e) { console.error("fb-webhook", (e as Error)?.message); }
      }
    }
  }
}

// ---------- the owner decided: MIRA writes the final reply ----------
async function followup() {
  const { data: list } = await db.from("business_approvals").select("id,business_id,kind,requested_percent,status,message,source_message_id").not("source_message_id", "is", null).in("status", ["approved", "rejected"]).is("answered_at", null).limit(10);
  if (!list?.length) return 0;
  await loadKeys();
  let n = 0;
  for (const a of list) {
    await db.from("business_approvals").update({ answered_at: new Date().toISOString() }).eq("id", a.id).is("answered_at", null);
    const { data: m } = await db.from("business_messages").select("*").eq("id", a.source_message_id).maybeSingle();
    if (!m?.ext_id || !m.page_id) continue;
    const { data: biz } = await db.from("businesses").select("owner_id").eq("id", a.business_id).maybeSingle();
    const { data: page } = await db.from("fb_pages").select("token,name").eq("user_id", biz?.owner_id || "").eq("page_id", m.page_id).maybeSingle();
    if (!page) continue;
    const c = await openFor(biz!.owner_id); // 🔒 Dec 27 2026 14:00: his own free key when ours is not given
    const yes = a.status === "approved";
    let reply = yes ? "আপনার অনুরোধটা মেনে নেওয়া হয়েছে 😊 বিস্তারিত জানতে পেজে মেসেজ দিন।" : "দুঃখিত, এবার এটা সম্ভব হচ্ছে না। অন্য কোনোভাবে সাহায্য করতে পারলে জানাবেন 😊";
    if (c?.ok) {
      const t = await ask(c, "You are MIRA, the polite reply writer for a business. Write ONE short Facebook comment reply (1-2 lines, customer's language, Bengali by default, at most one emoji) telling the customer the owner's decision. Never invent prices or promises beyond the decision. Return only the reply text.\n" + personLine(personFromName(m.customer_name)),
        `CUSTOMER WROTE: ${m.body}\nREQUEST: ${a.kind}${a.requested_percent ? ` ${a.requested_percent}%` : ""}\nOWNER DECIDED: ${yes ? "YES, approved" : "NO, rejected"}`);
      if (t && t.length < 600) reply = fixAddress(t.replace(/^["“]|["”]$/g, "").trim(), personFromName(m.customer_name));
    }
    if (m.channel === "messenger") {
      const r2 = await sendDm({ page_id: m.page_id, token: page.token }, String(m.sender_id), reply);
      await db.from("business_messages").insert({ business_id: a.business_id, channel: "messenger", direction: "out", body: reply, ai_generated: true, customer_name: m.customer_name, page_id: m.page_id, sender_id: m.sender_id, status: r2.ok ? "sent" : "failed", handled: true });
      await db.from("business_messages").update({ status: yes ? "owner_yes" : "owner_no", handled: true, needs_human: false }).eq("id", m.id);
      n++;
      continue;
    }
    const r = await gpost(`${m.ext_id}/comments`, { message: reply, access_token: page.token });
    await db.from("business_messages").insert({ business_id: a.business_id, channel: "facebook_comment", direction: "out", body: reply, ai_generated: true, customer_name: m.customer_name, page_id: m.page_id, post_id: m.post_id, sender_id: m.page_id, status: r.ok ? "sent" : "failed", handled: true });
    await db.from("business_messages").update({ status: yes ? "owner_yes" : "owner_no", handled: true, needs_human: false }).eq("id", m.id);
    n++;
  }
  return n;
}

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const out = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });

// 🔒 Dec 30 2026 22:20: voices of our own Page that nobody could hear (_shared/hearLater.ts)
async function voicesAgain(replay: (row: any) => Promise<void>): Promise<number> {
  const { data: some } = await db.from("business_messages").select("business_id,page_id").eq("channel", "messenger").eq("direction", "in").eq("body", UNHEARD).gt("created_at", new Date(Date.now() - 57 * 60000).toISOString()).limit(1);
  if (!some?.length) return 0;
  const { data: b } = await db.from("businesses").select("owner_id").eq("id", some[0].business_id).maybeSingle();
  const { data: pg } = await db.from("fb_pages").select("user_id,page_id,name,token").eq("user_id", b?.owner_id || "").eq("page_id", some[0].page_id).maybeSingle();
  if (!pg || !isOurs(String(pg.name || ""))) return 0;
  return await inRoom(async () => await hearLater(db, some[0].business_id, String(pg.page_id), pg.token, async (att) => { await loadKeys(); await openFor(pg.user_id); return await hearVoice(att, myKeys().gemini || [], OUR_WORDS); }, replay));
}

// ---------- the owner writes his own answer ----------
async function ownerReply(req: Request, body: any) {
  const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  const { data: u } = await db.auth.getUser(token);
  if (!u?.user) return out({ ok: false, message: "লগইন করা নেই।" }, 401);
  const text = String(body?.text || "").trim().slice(0, 1500);
  if (!text) return out({ ok: false, message: "উত্তর খালি।" }, 400);
  const { data: m } = await db.from("business_messages").select("*").eq("id", String(body?.message_id || "")).maybeSingle();
  if (!m?.ext_id || !m.page_id) return out({ ok: false, message: "কমেন্টটা পাওয়া যায়নি।" }, 404);
  const { data: biz } = await db.from("businesses").select("owner_id").eq("id", m.business_id).maybeSingle();
  if (biz?.owner_id !== u.user.id) return out({ ok: false, message: "এটা আপনার পেজের কমেন্ট না।" }, 403);
  const { data: page } = await db.from("fb_pages").select("token").eq("user_id", u.user.id).eq("page_id", m.page_id).maybeSingle();
  if (!page) return out({ ok: false, message: "পেজটা ROSE-এ যুক্ত নেই। RECONNECT FACEBOOK চাপুন।" }, 400);
  // Messenger: his answer goes into the chat, not under a comment
  const r = m.channel === "messenger"
    ? await sendDm({ page_id: m.page_id, token: page.token }, String(m.sender_id), text).then((x) => ({ ok: x.ok, d: null as any }))
    : await gpost(`${m.ext_id}/comments`, { message: text, access_token: page.token });
  await db.from("business_messages").insert({ business_id: m.business_id, channel: m.channel, direction: "out", body: text, ai_generated: false, customer_name: m.customer_name, page_id: m.page_id, post_id: m.post_id, sender_id: m.page_id, status: r.ok ? "sent" : "failed", handled: true });
  if (!r.ok) return out({ ok: false, message: "Facebook উত্তরটা নেয়নি: " + String(r.d?.error?.message || "").slice(0, 160) }, 400);
  await db.from("business_messages").update({ status: "owner_replied", handled: true, needs_human: false }).eq("id", m.id);
  await ownerTalked(db, m.business_id, m.channel, String(m.sender_id || "")).catch(() => null); // 🔒 Dec 22 2026: keeps MIRA OFF 5 more min
  await db.from("business_approvals").update({ answered_at: new Date().toISOString(), status: "approved", decided_via: "app" }).eq("source_message_id", m.id).eq("status", "pending");
  return out({ ok: true });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const u = new URL(req.url);
  if (req.method === "GET") {
    if (u.searchParams.get("hub.mode") === "subscribe" && u.searchParams.get("hub.verify_token") === VERIFY) return new Response(u.searchParams.get("hub.challenge") || "", { status: 200 });
    return new Response("ROSE page inbox", { status: 200 });
  }
  if (req.method !== "POST") return new Response("no", { status: 405 });
  const raw = await req.text();
  let body: any = null;
  try { body = JSON.parse(raw); } catch { /* bad body */ }
  if (body?.action === "inbox_reply") return await ownerReply(req, body).catch((e) => out({ ok: false, message: String((e as Error)?.message || e).slice(0, 200) }, 500));
  if (body?.action === "post_check") {
    if (!(await fromOurTimer(req, db))) return refuse();
    const r = await inRoom(postCheckCron).catch((e) => ({ error: String((e as Error)?.message || e) }));
    return new Response(JSON.stringify({ ok: true, ...r }), { headers: { "Content-Type": "application/json" } });
  }
  if (body?.action === "followup") {
    if (!(await fromOurTimer(req, db))) return refuse();
    await sendQueued(db, sendDm as any).catch(() => 0);
    // 🔒 Dec 22 2026: lead reminders ride the same cron, at most every 15 minutes (_shared/leadNudge.ts)
    if (new Date().getUTCMinutes() % 15 === 0) await runLeadNudge(db, sendDm as any).catch(() => 0);
    if (new Date().getUTCMinutes() % 10 === 5) await runQuietNudge(db, sendDm as any).catch(() => 0); // 🔒 Dec 29 2026 23:04 (owner): 2-3 h after they went quiet
    // 🔒 Dec 22 2026: MIRA OFF ended (5 min after the owner's last message) → MIRA answers what was left
    const replay = async (row: any) => {
      const { data: b } = await db.from("businesses").select("owner_id").eq("id", row.business_id).maybeSingle();
      const { data: pg } = await db.from("fb_pages").select("user_id,page_id,name,token,ice_at").eq("user_id", b?.owner_id || "").eq("page_id", row.page_id).maybeSingle();
      if (pg) await onMessage(pg, { sender: { id: row.sender_id }, message: { mid: row.ext_id, text: row.body } }, row);
    };
    await resumeExpired(db, replay).catch(() => 0);
    await voicesAgain(replay).catch(() => 0); // 🔒 Dec 30 2026 22:20: a voice nobody could hear is tried again (_shared/hearLater.ts)
    await keyBack(db, "9a1e970b-cc4b-43d7-8d79-c1d557a3cc88", async (u) => { const { data: k } = await db.rpc("_user_agent_keys", { p_user: u }); const w = Array.isArray(k) ? k[0] : k; return Boolean(String(w?.gem || w?.groq || "").trim()); }, replay).catch(() => 0); // 🔒 Jan 2 2027
    await retryFailed(db, replay).catch(() => 0); // 🔒 Dec 26 2026 18:05: no AI answered → again every minute, for 20 minutes
    // 🔒 Jan 2 2027 09:53 (owner): every 5 minutes MIRA looks for people our own Page never answered (_shared/missedChats.ts)
    if (new Date().getUTCMinutes() % 5 === 2) {
      const { data: ours } = await db.from("fb_pages").select("user_id,page_id,name,token,ice_at").eq("page_id", "1576685345519418").limit(1);
      if (ours?.[0] && isOurs(String(ours[0].name || ""))) await missedChats(db, ours[0], gget, sendDm as any, (p, ev) => onMessage(p, ev)).catch((e) => console.error("missed chats", (e as Error)?.message));
    }
    const n = await inRoom(followup).catch(() => 0);
    return new Response(JSON.stringify({ ok: true, answered: n }), { headers: { "Content-Type": "application/json" } });
  }
  if (!(await validSignature(raw, req.headers.get("x-hub-signature-256")))) return new Response("bad signature", { status: 401 });
  // answer Meta at once (it waits only a few seconds); the work goes on in the background
  // @ts-ignore EdgeRuntime is provided by Supabase
  EdgeRuntime.waitUntil(handle(body).catch((e: unknown) => console.error("fb-webhook", (e as Error)?.message)));
  return new Response("EVENT_RECEIVED", { status: 200 });
});
