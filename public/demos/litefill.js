/* 🔒 Dec 18 2026 (owner: "দোকানে ৫০০–১০০০ পণ্য হলেও যেন লোডিং না হয়"): in a big shop the page carries only a light
   copy of most products (api/_shop_lite.js). When a visitor opens one, its long description, specs, videos and SEO text
   are fetched once and the product page is drawn again. If the fetch fails, the page simply stays as it is. */
window.__liteFill = function (p, sb, tok) {
  if (!p || !p.lite || p._lf) return;
  p._lf = 1;
  sb('store_products?select=description,specs,videos,return_note,seo&id=eq.' + encodeURIComponent(p.uuid), null, tok).then(function (r) {
    var x = r && r[0];
    if (!x) { p._lf = 0; return; }
    p.desc = p.long = x.description || '';
    p.specs = x.specs || {};
    p.vids = x.videos || [];
    p.retNote = x.return_note || '';
    p.seo = x.seo || p.seo || {};
    p.lite = false;
    if (location.hash === '#/p/' + p.id && window.route) { var y = window.scrollY; window.route(); window.scrollTo(0, y); }
  }, function () { p._lf = 0; });
};
