// 🔒 Dec 24 2026 (owner: "যেন কোনোভাবেই কোনো হ্যাকার প্রবলেম না করতে পারে"): only OUR OWN timer may start a timed job. Every cron job
// sends the job key (x-cron-key = cron_keys 'jobs', readable only by the server). Before, a stranger who knew the address could
// start the jobs again and again and burn the free AI quota. Own file.
// deno-lint-ignore-file no-explicit-any
function same(a: string, b: string): boolean {
  if (!a || !b || a.length !== b.length) return false;
  let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
/** true when the call comes from our own timer / database */
export async function fromOurTimer(req: Request, db: any): Promise<boolean> {
  const got = req.headers.get("x-cron-key") || "";
  if (!got) return false;
  const { data } = await db.from("cron_keys").select("value").eq("name", "jobs").maybeSingle();
  return same(got, String(data?.value || ""));
}
/** the signed-in person, or null */
export async function whoIs(req: Request, db: any): Promise<{ id: string; email: string } | null> {
  const t = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (!t) return null;
  const { data } = await db.auth.getUser(t).catch(() => ({ data: null }));
  return data?.user ? { id: data.user.id, email: String(data.user.email || "").toLowerCase() } : null;
}
export async function isAdminPerson(req: Request, db: any): Promise<boolean> {
  const u = await whoIs(req, db);
  if (!u?.email) return false;
  const { data } = await db.from("admins").select("email").eq("email", u.email).maybeSingle();
  return Boolean(data);
}
export const refuse = () => new Response(JSON.stringify({ ok: false, error: "Not allowed" }), { status: 401, headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" } });

const hits = new Map<string, number[]>();
/** at most `max` calls a minute from one internet address (per server instance) */
export function tooMany(req: Request, max: number): boolean {
  const ip = (req.headers.get("x-forwarded-for") || "x").split(",")[0].trim(); const now = Date.now();
  const l = (hits.get(ip) || []).filter((t) => now - t < 60000);
  if (hits.size > 5000) hits.clear();
  l.push(now); hits.set(ip, l);
  return l.length > max;
}
