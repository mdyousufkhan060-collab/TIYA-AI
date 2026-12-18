// 🔒 Dec 18 2026 (owner: "খরচ যেন আমাদের এখানে না আসে… ফ্রি হলে তার ফ্রি key, প্রিমিয়াম হলে তার টোকেন"): WHO PAYS for one
// MIRA answer on a Page (Messenger / comment) — the same rule as mira-draft:
// 1) the page owner is a MY ROSE BD admin (our own page) + SERVER AI on → our server key
// 2) SERVER AI on + his ROSE Premium tokens → server key, one text taken from HIS tokens (premium_consume)
// 3) otherwise HIS OWN key (ROSE › Settings › CONNECTIONS) → { own }
// 4) none → { ok: false } (MIRA stays quiet, the owner gets a note). Own file.
import { loadAiSwitch } from "./aiSwitch.ts";

export type Pay = { ok: boolean; own?: { gemini: string[]; groq: string[] } };

export async function whoPays(db: any, uid: string): Promise<Pay> {
  const serverOn = await loadAiSwitch(db).catch(() => false);
  if (serverOn) {
    const { data: u } = await db.auth.admin.getUserById(uid).catch(() => ({ data: null }));
    const email = String(u?.user?.email || "").toLowerCase();
    if (email) {
      const { data: adm } = await db.from("admins").select("email").eq("email", email).maybeSingle();
      if (adm) return { ok: true };
    }
    const { data: c } = await db.rpc("premium_consume", { p_user: uid, p_kind: "text" });
    if (c?.ok) return { ok: true };
  }
  const { data: o } = await db.rpc("_user_agent_keys", { p_user: uid });
  const row = Array.isArray(o) ? o[0] : o;
  const gem = String(row?.gem || "").trim(), groq = String(row?.groq || "").trim();
  if (gem || groq) return { ok: true, own: { gemini: gem ? [gem] : [], groq: groq ? [groq] : [] } };
  return { ok: false };
}
