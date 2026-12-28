/* MY ROSE FASHION · what the customer sees: home, lists, one product, cart (order.js = checkout and my orders) */
(function () {
  var D = window.MRF, $ = function (x) { return document.getElementById(x); }, S = null, cats = [], known = {};
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var bn = function (n) { return Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 }).replace(/\d/g, function (d) { return '০১২৩৪৫৬৭৮৯'[d]; }); };
  var tk = function (n) { return '৳' + bn(n); };
  var pic = function (u, w) { return !u ? '' : /^(https?:|\/)/.test(u) ? u : 'https://images.unsplash.com/' + u + '?w=' + w + '&h=' + w + '&q=62&auto=format&fit=crop'; };
  var img = function (u, w, now) { var s = pic(u, w); return s ? '<img src="' + esc(s) + '" alt="" ' + (now ? '' : 'loading="lazy" ') + 'decoding="async">' : ''; };
  var I = { menu: 'M4 7h16M4 12h16M4 17h16', find: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16.2 16.2 21 21', cart: 'M3 4h3l2.2 11h9.6L20 7H7M9.5 20h.01M17 20h.01', moon: 'M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z', sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M5 19l1.4-1.4M17.6 6.4 19 5', back: 'M15 5l-7 7 7 7', home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z', tag: 'M4 4h8l8 8-8 8-8-8zM8.5 8.5h.01', me: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21c.6-4 3.700-6 8-6s7.400 2 8 6', x: 'M6 6l12 12M18 6L6 18', cash: 'M3 6h18v12H3zM12 9.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zM6 9v.01M18 15v.01', truck: 'M2 6h12v10H2zM14 10h4l3 3v3h-7zM6.500 16a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM17.500 16a2 2 0 1 0 0 4 2 2 0 0 0 0-4z', box: 'M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8' };
  var ico = function (k) { return '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="' + I[k] + '"/></svg>'; };
  var off = function (p) { return +p.old_price > +p.price ? Math.round((1 - p.price / p.old_price) * 100) : 0; };
  var catName = function (id) { var c = cats.filter(function (x) { return x.id === id; })[0]; return c ? c.name : ''; };
  var size = ''; try { size = localStorage.getItem('mrf_size') || ''; } catch (e) {}
  var toastT = 0;
  function toast(t) { var e = $('toast'); e.textContent = t; e.className = 'toast on'; clearTimeout(toastT); toastT = setTimeout(function () { e.className = 'toast'; }, 2600); }
  function shop() { return S.name_bn && !/[A-Z]/.test(S.name || '') ? S.name_bn : S.name; }
  var search = function () { return '<form class="se" data-find role="search"><input name="q" type="search" autocomplete="off" aria-label="পণ্য খুঁজুন" placeholder="কী খুঁজছেন? যেমন: ' + esc(HINT[hintN]) + '"><button aria-label="খুঁজুন">' + ico('find') + '</button></form>'; };
  var HINT = ['পোলো শার্ট', 'পাঞ্জাবি', 'জামদানি শাড়ি', 'হুডি'], hintN = 0;

  function frame() {
    var n = D.cart.reduce(function (a, c) { return a + c.q; }, 0), h = location.hash || '#/', inside = /^#\/(p|cart|checkout|done)/.test(h), dark = document.documentElement.className === 'dark';
    $('hd').innerHTML = '<div class="w">' + (inside ? '<button class="ic m" data-back aria-label="পেছনে">' + ico('back') + '</button><button class="ic pc" data-menu aria-label="মেনু">' + ico('menu') + '</button>' : '<button class="ic" data-menu aria-label="মেনু">' + ico('menu') + '</button>') +
      '<a class="lg" href="#/"><i>' + (S.logo_url ? img(S.logo_url, 90, 1) : esc((shop() || 'M').charAt(0))) + '</i><strong>' + esc(shop()) + '</strong></a>' + search() +
      '<button class="ic" data-theme aria-label="' + (dark ? 'সাদা করুন' : 'কালো করুন') + '">' + ico(dark ? 'sun' : 'moon') + '</button><a class="ic pc" href="#/me" aria-label="আমার অর্ডার">' + ico('me') + '</a><a class="ic" href="#/cart" aria-label="কার্ট">' + ico('cart') + (n ? '<b>' + bn(n) + '</b>' : '') + '</a></div>';
    var on = function (r) { return r.test(h) ? ' class="on"' : ''; };
    $('bn').innerHTML = '<a href="#/"' + on(/^#\/?$/) + '>' + ico('home') + 'হোম</a><a href="#/cats"' + on(/^#\/(cats|c\/)/) + '>' + ico('grid') + 'ক্যাটাগরি</a><a href="#/offers"' + on(/^#\/offers/) + '>' + ico('tag') + 'অফার</a><a href="#/cart"' + on(/^#\/cart/) + '>' + ico('cart') + 'কার্ট' + (n ? '<b>' + bn(n) + '</b>' : '') + '</a><a href="#/me"' + on(/^#\/me/) + '>' + ico('me') + 'অর্ডার</a>';
    document.body.className = /^#\/(p\/|checkout)/.test(h) ? 'one' : '';
    var ph = S.whatsapp || S.phone || '';
    $('ft').innerHTML = '<div class="w"><div><b>' + esc(shop()) + '</b><br>' + esc(S.tagline || '') + (S.address ? '<br>' + esc(S.address) : '') + '</div><div><b>যোগাযোগ</b><br>' + (ph ? '<a href="https://wa.me/88' + esc(ph.replace(/\D/g, '').replace(/^88/, '')) + '" target="_blank" rel="noopener">WhatsApp ' + esc(ph) + '</a>' : '') + '</div><div><b>ডেলিভারি</b><br>ঢাকায় ' + tk(S.delivery_inside) + ', ঢাকার বাইরে ' + tk(S.delivery_outside) + '</div></div>';
  }

  function card(p) {
    known[p.id] = p; var o = off(p), w = D.whole(p), no = p.stock != null && +p.stock <= 0;
    return '<a class="cd" href="#/p/' + p.id + '"><div class="im">' + img((p.images || [])[0], 420) + (o ? '<span class="off">-' + bn(o) + '%</span>' : '') + '</div><div class="tx"><h3>' + esc(p.name) + '</h3><div class="pr"><b>' + tk(p.price) + '</b>' + (o ? '<s>' + tk(p.old_price) + '</s>' : '') + '</div>' +
      (no ? '<div class="wh out">স্টক শেষ</div>' : w ? '<div class="wh">পাইকারি <b>' + tk(w.price) + '</b> (' + bn(w.from) + ' পিস থেকে)</div>' : '') + '</div></a>';
  }
  var small = function (p, wh) { known[p.id] = p; var o = off(p), w = D.whole(p); return '<a href="#/p/' + p.id + '"><span class="im">' + img((p.images || [])[0], 360) + '</span>' + (!wh && o ? '<span class="off">-' + bn(o) + '%</span>' : '') + '<span class="tx"><small>' + esc(p.name) + '</small>' + (wh && w ? '<b>' + tk(w.price) + '</b><small>' + bn(w.from) + ' পিস থেকে</small>' : '<b>' + tk(p.price) + '</b>' + (o ? '<s>' + tk(p.old_price) + '</s>' : '')) + '</span></a>'; };
  var sizes = function () { return '<div class="size"><div class="w"><b>আপনার সাইজ</b>' + ['S', 'M', 'L', 'XL', 'XXL'].map(function (z) { return '<button data-size="' + z + '"' + (z === size ? ' class="on" aria-pressed="true"' : '') + '>' + z + '</button>'; }).join('') + '<small>' + (size ? 'শুধু এই সাইজের পণ্য দেখাচ্ছে' : 'একবার বাছুন, শুধু আপনার সাইজ দেখবেন') + '</small></div></div>'; };

  // ---- a list that grows by itself while the customer scrolls
  var L = null, eye = 'IntersectionObserver' in window ? new IntersectionObserver(function (e) { if (e[0].isIntersecting) more(); }, { rootMargin: '700px' }) : null;
  function listInto(box, o) { L = { o: o, box: box, from: 0, busy: false, end: false }; box.innerHTML = '<div class="g"></div><div class="more"></div>'; return more(); }
  function more() {
    var l = L; if (!l || l.busy || l.end || !l.box.isConnected) return Promise.resolve(); l.busy = true;
    var foot = l.box.querySelector('.more'); foot.innerHTML = '<span class="out">আনছি…</span>';
    return D.list(Object.assign({ from: l.from, size: size }, l.o)).then(function (r) {
      if (l !== L) return; var rows = r.rows || r;
      if (r.total != null) { var c = $('cnt'); if (c) c.textContent = bn(r.total) + 'টা পণ্য'; }
      l.box.querySelector('.g').insertAdjacentHTML('beforeend', rows.map(card).join('')); l.from += rows.length; l.end = rows.length < D.PER; l.busy = false;
      if (!l.from) { l.box.innerHTML = '<div class="none">' + (size ? size + ' সাইজে এখানে কিছু নেই।<br><button class="bt" data-size="' + size + '">সব সাইজ দেখুন</button>' : 'এখানে এখনো কোনো পণ্য নেই।<br><a class="bt" href="#/">সব পণ্য দেখুন</a>') + '</div>'; return; }
      foot.innerHTML = l.end ? '' : '<button class="bt o" data-more>আরো দেখুন</button>'; if (eye) { eye.disconnect(); if (!l.end) eye.observe(foot); }
    }).catch(function () { l.busy = false; foot.innerHTML = '<button class="bt o" data-more>আসেনি, আবার চাপুন</button>'; });
  }

  // ---- home: the big moving banner first, then rooms full of products
  var timer = 0;
  function slide(cl, tag, title, big, go, label, ps, wh) {
    return '<section class="s1 ' + cl + '"><div class="t"><em>' + esc(tag) + '</em><h2>' + esc(title) + (big ? '<i>' + esc(big) + '</i>' : '') + '</h2><a class="bt" href="' + go + '">' + esc(label) + '</a></div><div class="ph">' + ps.map(function (p, i) { var w = wh && D.whole(p); return '<a href="#/p/' + p.id + '" aria-label="' + esc(p.name) + '">' + img((p.images || [])[0], 460, i < 2) + '<b>' + tk(w ? w.price : p.price) + '</b></a>'; }).join('') + '</div></section>';
  }
  function home() {
    $('app').innerHTML = '<div class="wait">দোকান সাজাচ্ছি…</div>';
    return Promise.all([D.list({ offer: 1, limit: 16 }), D.list({ whole: 1, limit: 30 })]).then(function (r) {
      if (!/^#?\/?$/.test(location.hash.replace('#', ''))) return;
      var of = r[0], wh = r[1], best = of.reduce(function (a, p) { return Math.max(a, off(p)); }, 0), of2 = of.slice().sort(function (a, b) { return off(b) - off(a); }), used = {};
      // three pictures of three different kinds for each slide, none used twice
      var three = function (rows, re) { var k = {}, out = []; rows.forEach(function (p) { if (out.length < 3 && !used[p.id] && !k[p.category_id] && (!re || re.test(catName(p.category_id)))) { k[p.category_id] = 1; out.push(p); } }); if (out.length < 3) rows.forEach(function (p) { if (out.length < 3 && !used[p.id] && out.indexOf(p) < 0 && (!re || re.test(catName(p.category_id)))) out.push(p); }); out.forEach(function (p) { used[p.id] = 1; }); return out; };
      var sl = [], add = function (cl, a, b, c, go, l, ps, w) { if (ps.length > 1) sl.push(slide(cl, a, b, c, go, l, ps, w)); };
      add('', shop(), 'এক দোকানে পাইকারি ও খুচরা', '', '#/whole', 'পাইকারি দেখুন', three(wh, /শার্ট|পোলো|জিন্স|হুডি/), 1);
      if (best) add('b', 'আজকের অফার', 'ছাড় চলছে', bn(best) + '% পর্যন্ত', '#/offers', 'অফার দেখুন', three(of2));
      add('c', 'মেয়েদের পোশাক', 'শাড়ি, থ্রি পিস, কুর্তি', '', '#/s/' + encodeURIComponent('শাড়ি'), 'শাড়ি দেখুন', three(wh.concat(of), /শাড়ি|থ্রি|কুর্তি|বোরকা/));
      add('d', 'নতুন এসেছে', 'জুতা, ব্যাগ, বেল্ট', '', '#/cats', 'সব ক্যাটাগরি', three(wh.concat(of), /জুতা|ব্যাগ|বেল্ট/));
      var rail = cats.filter(function (c) { return !c.parent_id; }), pick = [/পাঞ্জাবি|শার্ট/, /শাড়ি|থ্রি/, /বাচ্চা/].map(function (x) { return rail.filter(function (c) { return x.test(c.name); }).pop(); }).filter(Boolean); if (pick.length < 3) pick = rail.slice(0, 3);
      var link = function (c, w) { return '<a href="#/c/' + c.id + '"><span>' + img(c.logo_url, w) + '</span>' + esc(c.name) + '</a>'; };
      var demo = of.concat(wh).some(function (p) { return p.specs && p.specs._sample; });
      $('app').innerHTML = (demo ? '<div class="demo">এখন নমুনা পণ্য দেখানো হচ্ছে। আসল পণ্য শিগগিরই আসছে।</div>' : '') + '<div class="w m">' + search() + '</div>' +
        '<div class="w top"><nav class="rail pc" aria-label="ক্যাটাগরি">' + rail.map(function (c) { return link(c, 90); }).join('') + '</nav>' +
        '<div class="sl" id="sl"><div class="sr">' + sl.join('') + '</div><div class="dt">' + sl.map(function (_, i) { return '<button data-sl="' + i + '" aria-label="ব্যানার ' + bn(i + 1) + '"' + (i ? '' : ' class="on"') + '></button>'; }).join('') + '</div><span class="cn">১/' + bn(sl.length) + '</span></div>' +
        '<div class="side pc">' + of2.filter(function (p, i, a) { return a.findIndex(function (x) { return x.category_id === p.category_id; }) === i; }).slice(1, 3).map(function (p) { return '<a href="#/p/' + p.id + '">' + img((p.images || [])[0], 420) + '<span>' + esc(catName(p.category_id)) + ' <b class="n">' + tk(p.price) + '</b></span></a>'; }).join('') + '</div></div>' +
        '<div class="ts"><div class="w"><span>' + ico('cash') + 'হাতে পেয়ে টাকা</span><span>' + ico('truck') + 'সারা দেশে ডেলিভারি</span><span>' + ico('box') + 'পাইকারি দাম</span></div></div>' +
        '<nav class="w cr" aria-label="সব ক্যাটাগরি">' + rail.map(function (c) { return link(c, 200); }).join('') + '</nav><div class="w">' +
        (of2.length ? '<section class="dl"><div class="dh"><h2>আজকের অফার</h2><em>' + bn(best) + '% পর্যন্ত ছাড়</em><a href="#/offers">সব ›</a></div><div class="rowx">' + of2.map(function (p) { return small(p); }).join('') + '</div></section>' : '') +
        '<section class="st">' + pick.map(function (c) { return '<a href="#/c/' + c.id + '">' + img(c.logo_url, 520) + '<span>' + esc(c.name) + '<i>›</i></span></a>'; }).join('') + '</section>' +
        (wh.length ? '<section class="dl w2"><div class="dh"><h2>পাইকারি বাজার</h2><em>কম দামে বেশি পণ্য</em><a href="#/whole">সব ›</a></div><div class="rowx">' + wh.slice(0, 16).map(function (p) { return small(p, 1); }).join('') + '</div></section>' : '') +
        '</div><div style="height:26px"></div>' + sizes() + '<div class="w"><div class="sh"><h2>সব পণ্য</h2><small id="cnt"></small></div><div class="tabs" id="tabs"><button class="on" data-tab="">আপনার জন্য</button>' + rail.map(function (c) { return '<button data-tab="' + c.id + '">' + esc(c.name) + '</button>'; }).join('') + '</div><div id="ls"></div></div>';
      play(); return listInto($('ls'), {});
    });
  }
  function play() {
    clearInterval(timer); var b = $('sl'); if (!b) return; var r = b.querySelector('.sr'), n = r.children.length, at = 0, still = matchMedia('(prefers-reduced-motion:reduce)').matches;
    var mark = function () { at = Math.round(r.scrollLeft / (r.clientWidth || 1)); b.querySelector('.cn').textContent = bn(at + 1) + '/' + bn(n); [].forEach.call(b.querySelectorAll('.dt button'), function (x, i) { x.className = i === at ? 'on' : ''; }); };
    var go = function (i) { r.scrollTo({ left: i * r.clientWidth, behavior: still ? 'auto' : 'smooth' }); };
    var run = function () { clearInterval(timer); if (!still && n > 1) timer = setInterval(function () { if (!b.isConnected) return clearInterval(timer); if (!document.hidden) go((at + 1) % n); }, 4500); };
    r.addEventListener('scroll', mark, { passive: true }); ['touchstart', 'mouseenter'].forEach(function (e) { b.addEventListener(e, function () { clearInterval(timer); }, { passive: true }); }); ['touchend', 'mouseleave'].forEach(function (e) { b.addEventListener(e, run, { passive: true }); });
    b.go = go; run();
  }

  function listPage(title, o, kids) {
    $('app').innerHTML = '<div class="w m">' + search() + '</div>' + sizes() + '<div class="w pg"><div class="sh"><h2>' + esc(title) + ' <small id="cnt"></small></h2><select data-sort aria-label="সাজান"><option value="">নতুন আগে</option><option value="low">কম দাম আগে</option><option value="high">বেশি দাম আগে</option></select></div>' + (kids && kids.length ? '<div class="tabs">' + kids.map(function (c) { return '<button data-go="#/c/' + c.id + '">' + esc(c.name) + '</button>'; }).join('') + '</div>' : '') + '<div id="ls"></div></div>';
    return listInto($('ls'), o);
  }
  function catsPage() { $('app').innerHTML = '<div class="w m">' + search() + '</div><div class="w pg"><div class="sh"><h2>সব ক্যাটাগরি</h2></div><div class="cg">' + cats.map(function (c) { return '<a href="#/c/' + c.id + '"><span>' + img(c.logo_url, 300) + '</span>' + esc(c.name) + '</a>'; }).join('') + '</div></div>'; }

  // ---- one product
  var now = null;
  function product(id) {
    $('app').innerHTML = '<div class="wait">আনছি…</div>';
    return D.one(id).then(function (p) {
      if (location.hash !== '#/p/' + id) return;
      if (!p) { $('app').innerHTML = '<div class="w pg"><div class="none">এই পণ্যটা এখন নেই।<br><a class="bt" href="#/">সব পণ্য দেখুন</a></div></div>'; return; }
      known[p.id] = p; var ops = (p.options || []).filter(Boolean); now = { p: p, opt: ops.indexOf(size) >= 0 ? size : ops.length === 1 ? ops[0] : '', q: 1, pic: 0 };
      D.seen('product', { id: p.id, name: p.name, amount: p.price }); draw();
      if (p.category_id) D.list({ cat: p.category_id, limit: 13 }).then(function (r) { var b = $('rel'); r = r.filter(function (x) { return x.id !== p.id; }).slice(0, 12); if (b && r.length) b.innerHTML = '<div class="sh"><h2>একই রকম আরো</h2><a href="#/c/' + p.category_id + '">সব দেখুন ›</a></div><div class="g">' + r.map(card).join('') + '</div>'; }).catch(function () {});
    });
  }
  function draw() {
    var p = now.p, w = D.whole(p), o = off(p), ims = (p.images || []).filter(Boolean), ops = (p.options || []).filter(Boolean), no = p.stock != null && +p.stock <= 0, tot = D.qtyOf(p.id) + now.q, keepRel = $('rel') ? $('rel').innerHTML : '';
    var ret = p.return_days != null ? +p.return_days : S.policies && S.policies.return_days != null ? +S.policies.return_days : null;
    $('app').innerHTML = '<div class="w"><div class="pd"><div><div class="big">' + img(ims[now.pic], 1000, 1) + '</div>' + (ims.length > 1 ? '<div class="th">' + ims.map(function (u, i) { return '<button data-pic="' + i + '"' + (i === now.pic ? ' class="on"' : '') + ' aria-label="ছবি ' + bn(i + 1) + '">' + img(u, 160) + '</button>'; }).join('') + '</div>' : '') + '</div><div><h1>' + esc(p.name) + '</h1><div class="pr"><b>' + tk(+p.price + D.extra(p, now.opt)) + '</b>' + (o ? '<s>' + tk(+p.old_price + D.extra(p, now.opt)) + '</s>' : '') + '</div>' +
      (w ? '<div class="tb"><div class="' + (tot < w.from ? 'on' : '') + '"><small>খুচরা, ১ থেকে ' + bn(w.from - 1) + ' পিস</small><b>' + tk(+p.price + D.extra(p, now.opt)) + '</b></div><div class="' + (tot >= w.from ? 'on' : '') + '"><small>পাইকারি, ' + bn(w.from) + ' পিস থেকে</small><b>' + tk(w.price + D.extra(p, now.opt)) + '</b></div></div>' : '') +
      (ops.length ? '<div class="lb">সাইজ</div><div class="op">' + ops.map(function (z) { return '<button data-opt="' + esc(z) + '"' + (z === now.opt ? ' class="on" aria-pressed="true"' : '') + '>' + esc(z) + '</button>'; }).join('') + '</div>' : '') +
      '<div class="lb">কয় পিস</div><div class="qt"><button data-q="-1" aria-label="কমান">−</button><input id="qn" inputmode="numeric" value="' + now.q + '" aria-label="কয় পিস"><button data-q="1" aria-label="বাড়ান">+</button></div>' +
      (w && !no ? '<p class="hint">' + (tot >= w.from ? 'পাইকারি দাম পাচ্ছেন।' : 'আর ' + bn(w.from - tot) + ' পিস নিলে পাইকারি দাম।') + (ops.length ? ' সব সাইজ মিলিয়ে গোনা হয়।' : '') + '</p>' : '') +
      '<div class="act">' + (no ? '<button class="bt" disabled style="grid-column:1/-1">স্টক শেষ</button>' : '<button class="bt o" data-add>কার্টে রাখুন</button><button class="bt gr" data-buy>অর্ডার করুন</button>') + '</div>' +
      '<div class="rw"><span>ডেলিভারি</span><b>ঢাকায় ' + tk(S.delivery_inside) + ', বাইরে ' + tk(S.delivery_outside) + '</b></div><div class="rw"><span>টাকা দেবেন</span><b>পণ্য হাতে পেয়ে</b></div>' + (ret != null && ret > 0 ? '<div class="rw"><span>ফেরত</span><b>' + bn(ret) + ' দিনের মধ্যে</b></div>' : '') + (p.sku ? '<div class="rw"><span>কোড</span><b>' + esc(p.sku) + '</b></div>' : '') +
      (p.short_description || p.description ? '<div class="ds">' + esc(p.description || p.short_description) + '</div>' : '') + '</div></div><div id="rel">' + keepRel + '</div></div>';
  }
  function put(go) {
    var p = now.p, ops = (p.options || []).filter(Boolean); if (ops.length && !now.opt) { toast('আগে সাইজ বাছুন'); var o = document.querySelector('.op'); if (o) o.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
    var n = D.add(p, now.opt, now.q); if (!n) return toast('স্টকে আর নেই, যা আছে কার্টে রাখা হয়েছে');
    D.seen('cart', { id: p.id, name: p.name, amount: p.price * n }); now.q = 1; frame(); if (go) location.hash = '#/checkout'; else { toast('কার্টে রাখা হয়েছে' + (n > 1 ? ', ' + bn(n) + ' পিস' : '')); draw(); }
  }

  // ---- cart: the price and stock are asked again every time it opens
  function lines() { return D.some(D.cart.map(function (c) { return c.id; }).filter(function (x, i, a) { return a.indexOf(x) === i; })).then(function (r) { var m = {}; r.forEach(function (p) { m[p.id] = known[p.id] = p; }); for (var i = D.cart.length - 1; i >= 0; i--) if (!m[D.cart[i].id]) { D.setQ(i, 0); toast('একটা পণ্য এখন আর নেই, কার্ট থেকে সরানো হলো'); } return m; }); }
  function sums(m) { var s = 0, kg = 0, save = 0; D.cart.forEach(function (c) { var p = m[c.id], e = D.each(p, c.opt, D.qtyOf(c.id)); s += e * c.q; save += (+p.price + D.extra(p, c.opt) - e) * c.q; kg += (+p.weight_kg || 0) * c.q; }); return { sub: s, kg: Math.round(kg * 1000) / 1000, save: save }; }
  function cartPage() {
    if (!D.cart.length) { $('app').innerHTML = '<div class="w pg"><div class="sh"><h2>কার্ট</h2></div><div class="none">কার্ট খালি।<br><a class="bt" href="#/">কেনাকাটা শুরু করুন</a></div></div>'; return; }
    return lines().then(function (m) {
      if (!/^#\/cart/.test(location.hash)) return; if (!D.cart.length) { frame(); return cartPage(); } var t = sums(m);
      $('app').innerHTML = '<div class="w pg"><div class="sh"><h2>কার্ট <small>' + bn(D.cart.reduce(function (a, c) { return a + c.q; }, 0)) + ' পিস</small></h2></div><div class="two"><div>' + D.cart.map(function (c, i) { var p = m[c.id], all = D.qtyOf(c.id), e = D.each(p, c.opt, all), w = D.whole(p); return '<div class="li"><a class="im" href="#/p/' + p.id + '">' + img((p.images || [])[0], 200) + '</a><div><h3>' + esc(p.name) + '</h3><small>' + (c.opt ? 'সাইজ ' + esc(c.opt) + ' · ' : '') + tk(e) + (w ? all >= w.from ? ' · পাইকারি দাম' : ' · আর ' + bn(w.from - all) + ' পিস নিলে ' + tk(w.price) : '') + '</small><div class="qt"><button data-cq="' + i + ',-1" aria-label="কমান">−</button><input data-ci="' + i + '" inputmode="numeric" value="' + c.q + '" aria-label="কয় পিস"><button data-cq="' + i + ',1" aria-label="বাড়ান">+</button></div></div><div class="r"><b class="n">' + tk(e * c.q) + '</b><button class="x" data-cx="' + i + '">সরান</button></div></div>'; }).join('') +
        '</div><div class="bx"><div class="rw"><span>পণ্যের দাম</span><b>' + tk(t.sub) + '</b></div>' + (t.save ? '<div class="rw"><span>পাইকারিতে বাঁচল</span><b>' + tk(t.save) + '</b></div>' : '') + '<div class="rw"><span>ডেলিভারি</span><b>ঠিকানা দিলে যোগ হবে</b></div><div style="height:12px"></div><a class="bt gr f" href="#/checkout">অর্ডার করুন</a></div></div></div>';
    });
  }

  function menu() { $('layer').innerHTML = '<div class="ov" data-close><nav class="menu" aria-label="মেনু"><h4>' + esc(shop()) + '<button class="ic" data-close aria-label="বন্ধ">' + ico('x') + '</button></h4><a href="#/offers">আজকের অফার</a><a href="#/whole">পাইকারি বাজার</a>' + cats.map(function (c) { return '<a href="#/c/' + c.id + '"><span>' + img(c.logo_url, 90) + '</span>' + esc(c.name) + '</a>'; }).join('') + '<a href="#/me">আমার অর্ডার</a></nav></div>'; }

  var spots = {}, last = '';
  function route() {
    var h = location.hash || '#/', m; clearInterval(timer); $('layer').innerHTML = ''; L = null; if (last) spots[last] = scrollY; frame(); var from = last; last = h; var back = route.back; route.back = false;
    var job = (m = /^#\/p\/([0-9a-f-]{36})$/.exec(h)) ? product(m[1]) : (m = /^#\/c\/([0-9a-f-]{36})$/.exec(h)) ? listPage(catName(m[1]) || 'পণ্য', { cat: m[1] }, cats.filter(function (c) { return c.parent_id === m[1]; }))
      : (m = /^#\/s\/(.+)$/.exec(h)) ? (function () { var q = ''; try { q = decodeURIComponent(m[1]); } catch (e) {} return listPage('“' + q + '”', { q: q }); })() : h === '#/offers' ? listPage('আজকের অফার', { offer: 1 }) : h === '#/whole' ? listPage('পাইকারি বাজার', { whole: 1 }) : h === '#/cats' ? catsPage() : h === '#/cart' ? cartPage() : /^#\/(checkout|done|me)/.test(h) ? window.MRF_ORDER(h) : home();
    if (!back) scrollTo(0, 0); else Promise.resolve(job).then(function () { scrollTo(0, spots[h] || 0); });
    Promise.resolve(job).catch(function () { $('app').innerHTML = '<div class="w pg"><div class="none">দোকান খুলতে পারিনি। ইন্টারনেট দেখে আবার চেষ্টা করুন।<br><button class="bt" data-again>আবার চেষ্টা</button></div></div>'; });
    if (from !== h) D.seen('view');
  }
  addEventListener('popstate', function () { route.back = true; setTimeout(function () { route.back = false; }, 60); });

  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-menu],[data-theme],[data-back],[data-size],[data-more],[data-sl],[data-tab],[data-go],[data-pic],[data-opt],[data-q],[data-add],[data-buy],[data-cq],[data-cx],[data-again],[data-close]') : null;
    if (e.target.closest && e.target.closest('a')) route.back = false; if (!t) return; var d = t.dataset;
    if ('close' in d) { if (e.target === t || t.tagName === 'BUTTON') $('layer').innerHTML = ''; return; }
    if ('menu' in d) return menu(); if ('back' in d) return history.length > 1 ? history.back() : void (location.hash = '#/');
    if ('theme' in d) { var k = document.documentElement.className !== 'dark'; document.documentElement.className = k ? 'dark' : ''; try { localStorage.setItem('mrf_dark', k ? '1' : '0'); } catch (x) {} return frame(); }
    if ('size' in d) { size = size === d.size ? '' : d.size; try { localStorage.setItem('mrf_size', size); } catch (x) {} var s = document.querySelector('.size'); if (s) s.outerHTML = sizes(); if (L) listInto($('ls'), L.o); return; }
    if ('more' in d) return void more(); if ('again' in d) return S ? route() : start(); if ('go' in d) return void (location.hash = d.go);
    if ('sl' in d) return $('sl').go(+d.sl);
    if ('tab' in d) { [].forEach.call($('tabs').children, function (b) { b.className = b === t ? 'on' : ''; }); return void listInto($('ls'), d.tab ? { cat: d.tab } : {}); }
    if ('pic' in d) { now.pic = +d.pic; return draw(); } if ('opt' in d) { now.opt = d.opt; return draw(); }
    if ('q' in d) { now.q = Math.min(99, Math.max(1, now.q + +d.q)); return draw(); } if ('add' in d) return put(0); if ('buy' in d) return put(1);
    if ('cq' in d) { var c = d.cq.split(','), l = D.cart[+c[0]]; if (l) D.setQ(+c[0], l.q + +c[1], known[l.id]); frame(); return void cartPage(); }
    if ('cx' in d) { D.setQ(+d.cx, 0); frame(); return void cartPage(); }
  });
  var num = function (v) { return parseInt(String(v).replace(/[০-৯]/g, function (c) { return '০১২৩৪৫৬৭৮৯'.indexOf(c); }), 10); };
  document.addEventListener('change', function (e) {
    var t = e.target; if (t.id === 'qn') { now.q = Math.min(99, Math.max(1, num(t.value) || 1)); return draw(); }
    if (t.dataset && 'ci' in t.dataset) { var l = D.cart[+t.dataset.ci]; if (l) D.setQ(+t.dataset.ci, Math.max(1, num(t.value) || 1), known[l.id]); frame(); return void cartPage(); }
    if (t.dataset && 'sort' in t.dataset && L) listInto($('ls'), Object.assign({}, L.o, { sort: t.value }));
  });
  document.addEventListener('submit', function (e) { if (!e.target.matches('[data-find]')) return; e.preventDefault(); var q = e.target.q.value.trim(); if (q) location.hash = '#/s/' + encodeURIComponent(q); else e.target.q.focus(); });
  setInterval(function () { hintN = (hintN + 1) % HINT.length; [].forEach.call(document.querySelectorAll('.se input'), function (i) { i.placeholder = 'কী খুঁজছেন? যেমন: ' + HINT[hintN]; }); }, 3200);
  document.addEventListener('error', function (e) { if (e.target && e.target.tagName === 'IMG') e.target.style.visibility = 'hidden'; }, true); // a missing picture leaves a quiet square

  window.MRF_UI = { $: $, esc: esc, bn: bn, tk: tk, num: num, toast: toast, lines: lines, sums: sums, frame: frame, shop: function () { return S; } };
  function start() { D.open().then(function (r) { S = r.store; cats = r.cats; document.title = shop() + ' · ' + (S.tagline || ''); addEventListener('hashchange', route); route(); }).catch(function () { $('app').innerHTML = '<div class="wait">দোকান খুলতে পারিনি। ইন্টারনেট দেখে আবার চেষ্টা করুন।<br><br><button class="bt" data-again>আবার চেষ্টা</button></div>'; }); }
  start();
})();
