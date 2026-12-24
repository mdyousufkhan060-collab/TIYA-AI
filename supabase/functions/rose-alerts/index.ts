// LOCKED (owner MD YOUSUF KHAN, Dec 4 2026 16:05 — "যারা দোকান নিবে… অটোমেটিক চালু… জিমেইলে মেইল দিবে"):
// ROSE ALERTS — e-mails to the 🌹 ROSE CONTACT, automatic for every shop and for the admin. Cron every minute.
//  · queue rose_alerts (filled by database triggers): 'order' → shop owner (ROSE CONTACT email, else login Gmail);
//    'new_shop', 'pay_wait', 'sale' → admin (site_private.rose_contact_email).
//  · {daily:true} (cron 21:03 Dhaka): daily report to every shop owner who had orders today + the admin report. Once a day.
// Mail: Brevo (BREVO_API_KEY) first, else Hostinger SMTP (SMTP_PASS) — the same as rose-welcome-run. One ROSE design (roseMail).
// No input is trusted: it only sends what is in the queue. WhatsApp: the same number is the shop's owner-alert number.
// Dec 8 2026 14:05 (owner): a NEW ORDER mail also carries ROSE's check made the moment the order came (RPC _order_alert_check):
//   SAFE / CAREFUL / RISK / NEW with delivered-returned, other shops' reports, the district + thana ROSE found from the
//   address, and where the order came from (city, VPN, ad). Works even when the ROSE app is closed.
import { fromOurTimer, refuse } from "../_shared/jobGuard.ts"; // 🔒 Dec 24 2026: strangers cannot start this job
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { SMTPClient } from "https://deno.land/x/denomailer@1.6.0/mod.ts";
import { roseMail } from "../_shared/roseMail.ts";

