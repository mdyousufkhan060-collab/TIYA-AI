/* 🔒 Dec 16 2026 13:27 (owner OK, mockup cart-mockup.png): CART PAGE like the big shops.
   Empty cart: small "Hi, <name>" card (or a Login button), a small "Your cart is empty" card with Wishlist · My orders ·
   Coupons and Start shopping, then "You may also like" with category chips (tap = only that category, no reload).
   Cart with items: "Hi, <name>" next to the title (store-app keeps the item rows + subtotal), a delivery/payment line,
   "Goes well with your order" (a swipe row of cheaper items from other categories) and "More from other categories"
   with chips; the bottom bar shows the total and Checkout.
   Own file; store-app.js calls window.__cartPlus.empty(c), .hello(c), .below(c) and .bar(c). Works for every shop. */
(function () {
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var CSS = '<style>.cpx-card{background:var(--card,#fff);border:1px solid var(--line,#e2e8f0);border-radius:14px;padding:12px;margin:0 0 10px}' +
    '.cpx-hi{display:flex;gap:10px;align-items:center}.cpx-av{width:40px;height:40px;border-radius:99px;display:grid;place-items:center;font:800 16px Arial;color:#fff;background:var(--c,#16a34a);flex:none}' +
    '.cpx-hi b{font-size:14px}.cpx-hi small{display:block;color:#64748b;font-size:12px;margin-top:1px}' +
    '.cpx-emp{display:flex;gap:12px;align-items:center}.cpx-ic{font-size:30px;width:56px;height:56px;border-radius:14px;display:grid;place-items:center;background:#f1f5f9;flex:none}.cpx-emp b{font-size:16px}.cpx-emp small{display:block;color:#64748b;font-size:12px;margin-top:2px}' +
    '.cpx-mini{display:flex;gap:8px;margin-top:10px}.cpx-mini a{flex:1;text-align:center;border:1px solid var(--line,#e2e8f0);border-radius:10px;padding:8px 4px;font-size:12px;color:inherit;text-decoration:none;background:#f8fafc}.cpx-mini a b{display:block;font-size:15px}' +
    '.cpx-h{display:flex;align-items:baseline;justify-content:space-between;margin:14px 2px 8px}.cpx-h b{font-size:16px}.cpx-h a{font-size:12px;color:#64748b;text-decoration:none}' +
    '.cpx-chips{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;margin:0 0 10px;padding-bottom:2px}.cpx-chips::-webkit-scrollbar{display:none}' +
    '.cpx-chips button{flex:none;font-size:12.5px;padding:7px 12px;border-radius:99px;border:1px solid var(--line,#e2e8f0);background:var(--card,#fff);color:inherit;cursor:pointer}.cpx-chips button.on{background:var(--c,#16a34a);border-color:var(--c,#16a34a);color:#fff}' +
    '.cpx-row{display:flex;gap:8px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;padding-bottom:2px}.cpx-row::-webkit-scrollbar{display:none}' +
    '.cpx-s{flex:0 0 124px;scroll-snap-align:start;border:1px solid var(--line,#e2e8f0);border-radius:12px;overflow:hidden;background:var(--card,#fff)}' +
    '.cpx-s .i{display:grid;place-items:center;height:90px;font-size:34px;background:#f1f5f9;overflow:hidden}.cpx-s .i img{width:100%;height:100%;object-fit:cover}' +
    '.cpx-s .n{display:block;margin:6px 8px 0;font-size:12px;line-height:1.25;height:2.5em;overflow:hidden;color:inherit;text-decoration:none}' +
    '.cpx-s .r{display:flex;align-items:center;justify-content:space-between;margin:4px 8px 8px}.cpx-s .r b{font-size:13px;color:var(--c,#16a34a)}' +
    '.cpx-s .r button{width:28px;height:28px;border-radius:8px;border:0;background:var(--c,#16a34a);color:#fff;font-size:18px;line-height:1;cursor:pointer}' +
    '.cpx-note{background:#ecfdf5;color:#065f46;font-size:12px;border-radius:8px;padding:7px 9px;margin-top:10px}' +
    '.cpx-btn{display:block;text-align:center;background:var(--c,#16a34a);color:#fff;font-weight:700;padding:11px;border-radius:10px;margin-top:10px;text-decoration:none}</style>';
  var chosen = 'all';
  function bn(c) { return c.lang === 'bn'; }
  function hello(c) {
    var u = c.cust || {};
    if (u.email) {
      var nm = u.name || u.email.split('@')[0];
      var where = [u.address, u.phone].filter(Boolean).join(' · ');
      return '<div class="cpx-card cpx-hi"><span class="cpx-av">' + esc(nm.charAt(0).toUpperCase()) + '</span><div><b>' + (bn(c) ? 'হ্যালো, ' : 'Hi, ') + esc(nm) + '</b>' +
        (where ? '<small>' + (bn(c) ? 'ডেলিভারি: ' : 'Delivery to: ') + esc(where) + '</small>' : '<small>' + (bn(c) ? 'অর্ডার করার সময় ঠিকানা দিন' : 'Add your address at checkout') + '</small>') + '</div></div>';
    }
    return '<div class="cpx-card cpx-hi"><span class="cpx-av">👤</span><div style="flex:1"><b>' + (bn(c) ? 'লগইন করুন' : 'Log in') + '</b><small>' + (bn(c) ? 'অর্ডার আর পছন্দের তালিকা সব ডিভাইসে থাকবে' : 'Keep your orders and wishlist on every device') + '</small></div>' +
      '<a href="#/account" style="font-weight:700;color:var(--c,#16a34a);text-decoration:none;font-size:13px">' + (bn(c) ? 'লগইন ›' : 'Log in ›') + '</a></div>';
  }
  function small(c, p) {
    return '<div class="cpx-s"><a class="i" href="#/p/' + p.id + '">' + c.pic(p) + '</a><a class="n" href="#/p/' + p.id + '">' + esc(p.name) + '</a>' +
      '<div class="r"><b>' + c.tk(p.price) + '</b><button type="button" aria-label="Add to cart" onclick="__rose.add(' + p.id + ')">+</button></div></div>';
  }
  function others(c) {
    var inCart = {}, cats = {};
    (c.cart || []).forEach(function (x) { inCart[x.id] = 1; if (c.P[x.id]) cats[c.P[x.id].cat] = 1; });
    var ok = function (p) { return p && !inCart[p.id] && (p.stock == null || p.stock > 0); };
    var o = c.P.filter(function (p) { return ok(p) && !cats[p.cat]; });
    return o.length ? o : c.P.filter(ok); // one-category shop: other products of the same kind
  }
  function grid(c, title, list) {
    if (!list.length) return '';
    var cats = []; list.forEach(function (p) { if (cats.indexOf(p.cat) < 0) cats.push(p.cat); });
    if (cats.indexOf(chosen) < 0) chosen = 'all';
    var chip = function (k, label) { return '<button type="button" class="' + (chosen === k ? 'on' : '') + '" onclick="__cartPlus.pick(this,' + esc(JSON.stringify(k)).replace(/"/g, '&quot;') + ')">' + esc(label) + '</button>'; };
    var items = list.slice(0, 24).map(function (p) { return '<div data-cpx="' + esc(p.cat) + '" style="display:' + (chosen === 'all' || chosen === p.cat ? 'contents' : 'none') + '">' + c.card(p) + '</div>'; }).join('');
    return '<div class="cpx-h"><b>' + title + '</b><a href="#/categories">' + (bn(c) ? 'সব ক্যাটাগরি ›' : 'All categories ›') + '</a></div>' +
      (cats.length > 1 ? '<div class="cpx-chips">' + chip('all', bn(c) ? 'সব' : 'All') + cats.map(function (k) { return chip(k, k); }).join('') + '</div>' : '') +
      '<div class="grid">' + items + '</div>';
  }
  window.__cartPlus = {
    pick: function (btn, k) {
      chosen = k;
      var box = btn.parentNode; Array.prototype.forEach.call(box.children, function (b) { b.classList.toggle('on', b === btn); });
      var g = box.nextElementSibling; if (!g) return;
      Array.prototype.forEach.call(g.children, function (d) { d.style.display = k === 'all' || d.getAttribute('data-cpx') === k ? 'contents' : 'none'; });
    },
    hello: function (c) { return CSS + hello(c); },
    empty: function (c) {
      var wl = (c.wish || []).length, od = (c.orders || []).length, cp = (c.cust || {}).coupons || 0;
      return CSS + '<div class="head"><h3>' + c.title + '</h3></div>' + hello(c) +
        '<div class="cpx-card"><div class="cpx-emp"><span class="cpx-ic">🛒</span><div><b>' + (bn(c) ? 'আপনার কার্ট খালি' : 'Your cart is empty') + '</b><small>' + (bn(c) ? 'পছন্দের পণ্য যোগ করুন' : 'Add something you like') + '</small></div></div>' +
        '<div class="cpx-mini"><a href="#/wishlist"><b>♡ ' + wl + '</b>' + (bn(c) ? 'পছন্দ' : 'Wishlist') + '</a><a href="#/account/orders"><b>📦 ' + od + '</b>' + (bn(c) ? 'অর্ডার' : 'My orders') + '</a><a href="#/account/coupons"><b>🎟️ ' + cp + '</b>' + (bn(c) ? 'কুপন' : 'Coupons') + '</a></div>' +
        '<a class="cpx-btn" href="#/">' + (bn(c) ? 'কেনাকাটা শুরু করুন' : 'Start shopping') + '</a></div>' +
        (c.recent || '') + grid(c, bn(c) ? 'আপনার পছন্দ হতে পারে' : 'You may also like', others(c));
    },
    below: function (c) {
      var o = others(c);
      var cheap = o.slice().sort(function (a, b) { return a.price - b.price; }).slice(0, 8);
      var cheapIds = {}; cheap.forEach(function (p) { cheapIds[p.id] = 1; });
      var rest = o.filter(function (p) { return !cheapIds[p.id]; });
      return '<div class="cpx-note">' + (bn(c) ? '🚚 ডেলিভারি চার্জ আর সময় পরের ধাপে ঠিকানা দিলে দেখাবে · 💵 ক্যাশ অন ডেলিভারি' : '🚚 Delivery charge and time show at the next step · 💵 Cash on delivery') + '</div>' +
        (cheap.length ? '<div class="cpx-h"><b>' + (bn(c) ? 'সাথে নিতে পারেন' : 'Goes well with your order') + '</b></div><div class="cpx-row">' + cheap.map(function (p) { return small(c, p); }).join('') + '</div>' : '') +
        grid(c, bn(c) ? 'অন্য ক্যাটাগরির পণ্য' : 'More from other categories', rest.length ? rest : o);
    },
    bar: function (c) {
      return '<div style="flex:1;font-size:12px;color:#64748b">' + (bn(c) ? 'মোট' : 'Total') + ' (' + c.count + ')<b style="display:block;font-size:18px;color:inherit">' + c.tk(c.total) + '</b></div>' +
        '<a class="btn" style="width:auto;padding:12px 22px" href="#/checkout">' + c.checkout + ' →</a>';
    },
  };
})();
