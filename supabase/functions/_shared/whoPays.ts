// 🔒 Dec 18 2026 (owner: "খরচ যেন আমাদের এখানে না আসে… ফ্রি হলে তার ফ্রি key, প্রিমিয়াম হলে তার টোকেন"): WHO PAYS for one
// MIRA answer on a Page (Messenger / comment) — the same rule as mira-draft:
// 1) our own page: only while the owner's own Gmail is ON (🔒 Dec 27 2026), else his own free key like everybody
// 2) SERVER AI on + his ROSE Premium tokens → server key, one text taken from HIS tokens (premium_consume)
// 3) otherwise HIS OWN key (ROSE › Settings › CONNECTIONS) → { own }
// 4) none → { ok: false } (MIRA stays quiet, the owner gets a note). Own file.
import { loadAiSwitch } from "./aiSwitch.ts";

export type Pay = { ok: boolean; took?: number; gemini?: boolean; groq?: boolean; own?: { gemini: string[]; groq: string[] } };

export async function whoPays(db: any, uid: string): Promise<Pay> {
  const serverOn = await loadAiSwitch(db).catch(() => false);
  if (serverOn) {
    // 🔒 Dec 27 2026 (owner): being an admin opens nothing. premium_consume also asks whether HIS Gmail is ON in CUSTOMERS.
    const { data: c } = await db.rpc("premium_consume", { p_user: uid, p_kind: "text" });
    if (c?.ok) return { ok: true, took: Number(c.took) || 0, gemini: c.gemini !== false, groq: c.groq !== false };
  }
  const { data: o } = await db.rpc("_user_agent_keys", { p_user: uid });
  const row = Array.isArray(o) ? o[0] : o;
  const gem = String(row?.gem || "").trim(), groq = String(row?.groq || "").trim();
  if (gem || groq) return { ok: true, own: { gemini: gem ? [gem] : [], groq: groq ? [groq] : [] } };
  return { ok: false };
}
