// 🔒 Dec 19 2026 19:01 (owner: "ফরগেট পাসওয়ার্ডে জিমেইলে যেন কোড যায়, নিজ থেকেই করো").
// AUTH MAIL — Supabase "Send Email" hook (Postgres fn public.auth_send_email_hook → net.http_post here, cron key only).
// Sends every auth mail (password reset code, sign-up confirm, magic link, email change) through Brevo from
// info@myrosebd.com, the same way the shop welcome mail goes. No SMTP password needed.
import { createClient } from "npm:@supabase/supabase-js@2";

const SITE = "https://www.myrosebd.com";
const MAIL = "info@myrosebd.com";
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { "Content-Type": "application/json" } });
const esc = (t: string) => String(t || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));

const TITLES: Record<string, [string, string]> = {
  recovery: ["ROSE পাসওয়ার্ড রিসেট কোড", "পাসওয়ার্ড রিসেট"],
  signup: ["ROSE অ্যাকাউন্ট নিশ্চিত করার কোড", "অ্যাকাউন্ট নিশ্চিত করুন"],
  magiclink: ["ROSE লগইন কোড", "লগইন কোড"],
  invite: ["ROSE-এ আমন্ত্রণ", "আপনাকে আমন্ত্রণ"],
  email_change: ["ROSE ইমেইল বদলের কোড", "ইমেইল বদল নিশ্চিত করুন"],
  reauthentication: ["ROSE নিশ্চিত করার কোড", "নিশ্চিত করার কোড"],
};

function page(head: string, code: string, link: string) {
  return `<!DOCTYPE html><html lang="bn"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#eef0f4;font-family:'Noto Sans Bengali','Hind Siliguri','Segoe UI',Roboto,Arial,sans-serif;color:#111827;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#eef0f4;padding:24px 10px;"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;border-radius:20px;overflow:hidden;">
<tr><td style="background:#0b0c10;padding:22px;text-align:center;">
  <table role="presentation" cellpadding="0" cellspacing="0" align="center"><tr>
    <td style="padding-right:10px;"><img src="${SITE}/icons/shop-admin-192.png?v=1" width="40" height="40" alt="" style="display:block;border-radius:10px;background:#ffffff;"></td>
    <td style="font-size:18px;font-weight:800;letter-spacing:3px;color:#ffffff;">MY ROSE BD</td></tr></table>
</td></tr>
<tr><td style="padding:28px 26px 10px;text-align:center;">
  <div style="font-size:22px;font-weight:800;">${head}</div>
  ${code ? `<div style="font-size:14px;color:#6b7280;margin-top:8px;">আপনার কোড:</div>
  <div style="font-size:36px;font-weight:800;letter-spacing:10px;background:#f3f4f6;border-radius:14px;padding:16px 10px;margin:14px 0;color:#111827;">${esc(code)}</div>
  <div style="font-size:13.5px;color:#4b5563;line-height:1.7;">কোডটা অ্যাপের বক্সে লিখুন। কোডটা কাউকে দেবেন না।</div>` : ""}
  ${link ? `<a href="${link}" style="display:inline-block;margin-top:16px;background:#111827;color:#ffffff;font-weight:800;font-size:14px;text-decoration:none;padding:12px 22px;border-radius:12px;">এখানে চাপুন</a>` : ""}
  <div style="font-size:12.5px;color:#9ca3af;margin-top:18px;">আপনি না চাইলে এই মেইলটা উপেক্ষা করুন।</div>
</td></tr>
<tr><td style="padding:14px 26px 22px;text-align:center;font-size:12px;color:#9ca3af;border-top:1px solid #eef0f4;">MY ROSE BD · Made in Bangladesh · <a href="${SITE}" style="color:#9ca3af;">myrosebd.com</a></td></tr>
</table></td></tr></table></body></html>`;
}

Deno.serve(async (req) => {
  const url = Deno.env.get("SUPABASE_URL")!;
  const db = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: ck } = await db.from("cron_keys").select("value").eq("name", "jobs").maybeSingle();
  if (!ck?.value || req.headers.get("x-cron-key") !== ck.value) return json({ error: "no" }, 403);
  const brevo = Deno.env.get("BREVO_API_KEY") || "";
  if (!brevo) return json({ ok: false, reason: "no_brevo" });
  const b = await req.json().catch(() => ({})) as Record<string, string>;
  const type = String(b.type || "");
  const to = type === "email_change" && b.new_email ? b.new_email : b.email;
  if (!to || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to)) return json({ ok: false, reason: "no_email" });
  const [subject, head] = TITLES[type] || ["ROSE নিশ্চিত করার কোড", "নিশ্চিত করার কোড"];
  const code = type === "email_change" && b.new_email && b.token_new ? b.token_new : (b.token || "");
  // recovery uses the 6-digit code in the app box; the other types also get a one-tap link
  const hash = type === "email_change" && b.new_email && b.token_hash_new ? b.token_hash_new : (b.token_hash || "");
  const link = type !== "recovery" && type !== "reauthentication" && hash
    ? `${url}/auth/v1/verify?token=${encodeURIComponent(hash)}&type=${encodeURIComponent(type)}&redirect_to=${encodeURIComponent(b.redirect_to || SITE + "/app")}` : "";
  const r = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST", headers: { "api-key": brevo, "Content-Type": "application/json", accept: "application/json" },
    body: JSON.stringify({ sender: { name: "MY ROSE BD", email: Deno.env.get("MAIL_FROM") || MAIL }, to: [{ email: to }], replyTo: { email: MAIL },
      subject, htmlContent: page(head, code, link),
      textContent: `${head}\n\n${code ? "আপনার কোড: " + code + "\n\n" : ""}${link ? link + "\n\n" : ""}আপনি না চাইলে এই মেইলটা উপেক্ষা করুন।\nMY ROSE BD` }),
  });
  const ok = r.ok;
  await db.from("email_logs").insert({ email: to, kind: "auth_" + type, status: ok ? "sent" : "failed" }).then(() => null, () => null);
  return json({ ok, status: r.status });
});
