// 🔒 Dec 29 2026 12:13 (owner): one mail to every person a shop adds to its team (owner, manager, moderator, support), in every shop. The database starts it right after
// the person is added (trigger on store_staff → staff_invites). Only our own database may call it. site_settings "staff_mail_on" = the owner's switch.
// Each mail is claimed first (_staff_invite_take), so none goes twice; who may be written to and how often is decided in the database. Brevo from info@myrosebd.com.
import { createClient } from "npm:@supabase/supabase-js@2";
import { fromOurTimer, refuse } from "../_shared/jobGuard.ts";
import { type Invite, inviteHtml, inviteSubject, inviteText, plain } from "../_shared/staffMail.ts";
const OUR_BIZ = "9a1e970b-cc4b-43d7-8d79-c1d557a3cc88", MAIL = "info@myrosebd.com";
const json = (b: unknown) => new Response(JSON.stringify(b), { headers: { "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  if (!(await fromOurTimer(req, db))) return refuse();
  const key = Deno.env.get("BREVO_API_KEY") || ""; if (!key) return json({ ok: false, reason: "no_brevo" });
  const send = (to: string, i: Invite, mark = "") => fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST", headers: { "api-key": key, "Content-Type": "application/json", accept: "application/json" }, signal: AbortSignal.timeout(20000),
    body: JSON.stringify({ sender: { name: "MY ROSE BD", email: Deno.env.get("MAIL_FROM") || MAIL }, to: [{ email: to }], replyTo: { email: MAIL }, subject: mark + inviteSubject(i), htmlContent: inviteHtml(i), textContent: inviteText(i) }),
  });
  const body = await req.json().catch(() => ({}));
  if (body?.test === true) { // the example goes only to our own owner's Gmail, looked up here and never taken from the call
    const { data: b } = await db.from("businesses").select("owner_id").eq("id", OUR_BIZ).maybeSingle();
    const { data: o } = b?.owner_id ? await db.auth.admin.getUserById(b.owner_id) : { data: null };
    const to = o?.user?.email; if (!to) return json({ ok: false, reason: "no_owner" });
    const r = await send(to, { shop: "SILKZO", slug: "my-rose-fashion", id: "4bf7d9c5-1c4f-405c-9e47-2c9a6e40f385", email: "name@gmail.com", name: "Rahim", role: "manager" }, "TEST · ");
    return json({ ok: r.ok, test: true, status: r.status });
  }
  const { data: on } = await db.from("site_settings").select("value").eq("key", "staff_mail_on").maybeSingle();
  if (on?.value !== true && on?.value !== "true") return json({ ok: true, off: true });
  const { data: list, error } = await db.rpc("_staff_invite_take"); if (error) return json({ ok: false, reason: error.message });
  let sent = 0; const bad: string[] = [];
  for (const x of (list || []) as Array<Invite & { invite: string }>) {
    const i: Invite = { ...x, shop: plain(x.shop, 40) || "Shop", name: plain(x.name, 30) };
    try {
      const r = await send(x.email, i); if (!r.ok) throw new Error(`brevo ${r.status}`);
      sent++; await db.from("staff_invites").update({ sent_at: new Date().toISOString() }).eq("id", x.invite); await db.from("email_logs").insert({ email: x.email, kind: "staff_invite", status: "sent" });
    } catch (e) { bad.push(String((e as Error)?.message || e).slice(0, 80)); }
  }
  return json({ ok: true, sent, bad });
});