// Dec 4 2026 17:35 (owner: "বাকি কাজ নিজে করো"): a SALE of MY ROSE BD (website plan / ROSE Premium approved) also goes to
// Meta as a server Purchase (Conversions API) for myrosebd.com's own pixel — only when the admin saved the CAPI token in
// 07 › Tracking & Pixels. The buyer's email is sent only as a SHA-256 hash.
async function sha(x: string) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(x.trim().toLowerCase()));
  return [...new Uint8Array(b)].map((n) => n.toString(16).padStart(2, "0")).join("");
}
async function metaPurchase(db: any, id: number, p: Record<string, any>) {
  try {
    const { data: sec } = await db.from("site_tracking_secrets").select("meta_token").eq("id", 1).maybeSingle();
    if (!sec?.meta_token) return;
    const { data: rows } = await db.from("site_settings").select("key,value").in("key", ["site_pixel_meta", "site_pixel_meta_test"]);
    const v: Record<string, string> = {};
    for (const r of rows || []) if (typeof r.value === "string") v[r.key] = r.value;
    const pixel = v.site_pixel_meta || "2363643251125495";
    const ev: any = { event_name: "Purchase", event_time: Math.floor(Date.now() / 1000), event_id: `rose_sale_${id}`, action_source: "website",
      event_source_url: "https://www.myrosebd.com/", user_data: { country: [await sha("bd")] },
      custom_data: { currency: "BDT", value: Number(p.amount) || 0, content_name: String(p.what || "MY ROSE BD") } };
    if (p.email) ev.user_data.em = [await sha(String(p.email))];
    const body: any = { data: [ev] };
    if (v.site_pixel_meta_test) body.test_event_code = v.site_pixel_meta_test;
    await fetch(`https://graph.facebook.com/v21.0/${pixel}/events?access_token=${encodeURIComponent(sec.meta_token)}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  } catch { /* never stop the mails */ }
}

const SITE = "https://www.myrosebd.com";
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { "Content-Type": "application/json" } });
const tk = (n: unknown) => `৳${Math.round(Number(n) || 0).toLocaleString("en-IN")}`;

type Mail = { to: string; subject: string; html: string; text: string };

async function sender() {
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
        await client!.send({ from: `ROSE <${from}>`, to: m.to, replyTo: "info@myrosebd.com", subject: m.subject, content: m.text, html: m.html, date: new Date().toUTCString(), headers: { "Message-ID": `<alert-${Date.now()}-${Math.random().toString(36).slice(2)}@myrosebd.com>` } });
      }
    },
    async close() { try { await client?.close(); } catch { /* ignore */ } },
  };
}

function checkRows(c: Record<string, any> | null): { tag: string; rows: Array<[string, string]> } {
  if (!c) return { tag: "", rows: [] };
  const d = Number(c.delivered) || 0, r = Number(c.returned) || 0, pct = d + r ? Math.round((d * 100) / (d + r)) : -1;
  const v = pct < 0 ? "NEW — আগে কোনো পার্সেলের রেকর্ড নেই, ফোন করে নিশ্চিত হোন" : pct >= 80 ? `SAFE ${pct}% — পাঠাতে পারেন` : pct >= 50 ? `CAREFUL ${pct}% — ফোন করে নিশ্চিত হোন` : `RISK ${pct}% — অগ্রিম ছাড়া পাঠাবেন না`;
  const rows: Array<[string, string]> = [["ROSE check", `${v} (delivered ${d} · returned ${r}${c.reports ? ` · ${c.reports} report by other shops` : ""})`]];
  if (c.district) rows.push(["District / thana", `${c.district}${c.upazila ? ` · ${c.upazila}` : " · thana not clear"}${c.place_auto ? " (ROSE found it from the address)" : ""}`]);
  else rows.push(["District / thana", "ঠিকানা থেকে বোঝা গেল না — ফোন করে জেনে নিন"]);
  const from = [c.city, c.country && c.country !== "BD" ? c.country : "", c.vpn ? "VPN ⚠" : "", c.source ? `${c.source}${c.ad ? " ad" : ""}${c.campaign ? ` (${c.campaign})` : ""}` : "", Number(c.same_ip) >= 3 ? `${c.same_ip} numbers from one internet ⚠` : ""].filter(Boolean).join(" · ");
  if (from) rows.push(["Ordered from", from]);
  if (Array.isArray(c.reasons) && c.reasons.length) rows.push(["ORDER SHIELD", c.reasons.slice(0, 3).join(" · ")]);
  return { tag: pct < 0 ? "🆕" : pct >= 80 ? "✅" : pct >= 50 ? "⚠️" : "⛔", rows };
}

function build(a: { kind: string; payload: Record<string, any>; check?: Record<string, any> | null }, shop: string): Mail | null {
  const p = a.payload || {};
  if (a.kind === "order") {
    const ck = checkRows(a.check || null);
    return {
      to: "", subject: `${ck.tag ? ck.tag + " " : ""}New order #${p.order_no} - ${tk(p.total)} (${shop})`,
      html: roseMail({ tag: "NEW ORDER", hello: `আসসালামু আলাইকুম, ${shop}`, title: `নতুন অর্ডার এসেছে #${p.order_no} · ${tk(p.total)}`,
        rows: [["Customer", `${p.name || ""} · ${p.phone || ""}`], ["Address", p.address || "—"], ["Items", p.items || "—"], ["Payment", String(p.pay || "cod").toUpperCase()], ...ck.rows],
        primary: { label: "🛒 Open orders", url: `${SITE}/app` }, note: "ROSE নিজে থেকে এই মেইল পাঠিয়েছে। বন্ধ করতে চাইলে দোকানের অ্যাডমিন › Shop details › ROSE CONTACT থেকে ইমেইল মুছে দিন।" }),
      text: `New order #${p.order_no} - ${tk(p.total)}\n${p.name} ${p.phone}\n${p.address}\n${p.items}\n${ck.rows.map(([k, v]) => `${k}: ${v}`).join("\n")}\n${SITE}/app`,
    };
  }
  if (a.kind === "new_shop") {
    return {
      to: "", subject: `New shop opened: ${p.name} (${p.slug}.myrosebd.com)`,
      html: roseMail({ tag: "ADMIN ALERT", hello: "আসসালামু আলাইকুম, MD YOUSUF KHAN", title: `নতুন দোকান খোলা হয়েছে: ${p.name}`,
        rows: [["Shop", `${p.name} · ${p.slug}.myrosebd.com`], ["WhatsApp", p.phone || "—"], ["Gmail", p.email || "—"], ["City", p.city || "—"]],
        primary: { label: "👑 Open admin", url: `${SITE}/app` }, note: "টাকা না দিলে 07 › Leads-এ WhatsApp বাটন দিয়ে কথা বলুন।" }),
      text: `New shop: ${p.name} ${p.slug}.myrosebd.com ${p.phone} ${p.email}`,
    };
  }
  if (a.kind === "pay_wait" || a.kind === "sale") {
    const sale = a.kind === "sale";
    return {
      to: "", subject: sale ? `Sale: ${p.what} ${tk(p.amount)}` : `Payment waiting: ${p.what} ${tk(p.amount)}`,
      html: roseMail({ tag: "ADMIN ALERT", hello: "আসসালামু আলাইকুম, MD YOUSUF KHAN", title: sale ? `বিক্রি হয়েছে: ${p.what} · ${tk(p.amount)}` : `নতুন পেমেন্ট অনুমোদনের অপেক্ষায়: ${p.what} · ${tk(p.amount)}`,
        rows: [["Who", p.email || "—"], ["Method", String(p.method || "—")], ...(p.trx ? [["TrxID", String(p.trx)] as [string, string]] : [])],
        primary: { label: "👑 Open admin › Money", url: `${SITE}/app` } }),
      text: `${sale ? "Sale" : "Payment waiting"}: ${p.what} ${tk(p.amount)} ${p.email || ""}`,
    };
  }
  return null;
}

