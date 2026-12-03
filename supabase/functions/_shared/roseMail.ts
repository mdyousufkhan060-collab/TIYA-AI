// LOCKED (owner MD YOUSUF KHAN OK, Dec 3 2026 1:38 PM — the colourful first mockup): ONE design for every ROSE email
// (admin alert, new order, order confirmed, welcome, TEAM IDEAS). Table layout + inline styles so Gmail / Outlook /
// phones show it the same; pictures come from myrosebd.com (text and buttons still read if pictures are hidden).
// Only REAL numbers go in the stats boxes (never made-up counts). Footer: WhatsApp 01719188777, myrosebd.com,
// 12 demo shops, info@myrosebd.com and the SUPPORT Gmail. Own file; each function imports it.
const SITE = "https://www.myrosebd.com";
const WA = "8801719188777";
const esc = (s: string) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c] as string));

export type RoseMail = {
  tag: string; // ADMIN ALERT · NEW ORDER · …
  hello: string; // "Hello MD YOUSUF KHAN"
  title: string; // what happened, one line
  intro?: string;
  rows?: Array<[string, string]>; // From / Message / Time …
  yes?: string; no?: string; // approval links
  primary?: { label: string; url: string };
  steps?: Array<[string, boolean]>; // "Messenger · reply sent", done?
  stats?: Array<[string, string]>; // only real numbers
  note?: string;
};

export function roseMail(m: RoseMail): string {
  const btn = (url: string, label: string, bg: string, fg = "#ffffff", border = bg) =>
    `<a href="${url}" style="display:inline-block;background:${bg};color:${fg};border:2px solid ${border};font-weight:700;font-size:14px;text-decoration:none;padding:11px 22px;border-radius:24px;margin:4px;">${esc(label)}</a>`;
  const rows = (m.rows || []).map(([k, v]) => `<tr><td style="padding:3px 8px 3px 0;color:#7c6a8e;font-size:13px;white-space:nowrap;vertical-align:top;">${esc(k)}</td><td style="padding:3px 0;font-size:13px;color:#1f1630;">${esc(v)}</td></tr>`).join("");
  const steps = (m.steps || []).map(([s, ok]) => `<td align="center" style="padding:6px 4px;font-size:12px;color:#3b2a52;width:${Math.floor(100 / Math.max(1, (m.steps || []).length))}%;"><div style="font-size:18px;">${ok ? "✅" : "🔔"}</div>${esc(s)}</td>`).join("");
  const stats = (m.stats || []).map(([k, v]) => `<td style="padding:8px;background:#faf5ff;border-radius:10px;font-size:12px;color:#5b4a6b;">${esc(k)}<br><b style="font-size:18px;color:#be185d;">${esc(v)}</b></td>`).join('<td style="width:8px"></td>');
  return `<!DOCTYPE html><html lang="bn"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"></head>
<body style="margin:0;background:#f6eefb;font-family:'Hind Siliguri',Segoe UI,Roboto,Arial,sans-serif;color:#1f1630;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:18px 8px;"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:18px;overflow:hidden;border:1px solid #eadcf5;">
<tr><td style="background:#f6e8ff;padding:16px 18px;">
<table role="presentation" width="100%"><tr>
<td width="52"><img src="${SITE}/icons/icon-192.png" width="46" height="46" alt="ROSE" style="border-radius:50%;display:block;"></td>
<td style="padding-left:10px;"><div style="font-size:22px;font-weight:800;color:#be185d;">ROSE AI</div><div style="font-size:12px;color:#6b21a8;">MY ROSE BD · myrosebd.com · Smart Business Partner</div></td>
<td width="76" align="right"><img src="${SITE}/agents/rose.png?v=4" width="70" height="70" alt="" style="border-radius:14px;display:block;"></td>
</tr></table></td></tr>
<tr><td style="padding:16px 20px 4px;"><div style="font-size:11px;font-weight:700;letter-spacing:2px;color:#9d174d;">${esc(m.tag)}</div>
<div style="font-size:20px;font-weight:800;margin-top:4px;">${esc(m.hello)} 🤝</div>
<div style="font-size:15px;font-weight:700;color:#4c1d95;margin-top:6px;">${esc(m.title)}</div>
${m.intro ? `<div style="font-size:13.5px;line-height:1.7;color:#5b4a6b;margin-top:4px;">${esc(m.intro)}</div>` : ""}</td></tr>
${rows ? `<tr><td style="padding:10px 20px;"><table role="presentation" width="100%" style="background:#faf5ff;border:1px solid #e9d5ff;border-radius:12px;padding:10px 12px;">${rows}</table></td></tr>` : ""}
${m.yes && m.no ? `<tr><td align="center" style="padding:6px 20px 2px;">${btn(m.yes, "✔ YES", "#16a34a")}${btn(m.no, "✖ NO", "#dc2626")}</td></tr><tr><td align="center" style="font-size:11.5px;color:#8a7a99;padding:0 20px 6px;">YES বা NO চাপলেই কাজ হয়ে যাবে — ROSE অ্যাপ খুলতে হবে না।</td></tr>` : ""}
${steps ? `<tr><td style="padding:8px 20px;"><table role="presentation" width="100%" style="border:1px solid #e9d5ff;border-radius:12px;overflow:hidden;"><tr><td colspan="9" style="background:#7c3aed;color:#fff;font-weight:700;font-size:13px;padding:8px 12px;">🚀 What happened?</td></tr><tr>${steps}</tr></table></td></tr>` : ""}
${stats ? `<tr><td style="padding:6px 20px;"><table role="presentation" width="100%"><tr>${stats}</tr></table></td></tr>` : ""}
${m.note ? `<tr><td style="padding:4px 20px;font-size:13px;line-height:1.7;color:#5b4a6b;">${esc(m.note)}</td></tr>` : ""}
<tr><td align="center" style="padding:12px 20px 6px;">${m.primary ? btn(m.primary.url, m.primary.label, "#e11d74") : btn(`${SITE}/app`, "🖥 Open ROSE dashboard", "#e11d74")}</td></tr>
<tr><td align="center" style="padding:0 20px 12px;">${btn(`https://wa.me/${WA}`, "WhatsApp 01719188777", "#25d366")}${btn(SITE, "Visit myrosebd.com", "#ffffff", "#be185d", "#e11d74")}<br>${btn(`${SITE}/#demos`, "⭐ See 12 demo shops", "#ffffff", "#6d28d9", "#7c3aed")}</td></tr>
<tr><td style="background:#fdf2f8;padding:14px 20px;font-size:12px;line-height:1.8;color:#6b21a8;text-align:center;">
Regards, <b style="color:#be185d;">ROSE AI Team</b> · MY ROSE BD 🌹<br>
<a href="mailto:info@myrosebd.com" style="color:#6b21a8;">info@myrosebd.com</a><br>
Support: <a href="mailto:md.yousuf.khan060@gmail.com" style="color:#6b21a8;">md.yousuf.khan060@gmail.com</a><br>
<a href="https://www.facebook.com/myrosebd" style="color:#6b21a8;">Facebook: myrosebd</a> · 373/2 Modhubag, Moghbazar, Dhaka</td></tr>
</table></td></tr></table></body></html>`;
}
