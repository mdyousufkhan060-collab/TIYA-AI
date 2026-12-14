// 🔒 Dec 14 2026 (owner OK "ok" — idea 5, "দোকানের নিজের প্রশ্ন-উত্তর", ROSE's lane; owner: "১০০% অটোমেটিক"):
// /llms.txt on every shop's own address = a plain-text page that AI search (ChatGPT, Gemini, Perplexity…) and Google read
// to understand the shop: what it sells, delivery charges, cash on delivery, payment, return rule, contact, its products
// with price and link, and a short Q&A — ALL built at request time from the shop's REAL public data (nothing invented,
// no AI used, always up to date). No work for the shop owner. Served by api/sitemap.js (?feed=llms; the plan allows no
// new function); vercel.json sends /llms.txt of shop hosts here. Own file.
import { loadShopFull, shopUrl, whichShop } from './_store.js';
import { productUrl } from './_product_seo.js';

const line = (t) => String(t ?? '').replace(/[\r\n]+/g, ' ').replace(/\s+/g, ' ').trim();
const tk = (n) => `${Math.round(Number(n) || 0)} Tk`;

export default async function shopLlms(req, res) {
  const w = whichShop(req);
  const full = w.slug || w.domain ? await loadShopFull(w).catch(() => null) : null;
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  if (!full) { res.statusCode = 404; return res.end('Not found'); }
  const s = full.r;
  const base = shopUrl(s);
  const name = line(s.name || s.slug);
  const pol = s.policies || {};
  const cats = (full.cats || []).filter((c) => c && !c.parent_id).map((c) => line(c.name)).filter(Boolean);
  const prods = (full.prods || []).filter((p) => p && p.name && Number(p.price) > 0);
  const din = Number(s.delivery_inside), dout = Number(s.delivery_outside);
  const ret = pol.return_days != null && pol.return_days !== '' ? Number(pol.return_days) : null;
  const PAY = { bkash: 'bKash', nagad: 'Nagad', rocket: 'Rocket', upay: 'Upay', bank: 'Bank' }; // only the real methods (no *_type keys)
  const pays = Object.entries(s.pay_numbers || {}).filter(([k, v]) => v && !k.includes('_')).map(([k]) => PAY[k] || k.charAt(0).toUpperCase() + k.slice(1));
  const contact = [s.whatsapp && `WhatsApp ${line(s.whatsapp)}`, s.phone && `Phone ${line(s.phone)}`, s.email && `Email ${line(s.email)}`].filter(Boolean);
  const out = [];
  out.push(`# ${name}`, '');
  out.push(`> ${line(s.tagline) || `${name} — online shop in Bangladesh`}${cats.length ? `. Sells: ${cats.slice(0, 12).join(', ')}.` : ''}`, '');
  out.push(`Website: ${base}`);
  if (s.city || s.address) out.push(`Location: ${line([s.address, s.city].filter(Boolean).join(', '))}, Bangladesh`);
  if (contact.length) out.push(`Contact: ${contact.join(' · ')}`);
  out.push('');
  out.push('## Buying here');
  if (din > 0 || dout > 0) out.push(`- Delivery: inside Dhaka ${tk(din)}, outside Dhaka ${tk(dout)}`);
  out.push('- Cash on delivery all over Bangladesh');
  if (pays.length) out.push(`- Online payment: ${pays.join(', ')}`);
  if (ret === 0) out.push('- Returns: products are not returnable unless stated on the product page');
  else if (ret > 0) out.push(`- Returns: within ${ret} days of delivery (shop rule; some products have their own rule on their page)`);
  out.push('');
  out.push('## Questions');
  if (din > 0 || dout > 0) out.push(`- How much is delivery? Inside Dhaka ${tk(din)}, outside Dhaka ${tk(dout)}.`);
  out.push('- Can I pay when the parcel arrives? Yes, cash on delivery.');
  if (ret != null) out.push(`- Can I return a product? ${ret > 0 ? `Yes, within ${ret} days of delivery, by the shop's return rule.` : 'Products are not returnable unless the product page says so.'}`);
  out.push(`- How do I order? Open the product on ${base.replace(/\/$/, '')}, choose the size or option, and press Order Now.`);
  if (contact.length) out.push(`- How can I contact the shop? ${contact.join(', ')}.`);
  out.push('');
  out.push(`## Products (${prods.length})`);
  for (const p of prods.slice(0, 300)) {
    const old = Number(p.old_price) > Number(p.price) ? ` (was ${tk(p.old_price)})` : '';
    const stock = Number(p.stock) > 0 ? 'in stock' : 'out of stock';
    out.push(`- [${line(p.name).slice(0, 120)}](${productUrl(base, p)}): ${tk(p.price)}${old}, ${stock}`);
  }
  res.setHeader('Cache-Control', 'public, s-maxage=900, stale-while-revalidate=86400');
  res.statusCode = 200;
  res.end(out.join('\n') + '\n');
}
