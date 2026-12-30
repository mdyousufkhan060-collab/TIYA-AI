// Every shop page: the same store.html, with the shop's own name, description, photo and products written in
// before the browser runs anything, so Google (and Facebook / WhatsApp previews) read the real shop.
import { esc, loadShop, loadShopFull, shopUrl, whichShop } from './_store.js';
import { productRating } from './_product_rating.js';
import { productExtra, offerExtra } from './_product_extra.js'; // Dec 13 2026 (owner "2"): category + strikethrough old price // Dec 13 2026 (owner): real customer stars for Google
import { findProduct, productHead, productKey, productUrl, shipReturn } from './_product_seo.js';
import { catHead, catKey, catLinks, findCat } from './_category_seo.js'; // Dec 16 2026 (owner: ranking): category pages ?c= // 🔒 Dec 9 2026 (owner): each product its own page for Google

import { readFileSync } from 'node:fs';
import { cutWords, fitTitle } from './_seo_fit.js';
import { aboutHead, isAboutPath } from './_about_seo.js'; // Dec 16 2026: shop.com/about // Dec 16 2026: 60 / 160 characters
import { join } from 'node:path';
import { fitImg } from './_imgfit.js'; // 🔒 Dec 17 2026
import { liteShop } from './_shop_lite.js'; // 🔒 Dec 18 2026: private columns out, light rows for big shops

