// 🔒 Dec 29 2026 21:10 (owner OK, Mira-Check-Mockup.png): MIRA CHECK. What she understood is written beside the message (table mira_trace, main admin only). Never stops an answer.
// deno-lint-ignore no-explicit-any
export function traceIt(db: any, id: string, o: { understood?: string; kind?: string; sure?: number }): void {
  const run = db.from("mira_trace").upsert({ message_id: id, understood: String(o.understood || "").slice(0, 200), kind: String(o.kind || "").slice(0, 20), sure: Number.isFinite(o.sure) ? o.sure : null }).then(() => null, () => null);
  // deno-lint-ignore no-explicit-any
  try { (globalThis as any).EdgeRuntime?.waitUntil(run); } catch { /* written in its own time */ }
}
