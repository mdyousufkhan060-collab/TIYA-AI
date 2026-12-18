// 🔒 Dec 18 2026 (owner: "এই বাত্তি লেখাগুলো মানুষের না লেখতে হয়, তার মেসেঞ্জারে অটোমেটিক এগুলো যে বসে যাবে"): READY QUESTIONS
// in Messenger. The first time a connected Page gets a message, ROSE sets 4 tap-buttons ("ice breakers") on that Page's
// Messenger by itself — the owner types nothing. A tap comes back as a postback and is answered free (freeAnswers /
// ourAnswers). It also makes sure the Page sends postbacks. Done once per Page (fb_pages.ice_at). Own file.
const SHOP_Q = ["দাম কত?", "ডেলিভারি চার্জ কত?", "কিভাবে অর্ডার করব?", "ক্যাশ অন ডেলিভারি আছে?"];
const OUR_Q = ["ওয়েবসাইটের দাম কত?", "আমি ওয়েবসাইট নিতে চাই", "পণ্য ছাড়া কিভাবে ব্যবসা শুরু করব?", "ফ্রি তে দেখা যাবে?"];

export async function ensureIce(db: any, graph: string, page: { page_id: string; token: string; ice_at?: string | null }, ourBiz: boolean) {
  if (page.ice_at) return;
  const qs = ourBiz ? OUR_Q : SHOP_Q;
  const body = { ice_breakers: [{ locale: "default", call_to_actions: qs.map((q, i) => ({ question: q, payload: `ROSE_Q${i + 1}` })) }] };
  const r = await fetch(`${graph}/${page.page_id}/messenger_profile?access_token=${encodeURIComponent(page.token)}`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal: AbortSignal.timeout(20000),
  }).catch(() => null);
  await fetch(`${graph}/${page.page_id}/subscribed_apps`, {
    method: "POST", body: new URLSearchParams({ subscribed_fields: "feed,messages,messaging_postbacks", access_token: page.token }), signal: AbortSignal.timeout(20000),
  }).catch(() => null);
  if (r?.ok) await db.from("fb_pages").update({ ice_at: new Date().toISOString() }).eq("page_id", page.page_id);
}
