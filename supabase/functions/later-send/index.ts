// 🔒 LOCKED (owner MD YOUSUF KHAN, Dec 9 2026 — ORDERS › LATER): the shop presses SEND on a "পরে নেব" customer's card →
// the message the shop saw and approved goes out: website chat → into that visitor's chat (they see it when they open the
// shop again); Messenger → through the Page, only inside Meta's 24-hour reply window. Nothing is ever sent by itself.
// Only the shop owner or staff who can change orders. Own function.
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
const URL_ = Deno.env.get("SUPABASE_URL")!;
const db = createClient(URL_, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const auth = req.headers.get("Authorization") || "";
  const b = await req.json().catch(() => ({}));
  const id = String(b.id || "");
  const text = String(b.text || "").trim().slice(0, 1000);
  if (!id || !text) return json({ ok: false, message: "empty" }, 400);
  // the shop's own login decides (RLS): read + update must both be allowed for this user
  const me = createClient(URL_, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: auth } }, auth: { persistSession: false } });
  const { data: row } = await me.from("store_later_buyers").select("*").eq("id", id).maybeSingle();
  if (!row) return json({ ok: false, message: "not_allowed" }, 403);
  const { data: can } = await me.from("store_later_buyers").update({ updated_at: new Date().toISOString() }).eq("id", id).select("id").maybeSingle();
  if (!can) return json({ ok: false, message: "not_allowed" }, 403);

  if (row.source === "web") {
    if (!row.visitor) return json({ ok: false, message: "no_chat" });
    const { error } = await db.from("rose_chat").insert({ store_id: row.store_id, visitor: row.visitor, sender: "owner", body: text });
    if (error) return json({ ok: false, message: error.message });
  } else {
    const { data: page } = await db.from("fb_pages").select("page_id,token").eq("page_id", row.page_id).maybeSingle();
    if (!page?.token || !row.psid) return json({ ok: false, message: "no_page" });
    const { data: last } = await db.from("business_messages").select("created_at").eq("channel", "messenger").eq("sender_id", row.psid).eq("direction", "in").order("created_at", { ascending: false }).limit(1).maybeSingle();
    if (!last || Date.now() - new Date(last.created_at).getTime() > 24 * 3600000) return json({ ok: false, message: "window_closed" });
    const r = await fetch(`https://graph.facebook.com/v25.0/${page.page_id}/messages?access_token=${encodeURIComponent(page.token)}`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ recipient: { id: row.psid }, messaging_type: "RESPONSE", message: { text } }),
      signal: AbortSignal.timeout(20000),
    }).catch(() => null);
    if (!r?.ok) return json({ ok: false, message: "send_failed" });
  }
  await db.from("store_later_buyers").update({ status: "sent", sent_at: new Date().toISOString(), draft: text, updated_at: new Date().toISOString() }).eq("id", id);
  return json({ ok: true });
});
