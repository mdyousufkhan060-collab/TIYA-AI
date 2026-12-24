// 🔒 Dec 16 2026 20:40 (owner OK, item 9): myrosebd.com/shops-live — every REAL customer shop that is open
// (published, not suspended) joins this list by itself and leaves it by itself. A shop whose owner turned on
// "hide Made with ROSE" (stores.hide_rose) is also left out — one switch, no new button.
// Each card links to the shop (helps the shops on Google too). Own file; /shops-live → /api/shops-sitemap?view=live (Vercel Hobby allows only 12 functions).
import { DEMOS, SB_KEY, SB_URL, esc, shopUrl } from './_store.js';

const BN = '০১২৩৪৫৬৭৮৯';
const bnd = (n) => String(n).replace(/\d/g, (d) => BN[+d]);
const CSS = "<style>*{box-sizing:border-box}body{margin:0;background:#0B0E14;color:#e2e8f0;font:16px/1.6 'Hind Siliguri',system-ui,-apple-system,'Segoe UI',sans-serif}\na{color:inherit}header{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:10px;padding:10px 16px;background:#0B0E14;border-bottom:1px solid rgba(255,255,255,.08)}\nheader img{width:30px;height:30px;border-radius:50%}header b{flex:1;font-size:16px;letter-spacing:.02em}.mb{background:none;border:0;color:#e2e8f0;font-size:22px;cursor:pointer;padding:0 4px}\n#nav{display:none;background:#141a2b;border-bottom:1px solid rgba(255,255,255,.08)}#nav.on{display:block}#nav a{display:block;padding:10px 18px;text-decoration:none;border-top:1px solid rgba(255,255,255,.05)}\n.hero{background:#141a2b;padding:34px 16px}.wrap{max-width:1040px;margin:0 auto}.url{color:#f9a8d4;font-size:13px;margin:0}\nh1{font-size:clamp(24px,4vw,36px);line-height:1.25;margin:8px 0 10px;color:#fff}.lead{color:#cbd5e1;max-width:760px;margin:0 0 18px}\n.cta{display:flex;gap:10px;flex-wrap:wrap}.cta a{flex:1;min-width:220px;text-align:center;padding:13px 16px;font-weight:700;text-decoration:none;border-radius:10px}\n.p{background:#e11d48;color:#fff}.s{border:1px solid rgba(255,255,255,.3)}main{padding:22px 16px}.f{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;margin-bottom:20px}\n.f div{background:#11151E;border:1px solid rgba(255,255,255,.08);border-radius:10px;padding:12px}.f b{display:block;color:#fff}.f span{color:#94a3b8;font-size:14px}\nfigure{margin:0 0 22px}figure img{width:100%;height:auto;border-radius:12px;border:1px solid rgba(255,255,255,.1);display:block}figcaption{color:#94a3b8;font-size:13px;margin-top:6px}\nh2{font-size:20px;color:#5eead4;margin:18px 0 8px}details{border-bottom:1px solid rgba(255,255,255,.08);padding:10px 0}summary{cursor:pointer;font-weight:600}details p{color:#cbd5e1;margin:8px 0 0}\ntable{width:100%;border-collapse:collapse;margin-bottom:12px;font-size:15px}th,td{padding:10px;border-bottom:1px solid rgba(255,255,255,.08);text-align:left}th{color:#94a3b8;font-weight:600}\nfooter{background:#14112b;color:#c4b5fd;padding:18px 16px;font-size:14px}footer a{text-decoration:none;margin-right:14px;display:inline-block;margin-bottom:6px}article p,article li{color:#cbd5e1}article ol,article ul{padding-left:22px}article h2{margin-top:26px}.meta{color:#94a3b8;font-size:13px;margin:0 0 6px}.rel a{display:block;padding:10px 0;border-bottom:1px solid rgba(255,255,255,.08);text-decoration:none;color:#f9a8d4}.box{background:#11151E;border:1px solid rgba(255,255,255,.08);border-radius:10px;padding:14px;margin:18px 0}</style><style>.team{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px;margin-bottom:18px}.team div{background:#11151E;border:1px solid rgba(255,255,255,.08);border-radius:12px;padding:14px;display:flex;gap:12px;align-items:center}.team img{width:72px;height:72px;border-radius:50%;object-fit:cover}.team b{color:#fff;display:block}.team span{color:#94a3b8;font-size:14px}article a,main p a,main li a{color:#f9a8d4}</style>\n";
const HDR = "<header><button class=\"mb\" aria-label=\"Menu\" onclick=\"document.getElementById('nav').classList.toggle('on')\">\u2630</button><img src=\"/brand/rose-mark.png\" alt=\"MY ROSE BD\"><b>MY ROSE BD</b><a href=\"https://www.myrosebd.com/start\" style=\"font-size:13px;font-weight:700;text-decoration:none;color:#f9a8d4\">FREE TRIAL</a></header>\n<nav id=\"nav\"><a href=\"/\">Home</a><a href=\"/blog\">Bangla Guides</a><a href=\"/ecommerce-website-bangladesh\">Ecommerce Website</a><a href=\"/order-management\">Order Management</a><a href=\"/courier-management\">Courier Management</a><a href=\"/courier-fraud-check\">Courier Fraud Check</a><a href=\"/invoice-generator\">Invoice Generator</a><a href=\"/ecommerce-admin-panel\">Admin Panel</a><a href=\"/pricing\">Pricing</a><a href=\"https://www.myrosebd.com/mall\">Demo stores</a><a href=\"/about\">About us</a><a href=\"/faq\">FAQ</a></nav>";
const FTR = "<footer><div class=\"wrap\"><a href=\"/blog\">Bangla Guides</a><a href=\"/ecommerce-website-bangladesh\">Ecommerce Website</a><a href=\"/order-management\">Order Management</a><a href=\"/courier-management\">Courier Management</a><a href=\"/courier-fraud-check\">Courier Fraud Check</a><a href=\"/invoice-generator\">Invoice Generator</a><a href=\"/ecommerce-admin-panel\">Admin Panel</a><a href=\"/pricing\">Pricing</a><a href=\"https://www.myrosebd.com/mall\">Demo stores</a><a href=\"/about\">About us</a><a href=\"/faq\">FAQ</a><br>\u00a9 MY ROSE BD \u00b7 Made in Bangladesh \u00b7 MD YOUSUF KHAN \u00b7 MD IMTIAZ KHAN</div></footer>";

