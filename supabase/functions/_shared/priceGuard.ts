// 🔒 Dec 13 2026 17:11 (owner MD YOUSUF KHAN OK — research item 1, MIRA + NAIRA): CHECK PRICES BEFORE A REPLY GOES OUT.
// Every money amount in the shop chat's reply (৳ / টাকা / Tk) must be a real number from the shop's own information:
// a product price, an old price, a delivery charge, or a simple sum / multiple of those. If one is not, the reply is
// written again once with the right list; if it is still wrong, a safe line goes out instead and the shop owner is told.
// Code, not a prompt (the check cannot be talked around). Own file; rose-chat uses it.

const BN = '০১২৩৪৫৬৭৮৯';
const toEn = (s: string) => s.replace(/[০-৯]/g, (d) => String(BN.indexOf(d)));

/** money amounts written in a reply (needs a money word next to the number) */
export function moneyIn(text: string): number[] {
  const t = toEn(String(text || ''));
  const out: number[] = [];
  const re = /(?:৳\s*|(?:tk|taka)\.?\s*)(\d[\d,]*(?:\.\d+)?)|(\d[\d,]*(?:\.\d+)?)\s*(?:\/-\s*)?(?:৳|টাকা|টাকায়|টাকার|tk\b|taka\b|bdt\b)/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(t))) {
    const n = Number(String(m[1] || m[2] || '').replace(/,/g, ''));
    if (Number.isFinite(n) && n > 0) out.push(Math.round(n));
  }
  return out;
}

/** every number written in the shop information, and the sums a customer may hear (price + delivery, 2–10 pieces) */
export function allowedFrom(info: string): Set<number> {
  const base = new Set<number>();
  for (const x of toEn(String(info || '')).match(/\d[\d,]*(?:\.\d+)?/g) || []) {
    const n = Math.round(Number(x.replace(/,/g, '')));
    if (n > 0 && n < 10_000_000) base.add(n);
  }
  const ok = new Set<number>(base);
  const list = [...base];
  for (const a of list) {
    for (let q = 2; q <= 10; q++) ok.add(a * q);
    for (const b of list) ok.add(a + b);
    for (const b of list) if (a > b) ok.add(a - b); // a discount (old price − price)
  }
  return ok;
}

/** the amounts in the reply that are NOT in the shop's information */
export function wrongMoney(reply: string, info: string): number[] {
  const ok = allowedFrom(info);
  return [...new Set(moneyIn(reply))].filter((n) => !ok.has(n));
}
