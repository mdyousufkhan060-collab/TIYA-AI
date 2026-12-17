// 🔒 Dec 17 2026 21:40 (owner MD YOUSUF KHAN: "রিপোর্টটা দিচ্ছে না আমাকে"): IRIS's report was only saved inside the app.
// Now every report also reaches him: a notification in ROSE (all admins) every time, and an e-mail to the ROSE CONTACT
// Gmail (site_private.rose_contact_email) in the one ROSE mail design for the morning and night reports — and at noon
// only when something is broken. Own file; iris-daily calls it after saving. No phone numbers / e-mails in the text.
import { roseMail } from "./roseMail.ts";
const bn = (n: number | string) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[+d]);
const SLOT_BN: Record<string, string> = { morning: "সকালের", noon: "দুপুরের", night: "রাতের" };

export async function sendIrisReport(db: any, slot: string, summary: string, site: any[], news: any[], ideas: any[], users: any[]) {
  const bad = site.filter((s) => s.level === "bad");
  const title = `IRIS · ${SLOT_BN[slot] || ""} রিপোর্ট${bad.length ? ` — ${bn(bad.length)}টা সমস্যা` : " — সব ঠিক আছে"}`;
  await db.rpc("notify_admins", { p_title: title, p_body: String(summary || "").slice(0, 400) }).then(() => null, () => null);
  const mailIt = slot === "morning" || slot === "night" || bad.length > 0;
  const brevo = Deno.env.get("BREVO_API_KEY") || "";
  if (!mailIt || !brevo) return { notified: true, mailed: false };
  const { data: ce } = await db.from("site_private").select("value").eq("key", "rose_contact_email").maybeSingle();
  const to = String(ce?.value || "").trim();
  if (!to) return { notified: true, mailed: false };
  const rows: Array<[string, string]> = [];
  for (const s of site.slice(0, 8)) rows.push([s.level === "bad" ? "❌ সমস্যা" : s.level === "warn" ? "⚠️ নজর" : "✅ ঠিক", `${s.text}${s.lane ? ` (${s.lane})` : ""}`]);
  for (const u of users.slice(0, 3)) rows.push(["👥 মানুষের সমস্যা", `${u.problem} — ঠিক করার উপায়: ${u.fix}`]);
  for (const n of news.slice(0, 4)) rows.push(["🌍 খবর", `${n.title || ""}${n.bn ? " — " + n.bn : ""}`]);
  for (const i of ideas.slice(0, 4)) rows.push([`💡 আইডিয়া (${i.lane})`, i.text]);
  const html = roseMail({
    tag: "IRIS REPORT", hello: "আসসালামু আলাইকুম, MD YOUSUF KHAN", title, intro: summary, rows,
    stats: [["Problems", String(bad.length)], ["Ideas", String(ideas.length)]],
    note: "IRIS নিজে কিছু বদলায় না, টাকা খরচ করে না — আইডিয়াগুলো আপনার হ্যাঁ পেলে তবেই।",
    primary: { label: "OPEN IRIS", url: "https://www.myrosebd.com/app" },
  });
  const text = [summary, ...rows.map(([k, v]) => `${k}: ${v}`)].join("\n");
  const r = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST", headers: { "api-key": brevo, "Content-Type": "application/json", accept: "application/json" },
    body: JSON.stringify({ sender: { name: "ROSE · IRIS", email: Deno.env.get("MAIL_FROM") || "info@myrosebd.com" }, to: [{ email: to }], replyTo: { email: "info@myrosebd.com" }, subject: title, htmlContent: html, textContent: text }),
    signal: AbortSignal.timeout(20000),
  }).catch(() => null);
  if (r && !r.ok) console.error("iris mail", r.status, (await r.text()).slice(0, 160));
  return { notified: true, mailed: Boolean(r?.ok) };
}
