// 🔒 Dec 27 2026 14:30 (seen in a real chat: "ওষুধি দোকান বা ওযুঢ ঘর দোকানটা"; in tests: "মেডিকেয়ার", "MediCare"): MIRA must call our demo shops by
// their one right name. Old names and her own spellings become the right name; a link to the same demo shop that she wrote herself goes out,
// because the app puts the picture card with that link under the message. Only used when a design was chosen. Own file.
const OLD: Record<string, RegExp> = {
  foodbazaar: /food ?bazaar|ফুড ?বাজার/giu, fashionhub: /fashion ?hub|ফ্যাশন ?হাব/giu, sotadari: /sotadari|সততাদারি|সোতাদারি/giu, gadgetzone: /gadget ?zone|গ্যাজেট ?জোন/giu,
  homenest: /home ?nest|হোম ?নেস্ট/giu, medicare: /medi ?care|মেডি ?কে(?:য়া|য়া)র|ওষুধি দোকান বা ও\S+ ?ঘর|ও[ষয]ু[ধঢ] ?ঘর/giu, printpack: /print ?pack|প্রিন্ট ?প্যাক/giu,
  glowbeauty: /glow ?beauty|গ্লো ?বিউটি/giu, boighor: /boi ?ghor|বই ?ঘর/giu, cakehouse: /cake ?house|কেক ?হাউ[সজ]/giu, dapperclub: /dapper ?club|ড্যাপার ?ক্লাব/giu,
  bytebuild: /byte ?build|বাইট ?বিল্ড/giu, powertech: /power ?tech|পাওয়ার ?টেক/giu,
};
export function rightShopName(reply: string, key: string | undefined, name: string | undefined): string {
  if (!key || !name) return reply;
  // the demo link (with a "Name:" or 👉 before it) goes out, the card brings it
  let t = String(reply || "").replace(new RegExp(`[ \\t]*(?:👉[ \\t]*)?(?:[^\\n:।?!]{0,30}:[ \\t]*)?https?://(?:www\\.)?myrosebd\\.com/demos/store\\.html\\?s=${key}\\b`, "giu"), "");
  if (OLD[key]) t = t.replace(OLD[key], name);
  return t.replace(/[:：][ \t]*(\n|$)/g, "।$1").replace(/।{2,}/g, "।").replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim() || reply;
}
