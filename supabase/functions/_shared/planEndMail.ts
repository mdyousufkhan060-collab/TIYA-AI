// 🔒 Dec 27 2026 16:02 (owner MD YOUSUF KHAN: "১৫ দিন ফ্রি নেওয়ার পরে আরও তিনদিন তাদেরকে মেসেজ দিবে … মেইল যায় … ব্যবহার না করতে পারে … ডাটা কোন কিছু মুছবে না").
// PLAN END MAIL: the words and the look only. 3 mails while the 3 extra days run (g3, g2, g1) and one when the shop is closed.
// It never names a price (prices change with offers) and never says anything is deleted. Own file; sent by plan-end-mail.
const SITE = "https://www.myrosebd.com";
const WA = "01719188777";
const MAIL = "info@myrosebd.com";
const esc = (t: string) => String(t || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));
const bn = (n: number) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)]);
export type EndRow = { email: string; ends_on: string; kind: string; shop: string; owner_name: string; trial: boolean; life: boolean };

export function endWords(r: EndRow) {
  const what = r.life ? "ডোমেইন ও হোস্টিং-এর মেয়াদ" : r.trial ? "ফ্রি ১৫ দিন" : "ওয়েবসাইটের মেয়াদ";
  const left = r.kind === "closed" ? 0 : Number(r.kind.slice(1));
  if (!left) return {
    subject: `${r.shop} এখন সাময়িক বন্ধ, আপনার সবকিছু যত্নে রাখা আছে`,
    head: "দোকান সাময়িক বন্ধ আছে", tag: "সাময়িক বন্ধ",
    body: [`আপনার দোকানের ${what} শেষ হয়েছে, বাড়তি ৩ দিনও পার হয়ে গেছে। তাই দোকানটা আপাতত বন্ধ রাখতে হয়েছে।`,
      "আপনার পণ্য, ছবি, অর্ডার আর কাস্টমারের তালিকা যেমন ছিল তেমনই আছে, কিছুই মোছা হয়নি। প্ল্যান নিলেই দোকান আগের মতো চালু হবে।"],
    ask: "আবার চালু করতে চাইলে, বা কোথাও আটকে থাকলে, এই মেইলের উত্তরে শুধু লিখে দিন। আমরা সাহায্য করব।", btn: "দোকান চালু করুন" };
  return {
    subject: left === 1 ? `${r.shop}: আজ শেষ দিন, কাল থেকে দোকান সাময়িক বন্ধ হবে` : `${r.shop}: ${what} শেষ, দোকান আর ${bn(left)} দিন খোলা থাকবে`,
    head: left === 1 ? "আজ শেষ দিন" : `আর ${bn(left)} দিন খোলা থাকবে`, tag: `${what} শেষ`,
    body: [`আপনার দোকানের ${what} শেষ হয়েছে। হুট করে যেন বন্ধ না হয়, তাই আমরা দোকানটা বাড়তি ৩ দিন খোলা রাখছি। ${left === 1 ? "আজ তার শেষ দিন।" : left >= 3 ? "" : `তার আর ${bn(left)} দিন বাকি।`}`,
      "এর মধ্যে প্ল্যান না নিলে দোকান সাময়িক বন্ধ থাকবে, কাস্টমার অর্ডার দিতে পারবে না। আপনার পণ্য, ছবি, অর্ডার কিছুই মুছবে না।"],
    ask: "একটু সময় লাগলে, বা কিছু বুঝতে অসুবিধা হলে, এই মেইলের উত্তরে আমাদের জানান। আপনার কথা শুনে আমরা ব্যবস্থা করব।", btn: "প্ল্যান বেছে নিন" };
}
export function endHtml(r: EndRow): string {
  const w = endWords(r), n = esc(String(r.owner_name || "").split(" ")[0]), closed = r.kind === "closed", c = closed ? "#b91c1c" : "#b45309";
  return `<!DOCTYPE html><html lang="bn"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(w.subject)}</title></head>
<body style="margin:0;padding:0;background:#eef0f4;font-family:'Noto Sans Bengali','Hind Siliguri','Segoe UI',Roboto,Arial,sans-serif;color:#111827;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#eef0f4;padding:24px 10px;"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;">
<tr><td style="background:#0b0c10;padding:22px 24px;text-align:center;">
  <table role="presentation" cellpadding="0" cellspacing="0" align="center"><tr>
    <td style="padding-right:10px;"><img src="${SITE}/icons/shop-admin-192.png?v=1" width="40" height="40" alt="" style="display:block;background:#ffffff;"></td>
    <td style="font-size:18px;font-weight:800;letter-spacing:3px;color:#ffffff;">MY ROSE BD</td></tr></table>
</td></tr>
<tr><td style="padding:28px 26px 0;text-align:center;">
  <span style="display:inline-block;font-size:13px;font-weight:800;color:#ffffff;background:${c};padding:6px 14px;">${esc(w.tag)}</span>
  <div style="font-size:28px;font-weight:800;margin-top:14px;line-height:1.35;">${esc(w.head)}</div>
  <div style="font-size:17px;font-weight:800;color:#be185d;margin-top:4px;">${esc(r.shop)}</div>
</td></tr>
<tr><td style="padding:20px 26px 0;font-size:15.5px;line-height:1.85;color:#1f2937;">
  <p style="margin:0 0 12px;">আসসালামু আলাইকুম${n ? ` ${n}` : ""},</p>
  ${w.body.map((p) => `<p style="margin:0 0 12px;">${esc(p)}</p>`).join("")}
</td></tr>
<tr><td style="padding:10px 26px 4px;text-align:center;">
  <a href="${SITE}/app?open=store" style="display:inline-block;background:#c21f66;color:#ffffff;font-weight:800;font-size:16px;text-decoration:none;padding:15px 34px;">${esc(w.btn)}</a>
  <div style="font-size:13px;color:#6b7280;margin-top:10px;line-height:1.7;">এই জিমেইল দিয়ে ঢুকবেন: <b style="color:#111827;">${esc(r.email)}</b></div>
</td></tr>
<tr><td style="padding:20px 26px 0;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f0fdf4;border:1px solid #bbf7d0;"><tr><td style="padding:16px 18px;font-size:14.5px;line-height:1.8;color:#14532d;">
    <b style="font-size:16px;">আমাদের জানান</b><br>${esc(w.ask)}<br>
    <a href="https://wa.me/88${WA}" style="display:inline-block;margin-top:12px;background:#16a34a;color:#ffffff;font-weight:800;font-size:14px;text-decoration:none;padding:11px 18px;">WhatsApp ${WA}</a>
    <div style="font-size:13px;margin-top:8px;">কল না করে একটা ভয়েস মেসেজ রেখে দিলে আমরা নিজেরাই যোগাযোগ করব।</div>
  </td></tr></table>
</td></tr>
<tr><td style="padding:20px 26px 24px;text-align:center;font-size:12px;line-height:1.8;color:#6b7280;">MY ROSE BD · <a href="${SITE}" style="color:#6b7280;">myrosebd.com</a> · ${MAIL}</td></tr>
</table></td></tr></table></body></html>`;
}
export function endText(r: EndRow): string {
  const w = endWords(r), n = String(r.owner_name || "").split(" ")[0];
  return `আসসালামু আলাইকুম${n ? ` ${n}` : ""},\n\n${w.body.join("\n\n")}\n\n${w.btn}: ${SITE}/app?open=store\nজিমেইল: ${r.email}\n\n${w.ask}\nWhatsApp: ${WA}\n\nMY ROSE BD\n${SITE}`;
}
