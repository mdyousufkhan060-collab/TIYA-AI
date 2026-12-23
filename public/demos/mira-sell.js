/*
 * Dec 23 2026 (owner MD YOUSUF KHAN OK, mockup rose-team-upgrade-125 · job 2 — writing/customer replies = MIRA's lane):
 * MIRA SELLS IN THE SHOP CHAT. Own file; store-app.js only hands over window.__miraHook and calls after() per reply.
 *  1) After MIRA answers, the shop's real products named in the customer's words or in MIRA's answer show as up to 3
 *     cards inside the chat: picture · name · price (old price struck) · size chips when the product has options ·
 *     ADD TO CART · ORDER NOW. ORDER NOW puts it in the cart and opens the shop's own checkout, so the normal order form,
 *     Order Shield (fake-order check) and the shop's prices are used — nothing is ordered without the customer's form.
 *  2) Cart reminder: when a customer comes back after 12 h or more with things still in the cart (no order), the chat
 *     opens once with MIRA's line and those items as cards. Only on this phone (localStorage), never a message/SMS,
 *     at most once a day. Out-of-stock products never show. Prices only from the shop's live product list.
 */
(function () {
  var H = window.__miraHook; if (!H || !H.P || !H.P.length) return;
  var BN = H.LANG === 'bn';
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var norm = function (s) { return String(s || '').toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim(); };
  var inStock = function (p) { return !(H.S.live && typeof p.stock === 'number' && p.stock <= 0); };

  var css = document.createElement('style');
  css.textContent = '.msell{flex:0 0 auto;align-self:stretch;max-width:100%;display:flex;gap:8px;overflow-x:auto;padding:4px 2px 8px;margin:2px 0 6px;scrollbar-width:none}' +
    '.msell::-webkit-scrollbar{display:none}.msc{flex:0 0 150px;border:1px solid #e5e7eb;background:#fff;color:#0f172a;font-size:12px}' +
    '.msc .mi{height:110px;background:#f1f5f9;display:flex;align-items:center;justify-content:center;font-size:40px;overflow:hidden}' +
    '.msc .mi img{width:100%;height:100%;object-fit:cover}.msc .mb{padding:6px 7px}.msc .mn{font-weight:700;line-height:1.25;max-height:30px;overflow:hidden}' +
    '.msc .mp{margin-top:3px;color:#dc2626;font-weight:800}.msc .mp s{color:#94a3b8;font-weight:500;margin-left:4px}' +
    '.msc .mo{display:flex;flex-wrap:wrap;gap:4px;margin-top:5px}.msc .mo button{border:1px solid #cbd5e1;background:#fff;padding:2px 6px;font-size:11px;cursor:pointer}' +
    '.msc .mo button.on{border-color:#0f172a;background:#0f172a;color:#fff}.msc .ma{display:grid;grid-template-columns:1fr 1fr;border-top:1px solid #e5e7eb;margin-top:6px}' +
    '.msc .ma button{border:0;background:#fff;padding:7px 2px;font-size:11px;font-weight:800;cursor:pointer;color:#0f172a}.msc .ma button+button{background:#dc2626;color:#fff}';
  // the shop chat styles every div as a bubble (.chat .m div) — undo that inside the cards
  css.textContent += '.chat .m .msell,.chat .m .msell div{max-width:none;border-radius:0;padding:0}.chat .m .msell{padding:4px 2px 8px}' +
    '.chat .m .msc .mb{padding:6px 7px}.chat .m .msc .mo{display:flex}.chat .m .msc .ma{display:grid}';
  document.head.appendChild(css);

  // which real products the words point to (whole product name, or 2+ distinct name words)
  function find(text) {
    var t = ' ' + norm(text) + ' '; if (t.length < 4) return [];
    var hits = [];
    H.P.forEach(function (p) {
      if (!inStock(p)) return;
      var n = norm(p.name); if (!n) return;
      var score = 0;
      if (t.indexOf(' ' + n + ' ') >= 0) score = 100;
      else {
        var w = n.split(' ').filter(function (x) { return x.length >= 3; }), k = 0;
        w.forEach(function (x) { if (t.indexOf(' ' + x + ' ') >= 0) k++; });
        if (k >= 2 || (w.length === 1 && k === 1)) score = k * 10;
      }
      if (score) hits.push({ p: p, s: score });
    });
    hits.sort(function (a, b) { return b.s - a.s; });
    if (hits.length && hits[0].s === 100) hits = hits.filter(function (h) { return h.s === 100; }); // a full name was said → only those
    return hits.slice(0, 3).map(function (h) { return h.p; });
  }

  function cards(list) {
    if (!list.length) return;
    var box = document.createElement('div'); box.className = 'msell';
    list.forEach(function (p) {
      var opts = (p.opts && p.opts.length) ? p.opts : (H.S.options && H.S.options.values) || [];
      var opt = opts[0] || '';
      var price = function () { var op = p.optPrice && p.optPrice[opt]; return op ? +op : p.price; };
      var c = document.createElement('div'); c.className = 'msc';
      c.innerHTML = '<a class="mi" href="#/p/' + p.id + '">' + (p.img ? '<img src="' + esc(p.img) + '" alt="' + esc(p.name) + '" loading="lazy">' : esc(p.e)) + '</a>' +
        '<div class="mb"><div class="mn">' + esc(p.name) + '</div><div class="mp"></div>' +
        (opts.length > 1 ? '<div class="mo">' + opts.slice(0, 8).map(function (o, i) { return '<button type="button" class="' + (i ? '' : 'on') + '">' + esc(o) + '</button>'; }).join('') + '</div>' : '') +
        '</div><div class="ma"><button type="button">' + (BN ? 'কার্টে নিন' : 'ADD TO CART') + '</button><button type="button">' + (BN ? 'এখনই অর্ডার' : 'ORDER NOW') + '</button></div>';
      var mp = c.querySelector('.mp');
      var showPrice = function () { var v = price(); mp.innerHTML = esc(H.tk(v)) + (p.old > v ? '<s>' + esc(H.tk(p.old)) + '</s>' : ''); };
      showPrice();
      [].forEach.call(c.querySelectorAll('.mo button'), function (b, i) {
        b.onclick = function () { [].forEach.call(c.querySelectorAll('.mo button'), function (x) { x.classList.remove('on'); }); b.classList.add('on'); opt = opts[i]; showPrice(); };
      });
      var bt = c.querySelectorAll('.ma button');
      bt[0].onclick = function () { H.add(p.id, opt, 1); };
      bt[1].onclick = function () { H.add(p.id, opt, 1); location.hash = '#/checkout'; if (H.close) H.close(); };
      box.appendChild(c);
    });
    H.cm.appendChild(box); H.cm.scrollTop = 99999;
  }

  var shown = {};
  window.__miraSell = {
    after: function (reply, asked) {
      var list = find(asked);
      find(reply).forEach(function (p) { if (list.indexOf(p) < 0) list.push(p); });
      list = list.filter(function (p) { return !shown[p.id]; }).slice(0, 3);
      list.forEach(function (p) { shown[p.id] = 1; });
      cards(list);
    }
  };

  // cart reminder (this phone only)
  try {
    var key = 'rose_cartseen_' + (H.S.slug || H.S.name), now = Date.now();
    var items = (H.st.cart || []).map(function (c) { return H.P[c.id]; }).filter(function (p) { return p && inStock(p); });
    var last = +localStorage.getItem(key) || 0, told = +localStorage.getItem(key + '_t') || 0;
    if (items.length && last && now - last > 12 * 3600e3 && now - told > 20 * 3600e3) {
      localStorage.setItem(key + '_t', String(now));
      setTimeout(function () {
        H.open();
        H.say(BN ? 'আবার স্বাগতম! 😊 আপনার কার্টে এগুলো রাখা আছে। এখনই অর্ডার করবেন? কিছু জানার থাকলে লিখুন।' : 'Welcome back! 😊 These are still in your cart. Order now? Ask me anything.', 'b', '🌹 MIRA');
        items.slice(0, 3).forEach(function (p) { shown[p.id] = 1; });
        cards(items.slice(0, 3));
      }, 4000);
    }
    localStorage.setItem(key, String(now));
  } catch (e) { /* storage off */ }
})();
