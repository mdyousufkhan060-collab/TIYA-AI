// 🔒 Dec 24 2026 (owner MD YOUSUF KHAN: "একই মেসেজ দেখা যায় অনেকবার … মানুষের মতন উত্তর দিতে পারে"). Own file.
// The FREE ready answers (ourAnswers / freeAnswers / shopPicker designs) went out word for word every time — the same
// person who asked twice got the same long block twice, and everyone got the same opening line.
// fresh(): a ready answer goes to one customer only ONCE (14 days). Asked again → null, so MIRA answers in her own new
// words with the chat history (NO_REPEAT + HUMAN_LINE). The opening few words are also varied so it reads less like a script.

const norm = (s: string) => String(s || "").replace(/[\s‌‍।.!?,:;'"“”()\-–—😊🙂👉✅]+/gu, "").toLowerCase();

const OPENINGS: [RegExp, string[]][] = [
  [/^অবশ্যই 😊/, ["অবশ্যই 😊", "জি, অবশ্যই পারবেন 😊", "হ্যাঁ, খুব সহজেই 😊", "জি 😊"]],
  [/^হ্যাঁ 😊/, ["হ্যাঁ 😊", "জি 😊", "জি, ঠিক ধরেছেন 😊"]],
  [/^আপনার ব্যবসার সাথে মিলিয়ে এই ডিজাইনগুলো দেখুন/, ["আপনার ব্যবসার সাথে মিলিয়ে এই ডিজাইনগুলো দেখুন", "আপনার কাজের সাথে মিল রেখে কয়েকটা ডিজাইন দিলাম", "এই ডিজাইনগুলো আপনার ব্যবসার সাথে ভালো মানাবে"]],
];

// fingerprint = the message without its (varied) opening words
const ALL_OPEN = OPENINGS.flatMap(([, l]) => l).sort((a, b) => b.length - a.length);
function mark(s: string): string {
  let t = String(s || "").trim();
  const o = ALL_OPEN.find((x) => t.startsWith(x));
  if (o) t = t.slice(o.length);
  return norm(t).slice(0, 80);
}

function vary(body: string): string {
  for (const [re, list] of OPENINGS) {
    if (re.test(body)) return body.replace(re, list[Math.floor(Math.random() * list.length)]);
  }
  return body;
}

/** The ready answer (opening varied), or null when this customer already got it → let MIRA answer naturally. */
export async function fresh(db: any, bizId: string, senderId: string, body: string | null): Promise<string | null> {
  if (!body) return null;
  const m = mark(body);
  if (m.length < 20) return vary(body);
  const since = new Date(Date.now() - 14 * 86400000).toISOString();
  const { data } = await db.from("business_messages").select("body").eq("business_id", bizId).eq("sender_id", senderId)
    .eq("direction", "out").gt("created_at", since).order("created_at", { ascending: false }).limit(40);
  const seen = (data || []).some((r: any) => mark(String(r.body || "")) === m || norm(String(r.body || "")).includes(m.slice(-Math.max(20, m.length - 25)))) /* the name / স্যার may stand in the opening */;
  return seen ? null : vary(body);
}

export const HUMAN_LINE =
  "Talk like a real shop person, not a bot: answer exactly what they asked NOW in fresh words, short and natural, matching how they write. If they ask something you already answered, do not paste the earlier message again — answer it in one or two new lines (a different way), and ask one small question that moves things forward. " +
  // 🔒 Dec 25 2026 15:37 (owner): understand first, in every shop
  "Before you write, decide for yourself what they really want: to know, to choose, to buy, to complain, or only to be reassured, and answer THAT. Two questions = two answers. If they are worried or upset, one kind line about it comes first. If they cannot choose, name the ONE product or way you would take and why, using only the shop's data. Never ask twice for something they already told you or did not want to give.";
