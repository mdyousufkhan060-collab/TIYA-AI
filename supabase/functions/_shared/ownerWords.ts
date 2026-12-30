// 🔒 Dec 30 2026 16:40 (owner, Dec 27 18:26 and Dec 30 16:02: MIRA should learn from his own answers in Messenger). What the owner wrote HIMSELF to a customer, in ROSE's inbox or in the
// Facebook app. Only the nightly study (chat-learn) reads it: the live Messenger function is not touched. A line of the page that ROSE has not sent is his. Nothing is stored here;
// chat-learn masks names, numbers and links first and keeps only a lesson about HOW he answers, never a price, a promise or a person.
// deno-lint-ignore-file no-explicit-any
const norm = (t: unknown) => String(t || "").replace(/[^\p{L}\p{N}]+/gu, "").toLowerCase().slice(0, 60);

export type OwnLine = { sender_id: string; body: string; created_at: string };
type Msg = { message?: string; created_time?: string; from?: { id?: string } };

/** pure: the page's lines nobody but the owner can have written (ROSE keeps every line she sends) */
export function onlyHis(msgs: Msg[], pageId: string, sent: string[], since: string): Array<{ body: string; at: string }> {
  const ours = new Set(sent.map(norm).filter(Boolean)), own = [...ours].filter((x) => x.length >= 12);
  return msgs.filter((m) => String(m.from?.id) === String(pageId) && m.message && m.created_time && +new Date(m.created_time) > +new Date(since)).map((m) => ({ body: String(m.message).slice(0, 500), at: new Date(m.created_time!).toISOString() }))
    .filter((m) => { const n = norm(m.body); return n.length >= 6 && !ours.has(n) && !own.some((o) => n.startsWith(o.slice(0, 24)) || o.startsWith(n)); });
}

export async function ownerWords(db: any, ownerId: string, senders: string[], sent: string[], since: string): Promise<OwnLine[]> {
  const { data: pages } = await db.from("fb_pages").select("page_id,token").eq("user_id", ownerId).limit(5);
  const out: OwnLine[] = [], end = Date.now() + 25000;
  for (const p of pages || []) for (const s of senders.slice(-25)) {
    if (Date.now() > end || !p.token) return out;
    const d: any = await fetch(`https://graph.facebook.com/v21.0/${p.page_id}/conversations?platform=messenger&user_id=${encodeURIComponent(s)}&fields=${encodeURIComponent("messages.limit(25){message,from,created_time}")}`, { headers: { Authorization: `Bearer ${p.token}` }, signal: AbortSignal.timeout(6000) }).then((r) => r.json()).catch(() => null);
    for (const c of d?.data || []) for (const m of onlyHis(c.messages?.data || [], p.page_id, sent, since)) out.push({ sender_id: s, body: m.body, created_at: m.at });
  }
  return out;
}
