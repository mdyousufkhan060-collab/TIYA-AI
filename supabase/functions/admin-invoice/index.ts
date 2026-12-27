// 🔒 Dec 12 2026 (owner OK, invoice-A4-mockup): send a MY ROSE BD bill to the buyer's Gmail. ADMIN ONLY. LOCKED.
// POST {id} with the admin's login → the bill mail (one ROSE design) with "View / download invoice (PDF)" → myrosebd.com/i/<token>.
// The A4 bill itself is api/invoice.js. Mail: Brevo (BREVO_API_KEY) from info@myrosebd.com.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { sendBillMail } from "../_shared/billMail.ts"; // 🔒 Dec 27 2026 18:42: one mail for both ways

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const auth = req.headers.get("Authorization") || "";
    const url = Deno.env.get("SUPABASE_URL")!;
    const user = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: auth } } });
    const { data: adm } = await user.rpc("is_admin");
    if (adm !== true) return json({ ok: false, error: "Admin only" }, 403);
    const { id } = await req.json().catch(() => ({}));
    const db = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: inv } = await db.from("admin_invoices").select("*").eq("id", id).maybeSingle();
    if (!inv) return json({ ok: false, error: "Bill not found" }, 404);
    if (!inv.email) return json({ ok: false, error: "This bill has no Gmail" });
    const brevo = Deno.env.get("BREVO_API_KEY") || "";
    if (!brevo) return json({ ok: false, error: "Mail is not set up (BREVO_API_KEY)" });
    const r = await sendBillMail(inv, brevo);
    if (!r.ok) return json({ ok: false, error: "Mail failed " + r.status });
    await db.from("admin_invoices").update({ status: "sent", sent_at: new Date().toISOString(), asked_at: inv.asked_at || new Date().toISOString() }).eq("id", id);
    return json({ ok: true, to: inv.email, no: inv.no, link: r.link });
  } catch (e) {
    return json({ ok: false, error: String((e as Error)?.message || e) }, 500);
  }
});