export async function shopsLivePage(req, res) {
  let rows = [];
  try {
    const r = await fetch(`${SB_URL}/rest/v1/stores?select=slug,name,name_bn,tagline,city,logo_url,custom_domain,domain_ready,subdomain_ready,hide_rose,suspended,published,updated_at&published=eq.true&order=updated_at.desc&limit=500`, {
      headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` },
    });
    if (r.ok) rows = await r.json();
  } catch { rows = []; }
  const shops = (Array.isArray(rows) ? rows : []).filter((s) => s && s.slug && s.published && !s.suspended && !s.hide_rose && !DEMOS.includes(s.slug));
  const card = (s) => {
    const url = shopUrl(s);
    const host = url.replace(/^https?:\/\//, '').replace(/\/$/, '');
    const logo = /^https?:\/\//.test(s.logo_url || '') ? `<img src="${esc(s.logo_url)}" alt="${esc(s.name)} logo" width="56" height="56" loading="lazy">` : `<i>${esc((s.name || '?').slice(0, 2).toUpperCase())}</i>`;
    return `<a class="sh" href="${esc(url)}">${logo}<span><b>${esc(s.name)}</b>${s.name_bn ? `<em>${esc(s.name_bn)}</em>` : ''}<small>${esc(s.tagline || '')}${s.city ? ' · ' + esc(s.city) : ''}</small><u>${esc(host)} ›</u></span></a>`;
  };
  const list = shops.map(card).join('');
  const title = 'MY ROSE BD দিয়ে বানানো আসল অনলাইন দোকান';
  const desc = `MY ROSE BD-তে বানানো বাংলাদেশের আসল অনলাইন দোকানগুলো — এখন ${bnd(shops.length)}টা দোকান খোলা। দোকানে ঢুকে দেখুন, অর্ডার করুন, ঘরে বসে ডেলিভারি নিন।`;
  const ld = { '@context': 'https://schema.org', '@type': 'CollectionPage', name: title, url: 'https://www.myrosebd.com/shops-live', description: desc,
    mainEntity: { '@type': 'ItemList', numberOfItems: shops.length, itemListElement: shops.map((s, i) => ({ '@type': 'ListItem', position: i + 1, name: s.name, url: shopUrl(s) })) } };
  const html = `<!DOCTYPE html>
<html lang="bn"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
<meta name="robots" content="index, follow"><link rel="canonical" href="https://www.myrosebd.com/shops-live">
<meta property="og:type" content="website"><meta property="og:site_name" content="MY ROSE BD"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="https://www.myrosebd.com/shops-live"><meta property="og:image" content="https://www.myrosebd.com/banners/mrb-designs.jpg"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/brand/rose-favicon-32.png"><meta name="theme-color" content="#0B0E14">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+Bengali:wght@600&text=%E0%A7%A6%E0%A7%A7%E0%A7%A8%E0%A7%A9%E0%A7%AA%E0%A7%AB%E0%A7%AC%E0%A7%AD%E0%A7%AE%E0%A7%AF&display=swap">
${CSS}<style>body{font-family:'Noto Sans Bengali','Hind Siliguri',system-ui,sans-serif}.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:12px;margin-bottom:22px}
.sh{display:flex;gap:12px;align-items:center;background:#11151E;border:1px solid rgba(255,255,255,.08);border-radius:12px;padding:12px;text-decoration:none}.sh:hover{border-color:#f9a8d4}
.sh img,.sh i{width:56px;height:56px;border-radius:12px;object-fit:contain;background:#fff;flex-shrink:0}.sh i{display:grid;place-items:center;font-style:normal;font-weight:700;color:#0B0E14}
.sh span{display:flex;flex-direction:column;min-width:0}.sh b{color:#fff;font-size:16px}.sh em{font-style:normal;color:#cbd5e1;font-size:14px}.sh small{color:#94a3b8;font-size:13px}.sh u{text-decoration:none;color:#f9a8d4;font-size:13px;margin-top:2px}
.yours{border:1px dashed rgba(249,168,212,.6);border-radius:12px;padding:16px;text-align:center}.yours b{color:#fff;display:block;font-size:17px}.yours p{color:#cbd5e1;margin:4px 0 12px}.yours a{display:inline-block;background:#e11d48;color:#fff;font-weight:700;padding:11px 20px;border-radius:10px;text-decoration:none}</style>
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
<script type="application/ld+json">{"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"Home","item":"https://www.myrosebd.com/"},{"@type":"ListItem","position":2,"name":"Real shops","item":"https://www.myrosebd.com/shops-live"}]}</script>
</head><body>
${HDR}
<section class="hero"><div class="wrap"><p class="url">myrosebd.com/shops-live</p><h1>আসল দোকান — MY ROSE BD দিয়ে বানানো</h1><p class="lead">এগুলো ডেমো না, সত্যিকারের ব্যবসা। এখন <b>${bnd(shops.length)}টা</b> দোকান খোলা আছে — নতুন দোকান চালু হলে এখানে নিজে থেকেই যোগ হয়।</p></div></section>
<main><div class="wrap"><div class="grid">${list || '<p>শীঘ্রই এখানে দোকান দেখা যাবে।</p>'}</div>
<div class="yours"><b>আপনার দোকান এখানে</b><p>১৫ দিন ফ্রি — নিজের নামে অনলাইন দোকান, অর্ডার, কুরিয়ার আর ভুয়া অর্ডার চেক সহ।</p><a href="https://www.myrosebd.com/start">ফ্রি শুরু করুন</a></div>
<p style="margin-top:18px"><a href="https://www.myrosebd.com/demos/" style="color:#f9a8d4">১৬টা দোকানের ডিজাইন দেখুন ›</a></p></div></main>
${FTR}
</body></html>`;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=600, stale-while-revalidate=86400');
  res.statusCode = 200;
  res.end(html);
}
