/* MY ROSE FASHION · checkout (cash on delivery first), thank-you page, my orders on this phone.
   The order goes through the same doors as every other shop: Order Shield check, then place_store_order_v5; the price is worked out by the server. */
(function () {
  var D = window.MRF, U = null, KEY = 'mrf_orders', me = {}; try { me = JSON.parse(localStorage.getItem('mrf_me')) || {}; } catch (e) {}
  var orders = function () { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } };
  function shieldDevice() {
    var k = 'rose_dev', id = '';
    try { id = localStorage.getItem(k) || ''; if (!id) { id = Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem(k, id); } } catch (e) {}
    var n = navigator, sc = screen || {}, txt = [n.userAgent, n.language, n.platform, n.hardwareConcurrency, n.deviceMemory, sc.width + 'x' + sc.height, sc.colorDepth, (Intl.DateTimeFormat().resolvedOptions() || {}).timeZone].join('|');
    try { var c = document.createElement('canvas'), x = c.getContext('2d'); x.textBaseline = 'top'; x.font = '14px Arial'; x.fillStyle = '#f60'; x.fillRect(1, 1, 60, 20); x.fillStyle = '#069'; x.fillText('ROSE ✓ ১২৩', 2, 2); txt += '|' + c.toDataURL().slice(-60); } catch (e) {}
    var h = 5381; for (var i = 0; i < txt.length; i++) h = ((h << 5) + h + txt.charCodeAt(i)) >>> 0;
    return 'd' + h.toString(36) + '-' + id.slice(0, 10);
  }
  function shieldHw() {
    try {
      var n = navigator, sc = screen || {}, gl = '', cv = '';
      try { var g = document.createElement('canvas').getContext('webgl'); var e = g && g.getExtension('WEBGL_debug_renderer_info'); gl = g ? (e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER)) : ''; } catch (e2) {}
      try { var c = document.createElement('canvas'), x = c.getContext('2d'); x.textBaseline = 'top'; x.font = '14px Arial'; x.fillStyle = '#f60'; x.fillRect(1, 1, 60, 20); x.fillStyle = '#069'; x.fillText('ROSE ✓ ১২৩', 2, 2); cv = c.toDataURL().slice(-80); } catch (e3) {}
      var t = [n.platform, n.hardwareConcurrency, n.deviceMemory, n.maxTouchPoints, Math.min(sc.width, sc.height) + 'x' + Math.max(sc.width, sc.height), sc.colorDepth, window.devicePixelRatio, (Intl.DateTimeFormat().resolvedOptions() || {}).timeZone, gl, cv].join('|');
      var h1 = 5381, h2 = 52711; for (var i = 0; i < t.length; i++) { var k = t.charCodeAt(i); h1 = ((h1 << 5) + h1 + k) >>> 0; h2 = ((h2 << 5) + h2 ^ k) >>> 0; }
      return h1.toString(36) + h2.toString(36);
    } catch (e) { return ''; }
  }
  function shieldTz() { try { return (Intl.DateTimeFormat().resolvedOptions() || {}).timeZone || ''; } catch (e) { return ''; } }
  function call(body) { return fetch(D.URL + '/functions/v1/store-shield', { method: 'POST', headers: { apikey: D.KEY, Authorization: 'Bearer ' + D.KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(function (r) { return r.json(); }); }
  var note = function (t) { var n = U.$('note'); if (!n) return; n.innerHTML = t ? '<div class="nt" role="alert">' + U.esc(t) + '</div>' : ''; if (t) n.scrollIntoView({ block: 'center', behavior: 'smooth' }); };
  function code(check, end) { // the 6 digits sent to the phone
    return new Promise(function (done) {
      var l = U.$('layer'); l.innerHTML = '<div class="ov"><form class="md" id="cf"><h4>মোবাইলে কোড গেছে</h4><p>আপনার নম্বরে (শেষে ' + U.esc(end || '') + ') ৬ সংখ্যার কোড পাঠানো হয়েছে।</p><label class="fd" id="cw"><span>কোড</span><input id="ci" inputmode="numeric" maxlength="6" autocomplete="one-time-code"><em></em></label><button class="bt gr f">কনফার্ম</button><div style="height:10px"></div><button type="button" class="bt o f" id="cr">আবার পাঠান</button><div style="height:10px"></div><button type="button" class="bt o f" id="cn">বন্ধ</button></form></div>';
      var bad = function (t) { U.$('cw').className = 'fd bad'; U.$('cw').querySelector('em').textContent = t; }, end_ = function (v) { l.innerHTML = ''; done(v); };
      U.$('cn').onclick = function () { end_(''); }; U.$('cr').onclick = function () { call({ action: 'otp_send', check: check }).then(function (r) { bad(r.ok ? 'নতুন কোড গেছে।' : 'একটু পরে আবার চেষ্টা করুন।'); }); };
      U.$('cf').onsubmit = function (e) { e.preventDefault(); var c = String(U.$('ci').value || '').replace(/[০-৯]/g, function (x) { return '০১২৩৪৫৬৭৮৯'.indexOf(x); }).replace(/\D/g, ''); if (c.length !== 6) return bad('৬ সংখ্যার কোড লিখুন।'); call({ action: 'otp_verify', check: check, code: c }).then(function (r) { if (r.ok) end_(r.pass); else bad(r.error === 'wrong' ? 'কোড মেলেনি।' : 'কোডের সময় শেষ, আবার পাঠান।'); }); };
      U.$('ci').focus();
    });
  }
  function guard(O) {
    return call({ action: 'check', slug: D.SLUG, phone: O.phone, email: (window.MRF_AUTH.user() || {}).email || '', name: O.name, address: O.address, device: shieldDevice(), hw: shieldHw(), tz: shieldTz(), ms: Date.now() - (window.__coStart || Date.now()), trap: (U.$('fWebsite') || {}).value || '', total: O.total, payment: O.pay, visitor: D.vid, city: '', src: 'other', ad: false, campaign: '', screen: screen.width + 'x' + screen.height }).then(function (r) {
      if (r.action === 'allow') return r.pass || ''; if (r.action === 'otp') return code(r.check, r.phone_end);
      if (r.action === 'advance' && O.pay !== 'cod') return r.pass || '';
      note((window.MRF_LANG.en ? r.message_en : r.message_bn) || 'একটু সমস্যা হয়েছে, আবার চাপুন।'); if (r.action === 'address') U.$('fAddr').focus(); return '';
    }, function () { note('ইন্টারনেটে সমস্যা, আবার চাপুন।'); return ''; });
  }
  var P = window.MRF_PAY, F = window.MRF_CO, pay = 'cod';
  var ph = function (v) { v = String(v || '').replace(/[০-৯]/g, function (x) { return '০১২৩৪৫৬৭৮৯'.indexOf(x); }).replace(/\D/g, ''); return v.indexOf('880') === 0 ? v.slice(2) : v; };
  var goods = {}, who = function () { var u = window.MRF_AUTH.user(); if (u) { if (!me.name) me.name = u.name; if (!me.phone) me.phone = ph(u.phone); } };
  function bill() {
    var b = U.$('bill'); if (!b) return; var t = U.sums(goods), d = D.delivery(F.dhaka(), t.kg); F.zone(d);
    b.innerHTML = D.chosen().map(function (c) { var p = goods[c.id], e = D.each(p, c.opt, D.pickQ(c.id)); return '<div class="rw it1">' + U.img(window.MRF_COL.pic(p, window.MRF_COL.of(p).map(function (k) { return k.n; }).filter(function (n) { return String(c.opt || '').split(' · ').indexOf(n) >= 0; })[0]) || (p.images || [])[0], 120) + '<span style="flex:1">' + U.esc(p.name) + '<small>' + (c.opt ? U.esc(window.MRF_COL.say(c.opt)) + ' × ' : '× ') + U.bn(c.q) + '</small></span><b>' + U.tk(e * c.q) + '</b></div>'; }).join('') + (t.save ? '<div class="rw"><span>পাইকারিতে বাঁচল</span><b>' + U.tk(t.save) + '</b></div>' : '') + '<div class="rw"><span>ডেলিভারি</span><b>' + U.tk(d) + '</b></div><div class="rw tt"><span>মোট</span><b>' + U.tk(t.sub + d) + '</b></div>';
    var x = document.querySelector('[data-sum]'); if (x) x.textContent = U.tk(t.sub + d);
  }
  function field(id, label, html, bad) { return '<label class="fd" id="w' + id + '"><span>' + label + '</span>' + html + '<em>' + bad + '</em></label>'; }
  function checkout() {
    if (!D.chosen().length) { location.hash = '#/cart'; return; }
    return U.lines().then(function (m) {
      if (location.hash !== '#/checkout') return; if (!D.chosen().length) { location.hash = '#/cart'; return; } var mo = window.__minOrder ? window.__minOrder.left(D.chosen(), m, window.MRF_LANG && window.MRF_LANG.en ? 'en' : 'bn') : ''; if (mo) { U.toast(mo); location.hash = '#/cart'; return; } goods = m; who(); window.__coStart = Date.now(); D.seen('checkout'); if (!me.email) me.email = (window.MRF_AUTH.user() || {}).email || ''; pay = P.list()[0];
      U.$('app').innerHTML = '<div class="w pg"><form id="co" class="co2" novalidate><div>' +
        F.html(me) + '<input class="hp" id="fWebsite" tabindex="-1" autocomplete="off" aria-hidden="true">' +
        '<section class="cs1"><h3><i>' + U.bn(3) + '</i>পেমেন্ট</h3>' + P.tiles(pay) + '<div id="trxw"></div></section></div><section class="cs1 sum"><h3><i>' + U.bn(4) + '</i>অর্ডারের সারাংশ</h3><div id="bill"></div><div id="note"></div><button class="bt gr f" id="go">অর্ডার কনফার্ম করুন</button></section></form></div>'; F.bind(me, bill); bill();
      U.$('co').onsubmit = function (e) { e.preventDefault(); send(); };
      [].forEach.call(document.querySelectorAll('[data-pay]'), function (b) { b.onclick = function () { pay = b.dataset.pay; [].forEach.call(document.querySelectorAll('[data-pay]'), function (x) { x.className = x === b ? 'on' : ''; x.setAttribute('aria-pressed', x === b); }); U.$('trxw').innerHTML = P.box(pay, ''); bill(); }; }); U.$('trxw').innerHTML = P.box(pay, ''); bill();
      var dt = 0; U.$('co').oninput = function () { clearTimeout(dt); dt = setTimeout(function () { var p = ph((U.$('fPhone') || {}).value); if (!/^01[3-9]\d{8}$/.test(p) || !D.chosen().length) return; D.rpc('save_checkout_draft', { p_slug: D.SLUG, p_phone: p, p_name: U.$('fName').value, p_district: F.read().district, p_address: U.$('fAddr').value, p_items: D.chosen().map(function (c) { var g = goods[c.id]; return { name: g.nameB || g.name, opt: c.opt || '', q: c.q, price: D.each(g, c.opt, D.pickQ(c.id)) }; }), p_total: U.sums(goods).sub }).catch(function () {}); }, 1500); };
    });
  }
  var busy = false;
  function send() {
    if (busy) return; var o = F.read(), trx = U.$('fTrx') ? U.$('fTrx').value.trim().toUpperCase() : '';
    var bad = F.bad(o); if (P.mob(pay)) { bad.Trx = !/^[A-Z0-9]{8,12}$/.test(trx); bad.Shot = !P.shot(); } else if (pay === 'bank') bad.Trx = trx.length < 4;
    var first = ''; Object.keys(bad).forEach(function (k) { U.$('w' + k).className = 'fd' + (bad[k] ? ' bad' : ''); if (bad[k] && !first) first = k; }); if (first) { U.$('w' + first).scrollIntoView({ block: 'center', behavior: 'smooth' }); if (first !== 'Shot') U.$('f' + first).focus({ preventScroll: true }); return; }
    var t = U.sums(goods), O = { name: o.name, phone: o.phone, address: o.address, email: o.email, pay: pay, total: t.sub + D.delivery(F.dhaka(), t.kg) }, go = U.$('go'), free = function () { busy = false; if (go) { go.disabled = false; go.textContent = 'অর্ডার কনফার্ম করুন'; } };
    busy = true; go.disabled = true; go.textContent = 'অর্ডার হচ্ছে…'; note('');
    var items = D.chosen().map(function (c) { return { id: c.id, q: c.q, opt: c.opt }; }), kept = D.chosen().map(function (c) { var p = goods[c.id]; return { id: p.id, name: p.name, opt: c.opt, q: c.q }; });
    guard(O).then(function (pass) { if (!pass) return free();
      return P.send().then(function (proof) { return D.rpc('place_store_order_v5', { p_slug: D.SLUG, p_name: o.name, p_phone: o.phone, p_email: o.email || (window.MRF_AUTH.user() || {}).email || '', p_division: o.division, p_district: o.district, p_upazila: o.upazila, p_address: o.address, p_items: items, p_payment: pay, p_trx: trx, p_note: pay === 'bank' ? 'Bank ref: ' + trx : '', p_proof: proof, p_coupon: '', p_pass: pass }); }).then(function (r) {
        if (o.save) me = { name: o.name, phone: o.phone, email: o.email, division: o.division, district: o.district, upazila: o.upazila, address: o.address }; try { if (o.save) localStorage.setItem('mrf_me', JSON.stringify(me)); var a = orders(); a.unshift({ no: r.order_no, phone: o.phone, total: r.total, at: Date.now(), pay: pay, items: kept }); localStorage.setItem(KEY, JSON.stringify(a.slice(0, 30))); } catch (e) {}
        D.seen('order', { amount: r.total, no: r.order_no, items: kept.map(function (x) { return { id: x.id, name: x.name, price: (goods[x.id] || {}).price, q: x.q }; }) }); D.bought(); busy = false; location.replace('#/done/' + r.order_no);
      });
    }).catch(function (e) { note(e.message || 'আবার চেষ্টা করুন।'); free(); });
  }
  function done(no) {
    var o = orders().filter(function (x) { return String(x.no) === no; })[0]; if (!o) { location.hash = '#/orders'; return; }
    U.$('app').innerHTML = '<div class="w pg"><div class="dn"><h1>অর্ডার হয়ে গেছে</h1><p>আপনার অর্ডার নম্বর</p><div class="no">#' + U.bn(no).replace(/,/g, '') + '</div><p>মোট ' + U.tk(o.total) + '। পাঠানোর আগে ' + U.esc(o.phone) + ' নম্বরে যোগাযোগ করা হবে।</p>' + (P.mob(o.pay) ? '<p class="pst" id="pst">টাকা মিলিয়ে দেখা হচ্ছে…</p>' : '') + '<a class="bt gr" href="#/">আরো কেনাকাটা</a> <a class="bt o" href="#/orders">আমার অর্ডার</a></div></div>'; if (P.mob(o.pay)) P.wait(U.$('pst'), o, 0);
  }
  var ST = { new: 'নতুন অর্ডার', confirmed: 'কনফার্ম হয়েছে', packed: 'প্যাক হয়েছে', shipped: 'কুরিয়ারে গেছে', delivered: 'পৌঁছে গেছে', cancelled: 'বাতিল', returned: 'ফেরত' };
  var KIND = { new: ['new', 'confirmed'], pack: ['packed'], ship: ['shipped'], done: ['delivered'], back: ['returned', 'cancelled'] };
  // a buyer writes what he thinks after the parcel has arrived; the shop looks at it first
  function ask(b, o) {
    var done = []; try { done = JSON.parse(localStorage.getItem('mrf_rev')) || []; } catch (e) {} var key = b.dataset.o + b.dataset.p; if (done.indexOf(key) >= 0) return;
    b.innerHTML = '<button class="wr" type="button">' + U.ico('star') + 'মতামত দিন</button><div></div>';
    b.firstChild.onclick = function () { window.MRF_REVIEW(b.lastChild, { id: b.dataset.p, phone: o.phone }, function () { b.firstChild.remove(); done.push(key); try { localStorage.setItem('mrf_rev', JSON.stringify(done)); } catch (e) {} }); };
  }
  // where every order of this phone is now (asked once, kept for the account page)
  function states() { return Promise.all([local(), window.MRF_AUTH.mine()]).then(function (r) { var l = r[0], m = r[1], have = {}; l.forEach(function (o) { have[o.no] = 1; }); O2.owner = !!(m && m.owner); ((m && m.orders) || []).forEach(function (o) { if (!have[o.no]) l.push({ no: o.no, phone: o.phone, total: +o.total, st: o.status, tr: o.tracking || '', items: o.items || [] }); }); return l.sort(function (a, b) { return b.no - a.no; }); }); }
  var O2 = {};
  function local() { var a = orders().slice(0, 20); return Promise.all(a.map(function (o) { return D.rpc('track_store_order', { p_slug: D.SLUG, p_no: o.no, p_phone: o.phone }).then(function (r) { o.st = r && r.ok ? r.status : ''; o.tr = (r && r.tracking) || ''; return o; }, function () { o.st = ''; return o; }); })); }
  function mine(kind) {
    var app = U.$('app'), all = orders(), me_ = window.MRF_AUTH.user(); app.innerHTML = '<div class="w pg"><div class="tabs ot">' + [['', 'সব'], ['new', 'নতুন'], ['pack', 'প্যাক'], ['ship', 'কুরিয়ারে'], ['done', 'পৌঁছে গেছে']].concat(me_ ? [['back', 'ফেরত']] : []).map(function (t) { return '<button data-go="#/orders' + (t[0] ? '/' + t[0] : '') + '"' + (t[0] === (kind || '') ? ' class="on"' : '') + '>' + t[1] + '</button>'; }).join('') + '</div><div id="ol">' + (all.length || me_ ? '<div class="wait">দেখছি…</div>' : '') + '</div></div>';
    var none = function () { U.$('ol').innerHTML = '<div class="emp"><img src="/fashion/art/basket.webp" alt=""><b>এখানে কোনো অর্ডার নেই</b><span>এই ফোন থেকে দেওয়া অর্ডার এখানে দেখা যায়</span><a class="bt" href="#/">পণ্য দেখুন</a></div>'; };
    if (!all.length && !me_) return none();
    return states().then(function (l) {
      if (!U.$('ol')) return; if (kind) l = l.filter(function (o) { return (KIND[kind] || []).indexOf(o.st) >= 0; }); if (!l.length) return none();
      U.$('ol').innerHTML = l.map(function (o) { return '<div class="bx"><div class="rw"><b>অর্ডার #' + U.bn(o.no).replace(/,/g, '') + '</b><b class="stt">' + (ST[o.st] || '—') + '</b></div>' + (o.items || []).map(function (i) { return '<div class="rw"><span style="flex:1">' + U.esc(i.name) + (i.opt ? ', ' + U.esc(window.MRF_COL.say(i.opt)) : '') + '</span><b>' + U.bn(i.q) + ' পিস</b></div>' + (i.id && o.st === 'delivered' ? '<div class="rvw" data-o="' + o.no + '" data-p="' + i.id + '"></div>' : ''); }).join('') + (o.tr ? '<div class="rw"><span>কুরিয়ার নম্বর</span><b>' + U.esc(o.tr) + '</b></div>' : '') + '<div class="rw"><span>মোট</span><b>' + U.tk(o.total) + '</b></div><div data-ret="' + o.no + '" data-rst="' + (o.st || '') + '"></div></div>'; }).join('');
      // 🔒 Dec 29 2026 00:14 (owner): returns, the same file as in every other shop (/demos/returns.js); the button only for a signed-in customer
      if (window.__returns) window.__returns.fill({ slug: D.SLUG, en: window.MRF_LANG.en, logged: me_ ? me_.email : '', rpc: function (n, b) { return window.MRF_AUTH.pass().then(function (at) { return fetch(D.URL + '/rest/v1/rpc/' + n, { method: 'POST', headers: { apikey: D.KEY, Authorization: 'Bearer ' + at, 'Content-Type': 'application/json' }, body: JSON.stringify(b) }); }).then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error((j && j.message) || ''); return j; }); }); } }, U.$('ol'));
      l.forEach(function (o) { [].forEach.call(document.querySelectorAll('.rvw[data-o="' + o.no + '"]'), function (b) { ask(b, o); }); });
    });
  }
  window.MRF_ORDERS = { states: states, owner: function () { return !!O2.owner; }, KIND: KIND, me: function (v) { who(); if (v) { me = v; try { localStorage.setItem('mrf_me', JSON.stringify(v)); } catch (e) {} } return me; }, field: field, ph: ph };
  window.MRF_ORDER = function (h) { U = window.MRF_UI; return h === '#/checkout' ? checkout() : /^#\/done\//.test(h) ? done(h.slice(7)) : mine(h.split('/')[2]); };
})();
