/* MY ROSE FASHION · the cart (owner's pictures, Dec 28 2026 17:36): choose what to order, total and button stay at the bottom, more products below.
   Prices and stock are asked again every time it opens. */
(function () {
  var D = window.MRF, U = null, M = {};
  var love = function () { return '<section class="sec last"><h2>আরো পছন্দের পণ্য</h2><div id="more"></div></section>'; };
  var safe = function () { return '<a class="safe" href="#/info">' + U.ico('lock') + '<span><b>নিরাপদ কেনাকাটা</b> আগে কোনো টাকা দিতে হয় না</span><i>›</i></a>'; };
  function open() {
    U = window.MRF_UI; var app = U.$('app');
    if (!D.cart.length) { app.innerHTML = '<div class="w">' + safe() + '<div class="emp"><img src="/fashion/art/basket.webp" alt=""><b>আপনার কার্ট খালি</b><span>পছন্দের পণ্য বেছে এখানে রাখুন</span><a class="bt" href="#/">পণ্য দেখুন</a></div>' + love() + '</div>'; return U.listInto(U.$('more'), { size: '' }); }
    app.innerHTML = '<div class="w">' + safe() + '<div class="two"><div id="cl"><div class="wait">আনছি…</div></div><div class="bx pc" id="cs"></div></div>' + love() + '</div><div class="cbar m" id="cb"></div>';
    U.listInto(U.$('more'), { size: '' }); return U.lines().then(function (m) { M = m; if (!/^#\/cart/.test(location.hash)) return; if (!D.cart.length) { U.frame(); return open(); } draw(); });
  }
  function draw() {
    if (!D.cart.length) { U.frame(); return open(); }
    var t = U.sums(M), n = D.chosen().reduce(function (a, c) { return a + c.q; }, 0), all = D.cart.every(function (c) { return !c.off; });
    U.$('cl').innerHTML = D.cart.map(function (c, i) {
      var p = M[c.id], q = c.off ? c.q : D.pickQ(c.id), e = D.each(p, c.opt, q), w = D.whole(p);
      return '<div class="li"><button class="ck' + (c.off ? '' : ' on') + '" data-tick="' + i + '" role="checkbox" aria-checked="' + !c.off + '" aria-label="' + U.esc(p.name) + ' বাছুন"></button><a class="im" href="#/p/' + p.id + '">' + U.img(window.MRF_COL.pic(p, c.opt), 220) + '</a><div><h3>' + U.esc(p.name) + '</h3><small>' + (c.opt ? ((p.options || []).length ? 'সাইজ ' : 'রং ') + U.esc(window.MRF_COL.say(c.opt)) : '') + '</small>' + (w ? '<small class="wh1">' + (q >= w.from ? 'পাইকারি দাম পাচ্ছেন' : 'আর ' + U.bn(w.from - q) + ' পিস নিলে ' + U.tk(w.price)) + '</small>' : '') + '<div class="lr"><b>' + U.tk(e) + '</b><div class="qt"><button data-cq="' + i + ',-1" aria-label="কমান">−</button><input data-ci="' + i + '" inputmode="numeric" value="' + c.q + '" aria-label="কয় পিস"><button data-cq="' + i + ',1" aria-label="বাড়ান">+</button></div></div></div><button class="x" data-cx="' + i + '" aria-label="সরান">' + U.ico('x') + '</button></div>';
    }).join('');
    var MO = window.__minOrder, lg = window.MRF_LANG && window.MRF_LANG.en ? 'en' : 'bn', mo = MO ? MO.box(D.chosen(), M, lg) : ''; if (mo) U.$('cl').insertAdjacentHTML('beforeend', mo); /* 🔒 Jan 1 2027: MINIMUM ORDER, the same as in all shops (demos/minorder.js) */
    var ok = n && !mo, go = '<a class="bt gr' + (ok ? '' : ' dis') + '" href="' + (ok ? '#/checkout' : '#/cart') + '">অর্ডার করুন (' + U.bn(n) + ')</a>', tick = '<button class="all" data-tick="-1" role="checkbox" aria-checked="' + all + '"><i class="ck' + (all ? ' on' : '') + '"></i>সব</button>';
    U.$('cs').innerHTML = tick + '<div class="rw"><span>পণ্যের দাম</span><b>' + U.tk(t.sub) + '</b></div>' + (t.save ? '<div class="rw"><span>পাইকারিতে বাঁচল</span><b>' + U.tk(t.save) + '</b></div>' : '') + '<div class="rw"><span>ডেলিভারি</span><b>ঠিকানা দিলে যোগ হবে</b></div>' + go;
    U.$('cb').innerHTML = tick + '<div class="ct2"><b>' + U.tk(t.sub) + '</b>' + (t.save ? '<small>' + U.tk(t.save) + ' বাঁচল</small>' : '<small>ডেলিভারি আলাদা</small>') + '</div>' + go;
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-tick],[data-cq],[data-cx],[data-wipe],[data-wyes]') : null; if (!t || location.hash !== '#/cart') return; var d = t.dataset;
    if ('tick' in d) { var i = +d.tick; D.tick(i, i < 0 ? !D.cart.every(function (c) { return !c.off; }) : !!D.cart[i].off); return draw(); }
    if ('cq' in d) { var c = d.cq.split(','), l = D.cart[+c[0]]; if (l) D.setQ(+c[0], l.q + +c[1], M[l.id]); U.frame(); return draw(); }
    if ('cx' in d) { D.setQ(+d.cx, 0); U.frame(); return draw(); }
    if ('wipe' in d) { var n = D.chosen().length; if (!n) return U.toast('আগে পণ্য বাছুন'); U.$('layer').innerHTML = '<div class="ov" data-close><div class="md"><h4>' + U.bn(n) + 'টা পণ্য কার্ট থেকে সরাবেন?</h4><div class="yn"><button class="bt o" data-close>না, থাক</button><button class="bt" data-wyes>হ্যাঁ, সরান</button></div></div></div>'; return; }
    if ('wyes' in d) { for (var k = D.cart.length - 1; k >= 0; k--) if (!D.cart[k].off) D.setQ(k, 0); U.$('layer').innerHTML = ''; U.frame(); if (D.cart.length) draw(); else open(); }
  });
  document.addEventListener('change', function (e) { var t = e.target; if (t.dataset && 'ci' in t.dataset) { var l = D.cart[+t.dataset.ci]; if (l) D.setQ(+t.dataset.ci, Math.max(1, U.num(t.value) || 1), M[l.id]); U.frame(); draw(); } });
  window.MRF_CART = open;
})();
