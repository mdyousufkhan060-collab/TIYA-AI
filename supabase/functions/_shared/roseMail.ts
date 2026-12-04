// LOCKED (owner MD YOUSUF KHAN OK, Dec 3 2026 1:38 PM — the colourful first mockup): ONE design for every ROSE email
// (admin alert, new order, order confirmed, welcome, TEAM IDEAS). Table layout + inline styles so Gmail / Outlook /
// phones show it the same; pictures come from myrosebd.com (text and buttons still read if pictures are hidden).
// Only REAL numbers go in the stats boxes (never made-up counts). Footer: WhatsApp 01719188777, myrosebd.com,
// 12 demo shops, info@myrosebd.com and the SUPPORT Gmail (secret SUPPORT_EMAIL). Own file; each function imports it.
const SITE = "https://www.myrosebd.com";
const WA = "8801719188777";
// the SUPPORT Gmail comes from the Supabase secret SUPPORT_EMAIL (the owner sets it); none set = only info@myrosebd.com
const SUPPORT = (globalThis as any).Deno?.env?.get?.("SUPPORT_EMAIL") || "";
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
  // Dec 3 2026 1:41 PM (owner's screenshot): exactly the first mockup — header, Hello, box with YES / NO inside,
  // purple "What happened?" in two columns, two number boxes, big pink button, WhatsApp + Visit website, demo shops.
  const full = (url: string, label: string, bg: string, fg = "#ffffff", border = bg) =>
    `<a href="${url}" style="display:block;background:${bg};color:${fg};border:2px solid ${border};font-weight:700;font-size:15px;text-decoration:none;padding:12px 10px;border-radius:28px;text-align:center;">${esc(label)}</a>`;
  const rows = (m.rows || []).map(([k, v]) => `<div style="font-size:14px;line-height:1.7;color:#1f1630;"><b>${esc(k)}:</b> ${esc(v)}</div>`).join("");
  const st = m.steps || [];
  const stepRows: string[] = [];
  for (let i = 0; i < st.length; i += 2) {
    const cell = (x?: [string, boolean]) => x ? `<td width="50%" style="padding:5px 6px;font-size:13.5px;color:#1f1630;">${x[1] ? "✅" : "🔔"} ${esc(x[0])}</td>` : `<td width="50%"></td>`;
    stepRows.push(`<tr>${cell(st[i])}${cell(st[i + 1])}</tr>`);
  }
  const stats = (m.stats || []).slice(0, 2).map(([k, v], i) => `<td width="50%" style="padding:0 ${i ? "0 0 6px" : "6px 0 0"};"><div style="background:#faf5ff;border-radius:12px;padding:10px 12px;font-size:13px;color:#5b4a6b;">${esc(k)}<br><b style="font-size:20px;color:${i ? "#7c3aed" : "#be185d"};">${esc(v)}</b></div></td>`).join("");
  return `<!DOCTYPE html><html lang="bn"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"></head>
<body style="margin:0;background:#f6eefb;font-family:'Hind Siliguri',Segoe UI,Roboto,Arial,sans-serif;color:#1f1630;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:16px 8px;"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:20px;overflow:hidden;border:1px solid #eadcf5;">
<tr><td style="background:#f6e8ff;padding:16px 18px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
<td width="62"><img src="${SITE}/icons/icon-192.png" width="56" height="56" alt="ROSE" style="border-radius:50%;display:block;"></td>
<td style="padding-left:12px;"><div style="font-size:22px;font-weight:700;color:#be185d;">ROSE AI</div><div style="font-size:13px;color:#6b21a8;">MY ROSE BD · myrosebd.com</div></td>
<td width="72" align="right"><img src="${SITE}/agents/rose.png?v=4" width="66" height="66" alt="ROSE" style="border-radius:16px;display:block;background:#fbcfe8;"></td>
</tr></table></td></tr>
<tr><td style="padding:18px 20px 6px;"><div style="font-size:21px;font-weight:700;color:#1f1630;">${esc(m.hello)} 🤝</div>
<div style="font-size:15px;line-height:1.6;color:#4c1d95;margin-top:6px;">${esc(m.title)}</div>
${m.intro ? `<div style="font-size:13.5px;line-height:1.7;color:#5b4a6b;margin-top:4px;">${esc(m.intro)}</div>` : ""}</td></tr>
${rows || (m.yes && m.no) ? `<tr><td style="padding:10px 20px;"><div style="background:#faf5ff;border:1.5px solid #ead5fb;border-radius:16px;padding:12px 14px;">${rows}
${m.yes && m.no ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:10px;"><tr><td width="50%" style="padding-right:5px;"><a href="${m.yes}" style="display:block;background:#16a34a;color:#fff;font-weight:700;font-size:15px;text-decoration:none;padding:12px 6px;border-radius:12px;text-align:center;">YES</a></td><td width="50%" style="padding-left:5px;"><a href="${m.no}" style="display:block;background:#dc2626;color:#fff;font-weight:700;font-size:15px;text-decoration:none;padding:12px 6px;border-radius:12px;text-align:center;">NO</a></td></tr></table>` : ""}</div></td></tr>` : ""}
${stepRows.length ? `<tr><td style="padding:8px 20px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1.5px solid #ead5fb;border-radius:16px;overflow:hidden;"><tr><td colspan="2" style="background:#7c3aed;color:#fff;font-weight:700;font-size:15px;padding:10px 14px;">🚀 What happened?</td></tr>${stepRows.join("")}<tr><td colspan="2" style="height:6px;"></td></tr></table></td></tr>` : ""}
${stats ? `<tr><td style="padding:6px 20px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>${stats}</tr></table></td></tr>` : ""}
${m.note ? `<tr><td style="padding:4px 20px;font-size:13px;line-height:1.7;color:#5b4a6b;">${esc(m.note)}</td></tr>` : ""}
<tr><td style="padding:12px 20px 4px;">${m.primary ? full(m.primary.url, m.primary.label, "#e11d74") : full(`${SITE}/app`, "🖥 Open ROSE dashboard", "#e11d74")}</td></tr>
<tr><td style="padding:6px 20px 4px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td width="50%" style="padding-right:5px;">${full(`https://wa.me/${WA}`, "WhatsApp", "#25d366")}</td><td width="50%" style="padding-left:5px;">${full(SITE, "Visit website", "#ffffff", "#be185d", "#e11d74")}</td></tr></table></td></tr>
<tr><td style="padding:6px 20px 16px;">${full(`${SITE}/#store`, "⭐ See 12 demo shops", "#ffffff", "#6d28d9", "#7c3aed")}</td></tr>
<tr><td style="background:#fdf2f8;padding:14px 20px;font-size:13px;line-height:1.8;color:#6b21a8;">
Regards, <b style="color:#be185d;">ROSE AI Team</b> · MY ROSE BD<br>
myrosebd.com · <a href="https://www.facebook.com/myrosebd.official" style="color:#6b21a8;text-decoration:none;">Facebook: myrosebd.official</a> 🌹<br>
<a href="mailto:info@myrosebd.com" style="color:#6b21a8;">info@myrosebd.com</a>${SUPPORT ? ` · Support: <a href="mailto:${SUPPORT}" style="color:#6b21a8;">${SUPPORT}</a>` : ""} · WhatsApp 01719188777</td></tr>
</table></td></tr></table></body></html>`;
}
