// 🔒 Dec 17 2026 (owner MD YOUSUF KHAN OK: "ওদেরকে আরো ইন্টেলিজেন্ট" — weekly "what we learned"): NAIRA'S WEEKLY REPORT.
// Every Saturday 10:17 Dhaka (cron naira-weekly, x-cron-key): this week vs last week from rpc _naira_weekly (only counts,
// no names / phones / e-mails), plus plain Bangla lessons worked out from those real numbers (no AI, nothing invented).
// Sent as an app notification to the admins + one e-mail to the ROSE CONTACT Gmail (site_private.rose_contact_email) in the
// one ROSE mail design. Read-only: it never changes anything. Own function.
// deno-lint-ignore-file no-explicit-any
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { roseMail } from "../_shared/roseMail.ts";

const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { "Content-Type": "application/json" } });
const bn = (n: number | string) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[+d]);
const N = (v: any) => Number(v) || 0;
const change = (now: number, prev: number) => (prev ? `${now >= prev ? "↑" : "↓"} ${bn(Math.abs(Math.round(((now - prev) / prev) * 100)))}%` : now ? "নতুন" : "—");

Deno.serve(async (req) => {
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: ck } = await db.from("cron_keys").select("value").eq("name", "jobs").maybeSingle();
  if (!ck?.value || req.headers.get("x-cron-key") !== ck.value) return json({ ok: false, message: "not allowed" }, 401);
  const body = await req.json().catch(() => ({} as any));
  const { data: d, error } = await db.rpc("_naira_weekly");
  if (error || !d) return json({ ok: false, message: error?.message || "no data" }, 500);

  // lessons — each one comes straight from a real number above
  const L: string[] = [];
  if (N(d.visitors)) L.push(`এই সপ্তাহে ${bn(N(d.visitors))} জন সাইটে এসেছেন${N(d.ad_visitors) ? `, তার ${bn(Math.round((N(d.ad_visitors) / N(d.visitors)) * 100))}% বিজ্ঞাপন থেকে` : ""}।`);
  if (N(d.visitors) >= 100 && N(d.new_users) * 20 < N(d.visitors)) L.push(`অনেকে আসছেন কিন্তু খুব কম জন অ্যাকাউন্ট খুলছেন (${bn(N(d.new_users))} জন) — /start পাতা সহজ করা বা বিজ্ঞাপনের লেখা বদলানো দরকার (ARIN · MIRA)।`);
  if (N(d.team_new) && !N(d.team_yes) && !N(d.team_no)) L.push(`টিম ${bn(N(d.team_new))}টা পরামর্শ দিয়েছে, কিন্তু কোনোটায় হ্যাঁ / না চাপা হয়নি। চাপলে টিম শেখে কোনটা আপনার কাজে লাগে।`);
  else if (N(d.team_yes) || N(d.team_no)) L.push(`পরামর্শে আপনি ${bn(N(d.team_yes))}টায় হ্যাঁ, ${bn(N(d.team_no))}টায় না / পরে বলেছেন — টিম এখন থেকে সেই মতো পরামর্শ দেবে।`);
  if (N(d.naira_checked)) L.push(`NAIRA দোকানের চ্যাটের ${bn(N(d.naira_checked))}টা উত্তর চেক করেছে, ${bn(N(d.naira_wrong))}টা ভুল পেয়েছে${N(d.naira_wrong) ? " — দোকানের তথ্য (দাম, ছাড়) ঠিক আছে কিনা দেখা দরকার" : ""}।`);
  const open = (Array.isArray(d.problems) ? d.problems : []).filter((p: any) => p.status !== "gone");
  if (open.length) L.push(`এখনো খোলা সমস্যা: ${open.map((p: any) => `${p.title} (${bn(N(p.days))} দিন)`).join("; ")}।`);
  if (N(d.fixed)) L.push(`এই সপ্তাহে ${bn(N(d.fixed))}টা সমস্যা ঠিক হয়ে গেছে।`);
  if (!N(d.thumbs_down) && !N(d.reports)) L.push("কোনো ব্যবহারকারী অভিযোগ বা 👎 দেননি।");

  const title = `NAIRA · সাপ্তাহিক রিপোর্ট — এই সপ্তাহে যা শিখলাম`;
  const intro = L.slice(0, 2).join(" ");
  const rows: Array<[string, string]> = [
    ["👥 ভিজিটর", `${bn(N(d.visitors))} (${change(N(d.visitors), N(d.visitors_prev))})`],
    ["🆕 নতুন অ্যাকাউন্ট", `${bn(N(d.new_users))} (${change(N(d.new_users), N(d.new_users_prev))})`],
    ["🏪 নতুন দোকান", bn(N(d.new_shops))],
    ["📦 অর্ডার (সব দোকান)", `${bn(N(d.orders))} (${change(N(d.orders), N(d.orders_prev))}) · ৳${bn(N(d.sales).toLocaleString("en-US"))}`],
    ["✍️ MIRA-র লেখা উত্তর", bn(N(d.mira_drafts))],
    ["🔎 IRIS রিপোর্ট", `${bn(N(d.iris_reports))}টা · আইডিয়ায় হ্যাঁ ${bn(N(d.iris_yes))}, পরে ${bn(N(d.iris_later))}`],
    ...L.slice(2).map((l): [string, string] => ["💡 শেখা", l]),
  ];
  await db.rpc("notify_admins", { p_title: title, p_body: L.join(" ").slice(0, 400) }).then(() => null, () => null);
  let mailed = false;
  const brevo = Deno.env.get("BREVO_API_KEY") || "";
  const { data: ce } = await db.from("site_private").select("value").eq("key", "rose_contact_email").maybeSingle();
  const to = String(ce?.value || "").trim();
  if (brevo && to && body?.mail !== false) {
    const html = roseMail({
      tag: "WEEKLY REPORT", hello: "আসসালামু আলাইকুম, MD YOUSUF KHAN", title, intro, rows,
      stats: [["Visitors", String(N(d.visitors))], ["New accounts", String(N(d.new_users))]],
      note: "সব সংখ্যা আসল ডেটা থেকে — NAIRA কিছু বানিয়ে লেখে না, কিছু বদলায়ও না।",
      primary: { label: "OPEN DASHBOARD", url: "https://www.myrosebd.com/app" },
    });
    const r = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST", headers: { "api-key": brevo, "Content-Type": "application/json", accept: "application/json" },
      body: JSON.stringify({ sender: { name: "ROSE · NAIRA", email: Deno.env.get("MAIL_FROM") || "info@myrosebd.com" }, to: [{ email: to }], replyTo: { email: "info@myrosebd.com" }, subject: title, htmlContent: html, textContent: [intro, ...rows.map(([k, v]) => `${k}: ${v}`)].join("\n") }),
      signal: AbortSignal.timeout(20000),
    }).catch(() => null);
    mailed = Boolean(r?.ok);
  }
  return json({ ok: true, mailed, lessons: L.length });
});
