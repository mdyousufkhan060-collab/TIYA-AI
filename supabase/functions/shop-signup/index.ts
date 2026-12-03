// LOCKED (owner MD YOUSUF KHAN, Dec 2 2026 17:29): shop customers make an account with name + mobile + Gmail + password
// and can log in at once — no "confirm your e-mail" link (owner asked). Only this shop sign-up skips the link; ROSE's
// own sign-ups are unchanged. An e-mail that already has an account is refused (they log in instead).
import { createClient } from "npm:@supabase/supabase-js@2";
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const b = await req.json().catch(() => ({}));
  const email = String(b.email || "").trim().toLowerCase();
  const password = String(b.password || "");
  const name = String(b.name || "").trim().slice(0, 60);
  const phone = String(b.phone || "").replace(/\D/g, "");
  const slug = String(b.slug || "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email)) return json({ ok: false, message: "Write a correct Gmail" });
  if (password.length < 8) return json({ ok: false, message: "Password needs at least 8 characters" });
  if (name.length < 3) return json({ ok: false, message: "Write your full name" });
  if (!/^01[3-9]\d{8}$/.test(phone)) return json({ ok: false, message: "Phone must be 11 digits (01XXXXXXXXX)" });
  const { data: shop } = await db.from("stores").select("id").eq("slug", slug).eq("published", true).maybeSingle();
  if (!shop) return json({ ok: false, message: "Shop not found" });
  const { error } = await db.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { full_name: name, phone, shop_signup: slug } });
  if (error) return json({ ok: false, message: /already|registered|exists/i.test(error.message) ? "exists" : error.message });
  return json({ ok: true });
});
