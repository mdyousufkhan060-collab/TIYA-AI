// 🔒 Dec 14 2026 (owner MD YOUSUF KHAN): the SERVER AI master switch (admin › Money › Prices & AI keys).
// OFF = the old Supabase secret keys (GEMINI_API_KEY / GROQ_API_KEY) are not used either, so nothing is spent.
// The admin's keys (view ai_server_keys) are already empty while OFF. Call loadAiSwitch(db) before envIfOn().
let on = false;
let at = 0;
export async function loadAiSwitch(db: any): Promise<boolean> {
  if (Date.now() - at < 15000) return on;
  try {
    const { data } = await db.from("site_settings").select("value").eq("key", "server_ai_on").maybeSingle();
    on = data?.value === true;
  } catch {
    on = false;
  }
  at = Date.now();
  return on;
}
export const envIfOn = (name: string): string => (on ? Deno.env.get(name) ?? "" : "");
