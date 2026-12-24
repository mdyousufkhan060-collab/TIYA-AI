import { insightsFor } from "./chatInsights.ts";
// 🔒 Dec 18 2026 (owner MD YOUSUF KHAN: "আপডেট কিভাবে ওদেরকে করা যায়… আরও ইন্টেলিজেন্ট"): the TEAM'S DAILY BRIEF.
// IRIS already checks the world 3 times a day (real, fact-checked news with links: bKash/Nagad, courier, Meta rules,
// free/stronger AI). This file hands each agent the part of it that is its lane, so ARIN / MIRA / ZAYAN / ROSE plan
// with what is true THIS week, not only with old training. Read-only (service key inside the function), last 48 hours.
// AI LAB items (how to make the team smarter) go only to the admin's ROSE job. IRIS's name is never passed on.
export async function teamBrief(db: any): Promise<(lane: string, admin?: boolean) => string> {
  let news: any[] = [];
  try {
    const { data } = await db.from("iris_reports").select("news,created_at").gte("created_at", new Date(Date.now() - 48 * 3600000).toISOString()).order("created_at", { ascending: false }).limit(4);
    const seen = new Set<string>();
    for (const r of data || []) for (const n of Array.isArray(r.news) ? r.news : []) {
      const k = String(n?.title || "").slice(0, 80).toLowerCase();
      if (!k || seen.has(k)) continue;
      seen.add(k); news.push(n);
    }
  } catch { news = []; }
  // 🔒 Dec 24 2026 (owner): MY ROSE BD's own team also plans with what the customers' chats taught (chat-learn)
  let taught = "";
  try {
    const { data: b } = await db.from("businesses").select("id").ilike("name", "my rose bd").limit(1).maybeSingle();
    if (b) taught = await insightsFor(db, b.id, 8);
  } catch { taught = ""; }
  return (lane: string, admin = false) => {
    const L = lane.toUpperCase();
    const own = admin && taught ? `\n${taught}` : "";
    const mine = news.filter((n) => {
      const lab = /^AI LAB/i.test(String(n?.title || ""));
      if (lab) return admin && L === "ROSE";
      return String(n?.lane || "").toUpperCase() === L;
    }).slice(0, 4);
    if (!mine.length) return own;
    return own + `\nTHIS WEEK'S REAL NEWS FOR YOUR LANE (checked, use it only if it fits this business; never invent more):\n` +
      mine.map((n) => `- ${String(n.title).slice(0, 140)} — ${String(n.bn || "").slice(0, 200)}${n.link ? " (" + String(n.link).slice(0, 160) + ")" : ""}`).join("\n");
  };
}
