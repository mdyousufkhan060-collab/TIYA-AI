// 🔒 Dec 27 2026 18:42 (owner: "কেউ পেমেন্ট দিলে স্লিপটা অটো চলে যাবে, ডাটাবেজ থেকে চেক করে"): the bill of an ONLINE payment goes to the
// buyer's Gmail by itself. Only our own timer can call it. _bills_to_send() compares payment, plan, Gmail and dates first and gives
// each bill once; anything that does not fit is NOT sent and the owner gets a note. His STOP ALL switch stops this too. No AI, no cost.
import { createClient } from "npm:@supabase/supabase-js@2";
import { fromOurTimer } from "../_shared/jobGuard.ts";
import { emergencyStop } from "../_shared/emergencyStop.ts";
import { sendBillMail, validUntil } from "../_shared/billMail.ts";

const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { "Content-Type": "application/json" } });
Deno.serve(async (req) => {
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  if (!(await fromOurTimer(req, db))) return json({ error: "no" }, 403);
  if (await emergencyStop(db)) return json({ ok: true, stopped: true });
  const brevo = Deno.env.get("BREVO_API_KEY") || "";
  if (!brevo) return json({ ok: false, reason: "no_brevo" });
  const { data: list, error } = await db.rpc("_bills_to_send");
  if (error) return json({ ok: false, reason: "list" }, 500);
  let sent = 0, failed = 0;
  // deno-lint-ignore no-explicit-any
  for (const inv of (list || []) as any[]) {
    const { data: shop } = await db.rpc("invoice_by_token", { p_token: inv.token }); // the same name the bill shows
    const r = await sendBillMail({ ...inv, name: shop?.name || inv.name }, brevo).catch(() => null);
    if (r?.ok) {
      sent++;
      const now = new Date().toISOString();
      await db.from("admin_invoices").update({ status: "sent", auto_state: "sent", sent_at: now, asked_at: now }).eq("id", inv.id);
      await db.from("email_logs").insert({ email: inv.email, kind: "bill_auto", status: "sent" });
      const until = validUntil(inv.period_to);
      await db.rpc("notify_admins", { p_title: "Bill sent ✓", p_body: `${shop?.name || inv.name || inv.email} · ${inv.account_label} · ৳${inv.total}${until ? ` · valid until ${until}` : ""} · ${inv.no}` });
    } else if (r) { failed++; await db.from("admin_invoices").update({ auto_state: "queued" }).eq("id", inv.id); } // the mail service said no: again in 5 minutes, 4 times
    // no answer at all: it may have gone out, so it is not sent twice; the owner gets a note after 15 minutes
  }
  return json({ ok: true, sent, failed });
});
