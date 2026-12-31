// 🔒 Dec 19 2026 (owner: "দোকান নেওয়ার সাথে সাথে… একটা কনফার্ম মেইল যাবে… গোলাপের ছবি… হোয়াটসঅ্যাপ নাম্বার আর মেইল…
// কল না দিয়ে ভয়েস দিয়ে রাখতে বলবে"). SHOP WELCOME MAIL — every new MY ROSE BD shop gets one thank-you mail, once.
// Cron every 5 min (cron key only). RPC _shop_welcome_list (no grants) gives shops of the last 7 days with no mail yet;
// a shop is claimed (stores.welcome_mail_at) before sending, so a mail never goes twice. Brevo from info@myrosebd.com.
import { createClient } from "npm:@supabase/supabase-js@2";
import { welcomeHtml, welcomeText } from "../_shared/welcomeMail.ts"; // 🔒 Dec 28 2026: the new look (owner OK 09:07)
const OUR_BIZ = "9a1e970b-cc4b-43d7-8d79-c1d557a3cc88"; // MY ROSE BD
const NEW_LOOK = true; // ON since Dec 28 2026 10:40 (owner 10:36 "ঠিক আছে সবগুলো কমপ্লিট কর তুমি"); false = the old look below

const SITE = "https://www.myrosebd.com";
const WA = "01719188777";
const MAIL = "info@myrosebd.com";
const VIDEO = "https://youtu.be/KksP2x77a8Q"; // Dec 19 2026 17:14 owner: shop-admin guide video (YouTube, unlisted)
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { "Content-Type": "application/json" } });
const esc = (t: string) => String(t || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));

