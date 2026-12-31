// 🔒 Dec 28 2026 10:19 (owner MD YOUSUF KHAN: "যারা আমাদের ওয়েবসাইট নিছে … কোন প্রোডাক্ট আপলোড দেয় না … একটা একটা করে ভিডিও অটোমেটিক ভাবে …
// প্রত্যেকটা জিনিস আলাদা আলাদা ভাবে খুব সুন্দরভাবে লিখে"). Own file. STEP-BY-STEP HELP for a new shop owner: NAIRA looks at the real shop
// (_shop_steps_due in the database), the ONE next thing that is missing gets its own mail with its own video. Words here, by MIRA's rules: true, short, kind.
// Look: the same family as the new welcome mail (welcomeMail.ts). Pictures: public/mail/step-*.jpg (scripts/share-cards/make.py).
import { videoOf } from "./guideLink.ts";
const SITE = "https://www.myrosebd.com", IMG = `${SITE}/mail/`, V = "?v=1", WA = "01719188777", MAIL = "info@myrosebd.com", ADMIN = `${SITE}/shop-door?open=store`;
export type Step = "product" | "product2" | "more" | "logo" | "courier" | "pay" | "share";
export interface ShopRow { id: string; step: Step; name: string; slug: string; domain: string | null; email: string; owner_name: string; own: number; samples: number; first_own: string; has_logo: boolean; has_courier: boolean; has_pay: boolean; orders: number }
const esc = (t: string) => String(t || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));
const bn = (n: number) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[+d]);
export const callName = (full: string) => (String(full || "").trim().split(/\s+/).find((x) => x && !/^(md|mohammad|mohammed|muhammad|mst|মোঃ|মো|মোহাম্মদ|মোছাঃ|মোসাঃ)[.:]?$/i.test(x)) || "").replace(/^[a-z]/, (c) => c.toUpperCase());
export const shopUrl = (r: ShopRow) => r.domain ? `https://${r.domain}` : /^dokan-\d{5}$/.test(r.slug) ? `${SITE}/go.html?s=${r.id}` : `https://${r.slug}.myrosebd.com`;

