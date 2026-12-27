// 🔒 Dec 27 2026 12:40 (owner MD YOUSUF KHAN: "বন্ধ থাকলে তুমি নিজেও ব্যবহার করতে পারবা না, আমার টিমও না… কোন কাস্টমারকে যদি আমি দেই তাহলে
// ওইখান থেকে যাবে, নাইলে কোন জায়গায় যাবে না"): the ONE door to our paid key.
//   view ai_given_keys  = filled only while the MAIN switch is ON (only the owner's own login can turn it ON). Read it only AFTER the person
//                         was let in (premium_consume / server_ai_ok_store: the owner gave him AI in CUSTOMERS, or he bought tokens).
//   view ai_server_keys = our own use (team jobs, checks, tests): MAIN switch ON *and* the owner's own Gmail switched ON in CUSTOMERS.
// Nobody is let in for being an admin. Not given → his own free key; none → nothing. Never a key in a log. Own file.
// deno-lint-ignore-file no-explicit-any
export type Keys = { gemini: string[]; groq: string[] };
const split = (v?: string) => String(v || "").split(/[,\s]+/).map((k) => k.trim()).filter(Boolean);
const one = (o: any) => (Array.isArray(o) ? o[0] : o) || {};

export async function readGiven(db: any): Promise<Keys> {
  const { data } = await db.from("ai_given_keys").select("kind,value");
  const by = (k: string) => [...new Set((data || []).filter((r: any) => r.kind === k || r.kind === k + "_more").flatMap((r: any) => split(r.value)))] as string[];
  return { gemini: by("gemini"), groq: by("groq") };
}

/** a signed-in person: given → our key, else his own free key ("tts" takes no tokens, "text" takes a reply's tokens) */
export async function keysForPerson(db: any, uid: string, kind: "tts" | "text" | "voice" = "tts", ownFromApp = ""): Promise<Keys> {
  const { data: c } = await db.rpc("premium_consume", { p_user: uid, p_kind: kind });
  if (c?.ok) {
    const g = await readGiven(db);
    const k = { gemini: c.gemini === false ? [] : g.gemini, groq: c.groq === false ? [] : g.groq };
    if (k.gemini.length || k.groq.length) return k;
  }
  if (/^AIza[0-9A-Za-z_-]{30,}$/.test(ownFromApp)) return { gemini: [ownFromApp], groq: [] };
  const o = one((await db.rpc("_user_agent_keys", { p_user: uid })).data);
  return { gemini: split(o.gem), groq: split(o.groq) };
}

/** a shop: its owner was given AI → our key, else the owner's own free key */
export async function keysForStore(db: any, storeId: string): Promise<Keys> {
  const { data: ok } = await db.rpc("server_ai_ok_store", { p_store: storeId });
  if (ok === true) { const g = await readGiven(db); if (g.gemini.length || g.groq.length) return g; }
  const o = one((await db.rpc("_store_owner_ai_keys", { p_store: storeId })).data);
  return { gemini: split(o.gem), groq: split(o.groq) };
}
