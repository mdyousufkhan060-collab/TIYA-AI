// 🔒 Dec 27 2026 16:02 (owner MD YOUSUF KHAN: "১৫ দিন ফ্রি নেওয়ার পরে আরও তিনদিন তাদেরকে মেসেজ দিবে … মেইল যায় … ব্যবহার না করতে পারে … ডাটা কোন কিছু মুছবে না").
// PLAN END MAIL: the words and the look only. 3 mails while the 3 extra days run (g3, g2, g1) and one when the shop is closed.
// It never names a price (prices change with offers). What is promised: at least 1 month everything is kept (owner 16:21); after that he decides.
// 16:25 (owner: "একটু সাজাও সুন্দর করে"): day boxes, the shop's own numbers (products, orders), what happens when, one button, help. Square corners.
// Tables + inline styles only, so Gmail shows it the same everywhere. Own file; sent by plan-end-mail.
const SITE = "https://www.myrosebd.com";
const WA = "01719188777";
const MAIL = "info@myrosebd.com";
const FONT = "font-family:'Noto Sans Bengali','Hind Siliguri','Segoe UI',Roboto,Arial,sans-serif;";
const esc = (t: string) => String(t || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));
const bn = (n: number | string) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)]);
const MONTH = ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"];
/** "৫ জানুয়ারি, রাত ৯:১৯" in Dhaka time */
export function when(iso?: string | null): string {
  const t = iso ? Date.parse(iso) : NaN; if (!Number.isFinite(t)) return "";
  const d = new Date(t + 6 * 36e5), h = d.getUTCHours(), m = d.getUTCMinutes();
  const part = h < 4 ? "রাত" : h < 6 ? "ভোর" : h < 12 ? "সকাল" : h < 15 ? "দুপুর" : h < 18 ? "বিকেল" : h < 20 ? "সন্ধ্যা" : "রাত";
  return bn(`${d.getUTCDate()} ${MONTH[d.getUTCMonth()]}, ${part} ${h % 12 || 12}:${String(m).padStart(2, "0")}`);
}
export type EndRow = { email: string; ends_on: string; kind: string; shop: string; owner_name: string; trial: boolean; life: boolean; products?: number; orders?: number; closes_at?: string | null };

export function endWords(r: EndRow) {
  const what = r.life ? "ডোমেইন ও হোস্টিং-এর মেয়াদ" : r.trial ? "ফ্রি ১৫ দিন" : "ওয়েবসাইটের মেয়াদ";
  const left = r.kind === "closed" ? 0 : Number(r.kind.slice(1));
  if (!left) return {
    what, left, subject: `${r.shop} এখন সাময়িক বন্ধ, আপনার সবকিছু যত্নে রাখা আছে`,
    head: "আপনার দোকান সাময়িক বন্ধ", sub: "ভিতরের সবকিছু আমরা যত্নে রেখে দিয়েছি",
    body: `আপনার দোকানের ${what} আর বাড়তি ৩ দিন, দুটোই শেষ হয়েছে। তাই দোকানটা আপাতত বন্ধ আছে। আপনি প্ল্যান নিলেই আগের মতো চালু হবে, নতুন করে কিছু সাজাতে হবে না।`,
    ask: "আবার চালু করতে চাইলে, বা কোথাও আটকে থাকলে, এই মেইলের উত্তরে শুধু লিখে দিন।", btn: "দোকান আবার চালু করুন" };
  return {
    what, left, subject: left === 1 ? `${r.shop}: আজ শেষ দিন, এরপর দোকান সাময়িক বন্ধ হবে` : `${r.shop}: ${what} শেষ, দোকান আর ${bn(left)} দিন খোলা থাকবে`,
    head: left === 1 ? "আজ শেষ দিন" : `আর ${bn(left)} দিন খোলা থাকবে`, sub: `আপনার দোকানের ${what} শেষ হয়েছে`,
    body: `এতদিন আমাদের সাথে থাকার জন্য ধন্যবাদ। দোকানটা যেন হুট করে বন্ধ না হয়, তাই আমরা বাড়তি ৩ দিন খোলা রাখছি।${left === 1 ? " আজ তার শেষ দিন।" : ""} এর মধ্যে প্ল্যান নিলে দোকান একটুও বন্ধ হবে না।`,
    ask: "একটু সময় লাগলে, বা কিছু বুঝতে অসুবিধা হলে, এই মেইলের উত্তরে আমাদের জানান।", btn: "প্ল্যান বেছে নিন" };
}

