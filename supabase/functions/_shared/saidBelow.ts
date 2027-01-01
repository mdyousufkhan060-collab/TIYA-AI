// 🔒 Jan 1 2027 12:27: MIRA wrote "ভালো লাগলে তারপর যত মাসের জন্য ইচ্ছা নিতে পারেন:" on its own, and the price list under it began with the same words.
// A whole paragraph whose words stand again further down is left out; the later, fuller one stays. Nothing else is changed. Last step of our own inbox.
const bare = (x: string) => x.replace(/[\s।.,!?:;"'“”‘’…*-]+/g, " ").trim();
export function saidBelow(reply: string): string {
  const ps = String(reply || "").split(/\n{2,}/);
  if (ps.length < 2) return reply;
  const b = ps.map(bare);
  const keep = ps.filter((_, i) => b[i].length < 10 || (b.indexOf(b[i]) === i // the very same paragraph again: the first one stays
    && (b[i].length < 20 || !b.slice(i + 1).some((y) => y !== b[i] && ` ${y} `.includes(` ${b[i]} `)))));
  return keep.length === ps.length ? reply : keep.join("\n\n").trim();
}
