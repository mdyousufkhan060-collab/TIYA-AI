// LOCKED (owner, Nov 29 2026 11:30 PM): PAGE INBOX · LIVE — Meta calls this when something happens on a connected Page.
// GET  = Meta's one-time check (verify token).  POST = events, signed by Meta with the App Secret (FB_APP_SECRET).
// New video / post by the Page itself  -> fb_page_posts + notification ("নতুন ভিডিও এসেছে", with the link).
// New comment by a customer            -> business_messages, then MIRA answers from the business data (products, FAQ,
//   delivery, rules). Big discount, complaint, refund, angry, or anything not in the data -> MIRA does NOT decide: she
//   writes a short "a little later" reply, ROSE asks the owner (business_approvals + e-mail with YES / NO + app voice).
// {action:"followup"} (cron, every minute): when the owner decided, MIRA writes the final reply under the comment.
// {action:"inbox_reply"} (signed-in owner, PAGE INBOX › MY ANSWER): his own words go under the comment.
// Uses the admin's AI keys (ai_server_keys) and each owner's ROSE Premium (premium_consume). Never spends money.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { SMTPClient } from "https://deno.land/x/denomailer@1.6.0/mod.ts";

const G = "https://graph.facebook.com/v25.0";
const GEMINI = "https://generativelanguage.googleapis.com/v1beta";
const GROQ = "https://api.groq.com/openai/v1/chat/completions";
const VERIFY = Deno.env.get("FB_VERIFY_TOKEN") || "rose_myrosebd_inbox";
const APPROVAL_URL = `${Deno.env.get("SUPABASE_URL")}/functions/v1/rose-approval`;
const esc = (t: unknown) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));
const db = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "");

