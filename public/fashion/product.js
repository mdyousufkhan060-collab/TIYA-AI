/* MY ROSE FASHION · one product, shown the way big shops do it (owner's video, Dec 28 2026 17:17): full picture with the search lying on it,
   price box, sizes, promises, real reviews, more of the same, details, size chart, then endless more products. Own look, own code. */
(function () {
  var D = window.MRF, U = null, now = null, rev = [], all8 = false, rph = false;
  var FACT = { fabric: 'কাপড়', fit: 'ফিট', care: 'যত্ন', origin: 'তৈরি', material: 'উপকরণ', brand: 'ব্র্যান্ড', colour: 'রং', color: 'রং', size: 'মাপ', weight: 'ওজন', warranty: 'ওয়ারেন্টি', pattern: 'নকশা', sleeve: 'হাতা', neck: 'গলা', gsm: 'GSM', set: 'সেটে আছে', sole: 'সোল', season: 'কখন পরবেন' };
  var C = window.MRF_COL, full = function () { return C.join(now.opt, now.col); };
  var ops = function () { return (now.p.options || []).filter(Boolean); }, room = function () { var s = now.p.stock; return s == null ? 99 : Math.max(0, +s); };
  var stars = function (n) { var o = ''; for (var i = 1; i <= 5; i++) o += '<svg class="i' + (i <= Math.floor(+n + 0.3) ? ' f' : '') + '" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.700 5.800 6.300.800-4.600 4.300 1.200 6.200L12 17l-5.600 3.100 1.200-6.200L3 9.600l6.300-.800z"/></svg>'; return '<span class="str" role="img" aria-label="' + U.bn(n) + ' তারা">' + o + '</span>'; };
  var when = function (t) { return new Date(t).toLocaleDateString(window.MRF_LANG.en ? 'en-GB' : 'bn-BD', { day: 'numeric', month: 'long', year: 'numeric' }); };
  // written by the shop, or worked out from the sizes (sizes.js)
  var sizeOf = function (p) { return window.MRF_SIZES(p, U.catBn(p.category_id)); };
  // Bangla page = Bangla numbers, English page = English numbers (owner, Dec 28 2026 23:42)
  var dg = function (x) { x = String(x == null ? '' : x); return window.MRF_LANG && window.MRF_LANG.en ? x : x.replace(/\d/g, function (d) { return '০১২৩৪৫৬৭৮৯'[d]; }); };
  // 23:42: the drawing is big and on top, the table under it is low, wide and in small letters
  function chart(p) {
    var c = sizeOf(p); if (!c) return ''; var has = function (w) { return c.h.some(function (x) { return x.indexOf(w) === 0; }); };
    return '<section class="sec szd"><h2>মাপ নেবেন যেভাবে</h2><div class="scx">' + (c.shirt ? '<svg viewBox="-34 2 268 184" aria-hidden="true"><path d="M78 26 48 38 18 84l24 14 14-18v98h108V80l14 18 24-14-30-46-30-12c-8 14-56 14-64 0z"/><path class="d" d="M58 92h104M58 88v8M162 88v8M176 30v148M172 30h8M172 178h8"/><text x="110" y="86">বুক</text><text x="182" y="116" style="text-anchor:start">লম্বা</text>' + (has('কাঁধ') ? '<path class="d" d="M50 22h120M50 18v8M170 18v8"/><text x="110" y="17">কাঁধ</text>' : '') + (has('হাতা') ? '<path class="d" d="M40 34 9 82M36 31l7 5M5 79l7 5"/><text x="17" y="50" style="text-anchor:end">হাতা</text>' : '') + '</svg>' : '') + '<p>' + (c.by ? 'মাপ ইঞ্চিতে। নিজের ভালো ফিট হয় এমন একটা জামা মেপে মিলিয়ে নিন। হাতে মাপা, আধা থেকে এক ইঞ্চি কম বেশি হতে পারে।' : c.shirt ? 'সাধারণ মাপ, ইঞ্চিতে। নিজের ভালো ফিট হয় এমন একটা জামা মেপে মিলিয়ে নিন। এক ইঞ্চি কম বেশি হতে পারে।' : 'সাধারণ মাপ, একটু কম বেশি হতে পারে।') + '</p></div></section><section class="sec tb1" id="ctab"><table class="mc"><thead><tr class="cap"><th colspan="' + (c.h.length + 1) + '">মাপের চার্ট</th></tr><tr><th>সাইজ</th>' + c.h.map(function (x) { return '<th>' + x + '</th>'; }).join('') + '</tr></thead><tbody>' + c.r.map(function (r) { return '<tr' + (r[0] === now.opt ? ' class="on"' : '') + '><th>' + U.esc(dg(r[0])) + '</th>' + c.h.map(function (_, i) { return '<td>' + U.esc(dg(r[i + 1])) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></section>';
  }
  // the card he tapped is already here: the page stands at once, the rest (details, reviews) comes a moment later
  function open(id) {
    U = window.MRF_UI; var app = U.$('app'), k = U.known(id), here = function () { return location.hash === '#/p/' + id; }; rev = []; all8 = rph = false;
    var show = function (p) { D.saw.put(p.id); var o = (p.options || []).filter(Boolean); now = { p: p, col: (C.of(p)[0] || {}).n || '', opt: o.indexOf(U.size()) >= 0 ? U.size() : o.length === 1 ? o[0] : '', q: 1 }; page(); D.seen('product', { id: p.id, name: p.name, amount: p.price }); more(p, id); };
    if (k) show(k); else app.innerHTML = '<div class="wait">আনছি…</div>';
    var all = D.one(id).then(function (p) {
      if (!here()) return; if (!p) { app.innerHTML = '<div class="w pg"><div class="none">এই পণ্যটা এখন নেই।<br><a class="bt" href="#/">সব পণ্য দেখুন</a></div></div>'; return; }
      U.seen1(p); if (!k) return show(p); now.p = p; U.$('dsc').innerHTML = dsc(); buy(); var im = (p.images || []).filter(Boolean).join(); if (im !== (k.images || []).filter(Boolean).join()) page();
    });
    D.reviews(id).then(function (r) { rev = r || []; var i = rev.slice(0, 8).map(function (x) { return x.id; }); return D.reviewPics(i).then(function (x) { x.forEach(function (y) { rev.forEach(function (z) { if (z.id === y.id) z.photos = y.photos; }); }); }).catch(function () {}).then(function () { return all; }); }).then(function () { if (here() && U.$('revs')) { U.$('revs').innerHTML = revs(); U.$('rt').innerHTML = top(); } }).catch(function () {});
    return k ? Promise.resolve() : all;
  }
  function more(p, id) {
    setTimeout(function () {
      if (location.hash !== '#/p/' + id) return;
      if (p.category_id) D.list({ cat: p.category_id, limit: 13 }).then(function (x) { var up = U.catUp(p.category_id); if (x.length > 6 || !up) return x; return D.list({ cat: up, limit: 13 }).then(function (y) { return x.concat(y.filter(function (z) { return !x.some(function (w) { return w.id === z.id; }); })); }, function () { return x; }); }).then(function (x) { var b = U.$('same'); x = x.filter(function (y) { return y.id !== p.id; }); if (b && x.length) b.innerHTML = '<section class="sec"><h2>একই রকম আরো<a href="#/c/' + p.category_id + '">সব ›</a></h2><div class="rowx">' + x.map(function (y) { return U.small(y); }).join('') + '</div></section>'; }).catch(function () {});
      if (U.$('more')) U.listInto(U.$('more'), { size: '' });
    }, 60);
  }
  var avg = function () { return rev.length ? rev.reduce(function (a, r) { return a + r.stars; }, 0) / rev.length : 0; };
  function top() { return rev.length ? '<a class="rt" data-to="revs">' + stars(avg()) + '<b>' + U.bn(avg().toFixed(1)) + '</b><span>' + U.bn(rev.length) + 'টা মতামত</span></a>' : ''; }
  // the same order as in our other shops: the mark, how many gave 5 4 3 2 1 stars, write one, then what everybody said
  function revs() {
    var n = rev.length, star = U.ico('star'), bars = [5, 4, 3, 2, 1].map(function (k) { var c = rev.filter(function (r) { return r.stars === k; }).length; return '<div class="rb"><span>' + U.bn(k) + ' ' + star + '</span><i><b style="width:' + (n ? Math.round(c / n * 100) : 0) + '%"></b></i><span>' + U.bn(c) + '</span></div>'; }).join('');
    var pc = rev.filter(function (r) { return (r.photos || []).length; }).length, l = rph && pc ? rev.filter(function (r) { return (r.photos || []).length; }) : rev;
    return '<h2 class="rvh">কাস্টমারের মতামত' + (n ? '<small>(' + U.bn(n) + ')</small><span class="rva"><b>' + U.bn(avg().toFixed(1)) + '</b>' + stars(avg()) + '</span>' : '') + '</h2><div class="rg"><div class="rl"><div class="rs"><div class="ra"><b>' + (n ? U.bn(avg().toFixed(1)) : '–') + '</b>' + stars(avg()) + '<span>' + U.bn(n) + 'টা মতামত</span></div><div class="rbs">' + bars + '</div></div><button class="wr" data-write>' + star + 'মতামত দিন</button><div id="rf"></div></div><div class="rr">' +
      (pc ? '<button class="rpc' + (rph ? ' on' : '') + '" data-rph aria-pressed="' + !!rph + '">' + U.ico('cam') + '<span>ছবিসহ (' + U.bn(pc) + ')</span></button>' : '') +
      // 23:53 (owner): a card each: the words left, the photos right, stars and name under the words
      (n ? l.slice(0, all8 ? 60 : 6).map(function (r) { var ph = r.photos || []; return '<div class="rv"><div class="rvt"><p data-rvx>' + U.esc(r.body) + '</p><div class="rvn">' + stars(r.stars) + '<b>' + U.esc(r.name) + '</b><small>' + when(r.created_at) + '</small></div>' + (r.reply ? '<p class="re"><b>দোকান:</b> ' + U.esc(r.reply) + '</p>' : '') + '</div>' + (ph.length ? '<div class="rp">' + ph.slice(0, 2).map(function (u, i) { return '<button data-big aria-label="ছবি বড় করুন">' + U.img(u, 300) + (i === 1 && ph.length > 2 ? '<em>+' + U.bn(ph.length - 2) + '</em>' : '') + '</button>'; }).join('') + '</div>' : '') + '</div>'; }).join('') + (n > 6 && !all8 ? '<button class="bt o rm" data-allrev>সব মতামত দেখুন</button>' : '') : '<div class="r0">' + U.ico('chat') + '<span>এখনো কেউ মতামত দেননি। পণ্যটা কিনে থাকলে আপনিই প্রথম দিতে পারেন, ছবিও দিতে পারবেন।</span></div>') + '</div></div>';
  }
  // short description: a few words, one point a line
  function sdesc(p) { var l = String(p.short_description || '').split(/\n/).map(function (x) { return x.replace(/^[•\-\s]+/, '').trim(); }).filter(Boolean); return l.length > 1 ? '<ul class="sd">' + l.map(function (x) { return '<li>' + U.esc(x) + '</li>'; }).join('') + '</ul>' : l.length ? '<p class="sd">' + U.esc(l[0]) + '</p>' : ''; }
  function dsc() {
    var p = now.p, sp = p.specs || {}, facts = Object.keys(sp).filter(function (k) { return k[0] !== '_' && sp[k] && FACT[k]; }), text = p.description || '', long = text.length > 420 || text.split('\n').length > 9;
    return '<h2>পণ্যের বিবরণ</h2>' + (text ? '<p class="ds' + (long ? ' cut' : '') + '">' + U.esc(text) + '</p>' + (long ? '<button class="mr1" data-more>আরো পড়ুন</button>' : '') : '') + '<dl>' + facts.map(function (k) { return '<dt>' + FACT[k] + '</dt><dd>' + U.esc(sp[k]) + '</dd>'; }).join('') + (p.category_id ? '<dt>ধরন</dt><dd>' + U.esc(U.catName(p.category_id)) + '</dd>' : '') + (p.sku ? '<dt>কোড</dt><dd>' + U.esc(p.sku) + '</dd>' : '') + '</dl>';
  }
  function page() {
    var p = now.p, S = U.shop(), ims = (p.images || []).filter(Boolean), ret = p.return_days != null ? +p.return_days : S.policies && S.policies.return_days != null ? +S.policies.return_days : null, ph = String(S.whatsapp || S.phone || '').replace(/\D/g, '').replace(/^88/, '');
    var row = function (i, a, b) { return '<div class="pm">' + U.ico(i) + '<div><b>' + a + '</b><span>' + b + '</span></div></div>'; };
    U.$('app').innerHTML = '<div class="w"><div class="pd"><div class="gl"><button class="hrt' + (D.love.has(p.id) ? ' on' : '') + '" data-love aria-label="পছন্দের তালিকায় রাখুন">' + U.ico('heart') + '</button><div class="gs" id="gs">' + ims.map(function (u, i) { return '<div>' + U.img(u, 800, i < 1, 1000) + '</div>'; }).join('') + '</div>' + (ims.length > 1 ? '<span class="cn" id="gn">১/' + U.bn(ims.length) + '</span><div class="th">' + ims.map(function (u, i) { return '<button data-pic="' + i + '"' + (i ? '' : ' class="on"') + ' aria-label="ছবি ' + U.bn(i + 1) + '">' + U.img(u, 160) + '</button>'; }).join('') + '</div>' : '') + '</div>' +
      '<div class="inf"><h1>' + U.esc(p.name) + '</h1>' + '<div id="rt">' + top() + '</div>' + '<div id="sd">' + sdesc(p) + '</div><div id="buy"></div>' +
      '<section class="sec pr1"><h2>কেনার আগে জেনে নিন</h2>' + row('truck', 'সারা দেশে ডেলিভারি', 'ঢাকায় ' + U.tk(S.delivery_inside) + ', ঢাকার বাইরে ' + U.tk(S.delivery_outside)) + row('cash', 'পণ্য হাতে পেয়ে টাকা', 'আগে কোনো টাকা দিতে হয় না') + (ret > 0 ? row('ret', U.bn(ret) + ' দিনের মধ্যে ফেরত', 'সমস্যা হলে আমাদের জানান') : '') + row('lock', 'আপনার তথ্য নিরাপদ', 'নাম, নম্বর আর ঠিকানা শুধু পণ্য পাঠানোর কাজে লাগে') + '</section></div></div>' +
      '<section class="sec" id="revs">' + revs() + '</section><div id="same"></div>' +
      '<div class="dtl"><section class="sec" id="dsc">' + dsc() + '</section><div id="chart">' + chart(p) + '</div></div>' + window.MRF_TERMS(p, S, D.whole(p)) +
      '<section class="sec last"><h2>আরো পছন্দের পণ্য</h2><div id="more"></div></section></div>' +
      '<div class="bar">' + (ph ? '<a class="ib" href="https://wa.me/88' + ph + '?text=' + encodeURIComponent(p.name + '\n' + location.href) + '" target="_blank" rel="noopener" aria-label="WhatsApp-এ কথা বলুন"><img src="/brand/social/whatsapp.png" alt="">চ্যাট</a>' : '') + '<a class="ib" href="#/cart">' + U.ico('cart') + '<span id="bc"></span>কার্ট</a><span id="ba"></span></div>';
    var g = U.$('gs'); g.addEventListener('scroll', function () { var i = Math.round(g.scrollLeft / (g.clientWidth || 1)), n = U.$('gn'); if (n) n.textContent = U.bn(i + 1) + '/' + U.bn(ims.length); [].forEach.call(document.querySelectorAll('.th button'), function (b, k) { b.className = k === i ? 'on' : ''; }); }, { passive: true }); buy();
  }
  function buy() {
    var p = now.p, w = D.whole(p), o = U.off(p), x = D.extra(p, now.opt), z = ops(), cl = C.of(p), tot = D.qtyOf(p.id) + now.q, no = room() <= 0, lab = /colou?r|রং/i.test(p.options_label || '') ? 'রং' : 'সাইজ', n = D.cart.reduce(function (a, c) { return a + c.q; }, 0);
    U.$('buy').innerHTML = (o ? '<div class="pb"><div class="ph1"><b>আজকের অফার</b><span>' + U.tk(p.old_price - p.price) + ' কম</span></div><div class="pr"><b>' + U.tk(+p.price + x) + '</b><s>' + U.tk(+p.old_price + x) + '</s><em>-' + U.bn(o) + '%</em></div></div>' : '<div class="pr big1"><b>' + U.tk(+p.price + x) + '</b></div>') +
      (w ? '<div class="tb"><div class="' + (tot < w.from ? 'on' : '') + '"><small>খুচরা, ১ থেকে ' + U.bn(w.from - 1) + ' পিস</small><b>' + U.tk(+p.price + x) + '</b></div><div class="' + (tot >= w.from ? 'on' : '') + '"><small>পাইকারি, ' + U.bn(w.from) + ' পিস থেকে</small><b>' + U.tk(w.price + x) + '</b></div></div>' : '') +
      (cl.length ? '<div class="lb">রং: <b>' + U.esc(C.word(now.col)) + '</b></div><div class="co">' + cl.map(function (k) { return '<button data-col="' + U.esc(k.n) + '" title="' + U.esc(C.word(k.n)) + '" aria-label="' + U.esc(C.word(k.n)) + '"' + (k.n === now.col ? ' class="on" aria-pressed="true"' : '') + '>' + U.img(k.u, 160) + '</button>'; }).join('') + '</div>' : '') +
      (z.length ? '<div class="lb">' + lab + (now.opt ? ': <b>' + U.esc(now.opt) + '</b>' : '') + (sizeOf(p) ? '<a data-to="ctab">মাপের চার্ট ›</a>' : '') + '</div><div class="op">' + z.map(function (k) { return '<button data-opt="' + U.esc(k) + '"' + (k === now.opt ? ' class="on" aria-pressed="true"' : '') + '>' + U.esc(dg(k)) + '</button>'; }).join('') + '</div>' : '') +
      '<div class="lb">কয় পিস</div><div class="qt"><button data-q="-1" aria-label="কমান">−</button><input id="qn" inputmode="numeric" value="' + now.q + '" aria-label="কয় পিস"><button data-q="1" aria-label="বাড়ান">+</button></div>' +
      (window.__minOrder && !no ? window.__minOrder.line(p, window.MRF_LANG && window.MRF_LANG.en ? 'en' : 'bn').replace('class="retl minl"', 'class="hint minl"') : '') +
      (w && !no ? '<p class="hint">' + (tot >= w.from ? 'পাইকারি দাম পাচ্ছেন।' : 'আর ' + U.bn(w.from - tot) + ' পিস নিলে পাইকারি দাম।') + (z.length > 1 ? ' সব ' + lab + ' মিলিয়ে গোনা হয়।' : '') + '</p>' : '') + (!no && room() <= 5 ? '<p class="hint few">আর মাত্র ' + U.bn(room()) + ' পিস আছে।</p>' : '') + '<div class="act pc">' + btns(no) + '</div>' + (no && window.MRF_X ? window.MRF_X.back(p) : '');
    U.$('ba').innerHTML = btns(no); U.$('bc').innerHTML = n ? '<b>' + U.bn(n) + '</b>' : ''; var c = U.$('chart'); if (c) c.innerHTML = chart(p);
  }
  var btns = function (no) { return no ? '<button class="bt" disabled>স্টক শেষ</button>' : '<button class="bt o" data-add>কার্টে রাখুন</button><button class="bt gr" data-buy>অর্ডার করুন</button>'; };
  function put(go) {
    var p = now.p; if (ops().length && !now.opt) { U.toast('আগে সাইজ বাছুন'); var o = document.querySelector('.op'); if (o) { o.scrollIntoView({ block: 'center', behavior: 'smooth' }); o.classList.add('shk'); setTimeout(function () { o.classList.remove('shk'); }, 700); } return; }
    var n = D.add(p, full(), now.q); if (!n) return U.toast('স্টকে আর নেই, যা আছে কার্টে রাখা হয়েছে');
    D.seen('cart', { id: p.id, name: p.name, amount: p.price * n }); now.q = 1; U.frame(); if (scrollY > 330) U.$('hd').classList.add('sol'); if (go) { D.only(p.id, full()); location.hash = '#/checkout'; } else { U.toast('কার্টে রাখা হয়েছে' + (n > 1 ? ', ' + U.bn(n) + ' পিস' : '')); buy(); }
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-pic],[data-col],[data-opt],[data-q],[data-add],[data-buy],[data-to],[data-share],[data-love],[data-write],[data-big],[data-allrev],[data-rph],[data-rvx],[data-more]') : null; if (!t || !now) return; var d = t.dataset;
    if ('share' in d) { var u = location.href; if (navigator.share) navigator.share({ title: now.p.name, url: u }).catch(function () {}); else if (navigator.clipboard) navigator.clipboard.writeText(u).then(function () { U.toast('লিংক কপি হয়েছে'); }); return; }
    if ('rvx' in d) { t.classList.toggle('all'); return; }
    if ('rph' in d) { rph = !rph; U.$('revs').innerHTML = revs(); return; }
    if ('allrev' in d) { all8 = true; D.reviewPics(rev.map(function (x) { return x.id; }).slice(0, 60)).then(function (x) { x.forEach(function (y) { rev.forEach(function (z) { if (z.id === y.id) z.photos = y.photos; }); }); }).catch(function () {}).then(function () { U.$('revs').innerHTML = revs(); }); return; }
    if ('more' in d) { t.previousElementSibling.classList.remove('cut'); return t.remove(); }
    if ('write' in d) return window.MRF_REVIEW(U.$('rf'), { id: now.p.id, name: now.p.name }); if ('big' in d) { var im = t.querySelector('img'); if (im) U.$('layer').innerHTML = '<div class="ov big3" data-close><img src="' + U.esc(im.src) + '" alt=""></div>'; return; }
    if ('love' in d) { var L = !D.love.has(now.p.id); if (L) D.love.put(now.p.id); else D.love.cut(now.p.id); t.classList.toggle('on', L); return U.toast(L ? 'পছন্দের তালিকায় রাখা হয়েছে' : 'তালিকা থেকে সরানো হয়েছে'); }
    if ('to' in d) { var x = U.$(d.to); if (x) scrollTo({ top: x.getBoundingClientRect().top + scrollY - 84, behavior: 'smooth' }); return; }
    if ('col' in d) { now.col = d.col; var at = (now.p.images || []).filter(Boolean).indexOf(C.pic(now.p, d.col)), gg = U.$('gs'); if (gg && at >= 0) gg.scrollTo({ left: at * gg.clientWidth, behavior: 'smooth' }); return buy(); }
    if ('pic' in d) { var g = U.$('gs'); return g.scrollTo({ left: +d.pic * g.clientWidth, behavior: 'smooth' }); }
    if ('opt' in d) { now.opt = d.opt; return buy(); } if ('q' in d) { now.q = Math.min(99, Math.max(1, now.q + +d.q)); return buy(); } if ('add' in d) return put(0); if ('buy' in d) return put(1);
  });
  document.addEventListener('change', function (e) { if (e.target.id === 'qn' && now) { now.q = Math.min(99, Math.max(1, U.num(e.target.value) || 1)); buy(); } });
  window.MRF_PRODUCT = open;
})();
