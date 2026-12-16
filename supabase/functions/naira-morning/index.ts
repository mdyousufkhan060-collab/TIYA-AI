// 🔒 Dec 14 2026 (owner MD YOUSUF KHAN OK, mockup naira_morning_report_email_mockup — checking/reports = NAIRA's lane):
// NAIRA MORNING REPORT — every morning (cron 07:57 Dhaka) every shop owner gets ONE email by himself, no switch, no app:
// yesterday's orders + total, delivered / returned, risky orders still waiting (ROSE check under 80%), fake-order tries
// Order Shield stopped, low stock (3 or less), a product many people look at but nobody buys, chat answers NAIRA found
// wrong / not in the shop data, and one "today's work" line. A shop with nothing to say gets no mail that day.
// It replaces the 21:03 shop-owner mail of rose-alerts (the admin's own daily report there stays).
// No AI is used (no key cost). Data: rpc _naira_morning (service role only, read-only). Only the daily schedule may run
// it (x-cron-key from cron_keys) and only once a Dhaka day (site_private naira_morning_sent). Own function.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { SMTPClient } from "https://deno.land/x/denomailer@1.6.0/mod.ts";
import { roseMail } from "../_shared/roseMail.ts";

const SITE = "https://www.myrosebd.com";
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { "Content-Type": "application/json" } });
const tk = (n: unknown) => `৳${Math.round(Number(n) || 0).toLocaleString("en-IN")}`;
const bn = (n: unknown) => String(Math.round(Number(n) || 0)).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)]);
type Mail = { to: string; subject: string; html: string; text: string };

async function sender() { // same mail road as rose-alerts: Brevo first, else Hostinger SMTP
  const brevo = Deno.env.get("BREVO_API_KEY") || "";
  const pass = Deno.env.get("SMTP_PASS") || "";
  if (!brevo && !pass) return null;
  const from = brevo ? Deno.env.get("MAIL_FROM") || "info@myrosebd.com" : Deno.env.get("SMTP_USER") || "no-reply@myrosebd.com";
  const client = brevo ? null : new SMTPClient({ connection: { hostname: Deno.env.get("SMTP_HOST") || "smtp.hostinger.com", port: Number(Deno.env.get("SMTP_PORT") || 465), tls: true, auth: { username: from, password: pass } } });
  return {
    async send(m: Mail) {
      if (brevo) {
        const r = await fetch("https://api.brevo.com/v3/smtp/email", {
          method: "POST",
          headers: { "api-key": brevo, "Content-Type": "application/json", accept: "application/json" },
          body: JSON.stringify({ sender: { name: "ROSE", email: from }, to: [{ email: m.to }], replyTo: { email: "info@myrosebd.com" }, subject: m.subject, htmlContent: m.html, textContent: m.text }),
        });
        if (!r.ok) throw new Error("brevo " + r.status + " " + (await r.text()).slice(0, 200));
      } else {
        await client!.send({ from: `ROSE <${from}>`, to: m.to, replyTo: "info@myrosebd.com", subject: m.subject, content: m.text, html: m.html, date: new Date().toUTCString() });
      }
    },
    async close() { try { await client?.close(); } catch { /* ignore */ } },
  };
}

