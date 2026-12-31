/* 🔒 Dec 31 2026 21:27 (owner OK on the demo picture): "For You", one row of small cards right under the categories on every shop's home.
   The products this customer opens most come first (same count: the newest first), then others of the categories he opens, then the shop's discounted ones.
   A new customer sees the discounted products. Red -23% only when the product really has a discount. Out of stock is left out.
   The counts live only on the customer's own phone, per shop (localStorage), never sent anywhere. Takes the place of "Recently viewed" on the home (recent.js stays on the product page and in the cart).
   Own file; store-app.js calls window.__forYou.see(...) and window.__forYou.row(...). */
(function () {
  var MAX = 12, KEEP = 60;
  function key(shop) { return 'rose_fy_' + String(shop || 'demo'); }
  function load(shop) { try { var o = JSON.parse(localStorage.getItem(key(shop)) || '{}'); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; } catch (e) { return {}; } }
  function idOf(p) { return String(p.uuid || p.name || ''); }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function n(v) { return Number(v) || 0; }
  var CSS = '.fy{background:color-mix(in srgb,var(--c) 14%,var(--card));margin:12px 0 14px;padding:13px 10px 15px;border-radius:14px!important}.fyh{margin-bottom:10px;font-size:18px;font-weight:800;color:var(--ink)}' +
    '.fyr{display:flex;gap:10px;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch}.fyr::-webkit-scrollbar{display:none}' +
    'body .fyc{flex:0 0 128px;width:128px;background:var(--card);border-radius:14px!important;overflow:hidden;position:relative;color:var(--ink);text-decoration:none}' +
    '.fyi{display:grid;place-items:center;width:100%;aspect-ratio:1;font-size:44px;overflow:hidden}.fyi img{display:block;width:100%;height:100%;object-fit:cover}' +
    'body .fyc .fyo{position:absolute;left:0;top:0;background:#b3261e;color:#fff;font-style:normal;font-weight:700;font-size:12.5px;line-height:1;padding:6px 9px;border-radius:14px 0 12px 0!important}' +
    '.fyn{display:block;margin:8px 9px 3px;font-size:12.5px;line-height:1.35;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.fyp{display:block;margin:0 9px 10px;font-size:14.5px;font-weight:800;color:#b3261e;white-space:nowrap;overflow:hidden}.fyp s{font-size:11px;color:var(--mute);font-weight:500;margin-left:5px}' +
    '[data-theme=dark] .fyp,.dark .fyp{color:#ff8a80}@media(min-width:761px){.fy{padding:18px}.fyr{gap:16px}body .fyc{flex-basis:176px;width:176px}.fyn{font-size:14px}.fyp{font-size:16px}}';
  window.__forYou = {
    see: function (shop, p) {
      var id = idOf(p); if (!id) return;
      var o = load(shop), x = Array.isArray(o[id]) ? o[id] : [0, 0]; o[id] = [n(x[0]) + 1, Date.now()];
      var ks = Object.keys(o); if (ks.length > KEEP) ks.sort(function (a, b) { return n(o[a][1]) - n(o[b][1]); }).slice(0, ks.length - KEEP).forEach(function (k) { delete o[k]; });
      try { localStorage.setItem(key(shop), JSON.stringify(o)); } catch (e) { /* private mode */ }
    },
    row: function (shop, P, c) {
      var o = load(shop), cats = {}, list = [], has = {};
      var ok = P.filter(function (p) { return p && idOf(p) && (p.stock == null || p.stock > 0); });
      var put = function (p) { var id = idOf(p); if (!has[id] && list.length < MAX) { has[id] = 1; list.push(p); } };
      ok.filter(function (p) { return Array.isArray(o[idOf(p)]); }).sort(function (a, b) { var x = o[idOf(a)], y = o[idOf(b)]; return n(y[0]) - n(x[0]) || n(y[1]) - n(x[1]); })
        .forEach(function (p) { cats[p.cat] = 1; put(p); });
      ok.filter(function (p) { return cats[p.cat]; }).forEach(put);
      ok.filter(function (p) { return c.off(p); }).sort(function (a, b) { return c.off(b) - c.off(a); }).forEach(put);
      if (!list.length) return '';
      return '<style>' + CSS + '</style><div class="fy"><div class="fyh">For You</div><div class="fyr">' + list.map(function (p) {
        var d = c.off(p);
        return '<a class="fyc" href="#/p/' + p.id + '"><span class="fyi">' + c.pic(p) + '</span>' + (d ? '<i class="fyo">-' + d + '%</i>' : '') +
          '<span class="fyn">' + esc(p.name) + '</span><span class="fyp">' + c.tk(p.price) + (d ? '<s>' + c.tk(p.old) + '</s>' : '') + '</span></a>';
      }).join('') + '</div></div>';
    },
  };
})();
