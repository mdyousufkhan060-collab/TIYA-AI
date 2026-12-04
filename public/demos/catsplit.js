/* LOCKED (owner MD YOUSUF KHAN OK, Dec 3 2026 1:48 PM, mockup approved): CATEGORIES PAGE like big shopping apps —
   the shop's categories in a list on the LEFT; tap one → on the RIGHT its name and product count, its sub-categories
   (round pictures) and its products (same cards as the rest of the shop), and SEE ALL. Every demo shop and every
   customer's shop uses it (one file, public/demos/store.html calls window.__catSplit). Names, pictures and products
   come from each shop's own 05 CATEGORIES and 04 PRODUCTS — nothing to type twice. */
(function () {
  var css = document.createElement('style');
  css.textContent =
    '.csplit{display:flex;min-height:70vh;margin:0 -12px;background:#fff}' +
    '.csplit .cl{width:104px;flex-shrink:0;background:#f6f7f9;overflow-y:auto;max-height:calc(100vh - 150px);position:sticky;top:60px}' +
    '.csplit .cl a{display:block;padding:13px 9px;font-size:12.5px;line-height:1.3;color:#374151;text-decoration:none;border-left:3px solid transparent}' +
    '.csplit .cl a.on{background:#fff;color:var(--c,#e11d48);font-weight:700;border-left-color:var(--c,#e11d48)}' +
    '.csplit .cr{flex:1;min-width:0;padding:10px}' +
    '.csplit .ch{border-radius:12px;padding:11px 12px;font-weight:700;margin-bottom:10px;color:#111;background:#f3f4f6}' +
    '.csplit .ch small{font-weight:500;color:#6b7280}' +
    '.csplit .cs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px 6px;margin-bottom:12px}' +
    '.csplit .cs a{text-align:center;font-size:11.5px;color:#111;text-decoration:none;line-height:1.25}' +
    '.csplit .cs .ci{display:flex;width:58px;height:58px;margin:0 auto 4px;border-radius:50%;background:#f1f5f9;align-items:center;justify-content:center;font-size:24px;overflow:hidden}' +
    '.csplit .cs .ci img{width:100%;height:100%;object-fit:cover}' +
    '.csplit .cs a.on .ci{box-shadow:0 0 0 2px var(--c,#e11d48)}' +
    '.csplit .ct{font-weight:700;margin:6px 0 8px;font-size:14px}' +
    '.csplit .grid{grid-template-columns:repeat(2,minmax(0,1fr))!important}' +
    /* Dec 4 2026 23:47 (owner: "ক্যাটাগরিতে প্রোডাক্ট এত লম্বা কেন, হোমপেজের মতো সাইজ"): the card keeps the home card's
       shape (picture a little taller than wide), smaller words, one-line button — never a tall narrow strip */
    '.csplit .card .img{height:auto!important;aspect-ratio:9/10}.csplit .card .img img{width:100%;height:100%;object-fit:cover}' +
    '.csplit .card .body{padding:7px 8px 9px!important;gap:2px!important}.csplit .card .t{font-size:12.5px!important;line-height:1.25}' +
    '.csplit .card .price b{font-size:15px!important}.csplit .card .price s,.csplit .card .price del{font-size:11px}' +
    '.csplit .card .body .btn{padding:7px 6px!important;font-size:11.5px!important;white-space:nowrap;letter-spacing:0;min-height:0}' +
    '.csplit .card .off{font-size:11px;padding:2px 6px}.csplit .card .heart{transform:scale(.8);transform-origin:top right}' +
    '.csplit .seeall{display:block;text-align:center;margin:12px 0 4px;font-weight:700;color:var(--c,#e11d48);text-decoration:none}' +
    '@media(min-width:760px){.csplit{margin:0}.csplit .cl{width:220px}.csplit .cl a{font-size:14px;padding:14px 16px}.csplit .cs{grid-template-columns:repeat(auto-fill,minmax(92px,1fr))}.csplit .cs .ci{width:72px;height:72px}.csplit .grid{grid-template-columns:repeat(auto-fill,minmax(170px,1fr))!important}}';
  document.head.appendChild(css);

  /** S = the shop, P = its products, card = the shop's product card, esc = its text escaper, path = "Cat" or "Cat/Sub" */
  window.__catSplit = function (S, P, card, esc, path) {
    var cats = S.categories || [];
    if (!cats.length) return '<p style="padding:20px;text-align:center;color:#6b7280">No categories yet.</p>';
    var parts = String(path || '').split('/'), cat = parts[0], sc = parts.slice(1).join('/');
    if (!cats.some(function (c) { return c[0] === cat; })) { cat = cats[0][0]; sc = ''; }
    var enc = encodeURIComponent;
    var left = cats.map(function (c) {
      return '<a class="' + (c[0] === cat ? 'on' : '') + '" href="#/categories/' + enc(c[0]) + '">' + esc(c[0]) + '</a>';
    }).join('');
    var all = P.filter(function (p) { return p.cat === cat; });
    var mine = sc ? all.filter(function (p) { return p.sub === sc; }) : all;
    var subs = (S.subs || {})[cat] || [];
    var subHtml = subs.length ? '<div class="cs">' + subs.map(function (x) {
      var first = P.filter(function (p) { return p.cat === cat && p.sub === x[0] && p.img; })[0];
      var pic = x[3] || (first && first.img) || '';
      return '<a class="' + (x[0] === sc ? 'on' : '') + '" href="#/categories/' + enc(cat) + (x[0] === sc ? '' : '/' + enc(x[0])) + '"><span class="ci">' +
        (pic ? '<img src="' + esc(pic) + '" alt="" loading="lazy">' : x[1]) + '</span>' + esc(x[0]) + '</a>';
    }).join('') + '</div>' : '';
    var shown = mine.slice(0, 12);
    var right = '<div class="ch">' + esc(sc ? cat + ' › ' + sc : cat) + ' <small>· ' + mine.length + ' products</small></div>' + subHtml +
      (shown.length ? '<div class="ct">Products</div><div class="grid">' + shown.map(card).join('') + '</div>' : '<p style="color:#6b7280;padding:16px 0">No products here yet.</p>') +
      (mine.length > shown.length || mine.length ? '<a class="seeall" href="#/c/' + enc(cat) + (sc ? '/' + enc(sc) : '') + '">SEE ALL ' + mine.length + ' →</a>' : '');
    return '<div class="csplit"><nav class="cl">' + left + '</nav><div class="cr">' + right + '</div></div>';
  };
})();
