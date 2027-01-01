// 🔒 Jan 1 2027 17:50 (owner MD YOUSUF KHAN: "পরবর্তী কাজ ধরো" = teach ZAYAN). Own file. THE NEXT VIDEO IDEA comes from what people on THIS Page really watched.
// Seen in the ideas of Dec 11 - Jan 1: an invented person with an invented first sale, steps that do not exist in the app, "subscribe" and "link in bio" on a Facebook Page, and a
// tutorial every time, although the tutorials were watched least. The idea only knew likes of the last 5 posts; now it sees the best and the least watched videos.
type V = { created_time?: string; length?: number; views?: number; description?: string };
const line = (v: V) => `${v.views} views · ${Math.round(Number(v.length) || 0)} s · ${String(v.description || "").replace(/\s+/g, " ").slice(0, 110)}`;
/** only videos older than a day that somebody has seen; "" when fewer than 4 */
export function watched(list: V[] | undefined, now = Date.now()): string {
  const l = (list || []).filter((v) => Number(v.views) > 0 && now - Date.parse(String(v.created_time || "")) > 86400000).sort((a, b) => Number(b.views) - Number(a.views));
  if (l.length < 4) return "";
  return `\nMOST WATCHED ON THIS PAGE (some may have had paid reach, you cannot see that):\n${l.slice(0, 5).map(line).join("\n")}\nLEAST WATCHED:\n${l.slice(-3).map(line).join("\n")}`;
}
export const IDEA_RULES = `HOW TO THINK OF THE IDEA: look what the most watched ones have in common (kind of story, first line, length, people or screen) and make a NEW one of that kind about another trouble of the same viewers; never the same story again, never the kind that is watched least. First line = the trouble or a strange situation, spoken by a person within 3 seconds, no greeting ("হ্যালো বন্ধুরা" is a lost viewer). One idea only, under 60 seconds, every line with its own picture. End with one easy question for a comment.
NEVER: an invented customer, name, sale, number or review; a button or step that does not stand in the texts below; a promise of sales; "subscribe", "link in bio" (this is a Facebook Page). A made-up funny character (a talking parcel, a judge) is fine because everybody sees that it is a story. Simple spoken Bangla.`;