export function endHtml(r: EndRow): string {
  const w = endWords(r), n = esc(String(r.owner_name || "").split(" ")[0]), closed = !w.left;
  const c = closed ? "#be123c" : w.left === 1 ? "#c2410c" : "#b45309", soft = closed ? "#fff1f2" : "#fff7e8", edge = closed ? "#fecdd3" : "#fde3b0";
  const date = when(r.closes_at);
  // the three day boxes: gone = pale with a tick, today = full colour, coming = white
  const box = (d: number) => { const gone = d > w.left, now = d === w.left;
    return `<td style="padding:0 5px;"><table role="presentation" cellpadding="0" cellspacing="0"><tr><td width="66" height="74" align="center" valign="middle" style="width:66px;height:74px;background:${now ? c : "#ffffff"};border:2px solid ${gone ? edge : c};color:${now ? "#ffffff" : gone ? "#c9b79a" : c};font-size:${gone ? 26 : 38}px;font-weight:800;line-height:1;">${gone ? "✓" : bn(d)}</td></tr><tr><td align="center" style="font-size:12px;font-weight:700;color:${now ? c : "#8a8f98"};padding-top:6px;">${now ? "এখন" : gone ? "শেষ" : "দিন বাকি"}</td></tr></table></td>`; };
  const days = closed
    ? `<table role="presentation" cellpadding="0" cellspacing="0" align="center"><tr><td align="center" style="background:#ffffff;border:2px solid ${c};padding:12px 22px;"><span style="font-size:34px;font-weight:800;color:${c};line-height:1.1;">১ মাস</span><br><span style="font-size:13px;font-weight:700;color:#5b6270;">অন্তত, আপনার সব রাখা থাকবে</span></td></tr></table>`
    : `<table role="presentation" cellpadding="0" cellspacing="0" align="center"><tr>${[3, 2, 1].map(box).join("")}</tr></table>`;
  const tile = (big: string, small: string) => `<td width="50%" align="center" style="border:1px solid #e6e8ee;padding:12px 6px;"><div style="font-size:24px;font-weight:800;color:#111827;line-height:1.2;">${big}</div><div style="font-size:13px;color:#5b6270;">${small}</div></td>`;
  const numbers = r.products || r.orders ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:14px;"><tr>${tile(`${bn(r.products || 0)}টা`, "পণ্য")}${r.orders ? tile(`${bn(r.orders)}টা`, "অর্ডার") : tile("✓", "সাজানো দোকান")}</tr></table>` : "";
  const step = (s: "done" | "now" | "next", t: string, d: string, last = false) => { const k = s === "done" ? "#16a34a" : s === "now" ? c : "#c3c8d2";
    return `<tr><td width="34" valign="top" align="center" style="padding-top:2px;"><table role="presentation" cellpadding="0" cellspacing="0"><tr><td width="24" height="24" align="center" valign="middle" style="width:24px;height:24px;background:${s === "next" ? "#ffffff" : k};border:2px solid ${k};color:#ffffff;font-size:13px;font-weight:800;line-height:1;">${s === "done" ? "✓" : s === "now" ? "●" : "&nbsp;"}</td></tr>${last ? "" : `<tr><td align="center"><table role="presentation" cellpadding="0" cellspacing="0"><tr><td width="2" height="26" style="width:2px;height:26px;background:${s === "done" ? "#16a34a" : "#dfe2e8"};font-size:0;line-height:0;">&nbsp;</td></tr></table></td></tr>`}</table></td>
    <td valign="top" style="padding:0 0 12px 8px;"><div style="font-size:15px;font-weight:800;color:${s === "next" ? "#5b6270" : "#111827"};line-height:1.6;">${t}</div><div style="font-size:13.5px;color:#5b6270;line-height:1.6;">${d}</div></td></tr>`; };
  const steps = [
    step("done", `${w.what}`, "শেষ হয়েছে"),
    step(closed ? "done" : "now", "বাড়তি ৩ দিন", closed ? "এটাও শেষ হয়েছে" : `দোকান খোলা, অর্ডার আসবে${date ? `। চলবে ${date} পর্যন্ত` : ""}`),
    step(closed ? "now" : "next", "সাময়িক বন্ধ", closed ? "এখন কাস্টমার অর্ডার দিতে পারছে না" : "প্ল্যান না নিলে তখন কাস্টমার অর্ডার দিতে পারবে না"),
    step("next", "অন্তত ১ মাস সব রাখা থাকবে", "পণ্য, ছবি, অর্ডার, কাস্টমারের তালিকা। এর মধ্যে যেদিন প্ল্যান নেবেন, সেদিনই চালু", true)].join("");
  return `<!DOCTYPE html><html lang="bn"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(w.subject)}</title></head>
<body style="margin:0;padding:0;background:#eef0f4;${FONT}color:#111827;">
<div style="display:none;max-height:0;overflow:hidden;">${esc(closed ? "পণ্য, ছবি, অর্ডার সব আছে। প্ল্যান নিলেই আবার চালু।" : "এর মধ্যে প্ল্যান নিলে দোকান একটুও বন্ধ হবে না।")}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#eef0f4;padding:20px 8px;${FONT}"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border:1px solid #e1e4ea;">
<tr><td style="padding:16px 22px;border-bottom:1px solid #eceef2;"><table role="presentation" cellpadding="0" cellspacing="0"><tr>
  <td><img src="${SITE}/icons/shop-admin-192.png?v=1" width="38" height="38" alt="" style="display:block;"></td>
  <td style="padding-left:10px;font-size:17px;font-weight:800;letter-spacing:2px;color:#111827;">MY ROSE BD</td></tr></table></td></tr>
<tr><td align="center" style="background:${soft};border-bottom:1px solid ${edge};padding:28px 18px 24px;">
  <div style="font-size:15px;font-weight:700;color:#5b6270;">${esc(r.shop)}</div>
  <div style="font-size:29px;font-weight:800;color:${c};line-height:1.35;margin:2px 0 4px;">${esc(w.head)}</div>
  <div style="font-size:14.5px;color:#5b6270;margin-bottom:18px;">${esc(w.sub)}</div>
  ${days}
</td></tr>
<tr><td style="padding:22px 24px 0;font-size:15.5px;line-height:1.8;color:#1f2937;">
  আসসালামু আলাইকুম${n ? ` ${n}` : ""},<br>${esc(w.body)}
</td></tr>
<tr><td align="center" style="padding:20px 24px 0;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="background:#c21f66;"><a href="${SITE}/shop-door?open=store" style="display:block;color:#ffffff;font-weight:800;font-size:17px;text-decoration:none;padding:16px 10px;">${esc(w.btn)}</a></td></tr></table>
  <div style="font-size:13px;color:#5b6270;margin-top:8px;line-height:1.7;">এই জিমেইল দিয়ে ঢুকবেন: <b style="color:#111827;">${esc(r.email)}</b></div>
</td></tr>
<tr><td style="padding:22px 24px 0;">
  <div style="font-size:16px;font-weight:800;">${closed ? "আপনার যা যা রাখা আছে" : "আপনার দোকানে এখন আছে"}</div>
  ${numbers || `<div style="font-size:14px;color:#5b6270;margin-top:4px;">আপনার সাজানো দোকান আর সব সেটিং</div>`}
</td></tr>
<tr><td style="padding:24px 24px 4px;">
  <div style="font-size:16px;font-weight:800;margin-bottom:12px;">কোন সময় কী হবে</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${steps}</table>
</td></tr>
<tr><td style="padding:8px 24px 24px;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f1fbf4;border:1px solid #c5ebd0;"><tr><td style="padding:16px 18px;font-size:14.5px;line-height:1.75;color:#14532d;">
    <b style="font-size:16px;">আমরা পাশে আছি</b><br>${esc(w.ask)} আপনার কথা শুনে আমরা ব্যবস্থা করব।
    <table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:12px;"><tr><td style="background:#ffffff;border:1px solid #c5ebd0;"><a href="https://wa.me/88${WA}" style="display:block;text-decoration:none;padding:9px 16px 9px 12px;"><table role="presentation" cellpadding="0" cellspacing="0"><tr><td><img src="${SITE}/brand/social/whatsapp.png" width="26" height="26" alt="WhatsApp" style="display:block;"></td><td style="padding-left:9px;font-size:16px;font-weight:800;color:#14532d;">${WA}</td></tr></table></a></td></tr></table>
    <div style="font-size:13px;margin-top:8px;">একটা ভয়েস মেসেজ রেখে দিলে আমরা নিজেরাই যোগাযোগ করব।</div>
  </td></tr></table>
</td></tr>
<tr><td align="center" style="padding:16px 24px 20px;border-top:1px solid #eceef2;font-size:12.5px;line-height:1.8;color:#6b7280;">MD YOUSUF KHAN · প্রতিষ্ঠাতা, MY ROSE BD<br><a href="${SITE}" style="color:#6b7280;">myrosebd.com</a> · ${MAIL}</td></tr>
</table></td></tr></table></body></html>`;
}

export function endText(r: EndRow): string {
  const w = endWords(r), n = String(r.owner_name || "").split(" ")[0];
  return `আসসালামু আলাইকুম${n ? ` ${n}` : ""},\n\n${w.sub}। ${w.head}।\n${w.body}\n\nবন্ধ হলেও আপনার পণ্য, ছবি, অর্ডার অন্তত ১ মাস রাখা থাকবে।\n\n${w.btn}: ${SITE}/shop-door?open=store\nজিমেইল: ${r.email}\n\n${w.ask}\nWhatsApp: ${WA}\n\nMY ROSE BD\n${SITE}`;
}
