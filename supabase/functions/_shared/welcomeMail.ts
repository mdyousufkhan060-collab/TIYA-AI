// 🔒 Dec 28 2026 (owner 08:29 "আমাদের মেইলটায় এরকম ভাবে সাজানো…", OK 09:07 on New-Mail-Design.jpg): the new look of the shop
// welcome mail. Own drawings from www.myrosebd.com/mail/ (made by scripts/share-cards/make.py). Tables + inline styles, so
// Gmail shows it the same on phone and computer; mail apps that support it get a dark version. Under 102 KB (Gmail cuts longer mails).
// The old look stays in shop-welcome-run/index.ts (html()).
const SITE = "https://www.myrosebd.com";
const IMG = `${SITE}/mail/`;
const V = "?v=1"; // raise when a picture changes (Gmail keeps pictures)
const WA = "01719188777";
const MAIL = "info@myrosebd.com";
const ADMIN = `${SITE}/app?open=store`;
const GUIDE = "https://youtu.be/KksP2x77a8Q"; // the whole admin in 4 minutes (owner, Dec 19)
const REEL = { add: "2456701435143410", ord: "2660036244503423", van: "1502967045134499" }; // our own guide videos on the Page
const esc = (t: string) => String(t || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));
const bn = (n: number | string) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[+d]);
const MONTHS = ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"];
export function bnDay(iso: string) {
  const d = new Date(new Date(iso).getTime() + 6 * 3600e3); // Dhaka
  return isNaN(+d) ? "" : `${bn(d.getUTCDate())} ${MONTHS[d.getUTCMonth()]}`;
}
export interface Welcome { name: string; shop: string; url: string; mail: string; trialTill?: string | null } // trialTill only for a free-trial shop

