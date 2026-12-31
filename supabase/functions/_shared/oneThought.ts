// 🔒 Dec 31 2026 23:17 (owner: "মেসেজগুলো ভালো করে দেখে দেখে ওদেরকে শিখাও … কোনো ভুল আছে কিনা"). Own file, MY ROSE BD's own inbox only. From tonight's real chats:
//  · "ফেসবুকের সাথে থাকবে" and 8 s later "বা ইউটিউবের সাথে" → only YouTube was answered: the first line was put aside and the second never saw it;
//  · three short lines in 30 s → three nearly equal answers, the oldest line answered last;
//  · words, then a photo of the same goods → two different shops within 26 s;
//  · "5+ orders a day" → two questions at once (goods AND number), so no buttons, and nobody wrote on.
type Row = { id: string; direction: string; body: string; created_at: string };
type Past = Array<{ me: boolean; body: string }>;
const n = (s: string) => String(s || "").normalize("NFC");
const at = (s: string) => new Date(s).getTime();

/** the lines of the same moment that nobody answered yet, together with this one: one thought, one answer */
export function wholeThought(hist: Row[], msg: { id: string; created_at: string }, text: string): string {
  const t = at(msg.created_at), outs = hist.filter((h) => h.direction === "out").map((h) => at(h.created_at));
  const before = hist.filter((h) => h.direction === "in" && h.id !== msg.id && at(h.created_at) >= t - 20000 && at(h.created_at) < t && !outs.some((o) => o > at(h.created_at)))
    .sort((a, b) => at(a.created_at) - at(b.created_at)).map((h) => String(h.body || "").trim().slice(0, 600)).filter((b) => b && b !== text.trim());
  return [...new Set(before), text].join("\n");
}

/** a newer line of theirs has its answer already (written with this line in view) → nothing more goes out for this one */
// deno-lint-ignore no-explicit-any
export async function newerAnswered(db: any, bizId: string, psid: string, msg: { id: string; created_at: string }): Promise<boolean> {
  const { data } = await db.from("business_messages").select("id,direction,body,created_at").eq("business_id", bizId).eq("channel", "messenger").eq("sender_id", psid)
    .gt("created_at", msg.created_at).order("created_at", { ascending: true }).limit(12);
  return newerHasAnswer((data || []) as Row[], msg.id);
}
export function newerHasAnswer(rows: Row[], id: string): boolean {
  const line = rows.find((r) => r.direction === "in" && r.id !== id && /[\p{L}\p{N}]/u.test(r.body) && !/^(\[|📷|🎤|🎥)/u.test(r.body));
  return Boolean(line && rows.some((r) => r.direction === "out" && at(r.created_at) > at(line.created_at)));
}

/** seconds ago we named one shop; this second answer names another one */
export function otherShop(reply: string, sent: string[], names: string[]): boolean {
  const s = sent.join("\n"), had = names.filter((x) => s.includes(x));
  return had.length > 0 && names.some((x) => !had.includes(x) && reply.includes(x));
}

const NUMBER = /(নম্বর|নাম্বার)[^।?!\n]{0,60}(দিন|দেন|দেবেন|দিবেন|দিতে পারেন|লিখ|জানান|পাঠান)/;
const GOODS = /(কী|কি|কোন)[^।?!\n]{0,40}(পণ্য|বিক্রি|জিনিস)[^।?!\n]*\?/;
const WANTS = new RegExp(n("দেখি?য়ে|বু[ঝজ]ি?য়ে|সাহায্য|হেল্প|help|সাজি?য়ে|কল|ফোন|call|পারি না|পারছি না|করে (দেন|দিন)|dekhiye|pari na|parbo na"), "i");
/** one question at a time: what they sell first; the number later, when they want our help */
export function oneAsk(reply: string, text: string, past: Past): string {
  const r = n(reply);
  if (!GOODS.test(r) || !NUMBER.test(r) || past.filter((p) => !p.me).map((p) => p.body).concat(text).some((x) => WANTS.test(n(x)))) return reply;
  const out = r.replace(/[^।?!\n]*[।?!]?/g, (s) => (NUMBER.test(s) && !GOODS.test(s) ? "" : s)).replace(/[ \t]{2,}/g, " ").replace(/\n{3,}/g, "\n\n").trim();
  return GOODS.test(out) ? out : reply;
}

/** two slips of tonight */
export const wordSlips = (r: string): string => n(r).replace(new RegExp(`(আপনা?[রি][^।!?\\n]{0,60}${n("সাড়া")})\\s+পাচ্ছি(?=[\\s,।!])`, "g"), "$1 পাচ্ছেন").replace(/চেনাপোশাক/g, "চেনা পোশাক");
