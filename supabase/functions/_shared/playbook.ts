// 🔒 Dec 18 2026 (owner MD YOUSUF KHAN OK): each agent's PLAYBOOK — extra rules the owner said YES to in the IRIS
// AGENT UPGRADES panel (agent_playbooks, active version). Read with the server key; at most 14 short lines per agent.
// They are added AFTER the safety rules, so they can never undo them.
let cache: Record<string, string[]> = {};
let at = 0;
export async function playbooks(db: any): Promise<Record<string, string[]>> {
  if (Date.now() - at < 60000) return cache;
  try {
    const { data } = await db.from("agent_playbooks").select("agent,rules").eq("active", true);
    const m: Record<string, string[]> = {};
    for (const r of data || []) m[r.agent] = (Array.isArray(r.rules) ? r.rules : []).map((x: unknown) => String(x).slice(0, 220)).slice(0, 14);
    cache = m;
  } catch { /* keep the last copy */ }
  at = Date.now();
  return cache;
}
/** "" when the agent has no playbook yet */
export const playbookText = (m: Record<string, string[]>, agent: string): string =>
  (m[agent] || []).length ? `\nOWNER-APPROVED PLAYBOOK FOR ${agent.toUpperCase()} (follow these too; the safety rules above always win):\n- ${m[agent].join("\n- ")}` : "";
