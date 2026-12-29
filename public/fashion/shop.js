/* MY ROSE FASHION · what the customer sees: home, lists, one product, cart (order.js = checkout and my orders) */
(function () {
  var D = window.MRF, $ = function (x) { return document.getElementById(x); }, S = null, cats = [], known = {};
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var bn = function (n) { return Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 }).replace(/\d/g, function (d) { return window.MRF_LANG.en ? d : '০১২৩৪৫৬৭৮৯'[d]; }); };
  var tk = function (n) { return '৳' + bn(n); };
  var pic = function (u, w, h) { return !u ? '' : /^(https?:|\/|data:image\/jpeg;base64,)/.test(u) ? u : 'https://images.unsplash.com/' + u + '?w=' + w + '&h=' + (h || w) + '&q=55&auto=format&fit=crop'; };
  var img = function (u, w, now, h) { var s = pic(u, w, h); return s ? '<img' + (s.indexOf('/fashion/art/') === 0 ? ' class="ct"' : '') + ' src="' + esc(s) + '" alt="" ' + (now ? '' : 'loading="lazy" ') + 'decoding="async">' : ''; };
  var I = { bank: 'M3 9.500 12 4l9 5.500zM5 10v8M9.500 10v8M14.500 10v8M19 10v8M3 20h18', cam: 'M4 8h3.500L9 5.500h6L16.500 8H20v11H4zM12 10.500a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', menu: 'M4 7h16M4 12h16M4 17h16', find: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16.2 16.2 21 21', cart: 'M3 4h3l2.2 11h9.6L20 7H7M9.5 20h.01M17 20h.01', moon: 'M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z', sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M5 19l1.4-1.4M17.6 6.4 19 5', back: 'M15 5l-7 7 7 7', home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z', tag: 'M4 4h8l8 8-8 8-8-8zM8.5 8.5h.01', me: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21c.6-4 3.700-6 8-6s7.400 2 8 6', x: 'M6 6l12 12M18 6L6 18', cash: 'M3 6h18v12H3zM12 9.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zM6 9v.01M18 15v.01', truck: 'M2 6h12v10H2zM14 10h4l3 3v3h-7zM6.500 16a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM17.500 16a2 2 0 1 0 0 4 2 2 0 0 0 0-4z', heart: 'M12 20S4 14.500 4 9a4.300 4.300 0 0 1 8-2.200A4.300 4.300 0 0 1 20 9c0 5.500-8 11-8 11z', bin: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5', clock: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 8v4.500l3 1.500', pack: 'M4 5h16v4H4zM5 9v11h14V9M10 13h4', chat: 'M4 5h16v11H11l-4 4v-4H4zM8 9h8M8 12h5', back2: 'M4 5h16v4H4zM5 9v11h14V9M9 14h6M11.500 11.500 9 14l2.500 2.500', phone: 'M6 3h4l1.500 5-2.500 1.500a11 11 0 0 0 5.500 5.500L16 12.500l5 1.500v4c0 1.700-1.300 3-3 3A15 15 0 0 1 3 6c0-1.700 1.300-3 3-3z', mail: 'M3 6h18v13H3zM3 7l9 7 9-7', shop: 'M4 10v10h16V10M3 10l2-6h14l2 6M9 20v-6h6v6M3 10h18', doc: 'M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h7', gear: 'M12 8.700a3.300 3.300 0 1 0 0 6.600 3.300 3.300 0 0 0 0-6.600zM10.300 3h3.400l.7 2.500 1.900 1.100 2.500-.6 1.700 2.900-1.800 1.900v2.200l1.800 1.900-1.700 2.900-2.500-.6-1.900 1.100-.7 2.500h-3.400l-.7-2.500-1.900-1.100-2.500.6-1.700-2.900 1.800-1.900v-2.200L3.500 8.900 5.200 6l2.500.6 1.900-1.100z', share: 'M12 3v12M8 7l4-4 4 4M5 12v8h14v-8', up: 'M5 4h14M12 20V8M7 13l5-5 5 5', pin: 'M12 21s7-6.500 7-12a7 7 0 0 0-14 0c0 5.500 7 12 7 12zM12 11.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z', lock: 'M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3', ret: 'M4 9h11a5 5 0 0 1 0 10H8M8 5L4 9l4 4', star: 'M12 3l2.700 5.800 6.300.800-4.600 4.300 1.200 6.200L12 17l-5.600 3.100 1.200-6.200L3 9.600l6.300-.800z', box: 'M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8' };
  var ico = function (k) { return '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="' + I[k] + '"/></svg>'; };
  var off = function (p) { return +p.old_price > +p.price ? Math.round((1 - p.price / p.old_price) * 100) : 0; };
  var catName = function (id) { var c = cats.filter(function (x) { return x.id === id; })[0]; return c ? c.name : ''; };
  var size = ''; try { localStorage.removeItem('mrf_size'); } catch (e) {} // 🔒 Dec 28 2026 23:40 (owner): no "your size" bar on the lists; a size is chosen only on the product's own page
  var toastT = 0;
  function toast(t) { var e = $('toast'); e.textContent = t; e.className = 'toast on'; clearTimeout(toastT); toastT = setTimeout(function () { e.className = 'toast'; }, 2600); }
  function shop() { return S.name_bn && !/[A-Z]/.test(S.name || '') ? S.name_bn : S.name; }
  var search = function () { return '<form class="se" data-find role="search"><input name="q" type="search" autocomplete="off" aria-label="পণ্য খুঁজুন" placeholder="' + hint() + '"><button aria-label="খুঁজুন">' + ico('find') + '<span class="m">খুঁজুন</span></button></form>'; };
  var HINT = ['পোলো শার্ট', 'পাঞ্জাবি', 'জামদানি শাড়ি', 'হুডি'], hintN = 0, hint = function () { return (/^#\/p\//.test(location.hash) ? '' : 'কী খুঁজছেন? যেমন: ') + HINT[hintN]; };

  var title = function (h) { var n = D.cart.reduce(function (a, c) { return a + c.q; }, 0); return h === '#/cart' ? 'কার্ট (' + bn(n) + ')' : /^#\/checkout/.test(h) ? 'ঠিকানা দিন' : /^#\/done/.test(h) ? 'অর্ডার হয়ে গেছে' : /^#\/orders/.test(h) ? 'আমার অর্ডার' : h === '#/love' ? 'পছন্দের পণ্য' : h === '#/seen' ? 'আগে দেখা পণ্য' : h === '#/addr' ? 'আমার ঠিকানা' : h === '#/info' ? 'ডেলিভারি ও ফেরত' : h === '#/set' ? 'সেটিংস' : h === '#/login' ? 'লগইন' : ''; };
  function frame() {
    var n = D.cart.reduce(function (a, c) { return a + c.q; }, 0), h = location.hash || '#/', inside = !/^#\/?$|^#\/me/.test(h), dark = document.documentElement.className === 'dark';
    $('hd').innerHTML = '<div class="w">' + (inside ? '<button class="ic m" data-back aria-label="পেছনে">' + ico('back') + '</button><button class="ic pc" data-menu aria-label="মেনু">' + ico('menu') + '</button>' : '<button class="ic" data-menu aria-label="মেনু">' + ico('menu') + '</button>') +
      '<a class="lg" href="#/"><i>' + (S.logo_url ? img(S.logo_url, 90, 1) : esc((shop() || 'M').charAt(0))) + '</i><strong>' + esc(shop()) + '</strong>' + window.MRF_TICK(S) + '</a>' + (title(h) ? '<strong class="ht m">' + title(h) + '</strong><a class="ic m hi" href="#/cats" aria-label="খুঁজুন">' + ico('find') + '</a><a class="ic m hi" href="#/love" aria-label="পছন্দের পণ্য">' + ico('heart') + '</a>' + (h === '#/cart' && D.cart.length ? '<button class="ic m hi" data-wipe aria-label="বাছাই করাগুলো সরান">' + ico('bin') + '</button>' : '') : '') + search() + '<button class="lx" data-lang="' + (window.MRF_LANG.en ? 'bn" lang="bn">বাংলা' : 'en" lang="en">English') + '</button>' +
      '<button class="ic m sharer" data-share aria-label="শেয়ার">' + ico('share') + '</button><a class="ic m gr1" href="#/set" aria-label="সেটিংস">' + ico('gear') + '</a><button class="ic" data-theme aria-label="' + (dark ? 'সাদা করুন' : 'কালো করুন') + '">' + ico(dark ? 'sun' : 'moon') + '</button><a class="ic pc" href="#/me" aria-label="অ্যাকাউন্ট">' + ico('me') + '</a><a class="ic" href="#/cart" aria-label="কার্ট">' + ico('cart') + (n ? '<b>' + bn(n) + '</b>' : '') + '</a></div>';
    var on = function (r) { return r.test(h) ? ' class="on"' : ''; };
    $('bn').innerHTML = '<a href="#/"' + on(/^#\/?$/) + '>' + ico('home') + 'হোম</a><a href="#/cats"' + on(/^#\/(cats|c\/)/) + '>' + ico('grid') + 'ক্যাটাগরি</a><a href="#/offers"' + on(/^#\/offers/) + '>' + (window.MRF_OT ? window.MRF_OT.html(ico('tag')) : ico('tag')) + 'অফার</a><a href="#/cart"' + on(/^#\/cart/) + '>' + ico('cart') + 'কার্ট' + (n ? '<b>' + bn(n) + '</b>' : '') + '</a><a href="#/me"' + on(/^#\/(me|orders|love|seen|addr|info|set|login)/) + '>' + ico('me') + 'অ্যাকাউন্ট</a>';
    document.body.className = /^#\/p\//.test(h) ? 'one pp' : /^#\/checkout/.test(h) ? 'one tt' : title(h) ? 'tt' + (h === '#/cart' ? ' ct1' : '') : h === '#/me' ? 'ac' : /^#\/?$/.test(h) ? 'hm' : /^#\/(c\/|s\/|cats|offers|whole)/.test(h) ? 'lm' : '';
  }

  function card(p) {
    known[p.id] = p; var o = off(p), w = D.whole(p), no = p.stock != null && +p.stock <= 0;
    return '<a class="cd" href="#/p/' + p.id + '"><div class="im">' + img((p.images || [])[0], 420, 0, 525) + (o ? '<span class="off">-' + bn(o) + '%</span>' : '') + '</div><div class="tx"><h3>' + esc(p.name) + '</h3><div class="pr"><b>' + tk(p.price) + '</b>' + (o ? '<s>' + tk(p.old_price) + '</s>' : '') + '</div>' + (o ? '<span class="sv">' + tk(p.old_price - p.price) + ' কম</span>' : '') +
      (no ? '<div class="wh out">স্টক শেষ</div>' : w ? '<div class="wh">পাইকারি <b>' + tk(w.price) + '</b> (' + bn(w.from) + '+ পিস)</div>' : '') + '</div></a>';
  }
  var small = function (p, wh) { known[p.id] = p; var o = off(p), w = D.whole(p); return '<a href="#/p/' + p.id + '"><span class="im">' + img((p.images || [])[0], 360) + '</span>' + (!wh && o ? '<span class="off">-' + bn(o) + '%</span>' : '') + '<span class="tx"><small>' + esc(p.name) + '</small>' + (wh && w ? '<b>' + tk(w.price) + '</b><small>' + bn(w.from) + ' পিস থেকে</small>' : '<b>' + tk(p.price) + '</b>' + (o ? '<s>' + tk(p.old_price) + '</s>' : '')) + '</span></a>'; };

  // the cards stand like bricks, each as tall as it is, on every screen
  function bricks(anew) {
    [].forEach.call(document.querySelectorAll('.g'), function (x) {
      var l = [].filter.call(x.children, function (c) { return c.firstChild && (anew === true || !c.style.gridRowEnd); }); x.classList.add('brk'); if (!l.length) return;
      if (anew === true) l.forEach(function (c) { c.style.gridRowEnd = ''; }); var h = l.map(function (c) { return c.firstChild.offsetHeight + c.lastChild.offsetHeight; }); l.forEach(function (c, i) { c.style.gridRowEnd = 'span ' + Math.ceil(h[i] + 12); });
    });
  }
  var bw = innerWidth;
  var bt_ = 0; addEventListener('resize', function () { if (innerWidth === bw) return; bw = innerWidth; clearTimeout(bt_); bt_ = setTimeout(function () { bricks(true); }, 150); }); if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { setTimeout(function () { bricks(true); }, 30); });
  // ---- a list that grows by itself while the customer scrolls
  var L = null, eye = 'IntersectionObserver' in window ? new IntersectionObserver(function (e) { if (e[0].isIntersecting) more(); }, { rootMargin: '700px' }) : null;
  function listInto(box, o, first) {
    L = { o: o, box: box, from: 0, busy: false, end: false }; box.innerHTML = '<div class="g">' + (first ? first.map(card).join('') : '<i class="sk"></i><i class="sk"></i><i class="sk"></i><i class="sk"></i>') + '</div><div class="more"></div>';
    if (!first) return more(); L.from = first.length; L.end = first.length < D.PER; bricks(); watch(); return Promise.resolve();
  }
  function watch() { var l = L, f = l.box.querySelector('.more'); f.innerHTML = l.end ? '' : '<button class="bt o" data-more>আরো দেখুন</button>'; if (eye) { eye.disconnect(); if (!l.end) eye.observe(f); } }
  function more() {
    var l = L; if (!l || l.busy || l.end || !l.box.isConnected) return Promise.resolve(); l.busy = true;
    var foot = l.box.querySelector('.more'); if (l.from) foot.innerHTML = '<span class="out">আনছি…</span>';
    return D.list(Object.assign({ from: l.from, size: size }, l.o)).then(function (r) {
      if (l !== L) return; var rows = r.rows || r;
      if (r.total != null) { var c = $('cnt'); if (c) c.textContent = bn(r.total) + 'টা পণ্য'; }
      if (!l.from) l.box.querySelector('.g').innerHTML = '';
      l.box.querySelector('.g').insertAdjacentHTML('beforeend', rows.map(card).join('')); bricks(); l.from += rows.length; l.end = rows.length < D.PER; l.busy = false;
      if (!l.from) { l.box.innerHTML = '<div class="none">' + (size ? size + ' সাইজে এখানে কিছু নেই।<br><button class="bt" data-size="' + size + '">সব সাইজ দেখুন</button>' : 'এখানে এখনো কোনো পণ্য নেই।<br><a class="bt" href="#/">সব পণ্য দেখুন</a>') + '</div>'; return; }
watch();
    }).catch(function () { l.busy = false; foot.innerHTML = '<button class="bt o" data-more>আসেনি, আবার চাপুন</button>'; });
  }

  // ---- home: the big moving banner first, then rooms full of products
  var timer = 0;
  function slide(n, tag, title, big, end, go, label, ph) {
    // real product photos of this shop, not drawings (owner, Dec 28 2026 17:49)
    return '<a class="s1 k' + n + '" href="' + go + '"><span class="cf"></span><span class="t"><em>' + esc(tag) + '</em><strong>' + esc(title) + '</strong>' + (big ? '<b>' + esc(big) + '</b>' : '') + (end ? '<strong>' + esc(end) + '</strong>' : '') + '<i class="go">' + esc(label) + '</i></span><span class="ph3 n' + ph.length + '">' + ph.map(function (u) { return '<i>' + img(u, 420, n === 1) + '</i>'; }).join('') + '</span></a>';
  }
  function home() {
var H = D.home(), of = H.offer, wh = H.whole, kid = cats.filter(function (c) { return /বাচ্চা/.test(c.nameB) && !c.parent_id; })[0] || {}, best = of.reduce(function (a, p) { return Math.max(a, off(p)); }, 0), of2 = of.slice().sort(function (a, b) { return off(b) - off(a); });
      var to = function (re) { var c = cats.filter(function (x) { return re.test(x.nameB); })[0]; return c ? '#/c/' + c.id : '#/cats'; };
      var cp = function (l) { return l.map(function (re) { return window.MRF_UI.catPic(re); }).filter(Boolean); }, pp = function (l) { return l.map(function (p) { return (p.images || [])[0]; }).filter(Boolean).slice(0, 3); };
      // 🔒 Dec 29 2026 12:43 (owner): his own three banners come first; phone and computer each have their own cut (public/fashion/art/silkzo-b1..3, …w)
      var pb = function (i, go, say) { return '<a class="s1 k6" href="' + go + '"><picture><source media="(min-width:1001px)" srcset="/fashion/art/silkzo-b' + i + 'w.webp?v=1"><img src="/fashion/art/silkzo-b' + i + '.webp?v=1" alt="' + say + '" decoding="async"' + (i > 1 ? ' loading="lazy"' : ' fetchpriority="high"') + '></picture></a>'; };
      var sl = [pb(1, '#/cats', 'Silkzo · New collection'), pb(2, '#/whole', 'Wholesale & retail'), pb(3, '#/cats', 'Pay on delivery, all over Bangladesh')];
      if (best) sl.push(slide(2, 'আজকের অফার', 'ছাড় চলছে', bn(best) + '%', 'পর্যন্ত', '#/offers', 'অফার দেখুন', pp(of2)));
      sl.push(slide(3, 'মেয়েদের কালেকশন', 'শাড়ি, থ্রি পিস', 'কুর্তি', '', to(/থ্রি/), 'কালেকশন দেখুন', cp([/শাড়ি/, /থ্রি/, /কুর্তি/])), slide(4, 'নতুন এসেছে', 'আপনার পছন্দের', 'জুতা, ব্যাগ', '', to(/^জুতা/), 'এখনই দেখুন', cp([/^জুতা/, /^ব্যাগ$/, /বেল্ট/])), slide(5, 'ছোটদের জন্য', 'রঙিন', 'পোশাক', '', to(/বাচ্চা/), 'বাচ্চাদের দেখুন', pp(H.all.filter(function (p) { return p.category_id === kid.id; }))));
      var rail = cats.filter(function (c) { return !c.parent_id; }), full = cats.filter(function (c) { return c.n; }), pick = [/পাঞ্জাবি|শার্ট/, /শাড়ি|থ্রি/, /বাচ্চা/].map(function (x) { return full.filter(function (c) { return x.test(c.nameB); }).pop(); }).filter(Boolean); if (pick.length < 3) pick = full.slice(0, 3);
      var link = function (c, w) { return '<a href="#/' + (c.parent_id || !c.all ? 'c/' : 'cats/') + c.id + '"><span>' + cpic(c, w) + '</span>' + esc(c.name) + '</a>'; };
      $('app').innerHTML =
        '<div class="w top"><nav class="rail pc" aria-label="ক্যাটাগরি">' + rail.map(function (c) { return link(c, 90); }).join('') + '</nav>' +
        '<div class="sl" id="sl"><div class="sr">' + sl.join('') + '</div><div class="dt">' + sl.map(function (_, i) { return '<button data-sl="' + i + '" aria-label="ব্যানার ' + bn(i + 1) + '"' + (i ? '' : ' class="on"') + '></button>'; }).join('') + '</div><span class="cn">১/' + bn(sl.length) + '</span></div>' +
        '<div class="side pc">' + of2.filter(function (p, i, a) { return a.findIndex(function (x) { return x.category_id === p.category_id; }) === i; }).slice(1, 3).map(function (p) { return '<a href="#/p/' + p.id + '">' + img((p.images || [])[0], 420) + '<span>' + esc(catName(p.category_id)) + ' <b class="n">' + tk(p.price) + '</b></span></a>'; }).join('') + '</div></div>' +
        '<div class="ts"><div class="w"><span>' + ico('cash') + 'হাতে পেয়ে টাকা</span><span>' + ico('truck') + 'সারা দেশে ডেলিভারি</span><span>' + ico('box') + 'পাইকারি দাম</span></div></div>' +
        '<nav class="w cr" aria-label="সব ক্যাটাগরি">' + (best ? '<a class="sp" href="#/offers"><span><b>' + bn(best) + '%</b>ছাড়</span>অফার</a>' : '') + full.map(function (c) { return '<a href="#/c/' + c.id + '"><span>' + cpic(c, 200) + '</span>' + esc(c.name) + '</a>'; }).join('') + '<a class="m" href="#/cats"><span>' + ico('grid') + '</span>সব ক্যাটাগরি</a></nav><div class="w">' +
        (of2.length ? '<section class="dl"><div class="dh"><h2>আজকের অফার</h2><em>' + bn(best) + '% পর্যন্ত ছাড়</em><a href="#/offers">সব ›</a></div><div class="rowx">' + of2.map(function (p) { return small(p); }).join('') + '</div></section>' : '') +
        '<section class="st">' + pick.map(function (c) { return '<a href="#/c/' + c.id + '">' + img(c.pic, 420) + '<span>' + esc(c.name) + '<i>›</i></span></a>'; }).join('') + '</section>' +
        (wh.length ? '<section class="dl w2"><div class="dh"><h2>পাইকারি বাজার</h2><em>কম দামে বেশি পণ্য</em><a href="#/whole">সব ›</a></div><div class="rowx">' + wh.map(function (p) { return small(p, 1); }).join('') + '</div></section>' : '') +
        '</div><div class="w allp"><div class="sh"><h2>সব পণ্য</h2><small id="cnt"></small></div><div class="tabs" id="tabs"><button class="on" data-tab="">আপনার জন্য</button>' + full.map(function (c) { return '<button data-tab="' + c.id + '">' + esc(c.name) + '</button>'; }).join('') + '</div><div id="ls"></div></div>';
      play(); $('cnt').textContent = bn(H.total) + 'টা পণ্য'; return size ? listInto($('ls'), {}) : listInto($('ls'), {}, H.all);
  }
  function play() {
    clearInterval(timer); var b = $('sl'); if (!b) return; var r = b.querySelector('.sr'), n = r.children.length, at = 0, still = matchMedia('(prefers-reduced-motion:reduce)').matches;
    var mark = function () { at = Math.round(r.scrollLeft / (r.clientWidth || 1)); b.querySelector('.cn').textContent = bn(at + 1) + '/' + bn(n); window.MRF_TOP(+(/ k(\d)/.exec(r.children[at].className) || [0, 1])[1]); [].forEach.call(b.querySelectorAll('.dt button'), function (x, i) { x.className = i === at ? 'on' : ''; }); };
    var go = function (i) { r.scrollTo({ left: i * r.clientWidth, behavior: still ? 'auto' : 'smooth' }); };
    var run = function () { clearInterval(timer); if (!still && n > 1) timer = setInterval(function () { if (!b.isConnected) return clearInterval(timer); if (!document.hidden) go((at + 1) % n); }, 4500); };
    r.addEventListener('scroll', mark, { passive: true }); ['touchstart', 'mouseenter'].forEach(function (e) { b.addEventListener(e, function () { clearInterval(timer); }, { passive: true }); }); ['touchend', 'mouseleave'].forEach(function (e) { b.addEventListener(e, run, { passive: true }); });
    b.go = go; mark(); run();
  }

  function listPage(title, o, kids) {
    $('app').innerHTML = '<div class="w pg"><div class="sh"><h2>' + esc(title) + ' <small id="cnt"></small></h2><select data-sort aria-label="সাজান"><option value="">নতুন আগে</option><option value="low">কম দাম আগে</option><option value="high">বেশি দাম আগে</option></select></div>' + (kids && kids.length ? '<div class="tabs">' + kids.map(function (c) { return '<button data-go="#/c/' + c.id + '">' + esc(c.name) + '</button>'; }).join('') + '</div>' : '') + '<div id="ls"></div></div>';
    return listInto($('ls'), o);
  }
  var cpic = function (c, w) { return c.pic ? img(c.pic, w) : window.MRF_CI(c.nameB + ' ' + c.nameE) || window.MRF_CI((function (p) { return p ? p.nameB + ' ' + p.nameE : ''; })(cats.filter(function (x) { return x.id === c.parent_id; })[0])) || ico('tag'); };
  function catsPage(id) {
    var top = cats.filter(function (c) { return !c.parent_id; }), on = top.filter(function (c) { return c.id === id; })[0] || top[0]; if (!on) { $('app').innerHTML = '<div class="w pg"><div class="none">এখানে এখনো কোনো পণ্য নেই।</div></div>'; return; }
    var kids = cats.filter(function (c) { return c.parent_id === on.id; }).sort(function (a, b) { return (b.n ? 1 : 0) - (a.n ? 1 : 0) || a.sort - b.sort; });
    $('app').innerHTML = '<div class="w ct2"><nav class="cl" aria-label="সব ক্যাটাগরি">' + top.map(function (c) { return '<button data-cat="' + c.id + '"' + (c === on ? ' class="on" aria-current="true"' : '') + '>' + (window.MRF_CI(c.nameB + ' ' + c.nameE) || ico('tag')) + '<span>' + esc(c.name) + '</span></button>'; }).join('') + '</nav><div class="cs"><a class="ca" href="#/c/' + on.id + '"><b>' + esc(on.name) + '</b><span>সব দেখুন ›</span></a><div class="cg">' + kids.map(function (c) { return '<a href="#/c/' + c.id + '"><span' + (c.pic ? '' : ' class="nop"') + '>' + cpic(c, 200) + '</span>' + esc(c.name) + '</a>'; }).join('') + '</div><div id="ls"></div></div></div>';
    var b = document.querySelector('.cl .on'); if (b) b.parentNode.scrollTop = Math.max(0, b.offsetTop - 120);
    if (on.all || on.n || kids.some(function (c) { return c.n; })) return listInto($('ls'), { cat: on.id }); // no empty room under the pictures
  }

  // ---- cart: the price and stock are asked again every time it opens
  function lines() { return D.some(D.cart.map(function (c) { return c.id; }).filter(function (x, i, a) { return a.indexOf(x) === i; })).then(function (r) { var m = {}; r.forEach(function (p) { m[p.id] = known[p.id] = p; }); for (var i = D.cart.length - 1; i >= 0; i--) if (!m[D.cart[i].id]) { D.setQ(i, 0); toast('একটা পণ্য এখন আর নেই, কার্ট থেকে সরানো হলো'); } return m; }); }
  function sums(m) { var s = 0, kg = 0, save = 0; D.chosen().forEach(function (c) { var p = m[c.id], e = D.each(p, c.opt, D.pickQ(c.id)); s += e * c.q; save += (+p.price + D.extra(p, c.opt) - e) * c.q; kg += (+p.weight_kg || 0) * c.q; }); return { sub: s, kg: Math.round(kg * 1000) / 1000, save: save }; }
  function menu() { $('layer').innerHTML = '<div class="ov" data-close><nav class="menu" aria-label="মেনু"><h4>' + esc(shop()) + '<button class="ic" data-close aria-label="বন্ধ">' + ico('x') + '</button></h4><a href="#/offers">আজকের অফার</a><a href="#/whole">পাইকারি বাজার</a>' + cats.filter(function (c) { return !c.parent_id; }).map(function (c) { return '<a href="#/cats/' + c.id + '"><span>' + (window.MRF_CI(c.nameB + ' ' + c.nameE) || ico('tag')) + '</span>' + esc(c.name) + '</a>'; }).join('') + '<a href="#/orders">আমার অর্ডার</a><a href="#/me">অ্যাকাউন্ট ও আমাদের ঠিকানা</a></nav></div>'; }

  var spots = {}, last = '', kept = {}, KEEP = /^#\/?$|^#\/(c\/|s\/|offers|whole)/;
  function hold() { if (!KEEP.test(last) || !L || !L.from || !$('ls')) return; var f = document.createDocumentFragment(), a = $('app'); while (a.firstChild) f.appendChild(a.firstChild); kept[last] = { f: f, L: L }; var k = Object.keys(kept); if (k.length > 4) delete kept[k[0]]; }
  function route() {
    var h = location.hash || '#/', m, was; clearInterval(timer); $('layer').innerHTML = ''; $('hd').classList.remove('sol'); if (last) { spots[last] = scrollY; if (last !== h) hold(); } L = null; frame(); var from = last; last = h; var back = route.back; route.back = false; was = kept[h]; delete kept[h];
    if (was && (back || /^#\/?$/.test(h))) { $('app').innerHTML = ''; $('app').appendChild(was.f); L = was.L; if (/^#\/?$/.test(h)) play(); watch(); scrollTo(0, back ? spots[h] || 0 : 0); D.seen('view'); return; }
    var job = (m = /^#\/p\/([0-9a-f-]{36})$/.exec(h)) ? window.MRF_PRODUCT(m[1]) : (m = /^#\/c\/([0-9a-f-]{36})$/.exec(h)) ? listPage(catName(m[1]) || 'পণ্য', { cat: m[1] }, cats.filter(function (c) { return c.parent_id === m[1]; }))
      : (m = /^#\/s\/(.+)$/.exec(h)) ? (function () { var q = ''; try { q = decodeURIComponent(m[1]); } catch (e) {} return listPage('“' + q + '”', { q: q }); })() : h === '#/offers' ? listPage('আজকের অফার', { offer: 1 }) : h === '#/whole' ? listPage('পাইকারি বাজার', { whole: 1 }) : (m = /^#\/cats(?:\/([0-9a-f-]{36}))?$/.exec(h)) ? catsPage(m[1]) : h === '#/cart' ? window.MRF_CART() : /^#\/(me|love|seen|addr|info|set|login)/.test(h) ? window.MRF_ACCOUNT(h) : /^#\/(checkout|done|orders)/.test(h) ? window.MRF_ORDER(h) : home();
    if (!back) scrollTo(0, 0); else Promise.resolve(job).then(function () { scrollTo(0, spots[h] || 0); });
    Promise.resolve(job).catch(function () { $('app').innerHTML = '<div class="w pg"><div class="none">দোকান খুলতে পারিনি। ইন্টারনেট দেখে আবার চেষ্টা করুন।<br><button class="bt" data-again>আবার চেষ্টা</button></div></div>'; });
    if (from !== h) D.seen('view');
  }
  addEventListener('scroll', function () { $('hd').classList.toggle('sol', scrollY > (document.body.className === 'one pp' ? 330 : 150)); $('up').className = scrollY > 1400 ? 'up on' : 'up'; }, { passive: true });
  addEventListener('popstate', function () { route.back = true; setTimeout(function () { route.back = false; }, 60); });

  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-menu],[data-theme],[data-back],[data-size],[data-more],[data-sl],[data-tab],[data-go],[data-up],[data-again],[data-close],[data-cat],[data-in],[data-out1]') : null;
    if (e.target.closest && e.target.closest('a')) route.back = false; if (!t) return; var d = t.dataset;
    if ('close' in d) { if (e.target === t || t.tagName === 'BUTTON') $('layer').innerHTML = ''; return; }
    if ('menu' in d) return menu(); if ('back' in d) return history.length > 1 ? history.back() : void (location.hash = '#/');
    if ('theme' in d) { var k = document.documentElement.className !== 'dark'; document.documentElement.className = k ? 'dark' : ''; try { localStorage.setItem('mrf_dark', k ? '1' : '0'); } catch (x) {} return frame(); }
    if ('more' in d) return void more(); if ('again' in d) return S ? route() : start(); if ('go' in d) return void (location.hash = d.go);
    if ('cat' in d) { history.replaceState(null, '', '#/cats/' + d.cat); last = location.hash; var y = document.querySelector('.cl').scrollTop; catsPage(d.cat); document.querySelector('.cl').scrollTop = y; return scrollTo(0, 0); }
    if ('in' in d) { t.disabled = true; return window.MRF_AUTH.google(); } if ('out1' in d) { window.MRF_AUTH.out(); return shut(); }
    if ('sl' in d) return $('sl').go(+d.sl);
    if ('tab' in d) { [].forEach.call($('tabs').children, function (b) { b.className = b === t ? 'on' : ''; }); return void listInto($('ls'), d.tab ? { cat: d.tab } : {}); }
    if ('up' in d) return scrollTo({ top: 0, behavior: 'smooth' });
  });
  var num = function (v) { return parseInt(String(v).replace(/[০-৯]/g, function (c) { return '০১২৩৪৫৬৭৮৯'.indexOf(c); }), 10); };
  document.addEventListener('change', function (e) {
    var t = e.target;
    if (t.dataset && 'sort' in t.dataset && L) listInto($('ls'), Object.assign({}, L.o, { sort: t.value }));
  });
  document.addEventListener('submit', function (e) { if (!e.target.matches('[data-find]')) return; e.preventDefault(); var q = e.target.q.value.trim(); if (q) location.hash = '#/s/' + encodeURIComponent(q); else e.target.q.focus(); });
  setInterval(function () { hintN = (hintN + 1) % HINT.length; if (!document.hidden) [].forEach.call(document.querySelectorAll('.se input'), function (i) { i.placeholder = hint(); }); }, 4200);
  document.addEventListener('error', function (e) { if (e.target && e.target.tagName === 'IMG') e.target.style.visibility = 'hidden'; }, true); // a missing picture leaves a quiet square

  window.MRF_UI = { $: $, esc: esc, bn: bn, tk: tk, num: num, toast: toast, lines: lines, sums: sums, frame: frame, card: card, small: small, img: img, pic: pic, ico: ico, off: off, catName: catName, catUp: function (id) { var c = cats.filter(function (x) { return x.id === id; })[0]; return c && c.parent_id; }, catBn: function (id) { var c = cats.filter(function (x) { return x.id === id; })[0]; return c ? c.nameB + ' ' + c.nameE : ''; }, size: function () { return size; }, listInto: listInto, bricks: bricks, S: function () { return S; }, catPic: function (re) { var c = cats.filter(function (x) { return re.test(x.nameB) && x.pic; })[0]; return c ? c.pic : ''; }, dark: function () { return document.documentElement.className === 'dark'; }, seen1: function (p) { known[p.id] = p; }, known: function (id) { return known[id]; }, fresh: function () { kept = {}; }, name: shop, shop: function () { return S; } };
  // the shop is not open for everybody yet: only we come in, with our own Gmail (the database decides who)
  function shut() {
    var u = window.MRF_AUTH.user(); document.body.className = 'shut'; $('hd').innerHTML = ''; $('bn').innerHTML = '';
    $('app').innerHTML = '<div class="shutb"><i>S</i><h1>SILKZO</h1><p>দোকানটি শীঘ্রই খুলছে</p>' + (u ? '<small>' + esc(u.email) + '</small><p class="mut">এই জিমেইল দিয়ে এখন খোলা যায় না।</p><button class="bt o" data-out1>অন্য জিমেইল দিয়ে ঢুকুন</button>' : '<button class="goo" data-in><img src="/brand/google.svg" alt="">Google দিয়ে ঢুকুন</button><p class="mut">এখন শুধু আমাদের টিম দেখতে পারে।</p>') + '</div>';
  }
  function set(r) { S = r.store; cats = r.cats; document.title = shop() + ' · ' + window.MRF_LANG.T(S.tagline || ''); }
  function start() {
    var k = window.MRF_AUTH.user() ? D.kept() : null; if (k) { set(k); route(); }
    D.open().then(function (r) { set(r); if (!k) route(); else if (!r.same) { kept = {}; if (/^#?\/?$/.test(location.hash) && scrollY < 40) route(); } if (!start.on) { start.on = 1; addEventListener('hashchange', route); } })
      .catch(function (e) { if (e.closed) return shut(); if (!k) $('app').innerHTML = '<div class="wait">দোকান খুলতে পারিনি। ইন্টারনেট দেখে আবার চেষ্টা করুন।<br><br><button class="bt" data-again>আবার চেষ্টা</button></div>'; });
    if (k && !start.on) { start.on = 1; addEventListener('hashchange', route); }
  }
  window.MRF_START = start;
})();