function html(name: string, shop: string, url: string, mail = "") {
  // 🔒 Dec 19 2026 16:27 (owner: "আরেকটু সুন্দর করে সাজাও", like big brands' welcome mails): black header with the white
  // rose, "your shop is ready" with the shop link + OPEN STORE / OPEN ADMIN, three first steps, the help card (WhatsApp
  // voice message, mail), a short note from the founder. Table layout + inline styles so Gmail shows it the same everywhere.
  // Dec 19 2026 16:37 (owner): show the Gmail the owner logged in with + the shop name, so they know which account it is.
  const n = esc(name), s = esc(shop), em = esc(mail), host = /go\.html/.test(url) ? "দোকানটা দেখুন" : esc(url.replace(/^https?:\/\//, ""));
  const step = (no: string, t: string, d: string) => `<tr><td width="44" style="vertical-align:top;padding:8px 0;"><div style="width:32px;height:32px;border-radius:50%;background:#111827;color:#ffffff;font-weight:800;font-size:14px;line-height:32px;text-align:center;">${no}</div></td><td style="padding:8px 0 8px 4px;"><b style="font-size:15px;color:#111827;">${t}</b><div style="font-size:13.5px;color:#6b7280;line-height:1.6;margin-top:2px;">${d}</div></td></tr>`;
  return `<!DOCTYPE html><html lang="bn"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${s}</title></head>
<body style="margin:0;padding:0;background:#eef0f4;font-family:'Noto Sans Bengali','Hind Siliguri','Segoe UI',Roboto,Arial,sans-serif;color:#111827;">
<div style="display:none;max-height:0;overflow:hidden;">আপনার দোকান ${s} তৈরি — শুরু করার ৩টা সহজ কাজ আর আমাদের সাহায্যের নাম্বার ভিতরে।</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#eef0f4;padding:24px 10px;"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:20px;overflow:hidden;box-shadow:0 6px 24px rgba(17,24,39,.08);">
<tr><td style="background:#0b0c10;padding:30px 24px 26px;text-align:center;">
  <table role="presentation" cellpadding="0" cellspacing="0" align="center"><tr>
    <td style="padding-right:10px;"><img src="${SITE}/icons/shop-admin-192.png?v=1" width="46" height="46" alt="" style="display:block;border-radius:12px;background:#ffffff;"></td>
    <td style="font-size:20px;font-weight:800;letter-spacing:3px;color:#ffffff;">MY ROSE BD</td>
  </tr></table>
  <div style="font-size:30px;font-weight:800;color:#ffffff;margin-top:22px;line-height:1.3;">আপনার দোকান তৈরি! 🎉</div>
  <div style="font-size:15px;color:#cbd5e1;margin-top:8px;">অসংখ্য ধন্যবাদ${n ? `, ${n}` : ""} — MY ROSE BD-তে আপনাকে স্বাগতম</div>
</td></tr>
<tr><td style="padding:26px 26px 6px;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e5e7eb;border-radius:16px;"><tr><td style="padding:18px 18px 16px;text-align:center;">
    <div style="font-size:12px;font-weight:800;letter-spacing:1.5px;color:#9ca3af;">YOUR SHOP</div>
    <div style="font-size:21px;font-weight:800;color:#111827;margin-top:4px;">${s}</div>
    <a href="${url}" style="display:inline-block;font-size:14.5px;font-weight:700;color:#be185d;text-decoration:none;margin-top:4px;">${host}</a>
    ${em ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:14px;background:#f9fafb;border-radius:12px;"><tr><td style="padding:10px 12px;text-align:left;font-size:13px;color:#6b7280;line-height:1.7;"><b style="color:#111827;">লগইন জিমেইল</b><br><span style="color:#111827;font-weight:700;">${em}</span><br>এই জিমেইল দিয়েই দোকানের অ্যাডমিনে ঢুকবেন।</td></tr></table>` : ""}
    <table role="presentation" cellpadding="0" cellspacing="0" align="center" style="margin-top:16px;"><tr>
      <td style="padding:0 5px;"><a href="${url}" style="display:inline-block;background:#111827;color:#ffffff;font-weight:800;font-size:14px;text-decoration:none;padding:12px 22px;border-radius:12px;">OPEN STORE</a></td>
      <td style="padding:0 5px;"><a href="${SITE}/shop-door?open=store" style="display:inline-block;background:#c21f66;color:#ffffff;border:1.5px solid #c21f66;font-weight:800;font-size:15px;text-decoration:none;padding:11px 18px;">এডমিন প্যানেলে প্রবেশ করুন</a></td>
    </tr></table>
  </td></tr></table>
</td></tr>
<tr><td style="padding:18px 26px 0;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#fff1f2;border:1px solid #fecdd3;border-radius:16px;"><tr><td style="padding:16px 18px;">
    <div style="font-size:16px;font-weight:800;color:#9f1239;">ভিডিও দেখে শিখুন</div>
    <div style="font-size:13.5px;color:#881337;line-height:1.7;margin-top:4px;">অ্যাডমিনের প্রতিটা বাটন, পণ্য তোলা, অর্ডার, কুরিয়ার আর পিক্সেল বসানো — মাত্র ৪ মিনিটে ধাপে ধাপে।</div>
    <a href="${VIDEO}" style="display:inline-block;margin-top:12px;background:#dc2626;color:#ffffff;font-weight:800;font-size:14px;text-decoration:none;padding:12px 20px;border-radius:12px;">▶ ভিডিও দেখুন</a>
  </td></tr></table>
</td></tr>
<tr><td style="padding:22px 26px 4px;">
  <div style="font-size:17px;font-weight:800;color:#111827;margin-bottom:6px;">শুরু করতে ৩টা সহজ কাজ</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
    ${step("১", "পণ্য তুলুন", "এডমিন › Products — ছবি, নাম আর দাম দিলেই পণ্য দোকানে চলে আসবে।")}
    ${step("২", "অ্যাডমিন অ্যাপ ফোনে নিন", "অ্যাডমিনের উপরে INSTALL ADMIN APP চাপুন — নতুন অর্ডার এলেই ফোনে জানবেন।")}
    ${step("৩", "দোকানের লিংক শেয়ার করুন", `এডমিনে দোকানের নাম দিন, তারপর Facebook, WhatsApp-এ দোকানের লিংকটা দিন — কাস্টমার সরাসরি অর্ডার করবে।`)}
  </table>
</td></tr>
<tr><td style="padding:18px 26px 6px;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:16px;"><tr><td style="padding:18px;">
    <div style="font-size:16px;font-weight:800;color:#14532d;">কোনো কিছু বুঝতে অসুবিধা? আমরা আছি</div>
    <div style="font-size:14px;color:#166534;line-height:1.75;margin-top:6px;">হোয়াটসঅ্যাপে কল না দিয়ে একটা <b>ভয়েস মেসেজ</b> রেখে দিন — আপনার সমস্যা শুনে আমরা নিজেরাই আপনার সাথে যোগাযোগ করব।</div>
    <table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:14px;"><tr>
      <td style="padding-right:8px;"><a href="https://wa.me/88${WA}" style="display:inline-block;background:#16a34a;color:#ffffff;font-weight:800;font-size:14px;text-decoration:none;padding:12px 18px;border-radius:12px;">🎙 WhatsApp ${WA}</a></td>
    </tr></table>
    <div style="font-size:13.5px;color:#166534;margin-top:12px;">মেইল: <a href="mailto:${MAIL}" style="color:#15803d;font-weight:800;text-decoration:none;">${MAIL}</a></div>
  </td></tr></table>
</td></tr>
<tr><td style="padding:20px 26px 8px;">
  <div style="font-size:14.5px;line-height:1.8;color:#374151;">আপনার দোকান যেন ভালো চলে, সেটাই আমাদের চাওয়া। যেকোনো দরকারে নিঃসংকোচে জানাবেন।</div>
  <div style="font-size:14.5px;font-weight:800;color:#111827;margin-top:10px;">MD YOUSUF KHAN</div>
  <div style="font-size:12.5px;color:#6b7280;">প্রতিষ্ঠাতা, MY ROSE BD</div>
</td></tr>
<tr><td style="padding:16px 26px 24px;">
  <div style="border-top:1px solid #eef0f4;padding-top:14px;text-align:center;font-size:12px;line-height:1.8;color:#9ca3af;">
    MY ROSE BD · Made in Bangladesh · <a href="${SITE}" style="color:#9ca3af;">myrosebd.com</a><br>দোকান খোলার জন্য এই মেইলটি একবারই পাঠানো হয়েছে।
  </div>
</td></tr>
</table></td></tr></table></body></html>`;
}
const text = (name: string, shop: string, url: string, mail = "") =>
  `আসসালামু আলাইকুম${name ? `, ${name}` : ""}!\n\nMY ROSE BD থেকে আপনার দোকান ${shop} খোলার জন্য আপনাকে অসংখ্য ধন্যবাদ। আপনার দোকান: ${url}\n` + (mail ? `লগইন জিমেইল: ${mail}\n` : "") + `\n` +
  `ভিডিও দেখে শিখুন (৪ মিনিট): ${VIDEO}\n\nকোনো কিছু বুঝতে অসুবিধা হলে যোগাযোগ করুন:\nWhatsApp: ${WA}\nমেইল: ${MAIL}\n\nহোয়াটসঅ্যাপে কল না দিয়ে একটা ভয়েস মেসেজ রেখে দিন, আমরা নিজেরাই আপনার সাথে যোগাযোগ করব।\n\nধন্যবাদ, MY ROSE BD টিম\n${SITE}`;

Deno.serve(async (req) => {
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: ck } = await db.from("cron_keys").select("value").eq("name", "jobs").maybeSingle();
  if (!ck?.value || req.headers.get("x-cron-key") !== ck.value) return json({ error: "no" }, 403);
  const brevo = Deno.env.get("BREVO_API_KEY") || "";
  if (!brevo) return json({ ok: false, reason: "no_brevo" });
  // 🔒 Dec 28 2026: TEST = the new mail with an example shop, only to our own Page owner's Gmail (looked up here, never taken from the call)
  const body = await req.json().catch(() => ({}));
  if (body?.test === true) {
    const { data: biz } = await db.from("businesses").select("owner_id").eq("id", OUR_BIZ).maybeSingle();
    const { data: own } = biz?.owner_id ? await db.auth.admin.getUserById(biz.owner_id) : { data: null };
    const to = own?.user?.email; if (!to) return json({ ok: false, reason: "no_owner" });
    const w = { name: "Rahim", shop: "Rahim Fashion", url: `${SITE}/demos/store.html?s=fashionhub`, mail: "rahim@gmail.com", trialTill: new Date(Date.now() + 15 * 864e5).toISOString() };
    const r = await fetch("https://api.brevo.com/v3/smtp/email", { method: "POST", headers: { "api-key": brevo, "Content-Type": "application/json", accept: "application/json" },
      body: JSON.stringify({ sender: { name: "MY ROSE BD", email: Deno.env.get("MAIL_FROM") || MAIL }, to: [{ email: to }], replyTo: { email: MAIL }, subject: "TEST · আপনার দোকান তৈরি, Rahim Fashion", htmlContent: welcomeHtml(w), textContent: welcomeText(w) }) });
    return json({ ok: r.ok, test: true, status: r.status });
  }
  const { data: list } = await db.rpc("_shop_welcome_list");
  let sent = 0; const errors: string[] = [];
  for (const s of (list || []) as Array<{ id: string; name: string; slug: string; email: string; owner_name: string; domain: string | null }>) {
    if (!s.email) continue;
    const { data: claimed } = await db.from("stores").update({ welcome_mail_at: new Date().toISOString() }).eq("id", s.id).is("welcome_mail_at", null).select("id");
    if (!claimed?.length) continue;
    // 🔒 Dec 25 2026: a new shop still has its working address (dokan-12345); go.html opens it wherever it is later
    const temp = !s.domain && /^dokan-\d{5}$/.test(s.slug);
    const url = s.domain ? `https://${s.domain}` : temp ? `${SITE}/go.html?s=${s.id}` : `https://${s.slug}.myrosebd.com`;
    if (temp) s.name = "আমার দোকান";
    const name = String(s.owner_name || "").split(" ")[0];
    // the new look: first real name (not MD / Md. / মোঃ) and the free days only for a shop that is on the free trial
    const { data: acc } = NEW_LOOK ? await db.from("website_access").select("plan,ends_at").eq("email", s.email).maybeSingle() : { data: null };
    const call = String(s.owner_name || "").trim().split(/\s+/).find((x) => !/^(md|mohammad|mohammed|muhammad|mst|মোঃ|মো|মোহাম্মদ|মোছাঃ|মোসাঃ)[.:]?$/i.test(x)) || name;
    const w = { name: call, shop: s.name, url, mail: s.email, trialTill: acc?.plan === "trial" ? acc.ends_at : null };
    try {
      const r = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST", headers: { "api-key": brevo, "Content-Type": "application/json", accept: "application/json" },
        body: JSON.stringify({ sender: { name: "MY ROSE BD", email: Deno.env.get("MAIL_FROM") || MAIL }, to: [{ email: s.email }], replyTo: { email: MAIL },
          subject: `${temp ? "আপনার দোকান তৈরি হয়েছে — এডমিনে ঢুকুন" : `আপনার দোকান ${s.name} তৈরি — অসংখ্য ধন্যবাদ`}`, htmlContent: NEW_LOOK ? welcomeHtml(w) : html(name, s.name, url, s.email), textContent: NEW_LOOK ? welcomeText(w) : text(name, s.name, url, s.email) }),
      });
      if (!r.ok) throw new Error("brevo " + r.status + " " + (await r.text()).slice(0, 200));
      sent++;
      await db.from("email_logs").insert({ email: s.email, kind: "shop_welcome", status: "sent" }).then(() => null, () => null);
    } catch (e) {
      await db.from("stores").update({ welcome_mail_at: null }).eq("id", s.id);
      errors.push(String((e as Error)?.message || e).slice(0, 200));
    }
  }
  return json({ ok: true, sent, errors });
});
