// 🔒 Dec 29 2026 23:04 (owner MD YOUSUF KHAN: "ঠিক আছে ওকে এটা চালু করে দাও", on these three exact lines). Own file, MY ROSE BD's own Page only.
// Somebody went quiet: 2 to 3½ hours after their last message they get ONE of these lines, by what the talk was about. By day only (9:00-21:30), at most once
// in 3 days, never to who gave a number, said no, said thanks and goodbye, is ill or in grief, or is being answered by a person. No AI writes here.
// The next-day reminder (leadNudge.ts) stays as it is. The STOP ALL switch stops this too (sendDm).
// 🔒 Jan 1 2027 15:00 (owner "ঠিক আছে করো", on this exact line): she asked "what do you sell?" and it was never answered → that easy question again, not the shop's name.
// (Dec 29 - Jan 1: 14 lines sent, 1 answer.)
import { pickDesigns } from "./shopPicker.ts";
const OUR = "9a1e970b-cc4b-43d7-8d79-c1d557a3cc88";
export const LINES = {
  video: "ভিডিওটা কি দেখতে পেরেছেন? কোথায় আটকেছেন লিখুন, আমি দেখিয়ে দেব।",
  price: "এখন কোনো টাকা লাগবে না, আগে ১৫ দিন ফ্রি চালিয়ে দেখুন। দোকানের নাম কী রাখবেন?",
  goods: "আপনি কী বিক্রি করেন, শুধু এটুকু লিখুন। সেই রকম একটা নমুনা দোকান দেখাব, কোনো টাকা লাগবে না।",
  help: "আপনার মোবাইল নম্বরটা দিন, আমরা ফোন করে ধাপে ধাপে দেখিয়ে দেব।",
};
const norm = (t: string) => String(t || "").replace(/\u09A1\u09BC/g, "\u09DC").replace(/\u09A2\u09BC/g, "\u09DD").replace(/\u09AF\u09BC/g, "\u09DF").trim();
const re = (s: string) => new RegExp(norm(s), "iu");
const NUM = /(?:\+?88|৮৮)?[0০][1১][3-9৩-৯][0-9০-৯]{8}/;
const NO = re("লাগবে না|লাগবো না|দরকার না[ইেি]|প্রয়োজন নেই|(নিব|নেব|নিবো|নেবো|করব|করবো|চাই|নিতে চাই|নিতে পারছি|পারছি|আগ্রহী|ইন্টারেস্টেড) ?না(?![\\p{L}\\p{M}])|মেসেজ (দিবেন|দেবেন|দিয়েন) না|বিরক্ত|দুঃখিত|not interested|no thanks|পরে জানাব|ফালতু|প্রতারক|বাটপার");
const SAD = re("মারা (গেছে|গেছেন|গিয়েছে|যান)|ইন্তেকাল|অসুস্থ|হাসপাতাল|দুর্ঘটনা|এক্সিডেন্ট");
const BYE = re("^(অনেক )?(ধন্যবাদ|থ্যাংক[^ ]*|thanks?( you)?|আল্লাহ হাফেজ|ইনশাআল্লাহ|আচ্ছা|ভালো থাকবেন)[\\s।.!😊🙂👍]*$");
const DONE = re("(দোকান|ওয়েবসাইট|সাইট) (খুলেছি|খুলছি|খুলে ফেলেছি|বানিয়েছি)|একাউন্ট খুলেছি|অ্যাকাউন্ট খুলেছি");
const ASKED = re("(কী|কি)(?![\\p{L}\\p{M}])[^?।!\\n]{0,30}(বিক্রি|সেল) কর(েন|ছেন|বেন|তে চান)[^?।!\\n]{0,25}\\?"); // her real question, not the greeting
type M = { me: boolean; body: string; at: string; ai?: boolean };

