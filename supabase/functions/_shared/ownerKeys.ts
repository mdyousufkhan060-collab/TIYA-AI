// 🔒 Dec 30 2026 17:14 (owner MD YOUSUF KHAN: "প্রত্যেকটা দোকানে তিনজন মালিক … একটা শেষ হলে আরেকটা থেকে কানেক্ট করে", 17:15 "একটা লেখার জন্য, আরেকটা ভয়েসের জন্য, দুইটাই যেন কাজ করে").
// The keys of ONE shop's own owners (the main one, then the others who opened the admin themselves). Never anybody else's, never ours. A key that said "used up" rests and steps to the
// back, so the next buyer goes straight to the next owner's key. Own file; shop-talk, rose-chat and givenKey use it. A key is never logged.
// deno-lint-ignore-file no-explicit-any
const first = (v: unknown) => String(v || "").split(/[,\s]+/)[0];
export type OwnKey = { key: string; who: string };
export type ShopKeys = { gem: OwnKey[]; groq: OwnKey[] };

/** pure: main owner first, tired ones last, no key twice */
export function inOrder(rows: any[]): ShopKeys {
  const pick = (k: "gem" | "groq"): OwnKey[] => {
    const l = (rows || []).map((r) => ({ key: first(r[k]), who: String(r.who || ""), tired: r[`${k}_tired`] === true })).filter((x) => x.key);
    const o = [...l.filter((x) => !x.tired), ...l.filter((x) => x.tired)];
    return o.filter((x, i) => o.findIndex((y) => y.key === x.key) === i).map(({ key, who }) => ({ key, who }));
  };
  return { gem: pick("gem"), groq: pick("groq") };
}
export async function shopKeys(db: any, storeId: string): Promise<ShopKeys> {
  const { data } = await db.rpc("_store_ai_keys", { p_store: storeId }); return inOrder(data || []);
}
/** this key is used up for now */
export async function rest(db: any, k: OwnKey | undefined, kind: "gem" | "groq", minutes: number): Promise<void> {
  if (k?.who) await db.rpc("_key_rest", { p_who: k.who, p_kind: kind, p_min: Math.max(1, Math.round(minutes)) }).then(() => null, () => null);
}
