// Dec 14 2026 (owner OK — SEO "পাতার রাস্তা"): Google's breadcrumb for a product page: Shop › Product.
// (A category has no page of its own yet, and Google wants a link for every step but the last, so it is not a step.)
// Only true names (the shop's own name and category); Google may then show "shop › category" instead of a bare link.
// Own file; api/_product_seo.js only adds the one <script> this returns.
export function breadcrumbLd(shopName, shopUrl, category, productName, productUrl) {
  const items = [{ name: shopName, item: shopUrl }];
  void category;
  items.push({ name: productName, item: productUrl });
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: String(x.name || '').slice(0, 120), ...(x.item ? { item: x.item } : {}) })),
  };
  return `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`;
}
