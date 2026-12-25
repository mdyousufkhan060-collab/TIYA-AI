/**
 * 🔒 Dec 14 2026 (owner OK, mockup mira_product_description_mockup — writing = MIRA's lane): the existing
 * "✨ AUTO SEO WITH ROSE" button in the product form also fills an EMPTY short / full description. MIRA writes only from
 * the real facts given here (name, price, old price, category, options, product info fields, the shop's delivery
 * charges and return days) and never invents material, sizes or promises. Bangla name → Bangla text, else English.
 * Uses the owner's own Gemini key (free key works) through /api/gemini/chat, like AUTO SEO. Nothing is saved here:
 * the owner reads it and presses SAVE. Own file; StorePanel.tsx autoSeo calls it.
 */
export type MiraFacts = {
  shop: string; name: string; price: number; oldPrice?: number | null; category?: string; optionsLabel?: string;
  options?: string[]; specs?: Record<string, string>; din?: number | null; dout?: number | null; returnDays?: number | null;
};

const BN = /[ঀ-৿]/;

export async function miraDescribe(key: string, f: MiraFacts): Promise<{ short: string; full: string } | null> {
  const bn = BN.test(f.name);
  const facts = [
    `Shop: ${f.shop}`, `Product: ${f.name}`, `Price: ${f.price} Tk`,
    f.oldPrice && f.oldPrice > f.price ? `Old price: ${f.oldPrice} Tk` : '',
    f.category ? `Category: ${f.category}` : '',
    f.options && f.options.length ? `${f.optionsLabel || 'Options'}: ${f.options.join(', ')}` : '',
    ...Object.entries(f.specs || {}).filter(([k, v]) => k[0] !== '_' && String(v || '').trim()).map(([k, v]) => `${k}: ${v}`),
    f.din != null && f.dout != null ? `Delivery: inside Dhaka ${f.din} Tk, outside Dhaka ${f.dout} Tk, cash on delivery` : '',
    f.returnDays === 0 ? 'Return: not returnable' : f.returnDays && f.returnDays > 0 ? `Return: within ${f.returnDays} days` : '',
  ].filter(Boolean).join('\n');
  const sys = `You are MIRA, the product writer of a Bangladeshi online shop. Write in ${bn ? 'simple natural Bangla (English words only for sizes/brand)' : 'simple clear English'}.
Use ONLY the FACTS. Never invent material, fabric, weight, size chart numbers, warranty, origin, discounts or delivery times that are not in the FACTS. No emoji, no ALL CAPS, no price inside the short text.
Return ONLY JSON {"short":"...","full":"..."}.
short: one sentence, max 150 characters, what it is and who it suits.
full: 2 short sentences: first what the buyer gets, then the feature in the FACTS that gives it (no praise words like best or premium), then lines starting with "• " for options, delivery, cash on delivery and return (only those in the FACTS). Max 700 characters.`;
  try {
    const res = await fetch('/api/gemini/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-gemini-api-key': key },
      body: JSON.stringify({ message: `FACTS:\n${facts}`, history: [], systemInstruction: sys }),
    });
    const j = await res.json();
    const m = String(j?.text || '').match(/\{[\s\S]*\}/);
    if (!m) return null;
    const o = JSON.parse(m[0]);
    const clean = (t: unknown, n: number) => String(t || '').replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '').trim().slice(0, n);
    const short = clean(o.short, 160);
    const full = clean(o.full, 1200);
    return short || full ? { short, full } : null;
  } catch {
    return null;
  }
}