Deno.serve(async (req) => {
  const db = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "");
  if (!(await fromOurTimer(req, db))) return refuse();
  const body = await req.json().catch(() => ({}));
  const mail = await sender();
  if (!mail) return json({ ok: false, reason: "mail_not_set" });
  let sent = 0;
  const errors: string[] = [];

  if (body?.daily) {
    const today = new Date(Date.now() + 6 * 3600e3).toISOString().slice(0, 10);
    const { data: done } = await db.from("site_private").select("value").eq("key", "daily_report_sent").maybeSingle();
    if (done?.value === today) return json({ ok: true, daily: "already sent" });
    await db.from("site_private").upsert({ key: "daily_report_sent", value: today, updated_at: new Date().toISOString() });
    const t0 = new Date(`${today}T00:00:00+06:00`).toISOString();
    const { data: orders } = await db.from("store_orders").select("store_id,total,status").gte("created_at", t0);
    const by: Record<string, { n: number; sum: number; done: number }> = {};
    for (const o of orders || []) { const x = (by[o.store_id] ||= { n: 0, sum: 0, done: 0 }); x.n++; x.sum += Number(o.total) || 0; if (o.status === "delivered") x.done++; }
    const ids = Object.keys(by);
    // 🔒 Dec 14 2026 (owner OK): shop owners now get NAIRA's MORNING REPORT at 07:57 instead (naira-morning) — one mail a
    // day, not two. Only the admin's daily report below is still sent from here.
    const shops: any[] = []; void ids;
    for (const s of shops || []) {
      const { data: to } = await db.rpc("_store_owner_email", { p_store: s.id });
      if (!to) continue;
      const x = by[s.id];
      try {
        await mail.send({ to: String(to), subject: `Today's report - ${s.name}: ${x.n} orders, ${tk(x.sum)}`,
          html: roseMail({ tag: "DAILY REPORT", hello: `আসসালামু আলাইকুম, ${s.name}`, title: "আজকের দোকানের হিসাব", stats: [["Orders today", String(x.n)], ["Total", tk(x.sum)]], primary: { label: "🛒 Open orders", url: `${SITE}/app` } }),
          text: `Today: ${x.n} orders, ${tk(x.sum)}` });
        sent++;
      } catch (e) { errors.push(String((e as Error).message).slice(0, 160)); }
    }
    const { data: adminTo } = await db.rpc("_admin_contact_email");
    const { count: newShops } = await db.from("stores").select("id", { count: "exact", head: true }).gte("created_at", t0);
    const { count: newUsers } = await db.from("profiles").select("id", { count: "exact", head: true }).gte("created_at", t0);
    const { count: visits } = await db.from("site_visits").select("id", { count: "exact", head: true }).gte("created_at", t0);
    const allSum = (orders || []).reduce((a: number, o: any) => a + (Number(o.total) || 0), 0);
    if (adminTo) {
      try {
        await mail.send({ to: String(adminTo), subject: `ROSE daily report - ${newShops || 0} new shops, ${newUsers || 0} new users`,
          html: roseMail({ tag: "DAILY REPORT", hello: "আসসালামু আলাইকুম, MD YOUSUF KHAN", title: "আজকের MY ROSE BD হিসাব",
            rows: [["myrosebd.com visits", String(visits || 0)], ["New shops", String(newShops || 0)], ["New ROSE users", String(newUsers || 0)], ["Orders in all shops", `${(orders || []).length} · ${tk(allSum)}`]],
            stats: [["New shops", String(newShops || 0)], ["New users", String(newUsers || 0)]], primary: { label: "📊 Open 07 › Analysis", url: `${SITE}/app` } }),
          text: `Visits ${visits || 0}, new shops ${newShops || 0}, new users ${newUsers || 0}` });
        sent++;
      } catch (e) { errors.push(String((e as Error).message).slice(0, 160)); }
    }
    await mail.close();
    return json({ ok: true, daily: true, sent, errors });
  }

  const { data: list } = await db.from("rose_alerts").select("id,kind,store_id,to_email,payload,tries").is("sent_at", null).lt("tries", 3).order("created_at").limit(20);
  const names: Record<string, string> = {};
  for (const a of list || []) {
    const { data: claimed } = await db.from("rose_alerts").update({ tries: (a.tries || 0) + 1 }).eq("id", a.id).eq("tries", a.tries || 0).select("id");
    if (!claimed?.length) continue;
    if (!a.to_email) { await db.from("rose_alerts").update({ sent_at: new Date().toISOString(), error: "no email" }).eq("id", a.id); continue; }
    if (a.store_id && !names[a.store_id]) { const { data: s } = await db.from("stores").select("name").eq("id", a.store_id).maybeSingle(); names[a.store_id] = s?.name || "your shop"; }
    let check: Record<string, any> | null = null;
    if (a.kind === "order" && a.store_id) {
      try { const { data } = await db.rpc("_order_alert_check", { p_store: a.store_id, p_order_no: Number(a.payload?.order_no) || 0, p_phone: String(a.payload?.phone || "") }); check = data as any; } catch { /* mail still goes */ }
    }
    const m = build({ ...a, check }, names[a.store_id] || "your shop");
    if (!m) { await db.from("rose_alerts").update({ sent_at: new Date().toISOString(), error: "unknown kind" }).eq("id", a.id); continue; }
    try {
      await mail.send({ ...m, to: a.to_email });
      if (a.kind === "sale") await metaPurchase(db, a.id, a.payload || {});
      await db.from("rose_alerts").update({ sent_at: new Date().toISOString(), error: null }).eq("id", a.id);
      sent++;
    } catch (e) {
      const msg = String((e as Error)?.message || e).slice(0, 300);
      errors.push(msg);
      await db.from("rose_alerts").update({ error: msg }).eq("id", a.id);
    }
  }
  await mail.close();
  return json({ ok: true, sent, errors });
});
