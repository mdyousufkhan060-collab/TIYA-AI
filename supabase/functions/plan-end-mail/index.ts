// 🔒 Dec 27 2026 16:02 (owner): PLAN END MAIL. Only our own timer can call it. _plan_end_mail_list gives the notes that are due
// (3 extra days: one mail a day; then one when the shop is closed) and only for shops that have still not renewed.
// A note is claimed (mailed_at) before sending, so nobody gets the same mail twice. At most 20 a run. The words: _shared/planEndMail.ts.
import { createClient } from "npm:@supabase/supabase-js@2";
import { fromOurTimer } from "../_shared/jobGuard.ts";
import { endHtml, endText, endWords, type EndRow } from "../_shared/planEndMail.ts";

const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { "Content-Type": "application/json" } });
Deno.serve(async (req) => {
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  if (!(await fromOurTimer(req, db))) return json({ error: "no" }, 403);
  const brevo = Deno.env.get("BREVO_API_KEY") || "";
  if (!brevo) return json({ ok: false, reason: "no_brevo" });
  const { data: list, error } = await db.rpc("_plan_end_mail_list");
  if (error) return json({ ok: false, reason: "list" }, 500);
  let sent = 0, failed = 0;
  for (const r of (list || []) as EndRow[]) {
    const note = () => db.from("website_expiry_notes");
    const { data: mine } = await note().update({ mailed_at: new Date().toISOString() }).match({ email: r.email, ends_on: r.ends_on, kind: r.kind }).is("mailed_at", null).select("email");
    if (!mine?.length) continue;
    const { data: ex } = await db.rpc("_plan_end_extra", { p_email: r.email });
    if (Array.isArray(ex) && ex[0]) Object.assign(r, ex[0]); // products, orders, closes_at
    const res = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST", headers: { "api-key": brevo, "Content-Type": "application/json", accept: "application/json" },
      body: JSON.stringify({ sender: { name: "MY ROSE BD", email: Deno.env.get("MAIL_FROM") || "info@myrosebd.com" }, to: [{ email: r.email }], replyTo: { email: "info@myrosebd.com" }, subject: endWords(r).subject, htmlContent: endHtml(r), textContent: endText(r) }),
    }).catch(() => null);
    if (res?.ok) { sent++; await db.from("email_logs").insert({ email: r.email, kind: "plan_end_" + r.kind, status: "sent" }); }
    else { failed++; await note().update({ mailed_at: null }).match({ email: r.email, ends_on: r.ends_on, kind: r.kind }); }
  }
  return json({ ok: true, sent, failed });
});
