// 🔒 Dec 19 2026 (owner: "দোকান নেওয়ার সাথে সাথে… একটা কনফার্ম মেইল যাবে… গোলাপের ছবি… হোয়াটসঅ্যাপ নাম্বার আর মেইল…
// কল না দিয়ে ভয়েস দিয়ে রাখতে বলবে"). SHOP WELCOME MAIL — every new MY ROSE BD shop gets one thank-you mail, once.
// Cron every 5 min (cron key only). RPC _shop_welcome_list (no grants) gives shops of the last 7 days with no mail yet;
// a shop is claimed (stores.welcome_mail_at) before sending, so a mail never goes twice. Brevo from info@myrosebd.com.
import { createClient } from "npm:@supabase/supabase-js@2";

const SITE = "https://www.myrosebd.com";
const WA = "01719188777";
const MAIL = "info@myrosebd.com";
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { "Content-Type": "application/json" } });
const esc = (t: string) => String(t || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));

function html(name: string, shop: string, url: string) {
  const n = esc(name || "ভাই/আপু"), s = esc(shop);
  return `<!DOCTYPE html><html lang="bn"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${s}</title></head>
<body style="margin:0;padding:0;background:#f4f4f6;font-family:'Noto Sans Bengali','Segoe UI',Roboto,Arial,sans-serif;color:#111827;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f6;padding:22px 10px;"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e5e7eb;">
<tr><td style="padding:26px 24px 14px;text-align:center;border-bottom:1px solid #f0f0f2;">
  <img src="${SITE}/icons/shop-admin-192.png?v=1" width="72" height="72" alt="MY ROSE BD" style="display:block;margin:0 auto 10px;border-radius:16px;border:1px solid #e5e7eb;">
  <div style="font-size:20px;font-weight:800;letter-spacing:2px;color:#111827;">MY ROSE BD</div>
</td></tr>
<tr><td style="padding:22px 26px 6px;">
  <p style="font-size:19px;font-weight:800;margin:0 0 10px;">আসসালামু আলাইকুম, ${n}!</p>
  <p style="font-size:15px;line-height:1.8;margin:0;color:#374151;">MY ROSE BD থেকে আপনার দোকান <b>${s}</b> খোলার জন্য আপনাকে অসংখ্য ধন্যবাদ। আপনার দোকান এখন এখানে:</p>
  <p style="margin:12px 0 0;"><a href="${url}" style="color:#be185d;font-weight:700;font-size:15px;text-decoration:none;">${esc(url.replace(/^https?:\/\//, ""))}</a></p>
</td></tr>
<tr><td style="padding:18px 26px 4px;">
  <div style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:12px;padding:16px;">
    <p style="font-size:15px;line-height:1.8;margin:0 0 10px;color:#111827;">দোকান চালাতে গিয়ে কোনো কিছু বুঝতে অসুবিধা হলে আমাদের সাথে যোগাযোগ করুন:</p>
    <p style="margin:0 0 6px;font-size:15px;">WhatsApp: <a href="https://wa.me/88${WA}" style="color:#16a34a;font-weight:800;text-decoration:none;">${WA}</a></p>
    <p style="margin:0 0 10px;font-size:15px;">মেইল: <a href="mailto:${MAIL}" style="color:#be185d;font-weight:800;text-decoration:none;">${MAIL}</a></p>
    <p style="font-size:14px;line-height:1.8;margin:0;color:#374151;">হোয়াটসঅ্যাপে কল না দিয়ে একটা <b>ভয়েস মেসেজ</b> রেখে দিন। আপনার সমস্যা শুনে আমরা নিজেরাই আপনার সাথে যোগাযোগ করব।</p>
  </div>
</td></tr>
<tr><td align="center" style="padding:20px 26px 6px;">
  <a href="https://wa.me/88${WA}" style="display:inline-block;background:#16a34a;color:#ffffff;font-weight:800;font-size:15px;text-decoration:none;padding:13px 34px;border-radius:28px;">WhatsApp-এ ভয়েস পাঠান</a>
</td></tr>
<tr><td style="padding:18px 26px 22px;">
  <div style="border-top:1px solid #f0f0f2;padding-top:14px;text-align:center;font-size:12.5px;line-height:1.8;color:#6b7280;">
    ধন্যবাদ, MY ROSE BD টিম<br><a href="${SITE}" style="color:#6b7280;">myrosebd.com</a> · Made in Bangladesh
  </div>
</td></tr>
</table></td></tr></table></body></html>`;
}
const text = (name: string, shop: string, url: string) =>
  `আসসালামু আলাইকুম, ${name || "ভাই/আপু"}!\n\nMY ROSE BD থেকে আপনার দোকান ${shop} খোলার জন্য আপনাকে অসংখ্য ধন্যবাদ। আপনার দোকান: ${url}\n\n` +
  `কোনো কিছু বুঝতে অসুবিধা হলে যোগাযোগ করুন:\nWhatsApp: ${WA}\nমেইল: ${MAIL}\n\nহোয়াটসঅ্যাপে কল না দিয়ে একটা ভয়েস মেসেজ রেখে দিন, আমরা নিজেরাই আপনার সাথে যোগাযোগ করব।\n\nধন্যবাদ, MY ROSE BD টিম\n${SITE}`;

Deno.serve(async (req) => {
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: ck } = await db.from("cron_keys").select("value").eq("name", "jobs").maybeSingle();
  if (!ck?.value || req.headers.get("x-cron-key") !== ck.value) return json({ error: "no" }, 403);
  const brevo = Deno.env.get("BREVO_API_KEY") || "";
  if (!brevo) return json({ ok: false, reason: "no_brevo" });
  const { data: list } = await db.rpc("_shop_welcome_list");
  let sent = 0; const errors: string[] = [];
  for (const s of (list || []) as Array<{ id: string; name: string; slug: string; email: string; owner_name: string; domain: string | null }>) {
    if (!s.email) continue;
    const { data: claimed } = await db.from("stores").update({ welcome_mail_at: new Date().toISOString() }).eq("id", s.id).is("welcome_mail_at", null).select("id");
    if (!claimed?.length) continue;
    const url = s.domain ? `https://${s.domain}` : `https://${s.slug}.myrosebd.com`;
    const name = String(s.owner_name || "").split(" ")[0];
    try {
      const r = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST", headers: { "api-key": brevo, "Content-Type": "application/json", accept: "application/json" },
        body: JSON.stringify({ sender: { name: "MY ROSE BD", email: Deno.env.get("MAIL_FROM") || MAIL }, to: [{ email: s.email }], replyTo: { email: MAIL },
          subject: `${s.name} - আপনার দোকান খোলার জন্য ধন্যবাদ`, htmlContent: html(name, s.name, url), textContent: text(name, s.name, url) }),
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
