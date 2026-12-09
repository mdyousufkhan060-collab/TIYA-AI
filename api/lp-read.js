// 🔒 Dec 9 2026 (owner MD YOUSUF KHAN OK): LANDING PAGE LOOK READER for Website › 5.4 Landing pages.
// GET /api/lp-read?url=https://… → { ok, theme: { primary, bg, accent, font, radius } }
// Reads only the LOOK of a public page (colours, font, corner roundness) from its HTML and CSS. Never its photos,
// words or name — the shop's own name, products and banners go into the new page. Public pages only; private
// addresses (localhost, 10.x, 192.168.x …) are refused. Own file.
const MAX = 1_500_000;
const PRIVATE = /^(localhost|0\.0\.0\.0|127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.|\[?::1\]?|\[?f[cd]|metadata\.google)/i;

function okUrl(u) {
  try {
    const x = new URL(/^https?:\/\//i.test(u) ? u : `https://${u}`);
    if (!/^https?:$/.test(x.protocol) || PRIVATE.test(x.hostname) || !/\.[a-z]{2,}$/i.test(x.hostname)) return null;
    return x;
  } catch { return null; }
}
async function grab(url) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 8000);
  try {
    const r = await fetch(url, { signal: ctl.signal, redirect: 'follow', headers: { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36' } });
    if (!r.ok) return '';
    if (r.url && !okUrl(r.url)) return '';
    const txt = await r.text();
    return txt.slice(0, MAX);
  } catch { return ''; } finally { clearTimeout(t); }
}
const hex2 = (h) => {
  let s = h.replace('#', '').toLowerCase();
  if (s.length === 3) s = s.split('').map((c) => c + c).join('');
  if (s.length !== 6) return null;
  return [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16));
};
const toHex = (rgb) => '#' + rgb.map((n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0')).join('');
function hsl([r, g, b]) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
  const s = mx === mn ? 0 : l > 0.5 ? (mx - mn) / (2 - mx - mn) : (mx - mn) / (mx + mn);
  let h = 0;
  if (mx !== mn) h = mx === r ? ((g - b) / (mx - mn) + (g < b ? 6 : 0)) : mx === g ? (b - r) / (mx - mn) + 2 : (r - g) / (mx - mn) + 4;
  return [h * 60, s, l];
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 's-maxage=600');
  res.setHeader('Access-Control-Allow-Origin', '*'); // the admin runs on several addresses (apex, www, the ROSE app)
  const u = okUrl(String((req.query && req.query.url) || ''));
  if (!u) return res.status(200).json({ ok: false, error: 'লিংকটা ঠিক নেই' });
  const html = await grab(u.toString());
  if (!html) return res.status(200).json({ ok: false, error: 'সাইট বাইরে থেকে পড়তে দেয় না' });
  let css = (html.match(/<style[^>]*>[\s\S]*?<\/style>/gi) || []).join('\n') + '\n' + (html.match(/style="[^"]*"/gi) || []).join('\n');
  const links = [...html.matchAll(/<link[^>]+rel=["']?stylesheet[^>]*>/gi)].map((m) => (m[0].match(/href=["']?([^"' >]+)/i) || [])[1]).filter(Boolean).slice(0, 3);
  for (const l of links) { try { const x = okUrl(new URL(l, u).toString()); if (x) css += '\n' + (await grab(x.toString())).slice(0, 600_000); } catch { /* skip */ } }
  const count = new Map();
  const add = (rgb, w = 1) => { if (!rgb) return; const k = toHex(rgb); count.set(k, (count.get(k) || 0) + w); };
  for (const m of css.matchAll(/#([0-9a-f]{6}|[0-9a-f]{3})\b/gi)) add(hex2(m[0]));
  for (const m of css.matchAll(/rgba?\(\s*(\d+)[ ,]+(\d+)[ ,]+(\d+)/gi)) add([+m[1], +m[2], +m[3]]);
  const meta = (html.match(/<meta[^>]+name=["']theme-color["'][^>]*content=["']([^"']+)/i) || [])[1];
  if (meta && /^#/.test(meta)) add(hex2(meta), 40);
  for (const m of css.matchAll(/(?:background(?:-color)?|--[\w-]*(?:primary|brand|main|accent)[\w-]*)\s*:\s*(#[0-9a-f]{3,6})\b/gi)) add(hex2(m[1]), 3);
  const list = [...count.entries()].map(([h, n]) => ({ h, n, s: hsl(hex2(h)) })).sort((a, b) => b.n - a.n);
  const strong = list.filter((c) => c.s[1] > 0.35 && c.s[2] > 0.18 && c.s[2] < 0.62);
  const primary = strong[0]?.h;
  const accent = strong.find((c) => primary && Math.min(Math.abs(c.s[0] - hsl(hex2(primary))[0]), 360 - Math.abs(c.s[0] - hsl(hex2(primary))[0])) > 35)?.h || strong[1]?.h;
  const light = list.find((c) => c.s[2] > 0.93 && c.s[2] < 0.995 && c.h !== '#ffffff');
  const fonts = [...css.matchAll(/font-family\s*:\s*([^;}"]+)/gi)].map((m) => m[1].split(',')[0].replace(/["']/g, '').trim()).filter((f) => f && !/^(inherit|initial|sans-serif|serif|monospace|system-ui|-apple-system|var\()/i.test(f) && !/icon|awesome|material|dashicons|slick|swiper/i.test(f));
  const fc = new Map(); fonts.forEach((f) => fc.set(f, (fc.get(f) || 0) + 1));
  const font = [...fc.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || '';
  const radii = [...css.matchAll(/border-radius\s*:\s*(\d+(?:\.\d+)?)px/gi)].map((m) => +m[1]).filter((n) => n >= 3 && n <= 32).sort((a, b) => a - b);
  const radius = radii.length ? Math.round(radii[Math.floor(radii.length / 2)]) : undefined;
  // Dec 9 2026 20:30 (owner's link: an elegant fashion page with soft beige and black, serif titles): quiet pages have no
  // strong colour — then black/dark is the main colour and the soft tone (beige, gold, rose) the second one
  // site builders name their colours and fonts (CSS variables like --brand-color, --hero-title-font-family,
  // --btn-border-radius): these are the page's real choices, so they come first (owner's link, Dec 9 2026 20:40)
  const vars = [...css.matchAll(/--([\w-]+)\s*:\s*([^;}{]+)/g)].map((m) => [m[1].toLowerCase(), m[2].trim()]);
  const vHex = (re) => { const v = vars.find(([n, x]) => re.test(n) && !/hover|active|light$|-light-|shadow|border|gradient|alt/.test(n) && /^#[0-9a-f]{3,6}$/i.test(x)); return v ? toHex(hex2(v[1])) : ''; };
  const brandV = vHex(/brand|primary(-color)?$|main-color|theme-color/);
  const darkV = vHex(/dark-(accent|shade)|dark-color|text-dark/);
  const vFont = (vars.find(([n, x]) => /(hero|block)?-?(title|heading-lg|heading|display|h1|h2)[\w-]*font-family/.test(n) && /serif|[A-Z]/.test(x) && !/sans-serif/i.test(x)) || [])[1];
  const vRad = vars.filter(([n, x]) => /(btn|button)[\w-]*radius/.test(n) && /^\d+px$/.test(x)).map(([, x]) => parseInt(x, 10));
  const dark = list.find((c) => c.s[2] < 0.3 && c.h !== '#000000');
  const soft = list.find((c) => c.s[1] > 0.12 && c.s[2] > 0.3 && c.s[2] < 0.82);
  let P = primary || dark?.h || '#222222';
  let A = (primary ? accent : soft?.h) || accent || soft?.h;
  if (brandV) {
    const bs = hsl(hex2(brandV));
    // a soft brand colour (beige, gold, rose) with a dark colour beside it: dark buttons and titles, brand as the second colour
    if (bs[1] < 0.5 && darkV) { P = darkV; A = brandV; } else { P = brandV; A = darkV || A; }
  }
  // the STYLE of the page (not only colours): serif titles = an elegant page (titles "— Like This", white box on the
  // big picture, tall product photos); square buttons; a dark top bar
  const gf = [...html.matchAll(/fonts\.googleapis\.com\/css2?\?family=([^"'&:]+)/gi)].map((m) => decodeURIComponent(m[1]).replace(/\+/g, ' ').split('|')[0]);
  const headCss = [...css.matchAll(/(?:^|[},\s])h[12][^{]{0,60}\{[^}]*font-family\s*:\s*([^;}]+)/gi)].map((m) => m[1].split(',')[0].replace(/["']/g, '').trim());
  const SERIF = /rufina|playfair|lora|merriweather|cormorant|baskerville|prata|marcellus|dm serif|cinzel|bodoni|garamond|georgia|times|libre caslon|crimson|spectral|noto serif|abril|yeseva|italiana|bellefair|gilda/i;
  const vf = vFont ? vFont.split(',')[0].replace(/["']/g, '').trim() : '';
  const headFont = [vf, ...headCss, ...gf].find((f) => f && SERIF.test(f) && !/sans/i.test(f)) || (vf && /serif/i.test(vFont) ? vf : '');
  const elegant = Boolean(headFont);
  const btnR = [...css.matchAll(/(?:btn|button)[^{]{0,80}\{[^}]*border-radius\s*:\s*(\d+)px/gi)].map((m) => +m[1]);
  const square = vRad.length ? vRad.sort((a, b) => a - b)[Math.floor(vRad.length / 2)] <= 4 : btnR.length ? btnR.sort((a, b) => a - b)[Math.floor(btnR.length / 2)] <= 4 : elegant;
  const headBg = [...css.matchAll(/(?:header|navbar|\.nav|\.menu|topbar)[^{]{0,80}\{[^}]*background(?:-color)?\s*:\s*(#[0-9a-f]{3,6}|rgba?\([^)]+\))/gi)].map((m) => (/^#/.test(m[1]) ? hex2(m[1]) : (m[1].match(/\d+/g) || []).slice(0, 3).map(Number)));
  const headDark = headBg.some((c) => c && c.length === 3 && hsl(c)[2] < 0.25);
  return res.status(200).json({ ok: true, style: elegant ? 'elegant' : 'modern', theme: {
    primary: P, accent: A || undefined, bg: light ? light.h : '#ffffff', font: /^[\w .-]{2,40}$/.test(font) && !SERIF.test(font) ? font : undefined,
    radius: square ? 2 : radius,
    ...(elegant ? { heading: 'elegant', hero: 'card', card: 'portrait', fontHead: headFont.slice(0, 40) } : {}),
    ...(square ? { btn: 'square' } : {}), ...(headDark || elegant ? { header: 'dark' } : {}),
  } });
}
