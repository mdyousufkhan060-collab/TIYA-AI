// 🔒 Dec 31 2026 15:25 (owner MD YOUSUF KHAN: "কীভাবে সিলেক্ট করবে … দোকানদাররা যেন এরকমভাবে টার্গেট খুঁজতে পারে"). Own file.
// WHO SEES THE AD: ARIN gives the plain idea (groups by what people do, and a few interests in English); this file looks them up in Meta's own
// list with the owner's own token, so an id is never invented. What Meta does not know is left out and named. Used by fb-ad-create (plan and build).
// Groups are joined with OR on purpose: "group AND interest" made our own ad three times dearer (Dec 24–31 2026).
const G = "https://graph.facebook.com/v25.0";
type Item = { id: string; name: string };
export type Audience = { behaviors: Item[]; interests: Item[]; cities: Array<{ key: string; name: string; radius: number }>; gender?: "men" | "women"; people?: string; missing: string[] };
/** what people DO on Facebook, by our own short names → Meta's own names (matched in Meta's list, not by a number kept here) */
export const GROUPS: Record<string, RegExp> = {
  business_owners: /^small business owners$/i, page_admins: /^business page admins\s*$/i, retail_pages: /^retail page admins\s*$/i, food_pages: /^food & restaurant page admins\s*$/i,
  beauty_pages: /^health & beauty page admins\s*$/i, instagram_sellers: /^instagram business profile admins$/i, shop_admins: /^shops admins$/i, new_business: /^new active business \(< 12 months\)$/i, online_buyers: /^engaged shoppers$/i,
};
const ask = async (q: Record<string, string>, token: string) => {
  const r = await fetch(`${G}/search?${new URLSearchParams(q)}`, { headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(15000) }).catch(() => null);
  const d = r ? await r.json().catch(() => null) : null;
  return Array.isArray(d?.data) ? d.data as any[] : [];
};
const norm = (s: string) => s.toLowerCase().replace(/\(.*?\)/g, "").replace(/[^a-z0-9\u0980-\u09ff]+/g, " ").trim();
/** only a name that really carries the asked word; Meta answers "online seller" with "Consumer electronics retailers" */
export function fits(asked: string, found: string): boolean {
  const a = norm(asked), f = norm(found); if (!a || !f) return false;
  return f === a || a.split(" ").every((w) => f.split(" ").some((x) => x === w || x === `${w}s` || `${x}s` === w));
}
export async function findAudience(want: any, token: string): Promise<Audience | null> {
  const list = (v: unknown, n: number) => [...new Set((Array.isArray(v) ? v : String(v || "").split(",")).map((x) => String(x).trim().slice(0, 40)).filter(Boolean))].slice(0, n);
  const groups = list(want?.groups, 6), words = list(want?.interests, 8), places = list(want?.cities, 6);
  const a: Audience = { behaviors: [], interests: [], cities: [], missing: [], ...(want?.gender === "men" || want?.gender === "women" ? { gender: want.gender } : {}) };
  if (groups.length) {
    const all = await ask({ type: "adTargetingCategory", class: "behaviors", limit: "600", locale: "en_US" }, token);
    for (const g of groups) { const re = GROUPS[g], hit = re && all.find((x) => re.test(String(x.name || ""))); if (hit) a.behaviors.push({ id: String(hit.id), name: String(hit.name).trim() }); else a.missing.push(g); }
  }
  await Promise.all(words.map(async (w) => {
    const hit = (await ask({ type: "adinterest", q: w, limit: "15", locale: "en_US" }, token)).filter((x) => fits(w, String(x.name || ""))).sort((x, y) => Number(norm(y.name) === norm(w)) - Number(norm(x.name) === norm(w)))[0];
    if (hit && !a.interests.some((i) => i.id === String(hit.id))) a.interests.push({ id: String(hit.id), name: String(hit.name) }); else if (!hit) a.missing.push(w);
  }));
  await Promise.all(places.map(async (c) => {
    const hit = (await ask({ type: "adgeolocation", location_types: '["city"]', country_code: "BD", q: c, limit: "5" }, token)).find((x) => x.country_code === "BD" && fits(c, String(x.name || "")));
    if (hit) a.cities.push({ key: String(hit.key), name: String(hit.name), radius: 17 }); else a.missing.push(c);
  }));
  return a.behaviors.length || a.interests.length || a.cities.length || a.gender ? a : null;
}
/** the part of Meta's targeting that this audience fills in */
export function audienceSpec(a: Audience | null | undefined, country = "BD"): Record<string, unknown> {
  if (!a) return { geo_locations: { countries: [country] } };
  const who = { ...(a.behaviors?.length ? { behaviors: a.behaviors.map((x) => ({ id: x.id, name: x.name })) } : {}), ...(a.interests?.length ? { interests: a.interests.map((x) => ({ id: x.id, name: x.name })) } : {}) };
  return {
    geo_locations: a.cities?.length ? { cities: a.cities.map((c) => ({ key: c.key, radius: c.radius, distance_unit: "kilometer" })) } : { countries: [country] },
    ...(Object.keys(who).length ? { flexible_spec: [who] } : {}), ...(a.gender ? { genders: [a.gender === "men" ? 1 : 2] } : {}),
  };
}
/** about how many people that is, from Meta; under 1,000 or no answer = nothing said */
export async function howMany(act: string, spec: Record<string, unknown>, token: string): Promise<number> {
  const r = await fetch(`${G}/${act}/reachestimate?${new URLSearchParams({ targeting_spec: JSON.stringify(spec) })}`, { headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(15000) }).catch(() => null);
  const d = r ? await r.json().catch(() => null) : null;
  return Number(d?.data?.users_lower_bound || 0);
}
export const audienceNames = (a: Audience): string => [...a.behaviors, ...a.interests].map((x) => x.name).join(", ") + (a.cities.length ? `${a.behaviors.length + a.interests.length ? " · " : ""}${a.cities.map((c) => c.name).join(", ")}` : "");
