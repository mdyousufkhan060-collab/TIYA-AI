// 🔒 Dec 15 2026 (owner MD YOUSUF KHAN OK, mockup rose_delete_account_mockup): DELETE MY ACCOUNT (Google Play needs it in-app).
// Settings › 06 PRIVACY CONTROLS › ACCOUNT & DATA DELETE › DELETE MY ACCOUNT → type DELETE → DELETE FOREVER.
// Only the signed-in user deletes HIS OWN account (user from the token, never from the body). Admin accounts are refused.
// Steps: record the request (email only) → his Vault keys → his uploaded files → auth user (every table cascades).
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });

async function removeFolder(db: any, bucket: string, prefix: string) {
  for (let round = 0; round < 20; round++) {
    const { data } = await db.storage.from(bucket).list(prefix, { limit: 100 });
    if (!data?.length) return;
    const files: string[] = [];
    for (const it of data) {
      const p = `${prefix}/${it.name}`;
      if (it.id) files.push(p); else await removeFolder(db, bucket, p);
    }
    if (files.length) await db.storage.from(bucket).remove(files);
    else return;
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const db = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "");
    const tok = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    const { data: u } = await db.auth.getUser(tok);
    if (!u?.user) return json({ ok: false, message: "লগইন করা নেই।" }, 401);
    const body = await req.json().catch(() => ({}));
    if (String(body?.confirm || "") !== "DELETE") return json({ ok: false, message: "DELETE লিখে নিশ্চিত করুন।" }, 400);
    const uid = u.user.id, email = String(u.user.email || "").toLowerCase();
    const { data: adm } = await db.from("admins").select("email").eq("email", email).maybeSingle();
    if (adm) return json({ ok: false, message: "Admin অ্যাকাউন্ট এখান থেকে মোছা যায় না।" }, 403);

    await db.from("account_deletion_requests").insert({ user_id: uid, email, reason: "in-app", status: "pending" });
    await db.rpc("_delete_user_secrets", { p_user: uid });
    const { data: stores } = await db.from("stores").select("id").eq("owner_id", uid);
    await removeFolder(db, "reel-uploads", uid).catch(() => undefined);
    for (const s of stores || []) await removeFolder(db, "store-media", String(s.id)).catch(() => undefined);
    const { error } = await db.auth.admin.deleteUser(uid);
    if (error) {
      await db.from("account_deletion_requests").update({ status: "cancelled" }).eq("user_id", uid).eq("status", "pending");
      return json({ ok: false, message: "এখন মোছা গেল না। একটু পরে আবার চেষ্টা করুন।" }, 500);
    }
    await db.from("account_deletion_requests").update({ status: "done", done_at: new Date().toISOString() }).eq("email", email).eq("status", "pending");
    return json({ ok: true });
  } catch (e) {
    return json({ ok: false, message: String((e as Error)?.message || e).slice(0, 200) }, 500);
  }
});