export function stepWords(r: ShopRow, now = Date.now()) {
  const who = callName(r.owner_name), hi = who ? `${who}, ` : "", shop = /^(my shop|আমার দোকান)$/i.test(r.name.trim()) ? "আপনার দোকান" : `“${r.name}”`;
  const W: Record<Step, { subject: string; head: string; text: string; todo: string[]; video?: string; button: string; url?: string; pic: string }> = {
    product: { subject: `${hi}আপনার দোকানে প্রথম পণ্যটা তুলুন (২ মিনিটের ভিডিও)`, head: `${hi}এবার আপনার প্রথম পণ্য`, pic: "product", video: videoOf(2, now), button: "পণ্য তুলতে এডমিনে ঢুকুন",
      text: `${shop} খোলা হয়ে গেছে, খুব ভালো। তবে আপনার নিজের কোনো পণ্য এখনো ওঠেনি। এখন যেগুলো দেখা যাচ্ছে, সেগুলো শুধু নমুনা।`, todo: ["ভিডিওটা একবার দেখুন, কোথায় কী চাপবেন সব দেখানো আছে", "একটা পণ্যের ছবি ফোনে তুলে রাখুন", "এডমিনে ঢুকে ছবি, নাম আর দাম দিন, পণ্য দোকানে চলে আসবে"] },
    product2: { subject: `${hi}একটা পণ্য দিয়েই শুরু করুন, আমরা পাশে আছি`, head: "শুধু একটা পণ্য দিয়ে শুরু করুন", pic: "product", video: videoOf(2, now), button: "পণ্য তুলতে এডমিনে ঢুকুন",
      text: `${shop} আপনার প্রথম পণ্যের অপেক্ষায় আছে। সব একসাথে গোছাতে হবে না, আজ শুধু একটা পণ্য তুলুন। বাকিগুলো আস্তে আস্তে হবে।`, todo: ["দিনের আলোয় একটা পরিষ্কার ছবি তুলুন", "নাম আর দাম লিখুন", "না পারলে ছবিটা আমাদের WhatsApp-এ দিন, আমরা দেখিয়ে দেব"] },
    more: { subject: `${hi}প্রথম পণ্য উঠে গেছে! এবার আরো কয়েকটা`, head: "শুরুটা হয়ে গেছে, এবার আরো কয়েকটা", pic: "more", video: videoOf(2, now), button: "আরো পণ্য তুলুন",
      text: `${r.first_own ? `আপনার “${r.first_own}”` : "আপনার প্রথম পণ্য"} দোকানে উঠেছে, দেখে ভালো লাগল। কয়েকটা পণ্য একসাথে থাকলে কাস্টমার ঘুরে দেখে পছন্দ করতে পারে।`, todo: ["আরো ৪-৫টা পণ্য তুলুন, ছবি আর দামসহ", ...(r.samples > 0 ? [`নমুনার ${bn(r.samples)}টা পণ্য মুছে দিন, যেন দোকানে শুধু আপনার পণ্য থাকে`] : []), "প্রতিটা পণ্যে কতগুলো আছে (স্টক), সেটা লিখে রাখুন"] },
    logo: { subject: `${hi}আপনার দোকানের লোগোটা বসিয়ে দিন`, head: "দোকানের লোগো বসান", pic: "logo", video: videoOf(1, now), button: "লোগো বসাতে এডমিনে ঢুকুন",
      text: `${shop} এখনো লোগো ছাড়া আছে। লোগো থাকলে কাস্টমার দোকানটা সহজে চিনে রাখে, আর কুরিয়ারের স্টিকারেও আপনার লোগো যায়।`, todo: ["ভিডিওতে লোগো বসানোর জায়গাটা দেখে নিন", "ফোনে রাখা লোগোর ছবিটা দিন", "লোগো না থাকলে দোকানের নাম লেখা একটা পরিষ্কার ছবিও চলবে"] },
    courier: { subject: `${hi}অর্ডার আসার আগেই কুরিয়ারটা যোগ করে রাখুন`, head: "এবার কুরিয়ার যোগ করুন", pic: "courier", video: videoOf(5, now), button: "কুরিয়ার যোগ করতে এডমিনে ঢুকুন",
      text: `${shop} অর্ডার নিতে তৈরি। Steadfast, Pathao বা RedX যোগ করা থাকলে অর্ডার এলে এক চাপেই পার্সেল বুক হয়ে যাবে।`, todo: ["ভিডিওতে কুরিয়ার যোগ করার অংশটা দেখুন", "যে কুরিয়ারে আপনার অ্যাকাউন্ট আছে, সেটা বসান", "ঢাকার ভেতরে আর বাইরে ডেলিভারি চার্জ ঠিক আছে কি না দেখে নিন"] },
    pay: { subject: `${hi}বিকাশ বা নগদ নাম্বারটা বসিয়ে দিন`, head: "টাকা নেওয়ার নাম্বার দিন", pic: "pay", video: videoOf(6, now), button: "নাম্বার বসাতে এডমিনে ঢুকুন",
      text: `${shop} এখন ক্যাশ অন ডেলিভারিতে চলছে। বিকাশ বা নগদ নাম্বার বসালে কাস্টমার আগেও টাকা দিতে পারবে, আর টাকা যাবে সরাসরি আপনার নাম্বারে।`, todo: ["ভিডিওটা দেখে নাম্বার বসানোর জায়গাটা চিনে নিন", "আপনার বিকাশ বা নগদ নাম্বারটা দিন", "পিন বা পাসওয়ার্ড কাউকে দেবেন না, আমাদেরও না"] },
    share: { subject: `${hi}দোকান তৈরি, এবার লিংকটা সবাইকে দিন`, head: "এবার দোকানের লিংক ছড়ান", pic: "share", button: "দোকানটা দেখুন", url: shopUrl(r),
      text: `${shop} প্রায় গোছানো। ওয়েবসাইট নিজে থেকে কাস্টমার আনে না, তাই লিংকটা মানুষের কাছে পৌঁছাতে হবে।`, todo: ["আপনার ফেসবুক পেজে একটা পণ্যের ছবির সাথে লিংকটা দিন", "WhatsApp স্ট্যাটাসে আর পরিচিতদের পাঠান", "নিজে একবার দোকানে ঢুকে একটা অর্ডার করে দেখুন, সব ঠিক আছে কি না"] },
  };
  return W[r.step];
}
export function stepHtml(r: ShopRow, now = Date.now()): string {
  const w = stepWords(r, now), F = "font-family:'Hind Siliguri','Noto Sans Bengali','Segoe UI',Roboto,Arial,sans-serif;", to = esc(w.video || w.url || ADMIN), go = esc(w.url || ADMIN);
  const pill = (t: string, ok: boolean) => `<td width="25%" align="center" style="padding:3px;"><div class="${ok ? "gr" : "sf"}" style="background:${ok ? "#ECFBF1" : "#faf6f4"};border-radius:12px;padding:8px 2px;font-size:12.5px;line-height:1.35;font-weight:700;"><span class="${ok ? "gh" : "sub"}" style="color:${ok ? "#0B6B36" : "#8a7f86"};">${ok ? "✓" : "○"}<br>${t}</span></div></td>`;
  return `<!DOCTYPE html><html lang="bn"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark"><title>${esc(w.head)}</title>
<style>@media (prefers-color-scheme:dark){.pg{background:#1b1b1d!important}.cd{background:#232326!important}.tx{color:#ffffff!important}.sub{color:#b4b7c0!important}.lk{color:#ff8fa3!important}.sf{background:#2b2b30!important}.gr{background:#16301f!important}.gh{color:#7ee2a4!important}.gt{color:#c9e8d5!important}}</style></head>
<body class="pg" style="margin:0;padding:0;background:#f3f1f0;${F}">
<div style="display:none;max-height:0;overflow:hidden;">${esc(w.text)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="pg" style="background:#f3f1f0;"><tr><td align="center" style="padding:14px 8px 20px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="cd" style="max-width:480px;background:#ffffff;border-radius:20px;overflow:hidden;">
<tr><td align="center" style="padding:18px 0 16px;"><table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="padding-right:10px;"><img src="${SITE}/brand/rose-favicon-192.png?v=1" width="40" height="40" alt="" style="display:block;border-radius:11px;background:#ffffff;border:0;"></td><td class="tx" style="font-weight:800;font-size:21px;letter-spacing:1.5px;color:#1c1116;">MY ROSE BD</td></tr></table></td></tr>
<tr><td bgcolor="#E11D48"><a href="${to}"><img src="${IMG}step-${w.pic}.jpg${V}" width="480" alt="${w.video ? "▶ ভিডিও দেখুন" : esc(w.head)}" style="display:block;width:100%;height:auto;border:0;"></a></td></tr>
<tr><td style="padding:22px 20px 4px;"><div class="tx" style="font-weight:700;font-size:25px;line-height:1.3;color:#1c1116;">${esc(w.head)}</div><div class="sub" style="font-size:16px;line-height:1.65;color:#5c5259;margin-top:8px;">${esc(w.text)}</div></td></tr>
<tr><td style="padding:10px 20px 4px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${w.todo.map((x, i) => `<tr><td width="36" valign="top" style="padding:6px 0;"><div style="width:27px;height:27px;border-radius:50%;background:#E11D48;color:#ffffff;font-weight:700;font-size:14px;line-height:27px;text-align:center;">${bn(i + 1)}</div></td><td class="tx" style="padding:7px 0;font-size:15.5px;line-height:1.55;color:#1c1116;">${esc(x)}</td></tr>`).join("")}</table></td></tr>
${w.video ? `<tr><td align="center" style="padding:12px 20px 2px;"><a href="${to}" style="display:block;background:#E11D48;color:#ffffff;font-weight:700;font-size:18px;text-decoration:none;border-radius:30px;padding:13px 10px;">▶ ভিডিওটা দেখুন</a></td></tr>` : ""}
<tr><td align="center" style="padding:10px 20px 6px;"><a href="${go}" class="lk" style="display:block;color:#be123c;border:2px solid #E11D48;font-weight:700;font-size:16.5px;text-decoration:none;border-radius:30px;padding:11px 10px;">${esc(w.button)}</a></td></tr>
<tr><td style="padding:16px 14px 0;"><div class="sub" style="font-size:13px;color:#8a7f86;text-align:center;padding-bottom:5px;">আপনার দোকান এখন যেখানে আছে</div><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>${pill("দোকান", true)}${pill("পণ্য", r.own > 0)}${pill("লোগো", r.has_logo)}${pill("কুরিয়ার", r.has_courier)}</tr></table></td></tr>
<tr><td style="padding:16px 16px 0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="gr" style="background:#ECFBF1;border-radius:18px;"><tr><td align="center" style="padding:16px;"><div class="gt" style="font-size:14.5px;line-height:1.6;color:#2F6B48;margin-bottom:11px;">কোথাও আটকে গেলে কল না দিয়ে একটা ভয়েস দিন, শুনে আমরাই দেখিয়ে দেব।</div><a href="https://wa.me/88${WA}" style="display:inline-block;background:#12A150;color:#ffffff;font-weight:700;font-size:15.5px;text-decoration:none;border-radius:26px;padding:10px 24px;">WhatsApp ${WA}</a></td></tr></table></td></tr>
<tr><td align="center" class="sub" style="padding:16px 18px 18px;font-size:12.5px;line-height:1.7;color:#8a7f86;">MY ROSE BD টিম · <a href="${SITE}" class="sub" style="color:#8a7f86;text-decoration:none;">myrosebd.com</a><br>দোকান গোছাতে সাহায্যের জন্য এই মেইল। আর না চাইলে উত্তরে শুধু <b>বন্ধ</b> লিখুন।</td></tr>
</table></td></tr></table></body></html>`;
}
export function stepText(r: ShopRow, now = Date.now()): string {
  const w = stepWords(r, now);
  return `${w.head}\n\n${w.text}\n\n${w.todo.map((x, i) => `${bn(i + 1)}. ${x}`).join("\n")}\n\n${w.video ? `ভিডিও: ${w.video}\n` : ""}${w.button}: ${w.url || ADMIN}\n\nকোথাও আটকে গেলে WhatsApp-এ ভয়েস দিন: ${WA}\nMY ROSE BD টিম\nআর না চাইলে উত্তরে "বন্ধ" লিখুন।`;
}
export const STOP_MAIL = MAIL;
