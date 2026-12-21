// 🔒 Dec 21 2026 security audit (owner: "এগুলো ঠিক করো"): a payment SMS counts only when it came from bKash / Nagad /
// Rocket themselves. Anyone can send the shop's phone a fake "You have received Tk 1500 … TrxID …" SMS from a normal number,
// so the SMS text alone never marks an order or plan PAID. The forwarder app must send the SMS sender (from / sender /
// address field — never from the SMS text, which a faker controls). No sender, or a phone-number sender → not counted (owner checks by hand).
const OFFICIAL = /^(bkash|nagad|rocket|dbbl|16247|16167|16216)$/i;
const KEYS = ["from", "sender", "address", "originatingAddress", "number", "phone", "From", "Sender", "senderId", "sender_id", "title"];

function fromObject(o: Record<string, unknown>): string {
  for (const k of KEYS) if (typeof o[k] === "string" && (o[k] as string).trim()) return o[k] as string;
  for (const v of Object.values(o)) if (v && typeof v === "object") { const s = fromObject(v as Record<string, unknown>); if (s) return s; }
  return "";
}

/** The SMS sender as the forwarder app gave it ("" when it gave none). */
export function smsSender(raw: string, text: string): string {
  let s = "";
  try { const j = JSON.parse(raw); if (j && typeof j === "object") s = fromObject(j as Record<string, unknown>); } catch {
    const f = new URLSearchParams(raw);
    for (const k of KEYS) { const v = f.get(k); if (v && v.trim()) { s = v; break; } }
  }
  // never read "From: bKash" out of the SMS text itself — a fake SMS can write that too
  void text;
  return s.trim();
}

/** true only for bKash / Nagad / Rocket's own sender names or short codes. */
export function officialSender(sender: string): boolean {
  return OFFICIAL.test(String(sender || "").replace(/[^A-Za-z0-9]/g, ""));
}