// 🔒 Dec 12 2026 (owner): first-screen cards use the photo's small copy (name-s.webp); the big one if it is missing
const small = (u) => (/\/storage\/v1\/object\/public\/store-media\/[0-9a-f-]{36}\/[^?#]+\.(webp|jpe?g)$/i.test(String(u)) && !/-s\.webp$/i.test(String(u)) ? String(u).replace(/\.(webp|jpe?g)$/i, '-s.webp') : u);

let TPL = null;
let TPL_AT = 0;
async function template() {
  if (TPL && Date.now() - TPL_AT < 5 * 60 * 1000) return TPL;
  // 🔒 Dec 12 2026 (SEO "5"): the design file ships with this function (vercel.json includeFiles), so a fresh start
  // reads it from disk at once instead of fetching it over the internet; the fetch stays as the fallback
  try {
    const t = readFileSync(join(process.cwd(), 'public/demos/store.html'), 'utf8');
    if (t && t.includes('id="view"')) { TPL = t; TPL_AT = Date.now(); return TPL; }
  } catch { /* fetch below */ }
  const r = await fetch('https://www.myrosebd.com/demos/store.html', { headers: { 'x-rose-ssr': '1' } });
  TPL = await r.text();
  TPL_AT = Date.now();
  return TPL;
}

const tk = (n) => `৳${Number(n || 0).toLocaleString('en-IN')}`;
const img = (u) => (u && /^https?:\/\//.test(u) ? u : '');

export default async function handler(req, res) {
  let html = '';
  // 🔒 Dec 11 2026 23:35 (owner: "মানুষ ওয়েবসাইট নিলে যেন র‍্যাংকিং-এ থাকে"): a shop has ONE real page address ("/", or
  // /shop/<slug> on www) — its pages live after "#". A wrong address, a product that no longer exists (?p=…) or a shop that
  // does not exist now answers 404 + noindex to Google (no soft 404s pulling the shop down). People still see the shop.
  let notFound = false;
  const path = (() => { try { return new URL(req.url, 'https://x').pathname; } catch { return '/'; } })();
  if (!/^\/(?:index\.html|shop\/[a-z0-9-]+\/?|api\/shop\/?)?$/i.test(path) && !isAboutPath(path)) notFound = true; // Dec 16 2026: + /about
  const t0 = Date.now(); let tT = 0, tD = 0;
  try {
    const w = whichShop(req);
    // 🔒 Dec 12 2026 (SEO "5"): the page design and the shop's rows are fetched at the same time (were one after the
    // other), and the rows come in one database trip; the short shop record comes from the same answer
    const [tpl, full] = await Promise.all([
      template().then((x) => { tT = Date.now() - t0; return x; }),
      w.slug || w.domain ? loadShopFull(w).catch(() => null) : Promise.resolve(null),
    ]);
    html = tpl;
    const data = full ? { s: full.r, prods: full.prods.slice(0, 60) } : w.slug || w.domain ? await loadShop(w) : null;
    tD = Date.now() - t0;
    // Dec 4 2026 (LOCKED): the shop's own rows go into the page → it opens at once, no waiting for the database
    if (full) {
      const emb = JSON.stringify({ t: Date.now(), slug: w.slug || '', domain: w.domain || '', ...liteShop(full) }).replace(/</g, '\\u003c').replace(/\u2028|\u2029/g, '');
      html = html.replace(/<div class="demo" id="demoBar">[\s\S]*?<\/div><\/div>\n?/, ''); // Dec 24 2026: a real shop's page never carries the hidden "এটা ডেমো দোকান" bar or its demo-admin link (Google read them)
      html = html.replace('<div class="wrap" id="view"></div>', (m) => `${m}\n<script>window.__SHOP_DATA=${emb};</script>`); // after the first screen, so it paints first
    }
    if (data) {
      const { s, prods } = data;
      const url = shopUrl(s);
      const seo = s.seo || {};
      const name = s.name || s.slug;
      const title = seo.title ? String(seo.title).slice(0, 70) : fitTitle(name, s.tagline || s.name_bn || '');
      const desc = (seo.description || `${name}${s.name_bn ? ' (' + s.name_bn + ')' : ''}: ${s.tagline || 'online shop'}. Home delivery all over Bangladesh${s.city ? ', from ' + s.city : ''}. Cash on delivery.`); const descCut = cutWords(desc, 160);
      const pic = img(s.logo_url) || img((s.banners || []).find((b) => b && b.img)?.img) || img(prods.find((p) => (p.images || [])[0])?.images[0]);
      const ld = {
        '@context': 'https://schema.org',
        '@type': 'Store',
        name,
        alternateName: s.name_bn || undefined,
        description: desc,
        url,
        image: pic || undefined,
        telephone: s.whatsapp || s.phone || undefined,
        address: s.address ? { '@type': 'PostalAddress', streetAddress: s.address, addressLocality: s.city || undefined, addressCountry: 'BD' } : undefined,
        makesOffer: prods.slice(0, 30).map((p) => ({
          '@type': 'Offer',
          price: Number(p.price || 0),
          priceCurrency: 'BDT',
          availability: Number(p.stock) > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
          itemOffered: { '@type': 'Product', name: p.name, image: img((p.images || [])[0]) || undefined, description: (p.description || '').slice(0, 300) || undefined },
          ...shipReturn(s, p), // Dec 12 2026: delivery charges + return rule for Google
        })),
      };
      let head = [
        `<title>${esc(title)}</title>`,
        '<meta name="robots" content="index, follow" />',
        /^[a-z0-9]{20,64}$/i.test(String((s.pixels || {}).fb_verify || '')) ? `<meta name="facebook-domain-verification" content="${s.pixels.fb_verify}" />` : '', // 🔒 Dec 30 2026 20:52 (_shared/domainCode.ts)
        `<meta name="description" content="${esc(descCut)}" />`,
        `<link rel="canonical" href="${esc(url)}" />`,
        `<meta property="og:type" content="website" />`,
        `<meta property="og:site_name" content="${esc(name)}" />`,
        `<meta property="og:title" content="${esc(title)}" />`,
        `<meta property="og:description" content="${esc(descCut)}" />`,
        `<meta property="og:url" content="${esc(url)}" />`,
        // 🔒 Dec 14 2026 (owner OK): the shop's NAME PLATE (logo, name, ✓ verified, JPEG 1200×630, src/lib/shopNamePlate.ts) for a shared home link
        seo.og_plate && img(String(seo.og_plate)) ? `<meta property="og:image" content="${esc(String(seo.og_plate))}" />\n<meta property="og:image:type" content="image/${/\.png$/i.test(String(seo.og_plate)) ? 'png' : 'jpeg'}" />` : pic ? `<meta property="og:image" content="${esc(pic)}" />` : '',
        pic ? `<link rel="icon" href="${esc(pic)}" />\n<link rel="apple-touch-icon" href="${esc(pic)}" />` : '',
        `<meta name="twitter:card" content="${pic ? 'summary_large_image' : 'summary'}" />`,
        `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`,
      ].join('\n');
      // 🔒 Dec 9 2026 (owner: customers' shops must rank too): shop.com/?p=<slug or id> → that product's own title,
      // description, photo, price and Product schema (api/_product_seo.js); the page itself looks the same
      const pKey = new URL(req.url, 'https://x').searchParams.get('p');
      const prod = pKey ? findProduct(full ? full.prods : [], pKey) : null;
      if (prod) head = productHead(s, prod, url, { ...productExtra(prod, full && full.cats), ...(await productRating(s.id, prod.id, s.rewards)) }, offerExtra(prod)).head; // Dec 13 2026: real star rating (own file)
      if (pKey && !prod && full) notFound = true;
      // Dec 16 2026 (owner: ranking): shop.com/?c=<category> → that category's own title, description and list (_category_seo.js)
      const cRaw = prod ? null : new URL(req.url, 'https://x').searchParams.get('c');
      const cat = cRaw && full ? findCat(full.cats, cRaw) : null;
      const catInfo = cat ? catHead(s, cat, full.cats, full.prods, url) : null;
      if (catInfo) head = catInfo.head;
      if (!prod && !catInfo && (isAboutPath(path) || new URL(req.url, 'https://x').searchParams.get('about') === '1')) head = aboutHead(full ? full.r : s, url, pic); // 🔒 Dec 16 2026 (owner OK): About · Contact page
      if (cRaw && !cat && full) notFound = true;
      // 🔒 Dec 12 2026 (owner: SEO "6" — pagination): a big shop's products are also listed 24 per page at ?page=2, 3 …
      // (the home is page 1), each page with its own title and canonical and links to the next/previous page, so Google
      // reaches every product even without the sitemap. The page the visitor sees is the shop's ALL PRODUCTS list.
      const PER = 24;
      const allP = full ? full.prods : prods;
      const pages = Math.max(1, Math.ceil(allP.length / PER));
      const pageRaw = pKey ? null : new URL(req.url, 'https://x').searchParams.get('page');
      let page = 1;
      if (pageRaw != null) { page = /^\d{1,4}$/.test(pageRaw) ? Number(pageRaw) : 0; if ((page < 1 || page > pages) && full) notFound = true; }
      const pageUrl = (n) => (n <= 1 ? url : `${url}${url.includes('?') ? '&' : '?'}page=${n}`);
      if (!prod && !cat && !notFound) {
        if (page > 1) {
          const t2 = `${title.slice(0, 55)} – Page ${page}`;
          head = head
            .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(t2)}</title>`)
            .replace(/<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${esc(t2)}" />`)
            .replace(/<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${esc(pageUrl(page))}" />`)
            .replace(/<meta property="og:url"[^>]*>/, `<meta property="og:url" content="${esc(pageUrl(page))}" />`);
          head += `\n<link rel="prev" href="${esc(pageUrl(page - 1))}" />`;
        }
        if (page < pages) head += `\n<link rel="next" href="${esc(pageUrl(page + 1))}" />`;
      }
      // 🔒 Dec 12 2026 00:45 (owner: SEO "4" — 301 redirects): ONE address per shop and per product, so Google never
      // splits the ranking. The shop's own name-link (iyabd.myrosebd.com) moves to its own domain (iyabd.com) once that
      // is ready; www.myrosebd.com/shop/<slug> moves to <slug>.myrosebd.com; ?p=<id> moves to the product's name-link.
      // Other parts of the address (?utm…, ?fbclid…) are kept. Wrong addresses stay 404 (above).
      if (!notFound && !/^\/api\//.test(path) && (req.method || 'GET') === 'GET') {
        try {
          const want = new URL(url);
          const q = new URL(req.url, 'https://x').searchParams;
          q.delete('slug');
          // Dec 16 2026: the About · Contact page keeps its own address (<shop>/about), never sent back to the home
          if (!prod && !cat && (isAboutPath(path) || q.get('about') === '1')) { q.delete('about'); want.pathname = want.pathname.replace(/\/?$/, '/about'); }
          if (prod) q.set('p', productKey(prod));
          if (cat) q.set('c', catKey(cat));
          const host = String(w.host || '').replace(/:\d+$/, '');
          const samePlace = host === want.host && (want.pathname === '/' ? /^\/(?:index\.html)?$/.test(path) : path.replace(/\/$/, '') === want.pathname.replace(/\/$/, ''));
          const keyMoved = (prod && pKey !== productKey(prod)) || (cat && cRaw !== catKey(cat)) || (!prod && q.get('page') === '1');
          if (q.get('page') === '1') q.delete('page');
          // 🔒 Dec 25 2026: a brand-new shop (dokan-12345) stays on www until its owner names it — he is signed in there
          if (host && !/^dokan-\d{5}$/.test(String(s?.slug || '')) && !/vercel\.app$|^localhost$/.test(host) && (!samePlace || keyMoved)) {
            const qs = q.toString();
            res.statusCode = 301;
            res.setHeader('Location', `${want.origin}${want.pathname}${qs ? '?' + qs : ''}`);
            res.setHeader('Cache-Control', 'public, s-maxage=300');
            return res.end();
          }
        } catch { /* never block the shop */ }
      }
      if (notFound) head = head.replace(/<meta name="robots"[^>]*>/, '<meta name="robots" content="noindex" />');
      html = html
        .replace(/<title>[\s\S]*?<\/title>/, '')
        .replace(/<meta name="robots"[^>]*>/, '')
        .replace(/<meta name="description"[^>]*>/, '')
        .replace(pic ? /<link rel="icon"[^>]*id="shopIcon"[^>]*>/ : /$^/, '') // Dec 6 2026: the shop's own logo in the browser tab, LOCKED
        .replace('</head>', `${head}\n</head>`);
      // what Google reads first; the shop app replaces it as soon as it opens
      const list = (catInfo ? catInfo.list.slice(0, 60) : page > 1 && !prod ? allP.slice((page - 1) * PER, page * PER) : allP.slice(0, PER))
        .map((p) => `<li><a href="${esc(productUrl(url, p))}">${esc(p.name)}</a> · ${tk(p.price)}${Number(p.old_price) > Number(p.price) ? ` <s>${tk(p.old_price)}</s>` : ''}</li>`)
        .join('');
      // looks like a short loading screen with the shop's name; the full text is there for Google and screen readers
      const sr = 'position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap';
      const first = `<section class="panel" style="text-align:center;padding:40px 18px">${pic ? `<img src="${esc(pic)}" alt="${esc(name)}" style="width:64px;height:64px;object-fit:contain;border-radius:14px;margin-bottom:8px">` : ''}<h1 style="margin:0;font-size:22px">${esc(name)}</h1>${s.name_bn ? `<p style="margin:2px 0 0;color:#64748b">${esc(s.name_bn)}</p>` : ''}<p style="margin:10px 0 0;color:#64748b;font-size:13px">Loading…</p><div style="${sr}"><p>${esc(desc)}</p>${list ? `<ul>${list}</ul>` : ''}${full && !prod ? ((cl) => (cl ? `<ul>${cl}</ul>` : ''))(catLinks(full.cats, full.prods, url)) : ''}</div></section>`;
      // Dec 4 2026 (owner: no "Loading…" on ads, LOCKED): with the shop's rows in hand, the first screen is the real shop —
      // first banner photo and products with prices — painted at once; the shop app takes over when its code is in.
      let quick = first;
      if (full) {
        const ui = (u, w) => (!u ? '' : /^https?:\/\//.test(u) ? fitImg(u, w, String(req.headers.host || '').replace(/:\d+$/, '')) : `https://images.unsplash.com/${u}?auto=format&fit=crop&q=70&w=${w}`); // 🔒 Dec 17 2026: linked photos resized (_imgfit.js)
        const ban = (full.r.banners || []).find((b) => b && b.img);
        const onList = page > 1 && !prod;
        const cards = (onList ? full.prods.slice((page - 1) * PER, page * PER) : full.prods.slice(0, 8)).map((p) => {
          const im = ui((p.images || [])[0], 600);
          const old = Number(p.old_price) > Number(p.price);
          return `<a class="card" href="${esc(productUrl(url, p))}" style="text-decoration:none;color:inherit;display:block"><div style="aspect-ratio:1;background:#f1f5f9;overflow:hidden">${im ? `<img src="${esc(small(im))}" alt="${esc(p.name)}" decoding="async" style="width:100%;height:100%;object-fit:cover"${small(im) !== im ? ` onerror="this.onerror=null;this.src='${esc(im)}'"` : ''}>` : ''}</div><div style="padding:8px 10px 12px"><div style="font-weight:700;font-size:14px;line-height:1.25;color:#0f172a;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical">${esc(p.name)}</div><div style="margin-top:4px;font-weight:800;color:${esc(full.r.color || '#16a34a')}">${tk(p.price)}${old ? ` <s style="color:#64748b;font-weight:500;font-size:12px">${tk(p.old_price)}</s>` : ''}</div></div></a>`;
        }).join('');
        // list pages: Previous / Next links (the shop app shows its own list right after)
        const pager = pages > 1 && !prod ? `<nav aria-label="Pages" style="display:flex;justify-content:center;gap:14px;margin:14px 0;font-weight:700;font-size:14px">${page > 1 ? `<a href="${esc(pageUrl(page - 1))}" rel="prev">← ${page - 1 === 1 ? 'Home' : 'Page ' + (page - 1)}</a>` : ''}<span>Page ${page} / ${pages}</span>${page < pages ? `<a href="${esc(pageUrl(page + 1))}" rel="next">Page ${page + 1} →</a>` : ''}</nav>` : '';
        quick = `<div id="ssrQuick">${ban ? `<div class="slider picsl" style="margin-bottom:12px;height:auto;aspect-ratio:16/9;max-height:420px"><img src="${esc(ui(ban.img, 900))}" alt="${esc(name)}" fetchpriority="high" style="width:100%;height:100%;object-fit:cover;display:block"></div>` : `<section class="panel" style="text-align:center;padding:22px 18px">${pic ? `<img src="${esc(pic)}" alt="" style="width:56px;height:56px;object-fit:contain;border-radius:12px">` : ''}<h1 style="margin:6px 0 0;font-size:22px">${esc(name)}</h1></section>`}${cards ? `<div class="grid" style="margin-top:12px">${cards}</div>` : ''}${onList ? pager : ''}<div style="${sr}">${onList ? '' : pager}${ban ? `<h1>${esc(name)}</h1>` : `<h2>${esc(name)}</h2>`}<p>${esc(desc)}</p>${list ? `<ul>${list}</ul>` : ''}</div></div>`;
      }
      html = html.replace('<div class="wrap" id="view"></div>', () => `<div class="wrap" id="view">${quick}</div>`);
      // Dec 6 2026: the cached copy is served at once and refreshed in the background (a change shows within ~30 s)
      if (s && s.id) res.setHeader('Vercel-Cache-Tag', `shop-${s.id}`); // 🔒 Dec 29 2026: CLEAR CACHE (api/_clear_cache.js) throws away only this shop's pages
      res.setHeader('Cache-Control', full ? 'public, s-maxage=30, stale-while-revalidate=86400' : 'public, s-maxage=300, stale-while-revalidate=86400');
    } else {
      res.setHeader('Cache-Control', 'public, s-maxage=60');
      if (w.slug || w.domain) notFound = true; // no such shop
    }
  } catch (e) {
    if (!html) {
      res.statusCode = 302;
      res.setHeader('Location', '/demos/store.html');
      return res.end();
    }
  }
  res.setHeader('Server-Timing', `tpl;dur=${tT}, db;dur=${tD}, all;dur=${Date.now() - t0}`);
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  if (notFound) res.setHeader('X-Robots-Tag', 'noindex');
  res.statusCode = notFound ? 404 : 200;
  res.end(html);
}