export function welcomeHtml(w: Welcome): string {
  const n = esc(w.name), s = esc(w.shop), em = esc(w.mail), url = esc(w.url);
  const host = /go\.html/.test(w.url) ? "দোকানটা খুলে দেখুন" : esc(w.url.replace(/^https?:\/\//, ""));
  const till = w.trialTill ? bnDay(w.trialTill) : "";
  const F = "font-family:'Hind Siliguri','Noto Sans Bengali','Segoe UI',Roboto,Arial,sans-serif;";
  const tile = (k: keyof typeof REEL | "app", a: string, b: string, bg: string, cls: string) => {
    const link = k === "app" ? ADMIN : `https://www.facebook.com/reel/${REEL[k]}/`, go = k === "app" ? "এডমিন খুলুন ›" : "▶ ভিডিও দেখুন";
    return `<td width="50%" valign="top" align="center" class="${cls}" style="background:${bg};border-radius:18px;padding:16px 6px;"><a href="${link}" style="text-decoration:none;display:block;${F}"><img src="${IMG}${k}.png${V}" width="84" height="84" alt="" style="display:block;margin:0 auto;border:0;"><span class="tx" style="display:block;font-weight:700;font-size:17px;line-height:1.35;color:#1c1116;margin-top:8px;">${a}</span><span class="sub" style="display:block;font-size:13px;line-height:1.45;color:#6b6168;margin-top:2px;">${b}</span><span class="lk" style="display:block;font-weight:700;font-size:14px;color:#be123c;margin-top:9px;">${go}</span></a></td>`;
  };
  const face = (k: string, j: string) => `<td width="25%" align="center" valign="top" style="padding:0 3px;"><img src="${IMG}${k}.jpg${V}" width="66" height="66" alt="${k.toUpperCase()}" style="display:block;border-radius:50%;border:0;"><div class="tx" style="font-weight:700;font-size:13.5px;color:#1c1116;margin-top:5px;">${k.toUpperCase()}</div><div class="sub" style="font-size:12px;line-height:1.35;color:#6b6168;">${j}</div></td>`;
  const h2 = (t: string) => `<div class="tx" style="font-weight:700;font-size:21px;line-height:1.35;color:#1c1116;text-align:center;">${t}</div>`;
  return `<!DOCTYPE html><html lang="bn"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark"><title>${s}</title>
<style>@media (prefers-color-scheme:dark){.pg{background:#1b1b1d!important}.cd,.nt{background:#232326!important}.tx{color:#ffffff!important}.sub{color:#b4b7c0!important}.lk{color:#ff8fa3!important}.t1{background:#2e2124!important}.t2,.sf{background:#2b2b30!important}.gr{background:#16301f!important}.gh{color:#7ee2a4!important}.gt{color:#c9e8d5!important}}</style></head>
<body class="pg" style="margin:0;padding:0;background:#f3f1f0;${F}">
<div style="display:none;max-height:0;overflow:hidden;">দোকানের লিংক, এডমিনে ঢোকার জিমেইল আর শুরু করার ভিডিও ভিতরে।</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="pg" style="background:#f3f1f0;"><tr><td align="center" style="padding:14px 8px 20px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="cd" style="max-width:480px;background:#ffffff;border-radius:20px;overflow:hidden;">
<tr><td align="center" style="padding:20px 0 18px;"><table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="padding-right:10px;"><img src="${SITE}/brand/rose-favicon-192.png?v=1" width="42" height="42" alt="" style="display:block;border-radius:11px;background:#ffffff;border:0;"></td><td class="tx" style="font-weight:800;font-size:22px;letter-spacing:1.5px;color:#1c1116;">MY ROSE BD</td></tr></table></td></tr>
<tr><td bgcolor="#E11D48"><a href="${url}"><img src="${IMG}hero.jpg${V}" width="480" alt="আপনার দোকান তৈরি" style="display:block;width:100%;height:auto;border:0;"></a></td></tr>
<tr><td align="center" style="padding:22px 20px 4px;"><div class="tx" style="font-weight:700;font-size:28px;line-height:1.3;color:#1c1116;">${n ? `${n},<br>` : ""}আপনার দোকান তৈরি!</div>
<div class="sub" style="font-size:15.5px;line-height:1.6;color:#6b6168;margin-top:8px;">এখন শুধু পণ্য তুলে লিংকটা কাস্টমারকে দিন।${till ? `<br>${till} পর্যন্ত একদম ফ্রি।` : ""}</div></td></tr>
<tr><td style="padding:16px 16px 8px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#E11D48" style="background-color:#E11D48;background-image:linear-gradient(135deg,#FF4D6D,#E11D48 55%,#9F1239);border-radius:20px;"><tr><td style="height:11px;line-height:11px;font-size:0;">&nbsp;</td><td width="22" height="11" class="nt" style="height:11px;line-height:11px;font-size:0;background:#ffffff;border-radius:0 0 11px 11px;">&nbsp;</td><td style="height:11px;line-height:11px;font-size:0;">&nbsp;</td></tr><tr>
<td style="padding:7px 8px 7px 16px;"><span style="display:inline-block;background:#0E0F14;color:#ffffff;border-radius:14px;padding:3px 12px;font-size:12.5px;font-weight:700;">আপনার দোকান</span><div style="font-weight:700;font-size:20px;line-height:1.25;color:#ffffff;margin-top:8px;word-break:break-word;">${s}</div><a href="${url}" style="font-size:13px;color:#ffffff;text-decoration:none;word-break:break-all;">${host}</a></td>
<td width="22" align="center" style="padding:0;line-height:0;font-size:0;"><div style="width:0;height:78px;border-left:2px dashed #ffffff;margin:0 auto;"></div></td>
<td width="92" align="center" style="padding:0 8px 0 0;"><a href="${url}" style="font-weight:700;font-size:17px;line-height:1.3;color:#ffffff;text-decoration:none;">দোকান<br>দেখুন ›</a></td></tr>
<tr><td style="height:11px;line-height:11px;font-size:0;">&nbsp;</td><td width="22" height="11" class="nt" style="height:11px;line-height:11px;font-size:0;background:#ffffff;border-radius:11px 11px 0 0;">&nbsp;</td><td style="height:11px;line-height:11px;font-size:0;">&nbsp;</td></tr></table></td></tr>
${em ? `<tr><td style="padding:2px 16px 0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="sf" style="background:#faf6f4;border-radius:14px;"><tr><td align="center" class="sub" style="padding:10px 14px;font-size:13.5px;line-height:1.6;color:#6b6168;">লগইন জিমেইল: <b class="tx" style="color:#1c1116;word-break:break-all;">${em}</b><br>এই জিমেইল দিয়েই এডমিনে ঢুকবেন</td></tr></table></td></tr>` : ""}
<tr><td align="center" style="padding:16px 16px 6px;"><a href="${ADMIN}" style="display:inline-block;background:#E11D48;color:#ffffff;font-weight:700;font-size:18px;line-height:1.3;text-decoration:none;border-radius:30px;padding:13px 40px;">এডমিনে ঢুকুন</a></td></tr>
<tr><td style="padding:18px 10px 6px;">${h2("৪টা কাজ, দেখে দেখে করুন")}</td></tr>
<tr><td style="padding:0 4px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="12" style="border-collapse:separate;"><tr>${tile("add", "পণ্য তুলুন", "ছবি, নাম, দাম আর স্টক", "#fff1f1", "t1")}${tile("ord", "অর্ডার দেখুন", "আসল না ভুয়া, আগেই জানুন", "#fff7e8", "t2")}</tr><tr>${tile("van", "কুরিয়ারে দিন", "এক চাপে পার্সেল বুক", "#fff7e8", "t2")}${tile("app", "এডমিন অ্যাপ নিন", "অর্ডার এলেই ফোনে জানুন", "#fff1f1", "t1")}</tr></table></td></tr>
<tr><td align="center" style="padding:4px 16px 0;"><a href="${GUIDE}" class="lk" style="font-weight:700;font-size:15px;color:#be123c;text-decoration:none;">▶ পুরো এডমিন একসাথে, ৪ মিনিটের ভিডিও</a></td></tr>
<tr><td style="padding:24px 10px 12px;">${h2("আপনার টিম তৈরি আছে")}</td></tr>
<tr><td style="padding:0 10px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>${face("mira", "কাস্টমারের উত্তর")}${face("arin", "অর্ডার আর কুরিয়ার")}${face("zayan", "ভিডিও আর পোস্ট")}${face("naira", "হিসাব আর রিপোর্ট")}</tr></table></td></tr>
<tr><td style="padding:22px 16px 0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="gr" style="background:#ECFBF1;border-radius:18px;"><tr><td align="center" style="padding:18px 16px;"><div class="gh" style="font-weight:700;font-size:18px;color:#0B6B36;">কোথাও আটকে গেছেন?</div><div class="gt" style="font-size:14.5px;line-height:1.6;color:#2F6B48;margin:4px 0 12px;">কল না দিয়ে হোয়াটসঅ্যাপে একটা ভয়েস দিন। শুনে আমরাই যোগাযোগ করব।</div><a href="https://wa.me/88${WA}" style="display:inline-block;background:#12A150;color:#ffffff;font-weight:700;font-size:16px;text-decoration:none;border-radius:26px;padding:11px 26px;">WhatsApp ${WA}</a></td></tr></table></td></tr>
<tr><td align="center" class="sub" style="padding:18px 20px 8px;font-size:14px;line-height:1.55;color:#6b6168;"><b class="tx" style="color:#1c1116;">MD YOUSUF KHAN</b><br>প্রতিষ্ঠাতা, MY ROSE BD</td></tr>
<tr><td><img src="${IMG}strip.png${V}" width="480" alt="" style="display:block;width:100%;height:auto;border:0;"></td></tr>
<tr><td align="center" class="sub" style="padding:12px 14px 16px;font-size:12.5px;line-height:1.7;color:#6b6168;"><a href="${SITE}" class="sub" style="color:#6b6168;text-decoration:none;">myrosebd.com</a> &nbsp;|&nbsp; <a href="mailto:${MAIL}" class="sub" style="color:#6b6168;text-decoration:none;">${MAIL}</a><br>Made in Bangladesh · দোকান খোলার জন্য এই মেইল একবারই পাঠানো হয়</td></tr>
</table></td></tr></table></body></html>`;
}
export const welcomeText = (w: Welcome) =>
  `${w.name ? `${w.name}, ` : ""}আপনার দোকান তৈরি!\n\n${w.shop}\n${w.url}\n${w.trialTill ? `${bnDay(w.trialTill)} পর্যন্ত একদম ফ্রি।\n` : ""}\nএডমিনে ঢুকুন: ${ADMIN}\n${w.mail ? `লগইন জিমেইল: ${w.mail}\n` : ""}\n` +
  `ভিডিও দেখে শুরু করুন:\nপণ্য তোলা: https://www.facebook.com/reel/${REEL.add}/\nঅর্ডার: https://www.facebook.com/reel/${REEL.ord}/\nকুরিয়ার: https://www.facebook.com/reel/${REEL.van}/\nপুরো এডমিন, ৪ মিনিট: ${GUIDE}\n\n` +
  `কোথাও আটকে গেলে কল না দিয়ে হোয়াটসঅ্যাপে একটা ভয়েস দিন: ${WA}\nমেইল: ${MAIL}\n\nMD YOUSUF KHAN\nপ্রতিষ্ঠাতা, MY ROSE BD\n${SITE}`;
