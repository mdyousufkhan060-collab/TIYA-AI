// 🔒 Dec 30 2026 (owner 18:50): WHO SEES THE AD, changed by ARIN after his yes: ages, men / women / all, where it stands (also Reels, Stories, Instagram), leave out the "cancelled" list, only the "looked" list, the last day. Everything else in Meta's
// setting stays exactly as it was, and the old setting is kept whole, so "আগের মতো করে দাও" puts it back. Own file; ads-care uses it.
// deno-lint-ignore-file no-explicit-any
export type Want = { age_min?: number; age_max?: number; gender?: "men" | "women" | "all"; leave_out_cancelled?: boolean; only_looked?: boolean; everywhere?: boolean };
const BN = "০১২৩৪৫৬৭৮৯"; const bn = (x: unknown) => String(x).replace(/\d/g, (c) => BN[+c]);
export function newTarget(old: any, w: Want, lists: { cancelled: string[]; looked: string[] }): { target: any; said: string[]; problem?: string } {
  const t = JSON.parse(JSON.stringify(old || {})), said: string[] = []; for (const k of ["age_range"]) delete t[k];
  const lo0 = Number(old?.age_min || 18), hi0 = Number(old?.age_max || 65);
  if (w.age_min || w.age_max) {
    const lo = Math.min(64, Math.max(18, Math.round(Number(w.age_min) || lo0))), hi = Math.min(65, Math.max(lo + 1, Math.round(Number(w.age_max) || hi0)));
    if (lo !== lo0 || hi !== hi0) { t.age_min = lo; t.age_max = hi; t.targeting_automation = { ...(t.targeting_automation || {}), advantage_audience: 0 }; said.push(`বয়স ${bn(lo0)}-${bn(hi0)} থেকে ${bn(lo)}-${bn(hi)}`); }
  }
  if (w.gender) {
    const g = w.gender === "men" ? [1] : w.gender === "women" ? [2] : [], now = old?.genders?.length === 1 ? old.genders : [];
    if (JSON.stringify(g) !== JSON.stringify(now)) { if (g.length) { t.genders = g; t.targeting_automation = { ...(t.targeting_automation || {}), advantage_audience: 0 }; } else delete t.genders; said.push(g.length ? (g[0] === 1 ? "শুধু পুরুষ" : "শুধু নারী") : "নারী-পুরুষ সবাই"); }
  }
  if (w.everywhere && old?.publisher_platforms?.length) { for (const k of ["publisher_platforms", "facebook_positions", "instagram_positions", "messenger_positions", "audience_network_positions", "threads_positions", "whatsapp_positions"]) delete t[k]; said.push("শুধু ফিডে না, Reels, Stories আর Instagram-এও দেখাবে"); }
  const add = (key: string, ids: string[]) => { const have = new Set((t[key] || []).map((x: any) => String(x.id))); const more = ids.filter((x) => !have.has(x)); if (more.length) t[key] = [...(t[key] || []), ...more.map((id) => ({ id }))]; return more.length; };
  if (w.leave_out_cancelled) { if (!lists.cancelled.length) return { target: t, said, problem: "বাতিল আর ফেরতের তালিকা এই অ্যাড অ্যাকাউন্টে এখনো নেই।" }; if (add("excluded_custom_audiences", lists.cancelled)) said.push("বাতিল বা ফেরত দেওয়া মানুষ বাদ"); }
  if (w.only_looked) { if (!lists.looked.length) return { target: t, said, problem: "“দেখেছে, কেনেনি” তালিকায় এখনো যথেষ্ট মানুষ নেই।" }; if (add("custom_audiences", lists.looked)) said.push("শুধু যারা দেখে কেনেনি"); }
  return { target: t, said, problem: said.length ? undefined : "এই অ্যাডে এগুলো আগে থেকেই এমন আছে।" };
}
