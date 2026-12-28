// 🔒 Dec 28 2026 10:19 (owner). STEP-BY-STEP HELP MAIL. Only our own timer can call it. _shop_steps_due (server only) looks at every trial shop and gives
// the ONE next thing that is missing. A step is written down (shop_step_notes) before the mail goes, so nobody gets the same step twice; at most one mail
// a day for a shop, 10:00-20:59 Dhaka. The words: _shared/shopSteps.ts. {"test":"<step>"} = an example, only to our own Page owner's Gmail.
// {"dry":true} = who would get what now; sends nothing.
import { createClient } from "npm:@supabase/supabase-js@2";
import { fromOurTimer } from "../_shared/jobGuard.ts";
import { type ShopRow, STOP_MAIL, stepHtml, stepText, stepWords } from "../_shared/shopSteps.ts";
const OUR_BIZ = "9a1e970b-cc4b-43d7-8d79-c1d557a3cc88"; // MY ROSE BD
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { "Content-Type": "application/json" } });
Deno.serve(async (req) => {
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  if (!(await fromOurTimer(req, db))) return json({ error: "no" }, 403);
  const brevo = Deno.env.get("BREVO_API_KEY") || "";
  if (!brevo) return json({ ok: false, reason: "no_brevo" });
  const body = await req.json().catch(() => ({}));
  const send = (to: string, r: ShopRow, mark = "") => fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST", headers: { "api-key": brevo, "Content-Type": "application/json", accept: "application/json" },
    body: JSON.stringify({ sender: { name: "MY ROSE BD", email: Deno.env.get("MAIL_FROM") || STOP_MAIL }, to: [{ email: to }], replyTo: { email: STOP_MAIL }, subject: mark + stepWords(r).subject, htmlContent: stepHtml(r), textContent: stepText(r), headers: { "List-Unsubscribe": `<mailto:${STOP_MAIL}?subject=stop>` } }),
  }).catch(() => null);
  if (body?.test) {
    const step = ["product", "product2", "more", "logo", "courier", "pay", "share"].includes(String(body.test)) ? String(body.test) as ShopRow["step"] : "product";
    const { data: biz } = await db.from("businesses").select("owner_id").eq("id", OUR_BIZ).maybeSingle();
    const { data: own } = biz?.owner_id ? await db.auth.admin.getUserById(biz.owner_id) : { data: null };
    if (!own?.user?.email) return json({ ok: false, reason: "no_owner" });
    const n = step.startsWith("product") ? 0 : 1;
    const r = await send(own.user.email, { id: "0", step, name: "Rahim Fashion", slug: "rahim-fashion", domain: null, email: "", owner_name: "Md Rahim", own: n, samples: 20, first_own: n ? "নীল শার্ট" : "", has_logo: false, has_courier: false, has_pay: false, orders: 0 }, "TEST · ");
    return json({ ok: !!r?.ok, test: step, status: r?.status || 0 });
  }
  const { data: list, error } = await db.rpc("_shop_steps_due", { p_any_hour: body?.dry === true });
  if (error) return json({ ok: false, reason: "list" }, 500);
  if (body?.dry === true) return json({ dry: true, list: ((list || []) as ShopRow[]).map((r) => ({ shop: r.name, step: r.step, own: r.own, samples: r.samples, subject: stepWords(r).subject, text: stepWords(r).text })) });
  let sent = 0, failed = 0;
  for (const r of (list || []) as ShopRow[]) {
    const { error: taken } = await db.from("shop_step_notes").insert({ store_id: r.id, step: r.step });
    if (taken) continue; // already written down
    const res = await send(r.email, r);
    if (res?.ok) { sent++; await db.from("email_logs").insert({ email: r.email, kind: "shop_step_" + r.step, status: "sent" }).then(() => null, () => null); }
    else { failed++; await db.from("shop_step_notes").delete().match({ store_id: r.id, step: r.step }); }
  }
  return json({ ok: true, sent, failed });
});
