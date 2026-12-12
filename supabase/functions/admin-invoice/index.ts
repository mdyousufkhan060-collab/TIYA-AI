// 🔒 Dec 12 2026 (owner OK, invoice-A4-mockup): send a MY ROSE BD bill to the buyer's Gmail. ADMIN ONLY. LOCKED.
// POST {id} with the admin's login → the bill mail (one ROSE design) with "View / download invoice (PDF)" → myrosebd.com/i/<token>.
// The A4 bill itself is api/invoice.js. Mail: Brevo (BREVO_API_KEY) from info@myrosebd.com.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { roseMail } from "../_shared/roseMail.ts";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
const tk = (n: unknown) => `৳${(Number(n) || 0).toLocaleString("en-IN")}`;
const METHOD: Record<string, string> = { bkash: "bKash", nagad: "Nagad", cash: "Cash", bank: "Bank", card: "Card", rocket: "Rocket" };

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
    const link = `https://www.myrosebd.com/i/${inv.token}`;
    const html = roseMail({
      tag: "INVOICE · " + inv.no,
      hello: `Hello ${inv.name || ""}`.trim(),
      title: `Thank you! Here is your bill for ${inv.account_label || "ROSE"}.`,
      intro: "আপনার পেমেন্ট পেয়েছি। বিলটা নিচের বাটনে চাপলে খুলবে — সেখান থেকে PDF নামাতে বা প্রিন্ট করতে পারবেন।",
      rows: [
        ["Invoice no.", inv.no],
        ["Plan", inv.account_label || "—"],
        ["Total", tk(inv.total) + (Number(inv.discount) > 0 ? ` (discount ${tk(inv.discount)}${inv.discount_pct ? ` · ${inv.discount_pct}%` : ""})` : "")],
        ["Paid by", (METHOD[inv.method] || inv.method) + (inv.trx_id ? ` · TrxID ${inv.trx_id}` : "")],
        ...(inv.period_from ? [["Service period", `${inv.period_from}${inv.period_to ? " → " + inv.period_to : ""}`] as [string, string]] : []),
      ],
      primary: { label: "View / download invoice (PDF)", url: link },
      note: "This is a computer-generated invoice from MY ROSE BD. No signature is needed.",
    });
    const text = `Invoice ${inv.no} — ${inv.account_label || "ROSE"} — Total ${tk(inv.total)}. View / download: ${link}`;
    const r = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "api-key": brevo, "Content-Type": "application/json", accept: "application/json" },
      body: JSON.stringify({ sender: { name: "MY ROSE BD", email: Deno.env.get("MAIL_FROM") || "info@myrosebd.com" }, to: [{ email: inv.email, name: inv.name || undefined }],
        replyTo: { email: "info@myrosebd.com" }, subject: `Your invoice ${inv.no} · MY ROSE BD`, htmlContent: html, textContent: text }),
    });
    if (!r.ok) return json({ ok: false, error: "Mail failed " + r.status });
    await db.from("admin_invoices").update({ status: "sent", sent_at: new Date().toISOString(), asked_at: inv.asked_at || new Date().toISOString() }).eq("id", id);
    return json({ ok: true, to: inv.email, no: inv.no, link });
  } catch (e) {
    return json({ ok: false, error: String((e as Error)?.message || e) }, 500);
  }
});
