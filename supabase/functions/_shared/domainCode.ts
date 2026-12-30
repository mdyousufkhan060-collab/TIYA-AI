// 🔒 Dec 30 2026 20:52 (owner: "এটা নিয়ে কোথায় বসাবে, এটাও যেন ওরা বসাতে পারে ওদেরকে দিলে"): META'S CODE FOR A SHOP'S OWN WEBSITE NAME. The owner gives the line (or a picture of it), ARIN puts it into the
// shop's own page head (api/shop.js writes the meta tag, so Meta reads it without JavaScript). Not a secret: it stands openly on the page. Own file.
export function domainCode(said: string): string {
  const t = String(said || ""), m = t.match(/content\s*=\s*["'“”]?\s*([a-z0-9]{20,64})/i) || t.match(/facebook-domain-verification\s*[=:"'\s]+\s*([a-z0-9]{20,64})/i) || t.match(/^\s*([a-z0-9]{20,64})\s*$/i);
  return m ? m[1].toLowerCase() : "";
}
/** the shop it is for; shops without their own domain do not need it */
export function domainShop(shops: Array<{ id: string; name: string; slug?: string; custom_domain?: string | null }>, words: string): { shop?: { id: string; name: string; slug?: string; custom_domain?: string | null }; problem?: string } {
  const own = shops.filter((s) => s.custom_domain), w = String(words || "").toLowerCase().trim();
  if (!own.length) return { problem: "আপনার কোনো দোকানে নিজের ডোমেইন বসানো নেই। myrosebd.com-এর ভেতরের দোকানের জন্য এই কোড লাগে না।" };
  const hit = w ? own.filter((s) => w.includes(String(s.custom_domain).toLowerCase()) || w.includes(String(s.name).toLowerCase()) || String(s.name).toLowerCase().includes(w)) : own;
  if (hit.length === 1) return { shop: hit[0] };
  return { problem: `কোন ওয়েবসাইটের কোড এটা? ${own.map((s) => s.custom_domain).join(", ")}` };
}
