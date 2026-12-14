/* 🔒 Dec 14 2026 (owner OK, mockup recently_viewed_products_mockup): "🕘 সম্প্রতি দেখা পণ্য / Recently viewed" — a slim row
   of small cards (photo, name, price) right under the home banner and at the bottom of a product page. The list lives only
   on the customer's own phone (localStorage per shop), newest first, max 12; the open product, removed and out-of-stock
   products are left out. Nothing shows before the customer has looked at a product. Swipe left/right; ‹ › on PC.
   Own file; store-app.js calls window.__recent.see(...) and window.__recent.row(...). */
(function () {
  var MAX = 12;
  function key(shop) { return 'rose_rv_' + String(shop || 'demo'); }
  function load(shop) { try { var a = JSON.parse(localStorage.getItem(key(shop)) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function idOf(p) { return String(p.uuid || p.name || ''); }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  window.__recent = {
    see: function (shop, p) {
      var id = idOf(p); if (!id) return;
      var a = load(shop).filter(function (x) { return x !== id; }); a.unshift(id);
      try { localStorage.setItem(key(shop), JSON.stringify(a.slice(0, MAX))); } catch (e) { /* private mode */ }
    },
    row: function (shop, P, now, c) {
      var ids = load(shop), nowId = now ? idOf(now) : '';
      var list = ids.map(function (id) { return P.filter(function (p) { return idOf(p) === id; })[0]; })
        .filter(function (p) { return p && idOf(p) !== nowId && (p.stock == null || p.stock > 0); });
      if (!list.length) return '';
      var bn = c.lang === 'bn';
      var cards = list.map(function (p) {
        return '<a class="rvc" href="#/p/' + p.id + '"><span class="rvi">' + c.pic(p) + '</span><span class="rvn">' + esc(p.name) + '</span><b>' + c.tk(p.price) + '</b></a>';
      }).join('');
      var arrow = function (d) { return '<button type="button" class="rva ' + (d < 0 ? 'l' : 'r') + '" aria-label="' + (d < 0 ? 'Previous' : 'Next') + '" onclick="var r=this.parentNode.querySelector(\'.rvr\');r.scrollBy({left:' + d + '*r.clientWidth*0.8,behavior:\'smooth\'})">' + (d < 0 ? '‹' : '›') + '</button>'; };
      return '<style>.rvw{position:relative;margin:10px 0 4px}.rvh{display:flex;align-items:baseline;justify-content:space-between;margin:0 2px 6px}.rvh b{font-size:15px}.rvh small{color:#94a3b8;font-size:11px}' +
        '.rvr{display:flex;gap:8px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;padding-bottom:2px}.rvr::-webkit-scrollbar{display:none}' +
        '.rvc{flex:0 0 108px;scroll-snap-align:start;border:1px solid var(--line,#e2e8f0);border-radius:10px;overflow:hidden;text-decoration:none;color:inherit;background:var(--card,#fff)}' +
        '.rvi{display:grid;place-items:center;height:78px;font-size:30px;background:#f1f5f9;overflow:hidden}.rvn{display:block;margin:4px 6px 0;font-size:11.5px;line-height:1.25;height:2.5em;overflow:hidden}.rvc b{display:block;margin:0 6px 6px;font-size:12.5px;color:var(--accent,#db2777)}' +
        '.rva{display:none;position:absolute;top:56px;width:30px;height:30px;border-radius:50%;border:0;background:rgba(0,0,0,.6);color:#fff;font-size:18px;cursor:pointer;z-index:2}.rva.l{left:-6px}.rva.r{right:-6px}@media(min-width:900px){.rva{display:block}.rvc{flex-basis:132px}.rvi{height:96px}}</style>' +
        '<div class="rvw"><div class="rvh"><b>🕘 ' + (bn ? 'সম্প্রতি দেখা পণ্য' : 'Recently viewed') + '</b><small>' + (bn ? 'শুধু আপনার ফোনে' : 'only on your device') + '</small></div>' +
        (list.length > 6 ? arrow(-1) : '') + '<div class="rvr">' + cards + '</div>' + (list.length > 6 ? arrow(1) : '') + '</div>'; // arrows only when the row is longer than a PC screen
    },
  };
})();