/** which line fits; null = none. all = the talk, newest first */
export function quietLine(all: M[], now = Date.now()): keyof typeof LINES | null {
  const h = new Date(now + 6 * 3600e3), hour = h.getUTCHours() + h.getUTCMinutes() / 60;
  if (hour < 9 || hour >= 21.5 || !all.length || !all[0].me) return null; // the last word must be ours
  const theirs = all.filter((m) => !m.me), i = all.findIndex((m) => !m.me);
  if (!theirs.length) return null;
  const quiet = (now - Date.parse(theirs[0].at)) / 3600e3;
  if (quiet < 2 || quiet > 3.5) return null;
  const answer = all.slice(0, i); // everything we said after their last message
  if (answer.some((m) => m.ai === false)) return null; // a person is talking with them
  if (theirs.some((m) => NUM.test(m.body.replace(/[\s-]/g, "")) || SAD.test(norm(m.body)) || DONE.test(norm(m.body)))) return null;
  if (theirs.slice(0, 4).some((m) => NO.test(norm(m.body))) || BYE.test(norm(theirs[0].body))) return null;
  const said = norm(answer.map((m) => m.body).join("\n")), before = norm(all.filter((m) => m.me).slice(0, 3).map((m) => m.body).join("\n")), ask = norm(theirs[0].body);
  if (re("নম্বর(টা|টি)?[^।\\n]{0,24}(দিন|লিখে দিন|লিখুন)").test(before)) return "help";
  if (ASKED.test(said) && !pickDesigns(theirs.map((m) => m.body).join("\n")).length) return "goods";
  if (re("দাম|প্রাইস|price|কত টাকা|খরচ|চার্জ|প্ল্যান|প্যাকেজ").test(ask) || /মাসে [^।\n]{0,20}টাকা|১,৫০০/.test(said)) return "price";
  if (/youtu\.?be/.test(before)) return "video";
  return null;
}

// deno-lint-ignore no-explicit-any
export async function runQuietNudge(db: any, sendDm: (page: any, psid: string, text: string) => Promise<{ ok: boolean }>): Promise<number> {
  const now = Date.now(), iso = (h: number) => new Date(now - h * 3600e3).toISOString();
  const { data: ins } = await db.from("business_messages").select("sender_id,page_id,customer_name").eq("business_id", OUR).eq("channel", "messenger").eq("direction", "in")
    .not("sender_id", "is", null).gte("created_at", iso(3.5)).lte("created_at", iso(2)).limit(100);
  const who = new Map(((ins || []) as Array<{ sender_id: string; page_id: string; customer_name: string }>).map((m) => [m.sender_id, m]));
  let sent = 0;
  for (const m of [...who.values()].slice(0, 20)) {
    const { data: talk } = await db.from("business_messages").select("direction,body,created_at,ai_generated,status").eq("business_id", OUR).eq("channel", "messenger").eq("sender_id", m.sender_id).order("created_at", { ascending: false }).limit(40);
    const k = quietLine(((talk || []) as any[]).map((x) => ({ me: x.direction === "out", body: String(x.body || ""), at: x.created_at, ai: x.direction !== "out" || x.status === "lead_nudge" ? undefined : Boolean(x.ai_generated) })), now);
    if (!k) continue;
    const { data: ok } = await db.rpc("quiet_nudge_take", { p_id: m.sender_id, p_kind: k }); // one caller only, once in 3 days
    if (ok !== true) continue;
    const { data: b } = await db.from("businesses").select("owner_id").eq("id", OUR).maybeSingle();
    const { data: page } = await db.from("fb_pages").select("token").eq("user_id", b?.owner_id || "").eq("page_id", m.page_id).maybeSingle();
    if (!page?.token) continue;
    const r = await sendDm({ page_id: m.page_id, token: page.token }, m.sender_id, LINES[k]);
    await db.from("business_messages").insert({ business_id: OUR, channel: "messenger", direction: "out", body: LINES[k], ai_generated: false, customer_name: m.customer_name, page_id: m.page_id, sender_id: m.sender_id, status: r.ok ? "lead_nudge" : "lead_nudge_failed", handled: true });
    if (r.ok) sent++;
  }
  return sent;
}
