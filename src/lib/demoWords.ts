/**
 * 🔒 Dec 27 2026 00:27 (owner MD YOUSUF KHAN: "প্রত্যেকটা এডমিন পেনালের ভিতরে যেন ওই নাম, ওই প্রোডাক্টগুলো থাকে"): the sample chats, messages, reviews
 * and advert name in a DEMO admin speak about that shop's own products ({0}, {1} = product names, {৳0} = its price). Demo only; no real shop uses this. Own file.
 */
const bn = (n: number) => Math.round(n).toLocaleString('en-IN').replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[+d]);
export function demoWords(text: string, prods: Array<{ name?: string; price?: number | string }>): string {
  return text.replace(/\{(৳?)(\d)\}/g, (_all, taka: string, n: string) => {
    const p = prods[+n] || prods[0];
    if (!p) return '';
    return taka ? bn(Number(p.price) || 0) : String(p.name || '');
  });
}
