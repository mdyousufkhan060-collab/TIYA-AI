// 🔒 Dec 16 2026 20:18 (owner OK, item 6): shop.com/about → the shop's own About · Contact page for Google: title,
// description (delivery charges, phone, cash on delivery), canonical and AboutPage + Store schema with the contact.
// The page itself is the shop (public/demos/aboutpage.js shows it at #/about). Own file; api/shop.js calls aboutHead().
import { esc } from './_store.js';
import { cutWords, fitTitle } from './_seo_fit.js';

export const isAboutPath = (path) => /^\/(?:shop\/[a-z0-9-]+\/)?about\/?$/i.test(path || '');
export const aboutUrl = (shopUrl) => String(shopUrl || '').replace(/\/?$/, '/about');

export function aboutHead(s, shopUrl, pic) {
  const name = s.name || s.slug;
  const url = aboutUrl(shopUrl);
  const phone = s.whatsapp || s.phone || '';
  const title = fitTitle('About & Contact', name);
  const parts = [`${name}${s.tagline ? ': ' + s.tagline : ''}.`];
  if (phone) parts.push(`Phone/WhatsApp ${phone}.`);
  if (s.delivery_inside != null) parts.push(`Delivery ৳${s.delivery_inside} inside Dhaka${s.delivery_outside != null ? `, ৳${s.delivery_outside} outside` : ''}.`);
  parts.push('Cash on delivery.');
  const desc = cutWords(parts.join(' '), 160);
  const social = Object.values(s.social || {}).filter((v) => typeof v === 'string' && /^https?:\/\//.test(v));
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    url,
    name: title,
    mainEntity: {
      '@type': 'Store',
      name,
      url: shopUrl,
      image: pic || undefined,
      telephone: phone || undefined,
      email: s.email || undefined,
      address: s.address ? { '@type': 'PostalAddress', streetAddress: s.address, addressLocality: s.city || undefined, addressCountry: 'BD' } : undefined,
      sameAs: social.length ? social : undefined,
      contactPoint: phone ? { '@type': 'ContactPoint', telephone: phone, contactType: 'customer service', areaServed: 'BD', availableLanguage: ['bn', 'en'] } : undefined,
    },
  };
  return [
    `<title>${esc(title)}</title>`,
    '<meta name="robots" content="index, follow" />',
    `<meta name="description" content="${esc(desc)}" />`,
    `<link rel="canonical" href="${esc(url)}" />`,
    '<meta property="og:type" content="website" />',
    `<meta property="og:site_name" content="${esc(name)}" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(desc)}" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    pic ? `<meta property="og:image" content="${esc(pic)}" />\n<link rel="icon" href="${esc(pic)}" />` : '',
    `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`,
    // 🔒 Dec 17 2026 SEO: breadcrumb Home › About & Contact
    `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name, item: shopUrl }, { '@type': 'ListItem', position: 2, name: 'About & Contact', item: url }] }).replace(/</g, '\\u003c')}</script>`,
  ].filter(Boolean).join('\n');
}
