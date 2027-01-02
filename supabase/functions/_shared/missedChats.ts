// 🔒 Jan 2 2027 09:53 (owner MD YOUSUF KHAN: "মানুষের কোন উত্তর দেয় না … প্রতিটা মেসেজ তুমি দেখো … আমার টিমকেও শিখাও"). Own file. LOCKED.
// MIRA LOOKS FOR WHO WAS LEFT WITHOUT AN ANSWER. From 06:53 to 08:34 the database was away: Facebook handed the messages over, nothing could be kept and four people
// waited for hours. Every 5 minutes MIRA now asks the Page itself for its last talks; a person whose last words we never received is answered like everybody else.
// Only our own Page. Only words we do not have (by Facebook's own message id), 4 minutes to 20 hours old, nobody of us wrote after them. Two people a round.
// deno-lint-ignore no-explicit-any
type Any = any;
const SYS = /^(You can call |Facebook created this chat|.{1,60} (called you|missed your call|replied to an ad)\.?$)/i;
export const LATE = "দেরিতে উত্তর দেওয়ার জন্য দুঃখিত।";
export type Left = { psid: string; ids: string[]; text: string; at: number; file: boolean };

/** the people whose last words nobody answered (pure: also used by the test) */
export function leftOnes(talks: Any[], pageId: string, now: number): Left[] {
  const out: Left[] = [];
  for (const c of talks || []) {
    const ms = [...(c?.messages?.data || [])].sort((a: Any, b: Any) => Date.parse(b.created_time) - Date.parse(a.created_time));
    const mine: Any[] = [];
    for (const m of ms) { if (String(m?.from?.id || "") === pageId) break; mine.push(m); }
    if (!mine.length || mine.some((m) => /^Facebook created this chat/i.test(String(m.message || "")))) continue; // a comment's empty chat: the comment has its own answer
    const real = mine.filter((m) => !SYS.test(String(m.message || "").trim()));
    const at = real.length ? Date.parse(real[0].created_time) : 0, psid = String(real[0]?.from?.id || "");
    if (!psid || now - at < 4 * 60000 || now - at > 20 * 3600000) continue;
    const words = [...new Set(real.slice().reverse().map((m) => String(m.message || "").trim()).filter(Boolean))];
    out.push({ psid, ids: real.map((m) => String(m.id)), text: words.join("\n").slice(0, 1500), at, file: real.some((m) => !String(m.message || "").trim()) });
  }
  return out.sort((a, b) => b.at - a.at);
}

export async function missedChats(db: Any, page: Any, gget: (path: string, token: string) => Promise<Any>, send: (page: Any, psid: string, text: string) => Promise<Any>, answer: (page: Any, ev: Any) => Promise<void>, max = 2): Promise<number> {
  const d = await gget(`${page.page_id}/conversations?platform=messenger&limit=15&fields=${encodeURIComponent("messages.limit(8){id,message,from,created_time}")}`, page.token);
  const now = Date.now(); let n = 0;
  for (const l of leftOnes(d?.data || [], String(page.page_id), now)) {
    if (n >= max) break;
    const { data: known, error } = await db.from("business_messages").select("id").in("ext_id", l.ids).limit(1);
    if (error) return n; // the database does not answer: never guess
    if (known?.length) continue; // we have it: his INBOX, a pause or "again in a minute" look after it
    const { data: later, error: e2 } = await db.from("business_messages").select("id").eq("channel", "messenger").eq("sender_id", l.psid).gt("created_at", new Date(l.at - 60000).toISOString()).limit(1);
    if (e2) return n;
    if (later?.length) continue;
    const old = now - l.at > 30 * 60000, h = (new Date(now).getUTCHours() + 6) % 24;
    if (old && (h < 8 || h >= 23)) continue; // late already: not in the middle of the night
    console.log("missed chat, answered now", Math.round((now - l.at) / 60000), "min");
    if (old && l.text) await send(page, l.psid, LATE).catch(() => null);
    await answer(page, { sender: { id: l.psid }, message: { mid: l.ids[0], text: l.text } });
    n++;
  }
  return n;
}