// one shop's report → mail, or null when there is nothing to say
export function build(name: string, d: Record<string, any>): Omit<Mail, "to"> | null {
  const orders = Number(d.orders) || 0, del = Number(d.delivered) || 0, ret = Number(d.returned) || 0;
  const risky = Number(d.risky) || 0, blocked = Number(d.blocked) || 0, lowN = Number(d.low_n) || 0;
  const wrong = Number(d.wrong) || 0, unsure = Number(d.unsure) || 0, restock = Number(d.restock) || 0; // Dec 14: NOTIFY ME waiting
  const views = d.views && d.views.name ? d.views : null;
  const slow = d.speed && (Number(d.speed.score) < 50 || Number(d.speed.lcp_ms) > 4000) ? d.speed : null; // 🔒 Dec 16 2026: speed-check
  const search = d.search && Number(d.search.impressions) > 0 ? d.search : null; // 🔒 Dec 16 2026: Google Search Console (gsc-sync)
  if (!orders && !del && !ret && !risky && !blocked && !lowN && !wrong && !unsure && !views && !restock && !slow && !search) return null;
  const rows: Array<[string, string]> = [];
  if (risky) rows.push(["🛡 ঝুঁকির অর্ডার", `${bn(risky)}টা — Order Shield ধরেছে, পাঠানোর আগে কল করে কনফার্ম করুন`]);
  if (blocked) rows.push(["🚫 ভুয়া অর্ডারের চেষ্টা আটকানো", `${bn(blocked)}টা`]);
  if (lowN) rows.push(["📦 স্টক কম", `${bn(lowN)}টা পণ্য — ${(d.low || []).map((p: any) => `${p.name} (${bn(p.stock)} বাকি)`).join(" · ")}${lowN > 3 ? " · …" : ""}`]);
  if (restock) rows.push(["🔔 স্টক এসেছে, কাস্টমার অপেক্ষায়", `${bn(restock)} জন — Products-এ \"WAITING · SEND SMS\" চাপুন`]);
  if (views) rows.push(["👀 দেখছে কিন্তু কিনছে না", `"${views.name}" — ১৪ দিনে ${bn(views.n)} জন দেখেছে, অর্ডার নেই। দাম, ছবি বা লেখা দেখুন`]);
  if (slow) rows.push(["⚡ দোকান খুলতে দেরি", `মোবাইলে মূল ছবি আসতে ${(Number(slow.lcp_ms) / 1000).toFixed(1).replace(/\d/g, (x) => "০১২৩৪৫৬৭৮৯"[Number(x)])} সেকেন্ড (গুগলের মান ২.৫)। বড় ব্যানার বা অনেক ছবি থাকলে কমান — ROSE-কে বললে সে দেখে দেবে`]);
  if (search) rows.push(["🔎 গুগল থেকে (২৮ দিন)", `${bn(search.clicks)} জন এসেছে, ${bn(search.impressions)} বার দেখা গেছে${(search.queries || []).length ? ` · বেশি খোঁজা: ${(search.queries || []).slice(0, 3).map((x: any) => `"${x.query || x.q || x}"`).join(", ")}` : ""}`]);
  rows.push(["💬 কাস্টমারকে দেওয়া উত্তর", wrong ? `${bn(wrong)}টা উত্তরে ভুল — Live chat দেখুন` : unsure ? `${bn(unsure)}টা প্রশ্নের উত্তর দোকানের তথ্যে নেই — COMPANY INFO-তে যোগ করুন` : "সব উত্তর ঠিক ছিল"]);
  const todo: string[] = [];
  if (risky) todo.push(`${bn(risky)}টা ঝুঁকির অর্ডারে কল করুন`);
  if (restock) todo.push(`অপেক্ষায় থাকা ${bn(restock)} জনকে জানান`);
  if (lowN) todo.push(`${bn(Math.min(lowN, 3))}টা পণ্যের স্টক আনুন`);
  if (wrong) todo.push("চ্যাটের ভুল উত্তর ঠিক করুন");
  else if (unsure) todo.push("দোকানের তথ্যে না-থাকা উত্তর যোগ করুন");
  if (slow) todo.push("দোকানের প্রথম পাতার ছবি হালকা করুন");
  if (!todo.length && views) todo.push(`"${views.name}"-এর দাম বা ছবি একবার দেখুন`);
  const note = todo.length ? `আজকের কাজ: ${todo.join(", ")}।` : "আজকের কাজ: সব ঠিক আছে, এভাবেই চালিয়ে যান।";
  return {
    subject: `NAIRA · ${name}: গতকাল ${bn(orders)}টা অর্ডার${orders ? `, ${tk(d.total)}` : ""}${risky ? ` · ${bn(risky)}টা ঝুঁকির` : ""}`,
    html: roseMail({ tag: "NAIRA · MORNING REPORT", hello: `শুভ সকাল, ${name}`, title: "গতকালের দোকানের হিসাব",
      stats: [["Orders", `${orders} · ${tk(d.total)}`], ["Delivered / Returned", `${del} / ${ret}`]], rows, note,
      primary: { label: "Open shop admin", url: `${SITE}/app` } }),
    text: `Yesterday: ${orders} orders ${tk(d.total)}, delivered ${del}, returned ${ret}. ${note}`,
  };
}

Deno.serve(async (req) => {
  const db = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "");
  const { data: ck } = await db.from("cron_keys").select("value").eq("name", "jobs").maybeSingle();
  if (!ck?.value || req.headers.get("x-cron-key") !== ck.value) return json({ ok: false, message: "not allowed" }, 401);
  const body = await req.json().catch(() => ({}));
  const test = typeof body?.test_to === "string" && body?.only ? { to: String(body.test_to), slug: String(body.only) } : null; // admin test: one shop → one address, no day mark
  const today = new Date(Date.now() + 6 * 3600e3).toISOString().slice(0, 10);
  if (!test) {
    const { data: done } = await db.from("site_private").select("value").eq("key", "naira_morning_sent").maybeSingle();
    if (done?.value === today) return json({ ok: true, already: true });
    await db.from("site_private").upsert({ key: "naira_morning_sent", value: today, updated_at: new Date().toISOString() });
  }
  const mail = await sender();
  if (!mail) return json({ ok: false, reason: "mail_not_set" });
  let q = db.from("stores").select("id,name,slug");
  if (test) q = q.eq("slug", test.slug);
  const { data: shops } = await q;
  let sent = 0, quiet = 0;
  const errors: string[] = [];
  for (const s of shops || []) {
    try {
      const { data: d } = await db.rpc("_naira_morning", { p_store: s.id });
      // 🔒 Dec 16 2026: speed (checked in the last 30 h) and Google search numbers (refreshed in the last 30 h), once each
      const since = Date.now() - 30 * 3600e3;
      const [{ data: sp }, { data: gs }] = await Promise.all([
        db.from("shop_speed").select("score,lcp_ms,checked_at,error").eq("store_id", s.id).maybeSingle(),
        db.from("shop_seo").select("report,updated_at").eq("store_id", s.id).maybeSingle(),
      ]);
      const extra: Record<string, unknown> = {};
      if (sp && !sp.error && Date.parse(sp.checked_at) > since) extra.speed = sp;
      if (gs?.report && Date.parse(String(gs.report.at || gs.updated_at)) > since) extra.search = gs.report;
      const m = d ? build(String(s.name || s.slug), { ...(d as Record<string, any>), ...extra }) : null;
      if (!m) { quiet++; continue; }
      const to = test ? test.to : String((await db.rpc("_store_owner_email", { p_store: s.id })).data || "");
      if (!to) continue;
      await mail.send({ to, ...m });
      sent++;
    } catch (e) { errors.push(`${s.slug}: ${String((e as Error).message).slice(0, 120)}`); }
  }
  await mail.close();
  return json({ ok: true, sent, quiet, errors });
});
