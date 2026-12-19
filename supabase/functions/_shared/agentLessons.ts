// 🔒 Dec 19 2026 (owner: "ভুল করলেও যেন ওইখান থেকে শিখে যে ভবিষ্যতে এটা করা যাবে না"). Own file.
// The newest active lessons of one business (table agent_lessons, filled by DB triggers when NAIRA stops a reply or the
// owner answers a customer himself) as a short prompt block for MIRA. Like "Reflexion": past mistakes and the owner's own
// answers go into the next prompt as plain words. Lessons never beat the shop data on prices or facts.
const cut = (s: unknown, n: number) => String(s ?? "").replace(/\s+/g, " ").trim().slice(0, n);

export async function lessonsFor(db: any, businessId: string): Promise<string> {
  const { data } = await db.from("agent_lessons").select("kind,customer_text,wrong_text,right_text,why")
    .eq("business_id", businessId).eq("active", true).order("created_at", { ascending: false }).limit(16);
  const rows = (data || []) as Array<Record<string, string | null>>;
  if (!rows.length) return "";
  const avoid = rows.filter((r) => r.kind === "avoid" && r.wrong_text).slice(0, 8)
    .map((r) => `- AVOID: customer wrote «${cut(r.customer_text, 160)}», a reply «${cut(r.wrong_text, 200)}» was stopped${r.why ? ` (${cut(r.why, 120)})` : ""}. Never answer like that again.`);
  const ex = rows.filter((r) => r.kind === "example" && r.right_text).slice(0, 8)
    .map((r) => `- OWNER'S WAY: customer wrote «${cut(r.customer_text, 160)}», the owner himself answered «${cut(r.right_text, 260)}». For a similar question give the same facts and decision, in fresh words.`);
  if (!avoid.length && !ex.length) return "";
  return `LESSONS FROM THIS SHOP'S OWN PAST (learned from replies NAIRA stopped and from the owner's own answers — follow them; if a lesson disagrees with the BUSINESS DATA, the data wins and you ask_owner):\n${[...avoid, ...ex].join("\n")}`;
}
