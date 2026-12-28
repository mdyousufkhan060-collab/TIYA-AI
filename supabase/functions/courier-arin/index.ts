// 🔒 Dec 13 2026 15:09 (owner MD YOUSUF KHAN OK, courier-mockup): ARIN · WHICH COURIER — runs every 5 minutes (cron).
// Only shops whose owner has ROSE premium and has Steadfast / Pathao / RedX connected. Orders that are CONFIRMED (the
// customer said yes on WhatsApp, or the owner confirmed) and not with a courier yet:
//   · courier_mode 'ask'    → ARIN tells the owner once (ROSE notification): "N orders confirmed, which courier?" He answers in
//                             ROSE (all in one, or split by order numbers) and ARIN books them after his yes (shopTool.ts).
//   · courier_mode 'always' → ARIN books them with the shop's DEFAULT courier at once (store-courier) and tells him the result.
// Each order is handled once (store_orders.courier_ask_at). Nothing else is changed. Own function.
import { fromOurTimer, refuse } from "../_shared/jobGuard.ts"; // 🔒 Dec 24 2026: strangers cannot start this job
import { createClient } from "npm:@supabase/supabase-js@2";

const json = (b: unknown) => new Response(JSON.stringify(b), { headers: { "Content-Type": "application/json" } });
const URL_ = Deno.env.get("SUPABASE_URL")!;
const SRK = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const db = createClient(URL_, SRK, { auth: { persistSession: false } });
const CN: Record<string, string> = { steadfast: "Steadfast", pathao: "Pathao", redx: "RedX" };

Deno.serve(async (req) => {
  if (!(await fromOurTimer(req, db))) return refuse();
  const since = new Date(Date.now() - 7 * 86400000).toISOString();
  const { data: orders } = await db.from("store_orders").select("id,store_id,order_no,customer_name")
    .eq("status", "confirmed").is("tracking", null).is("courier_ask_at", null).gte("created_at", since).order("created_at").limit(300);
  const byStore = new Map<string, Array<{ id: string; order_no: number; customer_name: string }>>();
  for (const o of orders || []) { const l = byStore.get(o.store_id) || []; l.push(o); byStore.set(o.store_id, l); }
  const report: unknown[] = [];
  for (const [storeId, list] of byStore) {
    const { data: prem } = await db.rpc("store_owner_premium", { p_store: storeId });
    if (prem !== true && storeId !== "4bf7d9c5-1c4f-405c-9e47-2c9a6e40f385") continue; // no ROSE premium → the owner sends from Orders himself; MY ROSE FASHION always (owner, Dec 28 2026 23:29)
    const { data: keys } = await db.from("store_courier_keys").select("courier,is_default").eq("store_id", storeId).in("courier", ["steadfast", "pathao", "redx"]);
    const ks = (keys || []) as Array<{ courier: string; is_default: boolean }>;
    if (!ks.length) continue;
    const def = (ks.find((k) => k.is_default) || ks[0]).courier;
    const { data: st } = await db.from("stores").select("owner_id,name,courier_mode").eq("id", storeId).maybeSingle();
    if (!st?.owner_id) continue;
    const ids = list.map((o) => o.id);
    await db.from("store_orders").update({ courier_ask_at: new Date().toISOString() }).in("id", ids);
    const nos = list.map((o) => `#${o.order_no}`).join(", ");
    if (st.courier_mode === "always") {
      const ok: string[] = [], bad: string[] = [];
      for (const o of list) {
        const r = await fetch(`${URL_}/functions/v1/store-courier`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${SRK}` },
          body: JSON.stringify({ order_id: o.id, courier: def }) }).catch(() => null);
        const j = r ? await r.json().catch(() => ({})) : {};
        if (r?.ok && (j as { ok?: boolean }).ok) ok.push(`#${o.order_no}`); else bad.push(`#${o.order_no} (${String((j as { error?: string }).error || "courier refused").slice(0, 60)})`);
      }
      await db.from("notifications").insert({ user_id: st.owner_id, title: `ARIN · ${st.name}: কুরিয়ার`,
        body: `${ok.length ? `✓ ${ok.length}টা পার্সেল ${CN[def]}-এ বুক হয়েছে: ${ok.join(", ")}। ট্র্যাকিং অর্ডারে বসে গেছে।` : ""}${bad.length ? ` ⚠ যায়নি: ${bad.join("; ")} — Orders › 🚚 COURIER ▾ থেকে দেখুন।` : ""}`.trim() });
      report.push({ store: st.name, mode: "always", ok: ok.length, bad: bad.length });
    } else {
      const which = ks.length > 1 ? `আমাদের ${ks.length}টা কুরিয়ার আছে (${ks.map((k) => CN[k.courier]).join(", ")})। কোনটায় পাঠাবো? সব একটায়, নাকি ভাগ করে দেবেন?` : `${CN[def]}-এ পাঠাবো?`;
      await db.from("notifications").insert({ user_id: st.owner_id, title: `ARIN · ${st.name}: কুরিয়ার`,
        body: `${list.length}টা অর্ডার নিশ্চিত হয়েছে: ${nos}। ${which} ROSE খুলে বলুন${ks.length > 1 ? `, যেমন "সব ${CN[def]}-এ" বা "${list[0].order_no} ${CN[ks.find((k) => k.courier !== def)!.courier]}-এ, বাকিগুলো ${CN[def]}-এ"` : ""}।` });
      report.push({ store: st.name, mode: "ask", orders: list.length });
    }
  }
  return json({ ok: true, report });
});