// ---------- AI (same keys and order as rose-team) ----------
let keys: Record<string, string[]> = {};
let keysAt = 0;
async function loadKeys() {
  if (Date.now() - keysAt < 60000) return;
  const { data } = await db.from("ai_server_keys").select("kind,value");
  const split = (v?: string) => String(v || "").split(/[,\s]+/).map((k) => k.trim()).filter(Boolean);
  const by = (k: string) => (data || []).filter((r: any) => r.kind === k || r.kind === k + "_more").flatMap((r: any) => split(r.value));
  keys = {
    gemini: [...new Set([...by("gemini"), ...split(Deno.env.get("GEMINI_API_KEY"))])],
    groq: [...new Set([...by("groq"), ...split(Deno.env.get("GROQ_API_KEY"))])],
  };
  keysAt = Date.now();
}
async function askGroq(system: string, user: string): Promise<string | null> {
  // Groq retired llama-3.3 (Nov 30 2026): gpt-oss-120b first, qwen as backup
  for (const key of keys.groq || []) {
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
      if (r?.status === 401) break;
    }
  }
  return null;
}
async function askGemini(system: string, user: string): Promise<string | null> {
  for (const key of keys.gemini || []) {
    for (const model of ["gemini-3.5-flash", "gemini-flash-latest", "gemini-3.5-flash-lite"]) {
      const r = await fetch(`${GEMINI}/models/${model}:generateContent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents: [{ role: "user", parts: [{ text: user }] }], generationConfig: { maxOutputTokens: 900, temperature: 0.5 } }),
        signal: AbortSignal.timeout(40000),
      }).catch(() => null);
      const d = r ? await r.json().catch(() => null) : null;
      const t = (d?.candidates?.[0]?.content?.parts || []).filter((p: any) => !p?.thought).map((p: any) => p?.text || "").join("").trim();
      if (r?.ok && t) return t;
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
  return `<!DOCTYPE html><html lang="bn"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;background:#030814;font-family:Segoe UI,Roboto,Arial,sans-serif;color:#e2e8f0;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:24px 0;"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#06101D;border:1px solid #f59e0b;border-radius:16px;">
<tr><td style="padding:22px 26px 4px;text-align:center;"><div style="font-size:24px;letter-spacing:10px;color:#fff;padding-left:10px;">ROSE</div>
<div style="font-size:10px;letter-spacing:4px;color:#fbbf24;">PAGE INBOX · NEEDS YOU</div></td></tr>
<tr><td style="padding:16px 26px 0;">
<p style="font-size:16px;font-weight:700;color:#fff;margin:0 0 8px;">${esc(shop)}: ${esc(who)} লিখেছেন</p>
<div style="background:#0a1626;border-radius:10px;padding:12px 14px;font-size:14px;line-height:1.7;">“${esc(said)}”</div>
<p style="font-size:14px;line-height:1.7;color:#fde68a;margin:12px 0 0;">${esc(note)}</p></td></tr>
<tr><td align="center" style="padding:18px 26px 6px;">
<a href="${yes}" style="display:inline-block;background:#10b981;color:#fff;font-weight:800;font-size:14px;text-decoration:none;padding:13px 24px;border-radius:10px;margin:4px;">✔ YES</a>
<a href="${no}" style="display:inline-block;background:#e11d48;color:#fff;font-weight:800;font-size:14px;text-decoration:none;padding:13px 24px;border-radius:10px;margin:4px;">✖ NO</a></td></tr>
<tr><td style="padding:8px 26px 22px;text-align:center;font-size:12px;line-height:1.7;color:#64748b;">YES বা NO চাপলে মিরা নিজেই কমেন্টের উত্তর দিয়ে দেবে।<br>
<a href="${link}" style="color:#7dd3fc;">কমেন্টটা দেখুন</a> · ROSE › WORKSPACE › PAGE INBOX থেকেও নিজের উত্তর লিখতে পারেন।</td></tr>
</table></td></tr></table></body></html>`;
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
    const { data: st } = await db.from("stores").select("id,name,slug,custom_domain,delivery_inside,delivery_outside,pay_methods").eq("owner_id", b.owner_id).order("created_at").limit(1).maybeSingle();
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
async function onComment(page: any, v: any) {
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
  const data = await businessData(biz.id);
  if (data.ai && (data.ai.comment_auto === false || data.ai.auto_reply === false)) {
    await db.from("business_messages").update({ needs_human: true, status: "waiting" }).eq("id", msg.id);
    return;
  }
  if (!text) { await db.from("business_messages").update({ status: "skipped", handled: true }).eq("id", msg.id); return; }
  await loadKeys();
  const { data: c } = await db.rpc("premium_consume", { p_user: page.user_id, p_kind: "text" });
  if (!c?.ok) {
    await db.from("business_messages").update({ needs_human: true, status: "no_premium" }).eq("id", msg.id);
    await db.from("notifications").insert({ user_id: page.user_id, title: `ROSE · ${page.name}: নতুন কমেন্ট`, body: `${who}: ${text.slice(0, 200)} · ROSE Premium চালু নেই, তাই মিরা উত্তর দেয়নি।` });
    return;
  }
  const maxD = Number(data.ai?.max_discount_percent ?? 0) || 0;
  const system = [
    "You are MIRA (মিরা), the warm, polite reply writer of ROSE's team. You answer a customer's comment under a Facebook Page post for the business below.",
    "Use ONLY the BUSINESS DATA for prices, stock, offers, delivery, policies. Never invent a price, product, offer or promise.",
    data.text.includes("WEBSITE PRODUCTS:")
      ? `Discount: for website products follow the limit written on each product; for anything else at most ${maxD}%. More than that -> ask_owner.`
      : `Discount: you may give at most ${maxD}% yourself${data.ai?.discount_needs_approval ? " (and only if a rule says so)" : ""}. More than that -> ask_owner.`,
    "ask_owner when: a bigger discount or special price, a complaint, damaged or late order, refund or return, an angry customer, a legal or payment problem, or the answer is not in the data.",
    "Spam, abuse or links to other businesses -> ignore. Emoji / thanks / praise -> a short kind reply.",
    // Nov 30 2026 (owner): customers are "স্যার" (man) / "ম্যাডাম" (woman); unsure -> only a respectful "আপনি"
    "Address the customer as স্যার if a man, ম্যাডাম if a woman (judge from the name and words); if unsure, use only a respectful আপনি with no স্যার / ম্যাডাম.",
    data.ai?.restricted_topics ? `Never talk about: ${data.ai.restricted_topics}` : "",
    data.ai?.reply_style || data.b?.communication_style ? `Style: ${data.ai?.reply_style || data.b?.communication_style}` : "",
    "Write in the customer's language (Bengali if they wrote Bengali or Banglish). Comment replies are short: 1-3 lines, friendly, at most one emoji. Never ask for passwords or card numbers.",
    "If this business is MY ROSE BD: it is the company behind ROSE, an AI voice and chat assistant app and website builder made in Bangladesh (myrosebd.com), founder MD YOUSUF KHAN. It is NOT a flower shop.",
    'Return ONLY JSON: {"action":"reply"|"ask_owner"|"ignore","reply":"the comment reply (for ask_owner: a short holding line like a little later we will tell you)","kind":"discount|complaint|refund|price|order|other","percent":number|null,"owner_note":"one short Bengali line telling the owner what the customer wants and what you suggest"}',
    `BUSINESS DATA:\n${data.text}`,
  ].filter(Boolean).join("\n");
  const j = jsonOf(await ask(c, system, `POST: ${v.post_id || ""}\nCUSTOMER ${who} WROTE: ${text}`));
  if (!j) { await db.from("business_messages").update({ needs_human: true, status: "ai_failed" }).eq("id", msg.id); return; }
  const action = ["reply", "ask_owner", "ignore"].includes(j.action) ? j.action : "ask_owner";
  if (action === "ignore") { await db.from("business_messages").update({ status: "ignored", handled: true }).eq("id", msg.id); return; }
  const reply = String(j.reply || "").trim().slice(0, 1200);
  if (reply) {
    const r = await gpost(`${commentId}/comments`, { message: reply, access_token: page.token });
    await db.from("business_messages").insert({ business_id: biz.id, channel: "facebook_comment", direction: "out", body: reply, ai_generated: true, customer_name: who, page_id: String(page.page_id), post_id: String(v.post_id || ""), sender_id: String(page.page_id), status: r.ok ? "sent" : "failed", handled: true });
  }
  if (action === "reply") { await db.from("business_messages").update({ status: "auto_replied", handled: true }).eq("id", msg.id); return; }
  // ---- ask the owner ----
  const kind = ["discount", "refund"].includes(String(j.kind)) ? String(j.kind) : "other";
  const pct = Number(j.percent) > 0 ? Number(j.percent) : null;
  const note = String(j.owner_note || "").slice(0, 400) || "মালিকের সিদ্ধান্ত দরকার।";
  await db.from("business_messages").update({ status: "needs_you", needs_human: true }).eq("id", msg.id);
  const { data: ap } = await db.from("business_approvals").insert({
    business_id: biz.id, kind, requested_percent: pct, status: "pending", source_message_id: msg.id,
    message: `${who} (Facebook comment · ${page.name}): "${text.slice(0, 300)}" — ${note}`,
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

// ---------- the Page posted something itself ----------
async function onPagePost(page: any, v: any) {
  const postId = String(v.post_id || v.video_id || "");
  if (!postId) return;
  const kind = String(v.item || "post");
  const link = v.link || `https://www.facebook.com/${postId}`;
  const { error } = await db.from("fb_page_posts").insert({ user_id: page.user_id, page_id: String(page.page_id), page_name: page.name, post_id: postId, kind, message: String(v.message || "").slice(0, 500), link });
  if (error) return; // already known
  const what = kind === "video" || kind === "reel" ? "নতুন ভিডিও" : kind === "photo" ? "নতুন ছবি" : "নতুন পোস্ট";
  await db.from("notifications").insert({ user_id: page.user_id, title: `ROSE · ${page.name}: ${what} এসেছে`, body: `${what} ছাড়া হয়েছে। মিরা এখন এর কমেন্টগুলোর উত্তর দেবে। ${link}` });
}

async function handle(payload: any) {
  if (payload?.object !== "page") return;
  for (const entry of payload.entry || []) {
    const pageId = String(entry.id || "");
    const { data: pages } = await db.from("fb_pages").select("user_id,page_id,name,token").eq("page_id", pageId);
    if (!pages?.length) continue;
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
    const { data: c } = await db.rpc("premium_consume", { p_user: biz!.owner_id, p_kind: "text" });
    const yes = a.status === "approved";
    let reply = yes ? "আপনার অনুরোধটা মেনে নেওয়া হয়েছে 😊 বিস্তারিত জানতে পেজে মেসেজ দিন।" : "দুঃখিত, এবার এটা সম্ভব হচ্ছে না। অন্য কোনোভাবে সাহায্য করতে পারলে জানাবেন 😊";
    if (c?.ok) {
      const t = await ask(c, "You are MIRA, the polite reply writer for a business. Write ONE short Facebook comment reply (1-2 lines, customer's language, Bengali by default, at most one emoji) telling the customer the owner's decision. Never invent prices or promises beyond the decision. Return only the reply text.",
        `CUSTOMER WROTE: ${m.body}\nREQUEST: ${a.kind}${a.requested_percent ? ` ${a.requested_percent}%` : ""}\nOWNER DECIDED: ${yes ? "YES, approved" : "NO, rejected"}`);
      if (t && t.length < 600) reply = t.replace(/^["“]|["”]$/g, "").trim();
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
  const r = await gpost(`${m.ext_id}/comments`, { message: text, access_token: page.token });
  await db.from("business_messages").insert({ business_id: m.business_id, channel: m.channel, direction: "out", body: text, ai_generated: false, customer_name: m.customer_name, page_id: m.page_id, post_id: m.post_id, sender_id: m.page_id, status: r.ok ? "sent" : "failed", handled: true });
  if (!r.ok) return out({ ok: false, message: "Facebook উত্তরটা নেয়নি: " + String(r.d?.error?.message || "").slice(0, 160) }, 400);
  await db.from("business_messages").update({ status: "owner_replied", handled: true, needs_human: false }).eq("id", m.id);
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
  if (body?.action === "followup") {
    const n = await followup().catch(() => 0);
    return new Response(JSON.stringify({ ok: true, answered: n }), { headers: { "Content-Type": "application/json" } });
  }
  if (!(await validSignature(raw, req.headers.get("x-hub-signature-256")))) return new Response("bad signature", { status: 401 });
  // answer Meta at once (it waits only a few seconds); the work goes on in the background
  // @ts-ignore EdgeRuntime is provided by Supabase
  EdgeRuntime.waitUntil(handle(body).catch((e: unknown) => console.error("fb-webhook", (e as Error)?.message)));
  return new Response("EVENT_RECEIVED", { status: 200 });
});
