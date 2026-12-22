// 🔒 Dec 22 2026 security (owner: "গুরুত্বপূর্ণ জায়গায় সিকিউরিটি বসাও"): ONE emergency switch for every automatic message
// ROSE's team sends to customers (Facebook comments, Messenger, WhatsApp, voice replies). OWASP 2026 ranks "excessive agency"
// No. 3: if something ever goes wrong (a trick message, a bug, a hacked page), the owner stops ALL sending at once.
// site_settings key "emergency_stop" = true → nothing is sent; drafts and logs still work. Only the admin can change it.
// deno-lint-ignore no-explicit-any
let cache: { at: number; on: boolean } | null = null;
// deno-lint-ignore no-explicit-any
export async function emergencyStop(db: any): Promise<boolean> {
  if (cache && Date.now() - cache.at < 30000) return cache.on;
  let on = false;
  try {
    const { data } = await db.from("site_settings").select("value").eq("key", "emergency_stop").maybeSingle();
    on = data?.value === true || data?.value === "true";
  } catch { on = false; }
  cache = { at: Date.now(), on };
  return on;
}
