// 🔒 Dec 30 2026 22:20 (owner: "ওদেরকে আরো ইন্টালিজেন্ট করো"). Own file, MY ROSE BD's own inbox only.
// 19:06: a customer gave her number and then the two voices we had asked for; Google was busy for a moment, nobody heard them and nobody ever tried again.
// Now such a voice is fetched from Facebook again after about 3, 10, 25 and 55 minutes (the every-minute job). Heard → the words are kept in the inbox, and MIRA answers
// unless the customer or we have written since. Two voices in a row are read as one message. Nobody is asked to say it twice.
import { NOT_HEARD } from "./voiceKept.ts";
export const UNHEARD = "🎤 [ভয়েস, Facebook inbox-এ শুনুন]";
const AT = [3, 10, 25, 55]; // minutes
export const dueNow = (createdAt: string, now = Date.now()): boolean => AT.includes(Math.floor((now - Date.parse(createdAt)) / 60000));
// deno-lint-ignore no-explicit-any
export const audioOf = (m: any): any[] => (m?.attachments?.data || []).filter((a: any) => a?.file_url && /^audio\/|^video\/mp4/.test(String(a.mime_type || ""))).map((a: any) => ({ type: "audio", payload: { url: a.file_url } }));
/** the same "we got your voice" line is not said twice in a row */
// deno-lint-ignore no-explicit-any
export async function saidNotHeard(db: any, biz: string, psid: string): Promise<boolean> {
  const { data } = await db.from("business_messages").select("body").eq("business_id", biz).eq("channel", "messenger").eq("sender_id", psid).eq("direction", "out").gt("created_at", new Date(Date.now() - 15 * 60000).toISOString()).order("created_at", { ascending: false }).limit(1);
  return data?.[0]?.body === NOT_HEARD;
}
type Row = Record<string, string>;
/** hear = the caller opens the right key and listens · replay = MIRA answers a saved message */
// deno-lint-ignore no-explicit-any
export async function hearLater(db: any, biz: string, pageId: string, token: string, hear: (att: any[]) => Promise<string | null>, replay: (row: any) => Promise<void>): Promise<number> {
  const { data } = await db.from("business_messages").select("*").eq("business_id", biz).eq("page_id", pageId).eq("channel", "messenger").eq("direction", "in").eq("body", UNHEARD).gt("created_at", new Date(Date.now() - 57 * 60000).toISOString()).order("created_at", { ascending: true }).limit(12);
  const due = ((data || []) as Row[]).filter((m) => dueNow(m.created_at)).slice(0, 3);
  let done = 0;
  for (const m of due) {
    const f = await fetch(`https://graph.facebook.com/v25.0/${encodeURIComponent(m.ext_id)}?fields=attachments`, { headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(15000) }).then((x) => x.json()).catch(() => null);
    const att = audioOf(f), words = att.length ? await hear(att).catch(() => null) : null;
    if (!words) continue;
    const { data: mine } = await db.from("business_messages").update({ body: `🎤 ${words}`.slice(0, 4000) }).eq("id", m.id).eq("body", UNHEARD).select("id");
    if (!mine?.length) continue; // another run was quicker
    done++;
    const { data: later } = await db.from("business_messages").select("direction,body").eq("business_id", biz).eq("channel", "messenger").eq("sender_id", m.sender_id).gt("created_at", m.created_at).neq("id", m.id).limit(8);
    if (((later || []) as Row[]).some((x) => x.body !== NOT_HEARD)) continue; // the talk went on, or the next voice brings both
    const { data: before } = await db.from("business_messages").select("body").eq("business_id", biz).eq("channel", "messenger").eq("sender_id", m.sender_id).eq("direction", "in").lt("created_at", m.created_at).gt("created_at", new Date(Date.parse(m.created_at) - 5 * 60000).toISOString()).like("body", "🎤 %").neq("body", UNHEARD).order("created_at", { ascending: true }).limit(3);
    await db.from("business_messages").update({ status: "new", needs_human: false, handled: false }).eq("id", m.id);
    await replay({ ...m, body: [...((before || []) as Row[]).map((x) => x.body.slice(3)), words].join(" ").slice(0, 3000) }).catch(async () => { await db.from("business_messages").update({ status: "waiting", needs_human: true }).eq("id", m.id); });
  }
  return done;
}
