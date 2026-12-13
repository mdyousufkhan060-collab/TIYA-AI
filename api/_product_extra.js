// Dec 13 2026 (owner "2" — Google's merchant listing additions of 7 Jul 2026): two more true facts in a product's schema.
//  - category: the shop's own category name for the product (store_categories), as plain text.
//  - the old price as Google's "strikethrough" price, only when the product really has an old price above today's price,
//    so Google can show the sale (৳800 → ৳670). No sale end date is added: shops don't set one, and nothing is guessed.
// Own file; api/_product_seo.js only adds what this returns.

/** Product-level additions: { category } or {} */
export function productExtra(p, cats) {
  const c = (cats || []).find((x) => x && p && x.id === p.category_id);
  const name = c ? String(c.name || c.name_bn || '').trim() : '';
  return name ? { category: name.slice(0, 120) } : {};
}

/** Offer-level additions: { priceSpecification } with the strikethrough old price, or {} */
export function offerExtra(p) {
  const price = Number(p && p.price);
  const old = Number(p && p.old_price);
  if (!(price > 0) || !(old > price)) return {};
  return {
    priceSpecification: [
      { '@type': 'UnitPriceSpecification', price, priceCurrency: 'BDT' },
      { '@type': 'UnitPriceSpecification', priceType: 'https://schema.org/StrikethroughPrice', price: old, priceCurrency: 'BDT' },
    ],
  };
}
