// 🔒 Dec 28 2026 (owner 14:37: "ক্যাম্পেইন ঠিক করে চলছে কিনা, বাড়ানো না কমানো না বন্ধ … মালিককে জানাবে"). Own file. HOW ARIN JUDGES A RUNNING AD.
// Plain sums, no AI, so the same numbers always give the same advice and it costs nothing. An ad is compared only with HIS OWN earlier ads of the same goal,
// never with a made-up "good price". Too early to judge = she says so. Advice only: nothing is changed from here.
export type Nums = { spend: number; results: number; freq: number; ctr: number };
export type Ad = { status: string; hours: number; budget: number; endsIn: number | null; life: Nums; d3: Nums; usual: number | null; changedDaysAgo: number | null; problem?: string; note?: string };
export type Verdict = { v: "fix" | "wait" | "stop" | "lower" | "new_video" | "raise" | "hold" | "off"; why: string; budget?: number };

export const RESULT: Record<string, [RegExp, string]> = { // what Facebook was asked to bring → which action counts, and its name
  CONVERSATIONS: [/^onsite_conversion\.messaging_conversation_started_7d$/, "মেসেজ"], REPLIES: [/^onsite_conversion\.messaging_conversation_started_7d$/, "মেসেজ"],
  OFFSITE_CONVERSIONS: [/^(omni_purchase|purchase)$/, "কেনা"], VALUE: [/^(omni_purchase|purchase)$/, "কেনা"], LEAD_GENERATION: [/^lead$/, "লিড"], QUALITY_LEAD: [/^lead$/, "লিড"],
  LANDING_PAGE_VIEWS: [/^landing_page_view$/, "ওয়েবসাইটে ঢোকা"], LINK_CLICKS: [/^link_click$/, "ক্লিক"], THRUPLAY: [/^video_view$/, "ভিডিও দেখা"], POST_ENGAGEMENT: [/^post_engagement$/, "লাইক-কমেন্ট"],
};
// deno-lint-ignore no-explicit-any
export function countResults(goal: string, row: any): number {
  if (goal === "THRUPLAY") return Number(row?.video_thruplay_watched_actions?.[0]?.value || 0);
  const re = (RESULT[goal] || RESULT.LINK_CLICKS)[0];
  return Math.max(0, ...((row?.actions || []) as any[]).filter((a) => re.test(String(a.action_type))).map((a) => Number(a.value || 0)));
}
export const cost = (n: Nums) => (n.results > 0 ? n.spend / n.results : null);
/** the middle price of one result in his own earlier ads (at least 5 results each); null = he has none to compare with */
export function usualCost(others: Nums[]): number | null {
  const l = others.filter((n) => n.results >= 5 && n.spend > 0).map((n) => n.spend / n.results).sort((a, b) => a - b);
  return l.length ? (l[Math.floor((l.length - 1) / 2)] + l[Math.ceil((l.length - 1) / 2)]) / 2 : null;
}
const step = (b: number, k: number) => (b >= 100 ? Math.round((b * k) / 5) * 5 : Math.round(b * k * 100) / 100);

export function judge(a: Ad): Verdict {
  if (a.problem) return { v: "fix", why: a.problem };
  if (a.note) return { v: "wait", why: a.note };
  if (!/^ACTIVE$/.test(a.status)) return { v: "off", why: "not running" };
  const c3 = cost(a.d3), u = a.usual;
  const nothing = a.d3.results === 0 && a.d3.spend >= (u ? Math.max(3 * u, 0.7 * a.budget) : 2 * a.budget);
  if (nothing && a.hours >= 24) return { v: "stop", why: "money went, no result" };
  if (a.hours < 72 || a.life.spend < 1.5 * a.budget) return { v: "wait", why: "too early, Facebook is still learning" };
  if (u && c3 && c3 >= 2.5 * u && a.d3.results >= 1) return { v: "stop", why: "a result costs over two and a half times his usual" };
  if (a.d3.freq >= 3) return { v: "new_video", why: "the same people see it three times or more" };
  if (u && c3 && c3 >= 1.5 * u) return { v: "lower", why: "a result costs over one and a half times his usual", budget: step(a.budget, 0.8) };
  if (u && c3 && c3 <= 0.85 * u && a.d3.results >= 10 && (a.changedDaysAgo === null || a.changedDaysAgo >= 3)) return { v: "raise", why: "cheaper than his usual, for days", budget: step(a.budget, 1.2) };
  return { v: "hold", why: u ? "about his usual price" : "nothing earlier to compare with yet" };
}
const BN = "০১২৩৪৫৬৭৮৯";
export const bn = (x: number, d = 1) => (Number(x) || 0).toLocaleString("en-IN", { maximumFractionDigits: d }).replace(/\d/g, (c) => BN[+c]);
/** the advice in one or two plain lines */
export function say(name: string, unit: string, cur: string, a: Ad, v: Verdict): string {
  const m = cur === "BDT" ? "টাকা" : cur === "USD" ? "ডলার" : cur, c = cost(a.d3), got = a.d3.results ? `শেষ ৩ দিনে ${bn(a.d3.results, 0)}টা ${unit}, প্রতিটা ${bn(c || 0)} ${m}` : `শেষ ৩ দিনে ${bn(a.d3.spend)} ${m} খরচ, কোনো ${unit} আসেনি`;
  const us = a.usual ? ` (আপনার আগের অ্যাডে লাগত ${bn(a.usual)} ${m})` : "";
  if (a.note && v.v === "wait") return `“${name}” অ্যাডটা ${a.note} দিনের বাজেট ${bn(a.budget)} ${m}।`; // switched on, but not in front of people yet
  switch (v.v) {
    case "fix": return `“${name}” অ্যাডে সমস্যা: ${v.why}`;
    case "stop": return `“${name}” অ্যাডে টাকা নষ্ট হচ্ছে। ${got}${us}। আমার মতে এটা বন্ধ করা উচিত।`;
    case "lower": return `“${name}” অ্যাডের খরচ বেড়ে গেছে। ${got}${us}। বাজেট দিনে ${bn(a.budget)} থেকে ${bn(v.budget || 0)} ${m} করা ভালো, আর নতুন ভিডিও দরকার।`;
    case "new_video": return `“${name}” অ্যাডটা একই মানুষ বারবার দেখছে (গড়ে ${bn(a.d3.freq)} বার)। বাজেট না বাড়িয়ে নতুন ভিডিও দিন।`;
    case "raise": return `“${name}” অ্যাডটা ভালো চলছে। ${got}${us}। চাইলে বাজেট দিনে ${bn(a.budget)} থেকে ${bn(v.budget || 0)} ${m} করা যায়।`;
    case "wait": return `“${name}” অ্যাডটা নতুন, Facebook এখনো মানুষ চিনছে। ${a.life.results ? `এ পর্যন্ত ${bn(a.life.results, 0)}টা ${unit}, খরচ ${bn(a.life.spend)} ${m}` : `এ পর্যন্ত খরচ ${bn(a.life.spend)} ${m}`}। ৩ দিন হওয়ার আগে হাত না দেওয়াই ভালো।`;
    case "hold": return `“${name}” অ্যাডটা ঠিকঠাক চলছে। ${got}${us}। এখন কিছু বদলানোর দরকার নেই।`;
    default: return `“${name}” অ্যাডটা এখন বন্ধ।`;
  }
}
