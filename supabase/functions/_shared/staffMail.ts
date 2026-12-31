// 🔒 Dec 29 2026 12:13 (owner: "যারে ওইখান থেকে এড করবে তার এইখানে যেন একটা মেইল যায়… সে এডমিন প্যানেল ডাউনলোড দিতে পারে"): the mail a new owner, manager,
// moderator or support gets when a shop puts his Gmail in its team. The same look as the shop welcome mail (welcomeMail.ts). Own file.
const SITE = "https://www.myrosebd.com", WA = "01719188777", MAIL = "info@myrosebd.com";
const esc = (t: string) => String(t || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));
/** names are typed by people: no link or odd sign may come into our mail through them */
export const plain = (t: unknown, n: number) => String(t || "").replace(/https?:\/\/\S*|www\.\S*|[<>"`\\]/gi, " ").replace(/\s+/g, " ").trim().slice(0, n);
export interface Invite { shop: string; slug: string; id: string; email: string; name: string; role: string }
const ROLE: Record<string, [string, string]> = {
  full: ["মালিক", "দোকানের সবকিছু দেখতে ও বদলাতে পারবেন"],
  manager: ["ম্যানেজার", "অর্ডার, পণ্য, দোকানের সাজ আর কাস্টমারের চ্যাট"],
  moderator: ["মডারেটর", "পণ্য তোলা, বদলানো আর রিভিউ"],
  support: ["সাপোর্ট", "কাস্টমারের চ্যাট, অর্ডার দেখা"],
};
export const roleBn = (r: string) => (ROLE[r] || ROLE.support)[0];
export const adminUrl = (i: Invite) => `${SITE}/shop-door?open=store&store=${encodeURIComponent(i.id)}`;
export const appUrl = (i: Invite) => `${SITE}/shop-admin.html?s=${encodeURIComponent(i.slug)}`;
export const inviteSubject = (i: Invite) => `${i.shop}: আপনাকে ${roleBn(i.role)} করা হয়েছে`;
export function inviteHtml(i: Invite): string {
  const s = esc(i.shop), n = esc(i.name), em = esc(i.email), [r, can] = ROLE[i.role] || ROLE.support;
  const F = "font-family:'Hind Siliguri','Noto Sans Bengali','Segoe UI',Roboto,Arial,sans-serif;";
  const step = (no: string, a: string, b: string) => `<tr><td width="42" valign="top" style="padding:9px 0;"><div style="width:30px;height:30px;border-radius:50%;background:#E11D48;color:#ffffff;font-weight:700;font-size:15px;line-height:30px;text-align:center;">${no}</div></td><td style="padding:9px 0 9px 4px;"><b class="tx" style="font-size:16px;color:#1c1116;">${a}</b><div class="sub" style="font-size:14px;line-height:1.55;color:#6b6168;">${b}</div></td></tr>`;
  return `<!DOCTYPE html><html lang="bn"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark"><title>${s}</title>
<style>@media (prefers-color-scheme:dark){.pg{background:#1b1b1d!important}.cd{background:#232326!important}.tx{color:#ffffff!important}.sub{color:#b4b7c0!important}.sf{background:#2b2b30!important}.ln{color:#ff8fa3!important;border-color:#ff8fa3!important}}</style></head>
<body class="pg" style="margin:0;padding:0;background:#f3f1f0;${F}">
<div style="display:none;max-height:0;overflow:hidden;">এই জিমেইল দিয়ে অ্যাডমিনে ঢুকুন, অ্যাপটাও ফোনে নিন।</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="pg" style="background:#f3f1f0;"><tr><td align="center" style="padding:14px 8px 20px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="cd" style="max-width:480px;background:#ffffff;border-radius:20px;overflow:hidden;">
<tr><td align="center" style="padding:20px 0 16px;"><table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="padding-right:10px;"><img src="${SITE}/brand/rose-favicon-192.png?v=1" width="40" height="40" alt="" style="display:block;border-radius:11px;background:#ffffff;border:0;"></td><td class="tx" style="font-weight:800;font-size:21px;letter-spacing:1.5px;color:#1c1116;">MY ROSE BD</td></tr></table></td></tr>
<tr><td align="center" bgcolor="#E11D48" style="background-color:#E11D48;background-image:linear-gradient(135deg,#FF4D6D,#E11D48 55%,#9F1239);padding:28px 20px 26px;"><div style="font-size:16px;color:#ffffff;">${n ? `${n}, ` : ""}আপনাকে যোগ করা হয়েছে</div><div style="font-weight:700;font-size:30px;line-height:1.3;color:#ffffff;margin:4px 0 10px;word-break:break-word;">${s}</div><span style="display:inline-block;background:#ffffff;color:#be123c;border-radius:20px;padding:6px 18px;font-weight:700;font-size:17px;">${r}</span></td></tr>
<tr><td align="center" class="sub" style="padding:18px 22px 0;font-size:15.5px;line-height:1.6;color:#6b6168;">আপনার কাজ: <b class="tx" style="color:#1c1116;">${can}</b></td></tr>
<tr><td style="padding:14px 16px 0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="sf" style="background:#faf6f4;border-radius:14px;"><tr><td align="center" class="sub" style="padding:11px 14px;font-size:14px;line-height:1.6;color:#6b6168;">শুধু এই জিমেইল দিয়েই ঢুকতে পারবেন<br><b class="tx" style="color:#1c1116;font-size:15.5px;word-break:break-all;">${em}</b></td></tr></table></td></tr>
<tr><td align="center" style="padding:18px 16px 4px;"><a href="${adminUrl(i)}" style="display:block;background:#E11D48;color:#ffffff;font-weight:700;font-size:18px;line-height:1.3;text-decoration:none;border-radius:30px;padding:14px 10px;">অ্যাডমিনে ঢুকুন</a></td></tr>
<tr><td align="center" style="padding:8px 16px 4px;"><a href="${appUrl(i)}" class="ln" style="display:block;color:#be123c;border:2px solid #be123c;font-weight:700;font-size:17px;line-height:1.3;text-decoration:none;border-radius:30px;padding:12px 10px;">অ্যাডমিন অ্যাপ নামান</a></td></tr>
<tr><td style="padding:14px 22px 6px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">
${step("১", "“অ্যাডমিনে ঢুকুন” চাপুন", "Continue with Google-এ উপরের জিমেইলটা বাছুন।")}
${step("২", "“অ্যাডমিন অ্যাপ নামান” চাপুন", "INSTALL চাপলে অ্যাপ ফোনে চলে আসবে।")}
</table></td></tr>
<tr><td align="center" class="sub" style="padding:10px 22px 18px;font-size:13px;line-height:1.7;color:#6b6168;">আপনি এই দোকানের কেউ না হলে মেইলটা বাদ দিন, কিছু করতে হবে না।<br>সাহায্য: WhatsApp <a href="https://wa.me/88${WA}" class="sub" style="color:#6b6168;">${WA}</a> · <a href="mailto:${MAIL}" class="sub" style="color:#6b6168;">${MAIL}</a><br>MY ROSE BD · Made in Bangladesh</td></tr>
</table></td></tr></table></body></html>`;
}
export const inviteText = (i: Invite) => `${i.name ? `${i.name}, ` : ""}আপনাকে ${i.shop} দোকানের ${roleBn(i.role)} করা হয়েছে।\nআপনার কাজ: ${(ROLE[i.role] || ROLE.support)[1]}\n\nশুধু এই জিমেইল দিয়ে ঢুকবেন: ${i.email}\n\nঅ্যাডমিনে ঢুকুন: ${adminUrl(i)}\nঅ্যাডমিন অ্যাপ নামান: ${appUrl(i)}\n\nআপনি এই দোকানের কেউ না হলে মেইলটা বাদ দিন।\nWhatsApp ${WA} · ${MAIL}\nMY ROSE BD`;
